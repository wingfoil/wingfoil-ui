// @vitest-environment jsdom
// task-131 — worktrees on the element page (AC-1 the label, AC-2 the copy selector and the *not on
// `<branch>`* state, AC-3 read-only; spec-013 §5, §6, §7; dl-013, dl-030 B.1) at component level, on
// the whole application with a stubbed API. Red first: no web code reads `copy` or `/copies` today.
import type { ElementDetail, MemoryHistory } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const EID = 'el-002-reset';
const API = `/api/p/${PID}/elements`;
const WT = 'w0123456789abcdef';

const DETAIL: ElementDetail = {
  element: {
    path: 'docs/el.md',
    id: EID,
    shortId: 'el-002',
    title: 'Password reset',
    type: 'kind-a',
    status: 's1',
    tags: [],
    localChanges: false,
  },
  frontmatter: { id: EID, type: 'kind-a', title: 'Password reset', status: 's1' },
  body: 'Users forget passwords.\n',
  states: { sequence: ['s1', 's2'], gates: {} },
};

const DETAIL_WT = {
  ...DETAIL,
  element: { ...DETAIL.element, branch: { branch: 'feature/login' } },
  copy: { key: WT, label: 'feature/login' },
  branch: { branch: 'feature/login' },
  readOnly: true,
};

const HISTORY: MemoryHistory = { id: EID, path: 'docs/el.md', entries: [] };

const COPIES = {
  copies: [
    { key: 'default', label: 'main', state: 'present', recent: false },
    { key: WT, label: 'feature/login', state: 'present', recent: true },
    { key: 'wffffffffffffffff', label: 'other', state: 'absent', recent: false },
  ],
};

const NOT_ON = {
  status: 404,
  body: {
    error: { code: 'not-found', message: 'Not found', detail: { copy: { key: WT, label: 'feature/login' } } },
  },
};

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'kanban', path: '/x', remote: null, availability: 'available' }] },
    },
    [`${API}/${EID}`]: { status: 200, body: DETAIL },
    [`${API}/${EID}/history`]: { status: 200, body: HISTORY },
    [`${API}/${EID}?copy=${WT}`]: { status: 200, body: DETAIL_WT },
    [`${API}/${EID}/history?copy=${WT}`]: { status: 200, body: HISTORY },
    [`${API}/${EID}/copies`]: { status: 200, body: COPIES },
    [`/api/p/${PID}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`/api/p/${PID}`]: { status: 200, body: header({ kind: 'no-identity' }) },
    ...over,
  };
}

function asked(fetch: ReturnType<typeof vi.fn>): string[] {
  return fetch.mock.calls.map((c) => String(c[0]));
}

beforeEach(() => {
  resetSession();
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener(): void {}
      close(): void {}
    },
  );
});
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

it('AC-1 — shows the branch label chip, inside <bdi>, on an element read from another copy', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/e/${EID}?copy=${WT}`);
  const page = await screen.findByRole('region', { name: 'Password reset' });
  expect(within(page).getAllByText('feature/login')[0]!.closest('bdi')).not.toBeNull();
});

it('AC-2 — a default page makes no /copies request until the selector opens (spec-013 §6)', async () => {
  const fetch = stubApi(api());
  renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  expect(asked(fetch).filter((p) => p.includes('/copies'))).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Copies' }));
  await waitFor(() => expect(asked(fetch)).toContain(`${API}/${EID}/copies`));
});

