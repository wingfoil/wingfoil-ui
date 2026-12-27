// @vitest-environment jsdom
// task-131 — worktrees on the Memory list (AC-1 the branch label and the base branch's missing
// reason, AC-3 the copy filter; spec-013 §4, §5, §6; dl-013, dl-030) at component level, on the
// whole application with a stubbed API. Red first: no web code reads `branch`, `copies` or `copy=`.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const LIST = `/api/p/${PID}/elements`;
const COPIES = `/api/p/${PID}/copies`;
const WT = 'w0123456789abcdef';
const LIST_WT = `${LIST}?copy=${WT}`;

function el(id: string, branch?: string): Record<string, unknown> {
  return {
    path: `docs/${id}.md`,
    id,
    title: `Title of ${id}`,
    type: 'kind-a',
    status: 's1',
    tags: [],
    localChanges: false,
    ...(branch ? { branch: { branch } } : {}),
    descriptor: {
      id,
      type: 'kind-a',
      status: 's1',
      kind: 'work',
      tone: 'neutral',
      bucket: 'in-progress',
      verbs: [],
      actor: { kind: 'none' },
    },
  };
}

const DEFAULT_LIST = { elements: [el('k-001-alpha'), el('k-002-beta')], warnings: [] };
const WT_LIST = {
  elements: [el('k-001-alpha', 'feature/login'), el('k-002-beta'), el('k-003-gamma', 'feature/login')],
  warnings: [],
  copy: { key: WT, label: 'feature/login' },
  readOnly: true,
};

const TWO_COPIES = {
  base: { branch: 'main', origin: 'remote-head' },
  copies: [
    { key: 'default', label: 'main', default: true, readable: true },
    { key: WT, label: 'feature/login', default: false, readable: true },
    { key: 'wffffffffffffffff', label: 'old-tree', default: false, readable: false, reason: 'unreadable' },
  ],
  more: 0,
};

const ONE_COPY = {
  base: null,
  baseReason: 'no-base-branch',
  copies: [{ key: 'default', label: 'main', default: true, readable: true }],
  more: 0,
};

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [LIST]: { status: 200, body: DEFAULT_LIST },
    [LIST_WT]: { status: 200, body: WT_LIST },
    [COPIES]: { status: 200, body: TWO_COPIES },
    ...over,
  };
}

function paths(fetch: ReturnType<typeof stubApi>): string[] {
  return fetch.mock.calls.map((c) => String(c[0])).filter((p) => p.startsWith('/api/p/'));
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

it('AC-1 — shows the branch label as a chip on a row that has one, none on a row without', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory?copy=${WT}`);
  const alpha = await screen.findByRole('link', { name: /Title of k-001-alpha/ });
  const beta = screen.getByRole('link', { name: /Title of k-002-beta/ });
  expect(within(alpha).getByText('feature/login')).toBeTruthy();
  expect(within(beta).queryByText('feature/login')).toBeNull();
});

it('AC-1 — renders a branch label as served inside <bdi>, never escaped twice (spec-013 §1)', async () => {
  const served = 'feat\\u202e/x';
  stubApi(api({ [LIST_WT]: { status: 200, body: { ...WT_LIST, elements: [el('k-001-alpha', served)] } } }));
  renderApp(`/p/${PID}/memory?copy=${WT}`);
  const alpha = await screen.findByRole('link', { name: /Title of k-001-alpha/ });
  expect(within(alpha).getByText(served).closest('bdi')).not.toBeNull();
});

it('AC-1 — says why no base branch resolves when there are other copies (dl-030 A.2)', async () => {
  stubApi(api({ [COPIES]: { status: 200, body: { ...TWO_COPIES, base: null, baseReason: 'no-base-branch' } } }));
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  const note = await screen.findByRole('status', { name: /base branch/i });
  expect(note.textContent ?? '').toMatch(/base branch/i);
});

it('AC-1 — no base branch notice and no filter with a single copy', async () => {
  const fetch = stubApi(api({ [COPIES]: { status: 200, body: ONE_COPY } }));
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  await waitFor(() => expect(paths(fetch)).toContain(COPIES));
  expect(screen.queryByRole('list', { name: 'Copies' })).toBeNull();
  expect(screen.queryByRole('status', { name: /base branch/i })).toBeNull();
});

it('AC-3 — the Copies filter lists the default copy first, then each copy, an unreadable one as plain text', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory`);
  const filter = await screen.findByRole('list', { name: 'Copies' });
  const items = within(filter).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  expect(items[0]!.textContent).toContain('main');
  expect(within(items[1]!).getByRole('link', { name: /feature\/login/ })).toBeTruthy();
  expect(within(items[2]!).queryByRole('link')).toBeNull();
  expect(items[2]!.textContent).toContain('old-tree');
});

it('AC-3 — the default copy is current without copy=; choosing a copy sets ?copy= and lists that copy', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/memory`);
  const filter = await screen.findByRole('list', { name: 'Copies' });
  expect(within(filter).getAllByRole('link')[0]!.getAttribute('aria-current')).toBe('true');
  await userEvent.click(within(filter).getByRole('link', { name: /feature\/login/ }));
  await screen.findByText('Title of k-003-gamma');
  expect(router.state.location.search).toMatchObject({ copy: WT });
});

it('AC-3 — copy= in the address lists that copy; its rows link to the element with ?copy= and the list is read-only', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory?copy=${WT}`);
  const row = await screen.findByRole('link', { name: /Title of k-003-gamma/ });
  expect(row.getAttribute('href')).toContain(`copy=${WT}`);
  expect(screen.getByText(/read-only/i)).toBeTruthy();
});

it('AC-3 — copy= is kept when another filter is chosen', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/memory?copy=${WT}`);
  const types = await screen.findByRole('list', { name: 'Element types' });
  await userEvent.click(within(types).getAllByRole('link')[1]!);
  await waitFor(() => expect(router.state.location.search).toMatchObject({ copy: WT }));
});

it('AC-3 — an unknown copy key shows the refusal text on the list', async () => {
  stubApi(
    api({
      [`${LIST}?copy=wdeadbeefdeadbeef`]: {
        status: 400,
        body: { error: { code: 'unknown-copy', message: 'Unknown copy' } },
      },
    }),
  );
  renderApp(`/p/${PID}/memory?copy=wdeadbeefdeadbeef`);
  const alert = await screen.findByRole('alert');
  expect(alert.textContent ?? '').toMatch(/copy/i);
});

it('N-193 — the filter has a visible Copies label and every entry, the unreadable one too, carries the worktree icon', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory`);
  const filter = await screen.findByRole('list', { name: 'Copies' });
  expect(document.querySelector('.filter-copies-label')?.textContent).toBe('Copies');
  const items = within(filter).getAllByRole('listitem');
  expect(items).toHaveLength(3);
  for (const item of items) {
    expect(item.querySelector('svg.worktree-icon')?.getAttribute('aria-hidden')).toBe('true');
  }
  expect(items[2]!.textContent).toContain('(unreadable)');
});

it('N-193 — a row with a branch label shows the chip with the worktree icon', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory?copy=${WT}`);
  await screen.findByRole('link', { name: /Title of k-003-gamma/ });
  expect(document.querySelector('.memory-row .branch-chip svg.worktree-icon')).not.toBeNull();
});

it('spec-013 §6 — a default list never reads another copy', async () => {
  const fetch = stubApi(api());
  renderApp(`/p/${PID}/memory`);
  await screen.findByRole('list', { name: 'Copies' });
  expect(paths(fetch).filter((p) => p.includes('copy='))).toEqual([]);
});
