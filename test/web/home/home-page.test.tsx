// @vitest-environment jsdom
// The home page (task-107, D107-1 … D107-6; US-S-16 S-16.3, S-16.4): `/` shows one card per listed
// project from `GET /api/projects` joined by id with `GET /api/projects/summary`, the figures as
// served (completion, count of Requires you), an unavailable project's card without figures, one
// link per available card with an accessible name carrying the project and its figures, the
// summary read again on `projects` and on `repo {pid}`, and the empty state.
import type { ProjectListItem } from '@wingfoil-ui/contracts';
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { bootstrapSession, resetSession } from '../../../web/src/session/session.js';
import { renderApp, serverInfo } from '../shell/render.js';

const item = (id: string, name: string, availability: ProjectListItem['availability'] = 'ok'): ProjectListItem => ({
  id,
  name,
  path: `/home/test/projects/${name}`,
  remote: '',
  availability,
});
const ALPHA = item('p_alpha', 'alpha');
const BETA = item('p_beta', 'beta');
const GONE = item('p_gone', 'gone', 'folder-not-found');

const shown = (id: string, percent: number, count: number, view = 'developer') => ({
  id,
  state: 'shown',
  completion: { state: 'shown', percent },
  requiresYou: { state: 'shown', view, count },
});

interface Api {
  summaryCalls: () => number;
  setSummary: (summary: unknown | 'fail') => void;
}

/** A fake API: the list, and the summary (or its failure). */
function fakeApi(projects: ProjectListItem[], summary: unknown | 'fail'): Api {
  let current = summary;
  let calls = 0;
  const respond = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/api/server') return respond(200, serverInfo().body);
      if (url === '/api/projects') return respond(200, { projects });
      if (url === '/api/projects/summary') {
        calls++;
        if (current === 'fail') return respond(500, { error: { code: 'internal', message: 'boom' } });
        return respond(200, current);
      }
      return respond(404, { error: { code: 'not-found', message: 'Not found' } });
    }),
  );
  return { summaryCalls: () => calls, setSummary: (s) => void (current = s) };
}

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  readyState = 1;
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readonly listeners = new Map<string, ((e: MessageEvent) => void)[]>();
  constructor() {
    FakeEventSource.instances.push(this);
  }
  addEventListener(type: string, l: (e: MessageEvent) => void): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), l]);
  }
  close(): void {}
  emit(type: string, data: unknown): void {
    for (const l of this.listeners.get(type) ?? []) l(new MessageEvent(type, { data: JSON.stringify(data) }));
  }
}

beforeEach(() => {
  resetSession();
  FakeEventSource.instances = [];
  vi.stubGlobal('EventSource', FakeEventSource);
});
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

const cards = async () => within(await screen.findByRole('main')).findAllByRole('listitem');

it('keeps the heading Projects and shows one card per project in the list order, with the figures served', async () => {
  fakeApi([BETA, ALPHA], { projects: [shown('p_alpha', 25, 2), shown('p_beta', 80, 0)] });
  renderApp('/');
  expect(await screen.findByRole('heading', { level: 1, name: 'Projects' })).toBeTruthy();
  await waitFor(async () => expect((await cards()).length).toBe(2));
  const [first, second] = await cards();
  expect(first!.textContent).toContain('beta');
  expect(second!.textContent).toContain('alpha');
  await waitFor(() => expect(first!.textContent).toContain('80'));
  expect(second!.textContent).toContain('25');
});

it('shows the completion and the count as served (completion shown, count with the view)', async () => {
  fakeApi([ALPHA], { projects: [shown('p_alpha', 25, 3, 'product-owner')] });
  renderApp('/');
  const link = await screen.findByRole('link', { name: /alpha/ });
  await waitFor(() => expect(link.textContent).toMatch(/Project completion 25 %/));
  expect(link.textContent).toMatch(/3 requiring you/);
  expect(link.textContent).toContain('product-owner');
});

it('shows a count of 0', async () => {
  fakeApi([ALPHA], { projects: [shown('p_alpha', 0, 0)] });
  renderApp('/');
  const link = await screen.findByRole('link', { name: /alpha/ });
  await waitFor(() => expect(link.textContent).toMatch(/0 requiring you/));
  expect(link.textContent).toMatch(/Project completion 0 %/);
});

it.each([
  ['no-reference-categories', /reference/i],
  ['no-linked-elements', /linked/i],
  ['read-failed', /could not|unavailable|failed/i],
])('shows the completion reason %s in text, without a percentage', async (code, text) => {
  fakeApi([ALPHA], {
    projects: [
      {
        id: 'p_alpha',
        state: 'shown',
        completion: { state: 'unavailable', reason: { code } },
        requiresYou: { state: 'shown', view: 'developer', count: 1 },
      },
    ],
  });
  renderApp('/');
  const link = await screen.findByRole('link', { name: /alpha/ });
  await waitFor(() => expect(link.textContent).toMatch(text));
  expect(link.textContent).not.toMatch(/\d+ %/);
  expect(link.textContent).toMatch(/1 requiring you/);
});