it('AC-2 — the selector lists every copy with its state and marks the most recent one', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  const button = screen.getByRole('button', { name: 'Copies' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  await userEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  const list = await screen.findByRole('list', { name: 'Copies of this element' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  expect(items[1]!.textContent).toMatch(/most recent/i);
  expect(items[0]!.textContent).not.toMatch(/most recent/i);
  expect(items[2]!.textContent).toMatch(/not on this copy/i);
});

it('N-193 — every selector entry carries the worktree icon, the element page chip too, and the button is a disclosure', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/e/${EID}?copy=${WT}`);
  const page = await screen.findByRole('region', { name: 'Password reset' });
  const list = await screen.findByRole('list', { name: 'Copies of this element' });
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  for (const item of items) expect(item.querySelector('svg.worktree-icon')).not.toBeNull();
  expect(page.querySelector('.branch-chip svg.worktree-icon')).not.toBeNull();
  expect(screen.getByRole('button', { name: 'Copies' }).className).toContain('copy-toggle');
  // Exactly the current copy is marked.
  expect(
    within(list)
      .getAllByRole('link')
      .filter((l) => l.hasAttribute('aria-current')),
  ).toHaveLength(1);
});

it('AC-2 — marks no copy as most recent when the server marked none', async () => {
  stubApi(
    api({
      [`${API}/${EID}/copies`]: {
        status: 200,
        body: { copies: COPIES.copies.map((c) => ({ ...c, recent: false })) },
      },
    }),
  );
  renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  await userEvent.click(screen.getByRole('button', { name: 'Copies' }));
  const list = await screen.findByRole('list', { name: 'Copies of this element' });
  expect(list.textContent).not.toMatch(/most recent/i);
});

it('AC-2 — choosing a copy keeps the element URL form: ?copy= for another copy, none for the default', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  await userEvent.click(screen.getByRole('button', { name: 'Copies' }));
  const list = await screen.findByRole('list', { name: 'Copies of this element' });
  await userEvent.click(within(list).getByRole('link', { name: /feature\/login/ }));
  await waitFor(() => expect(router.state.location.search).toMatchObject({ copy: WT }));
  expect(router.state.location.pathname).toBe(`/p/${PID}/e/${EID}`);
  const again = await screen.findByRole('list', { name: 'Copies of this element' });
  await userEvent.click(within(again).getAllByRole('link')[0]!);
  await waitFor(() => expect(router.state.location.search).not.toHaveProperty('copy'));
});

it('AC-2 — a copy without the element shows "Not on <branch>" as a state of the page, no redirect', async () => {
  const fetch = stubApi(api({ [`${API}/${EID}?copy=${WT}`]: NOT_ON }));
  const { router } = renderApp(`/p/${PID}/e/${EID}?copy=${WT}`);
  await screen.findByRole('heading', { level: 1, name: /Not on feature\/login/ });
  expect(router.state.location.pathname).toBe(`/p/${PID}/e/${EID}`);
  expect(router.state.location.search).toMatchObject({ copy: WT });
  await waitFor(() => expect(asked(fetch)).toContain(`${API}/${EID}/copies`));
  expect(await screen.findByRole('list', { name: 'Copies of this element' })).toBeTruthy();
});

it('AC-2 — a plain 404 without detail.copy stays the generic not-found, not "Not on"', async () => {
  stubApi(api({ [`${API}/${EID}`]: { status: 404, body: { error: { code: 'not-found', message: 'Not found' } } } }));
  renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('alert');
  expect(screen.queryByRole('heading', { name: /Not on/ })).toBeNull();
});

it('AC-2 — the fallback answer carrying a copy rewrites the address with copy=<key>', async () => {
  stubApi(api({ [`${API}/${EID}`]: { status: 200, body: DETAIL_WT } }));
  const { router } = renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  await waitFor(() => expect(router.state.location.search).toMatchObject({ copy: WT }));
});

it('AC-2 — the history read waits for the answer and runs against its copy, never the default first', async () => {
  const fetch = stubApi(api({ [`${API}/${EID}`]: { status: 200, body: DETAIL_WT } }));
  renderApp(`/p/${PID}/e/${EID}`);
  await screen.findByRole('region', { name: 'Password reset' });
  await waitFor(() => expect(asked(fetch)).toContain(`${API}/${EID}/history?copy=${WT}`));
  expect(asked(fetch)).not.toContain(`${API}/${EID}/history`);
});

it('AC-3 — an element read from another copy shows no gate footer and a read-only note', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/e/${EID}?copy=${WT}`);
  await screen.findByRole('region', { name: 'Password reset' });
  expect(screen.getByText(/read-only/i)).toBeTruthy();
  expect(screen.queryByRole('button', { name: /submit|approve|reject/i })).toBeNull();
});

it('AC-3 — an unreadable copy shows its refusal text', async () => {
  stubApi(
    api({
      [`${API}/${EID}?copy=${WT}`]: {
        status: 409,
        body: { error: { code: 'copy-unreadable', message: 'Copy unreadable' } },
      },
    }),
  );
  renderApp(`/p/${PID}/e/${EID}?copy=${WT}`);
  const alert = await screen.findByRole('alert');
  expect(alert.textContent ?? '').toMatch(/copy/i);
});