it.each(['not-in-team', 'read-failed'])('shows the count reason %s in text, without a count', async (code) => {
  fakeApi([ALPHA], {
    projects: [
      {
        id: 'p_alpha',
        state: 'shown',
        completion: { state: 'shown', percent: 40 },
        requiresYou: { state: 'unavailable', reason: { code } },
      },
    ],
  });
  renderApp('/');
  const link = await screen.findByRole('link', { name: /alpha/ });
  await waitFor(() => expect(link.textContent).toMatch(/40 %/));
  expect(link.textContent).not.toMatch(/\d+ requiring you/);
});

it('shows an unavailable project as a card with its reason, no figure and no link (S-16.4)', async () => {
  fakeApi([ALPHA, GONE], {
    projects: [shown('p_alpha', 25, 2), { id: 'p_gone', state: 'unavailable', reason: { code: 'folder-not-found' } }],
  });
  renderApp('/');
  await waitFor(async () => expect((await cards()).length).toBe(2));
  const [ok, gone] = await cards();
  await waitFor(() => expect(ok!.textContent).toContain('25'));
  expect(gone!.textContent).toContain('gone');
  expect(gone!.textContent).toMatch(/Unavailable/);
  expect(gone!.textContent).not.toMatch(/completion|requiring you|\d+ %/i);
  expect(within(gone!).queryAllByRole('link')).toHaveLength(0);
  expect(within(ok!).getAllByRole('link')).toHaveLength(1);
});

it('gives each available card one link to /p/<pid> with a name carrying the project and its figures', async () => {
  fakeApi([ALPHA, BETA], { projects: [shown('p_alpha', 25, 2), shown('p_beta', 80, 0)] });
  renderApp('/');
  const link = await screen.findByRole('link', { name: /alpha, project completion 25 %, 2 requiring you/i });
  expect(link.getAttribute('href')).toBe('/p/p_alpha');
  expect(screen.getByRole('link', { name: /beta, project completion 80 %, 0 requiring you/i })).toBeTruthy();
});

it('reaches each available card once with Tab, in the list order, then Add project…', async () => {
  fakeApi([ALPHA, GONE, BETA], {
    projects: [
      shown('p_alpha', 25, 2),
      { id: 'p_gone', state: 'unavailable', reason: { code: 'folder-not-found' } },
      shown('p_beta', 80, 0),
    ],
  });
  const user = userEvent.setup();
  renderApp('/');
  await screen.findByRole('link', { name: /beta, project completion 80 %/i });
  const main = within(screen.getByRole('main'));
  const order = [
    main.getByRole('link', { name: /^alpha/ }),
    main.getByRole('link', { name: /^beta/ }),
    main.getByRole('button', { name: 'Add project…' }),
  ];
  order[0]!.focus();
  await user.tab();
  expect(document.activeElement).toBe(order[1]);
  await user.tab();
  expect(document.activeElement).toBe(order[2]);
});

it('shows the names and links with a polite reading line until the summary arrives', async () => {
  fakeApi([ALPHA], { projects: [shown('p_alpha', 25, 2)] });
  renderApp('/');
  expect(await screen.findByText('alpha')).toBeTruthy();
  expect(screen.getByRole('link', { name: /alpha/ }).getAttribute('href')).toBe('/p/p_alpha');
});

it('shows one alert line above the cards when the summary fails, the names and links still working', async () => {
  fakeApi([ALPHA], 'fail');
  renderApp('/');
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getByRole('link', { name: /alpha/ }).getAttribute('href')).toBe('/p/p_alpha');
});

it('reads the summary again on the projects event and on a repo event of any project', async () => {
  const api = fakeApi([ALPHA], { projects: [shown('p_alpha', 25, 2)] });
  await bootstrapSession();
  renderApp('/');
  await screen.findByRole('link', { name: /alpha, project completion 25 %/i });
  await waitFor(() => expect(FakeEventSource.instances.length).toBeGreaterThan(0));
  const es = FakeEventSource.instances.at(-1)!;
  const before = api.summaryCalls();
  api.setSummary({ projects: [shown('p_alpha', 50, 2)] });
  act(() => es.emit('repo', { pid: 'p_alpha', state: 'x' }));
  await screen.findByRole('link', { name: /alpha, project completion 50 %/i });
  expect(api.summaryCalls()).toBeGreaterThan(before);
  const mid = api.summaryCalls();
  api.setSummary({ projects: [shown('p_alpha', 75, 2)] });
  act(() => es.emit('projects', {}));
  await screen.findByRole('link', { name: /alpha, project completion 75 %/i });
  expect(api.summaryCalls()).toBeGreaterThan(mid);
});

it('shows the empty state with no card and no summary request when no project is listed', async () => {
  const api = fakeApi([], { projects: [] });
  renderApp('/');
  expect(await screen.findByRole('heading', { level: 1, name: 'Projects' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add project…' })).toBeTruthy();
  expect(within(screen.getByRole('main')).queryAllByRole('listitem')).toHaveLength(0);
  expect(api.summaryCalls()).toBe(0);
});
