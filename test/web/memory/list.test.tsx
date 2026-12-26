// @vitest-environment jsdom
// task-017 — the Memory list (US-M-01, US-M-02, US-S-25; ux-reference §4.4) at component level, on
// the whole application with a stubbed API: the route and its sidebar entry (the index redirect to
// Today since task-036), filters as links kept in the URL, buckets from the descriptor, rows opening the panel and
// the focus back on the row (W3-23), the archived read on the first type selection (W3-24),
// undeclared states and types (W3-25), the age from `since` (W3-26), notices, the refresh
// announcement and the catalogue (every text a key). task-109 — the text filter (US-M-01, AC-2,
// AC-3): the labelled search field, the counts, the address, the empty messages and the polite count.
import type { Bucket, ElementList, ListedElement, ProjectConfig, UiConfig } from '@wingfoil-ui/contracts';
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keyCatalogue } from '../../../web/scripts/catalogue.mjs';
import { stopEventStream } from '../../../web/src/api/events.js';
import { queryKeys } from '../../../web/src/api/query-keys.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };
import { resetSession } from '../../../web/src/session/session.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const LIST = `/api/p/${PID}/elements`;
const ARCHIVED = `/api/p/${PID}/elements?archived=true`;
const CONFIG = `/api/p/${PID}/config`;

function el(
  id: string,
  type: string,
  status: string,
  extra: { bucket?: Bucket; tone?: string; local?: boolean; since?: string } = {},
): ListedElement {
  return {
    path: `docs/${type}/${id}.md`,
    id,
    title: `Title of ${id}`,
    type,
    status,
    tags: [],
    localChanges: extra.local ?? false,
    descriptor: {
      id,
      type,
      status,
      kind: 'work',
      tone: (extra.tone ?? 'neutral') as 'neutral',
      ...(extra.bucket ? { bucket: extra.bucket } : {}),
      verbs: [],
      actor: { kind: 'none' },
      ...(extra.since ? { since: extra.since } : {}),
    },
  };
}

const ELEMENTS: ElementList = {
  elements: [
    el('k-001-alpha', 'kind-a', 's2', { bucket: 'to-approve', tone: 'human', since: '2026-10-05T10:00:00Z' }),
    el('k-002-beta', 'kind-a', 's1', { bucket: 'waiting', local: true }),
    el('k-003-gamma', 'kind-a', 'odd', { bucket: 'in-progress', tone: 'active' }),
    el('m-001-delta', 'kind-m', 'm2', { bucket: 'to-approve', tone: 'human' }),
    el('z-001-stray', 'kind-z', 'q', { bucket: 'in-progress', tone: 'active' }),
  ],
  warnings: [],
};

const CONFIG_BODY: ProjectConfig = {
  dna: { error: { code: 'internal', message: 'x' } },
  paths: { error: { code: 'internal', message: 'x' } },
  workflows: { error: { code: 'internal', message: 'x' } },
  types: {
    data: {
      version: 1,
      types: {
        'kind-a': { path: 'a/{id}.md', states: { sequence: ['s1', 's2', 's3'] } },
        'kind-m': { path: 'm/{id}.md', states: { sequence: ['m1', 'm2'] } },
        'kind-e': { path: 'e/{id}.md', states: { sequence: ['e1'] } },
      },
    },
  },
};

const ARCHIVED_BODY: ElementList = {
  ...ELEMENTS,
  elements: [...ELEMENTS.elements, el('k-009-gone', 'kind-a', 's3')],
};

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [CONFIG]: { status: 200, body: CONFIG_BODY },
    [LIST]: { status: 200, body: ELEMENTS },
    [ARCHIVED]: { status: 200, body: ARCHIVED_BODY },
    ...over,
  };
}

/** The type filter links (name → count text). */
/** The text a sighted user reads on a control: its content without the visually hidden parts. */
function visibleText(node: Element): string {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll('.visually-hidden, [aria-hidden="true"]').forEach((n) => n.remove());
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** A filter link as "<label><count>": the visible text without the space between them. */
function labelAndCount(link: Element): string {
  return visibleText(link).replace(/ (\d+)$/, '$1');
}

function typeFilters(): string[] {
  return within(screen.getByRole('list', { name: 'Element types' }))
    .getAllByRole('link')
    .map(labelAndCount);
}

function stateFilters(): string[] {
  return within(screen.getByRole('list', { name: 'States' }))
    .getAllByRole('link')
    .map(labelAndCount);
}

function rows(): string[] {
  return within(screen.getByRole('list', { name: 'Elements' }))
    .queryAllByRole('link')
    .map((a) => a.dataset['eid'] ?? '');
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

it('shows the Memory list with its sidebar entry as current (W3-22; the landing is Today from v0.2, D36-1)', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/memory`);
  await screen.findByRole('heading', { level: 1, name: 'Memory' });
  expect(router.state.location.pathname).toBe(`/p/${PID}/memory`);
  const nav = screen.getByRole('navigation', { name: 'Project views' });
  expect(within(nav).getByRole('link', { name: 'Memory' }).getAttribute('aria-current')).toBe('page');
  await waitFor(() => expect(document.title).toBe('demo · Memory — WingFoil UI'));
});

it('lists the declared types in order with counts, then undeclared types, and every element', async () => {
  const fetch = stubApi(api());
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  expect(typeFilters()).toEqual(['All types5', 'kind-a3', 'kind-m1', 'kind-e0', 'kind-z1']);
  expect(screen.getByText('3 types defined in .wingfoil/memory.yaml, each with its own life cycle.')).toBeTruthy();
  expect(rows()).toEqual(['k-001-alpha', 'k-002-beta', 'k-003-gamma', 'm-001-delta', 'z-001-stray']);
  // The landing reads the configuration and the non-archived list only (TT-PERF-05), nothing per row;
  // plus the project header of the layout (task-016) and the copies, a git read after the list (task-131).
  expect(new Set(paths(fetch))).toEqual(new Set([CONFIG, LIST, `/api/p/${PID}`, `/api/p/${PID}/copies`]));
});

it('names every counted filter link from its visible label and count in their displayed order (WCAG 2.5.3)', async () => {
  stubApi(api());
  const user = userEvent.setup();
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  const check = (): void => {
    const links = [
      ...within(screen.getByRole('list', { name: 'Element types' })).getAllByRole('link'),
      ...within(screen.getByRole('list', { name: 'States' })).getAllByRole('link'),
    ];
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) {
      expect(link.hasAttribute('aria-label')).toBe(false);
      const name = (link.textContent ?? '').replace(/\s+/g, ' ').trim();
      expect(name.startsWith(visibleText(link)), `${name} / ${visibleText(link)}`).toBe(true);
      expect(name).toMatch(/ \d+ elements?$/);
    }
  };
  check();
  await user.click(screen.getByRole('link', { name: /^kind-a /i }));
  await screen.findByRole('link', { name: /^All states 4 elements$/ });
  check();
});

it('filters all types by bucket,the four buckets in the header order with counts', async () => {
  stubApi(api());
  const user = userEvent.setup();
  const { router } = renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  expect(stateFilters()).toEqual(['All states5', 'To approve2', 'In progress2', 'Waiting/drafts/closed1', 'Done0']);
  await user.click(screen.getByRole('link', { name: /^To approve/ }));
  await waitFor(() => expect(rows()).toEqual(['k-001-alpha', 'm-001-delta']));
  expect(router.state.location.search).toEqual({ bucket: 'toApprove' });
  expect(screen.getByRole('link', { name: /^To approve/ }).getAttribute('aria-current')).toBe('page');
  await user.click(screen.getByRole('link', { name: /^Done/ }));
  await screen.findByText('No element matches these filters.');
});

it('lists one type with its states, undeclared ones after the sequence, and reads the archived list once (W3-24, W3-25)', async () => {
  const fetch = stubApi(api());
  const user = userEvent.setup();
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  await user.click(screen.getByRole('link', { name: /^kind-a / }));
  await waitFor(() => expect(rows()).toEqual(['k-001-alpha', 'k-002-beta', 'k-003-gamma', 'k-009-gone']));
  expect(stateFilters()).toEqual(['All states4', 's11', 's21', 's31', 'odd1']);
  // The type count stays on the non-archived elements.
  expect(typeFilters()[1]).toBe('kind-a3');
  await user.click(screen.getByRole('link', { name: /^s3 / }));
  await waitFor(() => expect(rows()).toEqual(['k-009-gone']));
  await user.click(screen.getByRole('link', { name: /^kind-m / }));
  await waitFor(() => expect(rows()).toEqual(['m-001-delta']));
  expect(paths(fetch).filter((p) => p === ARCHIVED)).toHaveLength(1);
});

it('follows the history back and forward across filter URLs (review F7)', async () => {
  stubApi(api());
  const user = userEvent.setup();
  const { router } = renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  await user.click(screen.getByRole('link', { name: /^kind-a / }));
  await user.click(await screen.findByRole('link', { name: /^s2 / }));
  await waitFor(() => expect(rows()).toEqual(['k-001-alpha']));
  act(() => router.history.back());
  await waitFor(() => expect(router.state.location.search).toEqual({ type: 'kind-a' }));
  await waitFor(() => expect(rows()).toEqual(['k-001-alpha', 'k-002-beta', 'k-003-gamma', 'k-009-gone']));
  act(() => router.history.back());
  await waitFor(() => expect(router.state.location.search).toEqual({}));
  await waitFor(() => expect(stateFilters()[1]).toBe('To approve2'));
  expect(screen.getByRole('link', { name: /^All types / }).getAttribute('aria-current')).toBe('page');
  act(() => router.history.forward());
  await waitFor(() => expect(router.state.location.search).toEqual({ type: 'kind-a' }));
  await waitFor(() => expect(screen.getByRole('link', { name: /^kind-a / }).getAttribute('aria-current')).toBe('page'));
  expect(stateFilters()).toEqual(['All states4', 's11', 's21', 's31', 'odd1']);
});

it('says a type has no element yet', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory?type=kind-e`);
  expect(await screen.findByText('No kind-e yet')).toBeTruthy();
  expect(stateFilters()).toEqual(['All states0', 'e10']);
});

it('says nothing matches for a type the project does not list, and reads no archived list (review F5)', async () => {
  const fetch = stubApi(api());
  renderApp(`/p/${PID}/memory?type=kind-nope`);
  expect(await screen.findByText('No element matches these filters.')).toBeTruthy();
  expect(screen.queryByText('No kind-nope yet')).toBeNull();
  expect(screen.queryByRole('list', { name: 'States' })).toBeNull();
  expect(paths(fetch)).not.toContain(ARCHIVED);
});

it('shows the row: type tag, title, id, local changes, age, the state pill with the descriptor tone', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-10-07T10:00:00Z') });
  stubApi(api());
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  const first = screen.getByRole('link', { name: /k-001-alpha/ });
  expect(first.getAttribute('href')).toBe(`/p/${PID}/e/k-001-alpha`);
  const r = within(first);
  expect(r.getByText('kind-a')).toBeTruthy();
  expect(r.getByText('2 days ago')).toBeTruthy();
  expect(r.getByText('s2').className).toContain('tone-human');
  expect(r.queryByText('local changes')).toBeNull();
  const second = within(screen.getByRole('link', { name: /k-002-beta/ }));
  expect(second.getByText('local changes')).toBeTruthy();
  expect(second.getByText('s1').className).toContain('tone-neutral');
  vi.useRealTimers();
});

it('opens the panel from a row and focuses that row again after Close (W3-23)', async () => {
  stubApi(
    api({
      [`${LIST}/k-003-gamma`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
      [`${LIST}/k-003-gamma/history`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
    }),
  );
  const user = userEvent.setup();
  const { router } = renderApp(`/p/${PID}/memory?type=kind-a`);
  await screen.findByText('Title of k-003-gamma');
  await user.click(screen.getByRole('link', { name: /k-003-gamma/ }));
  await waitFor(() => expect(document.querySelector('[data-element-view]')).not.toBeNull());
  expect(router.state.location.pathname).toBe(`/p/${PID}/e/k-003-gamma`);
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/memory`));
  expect(router.state.location.search).toEqual({ type: 'kind-a' });
  await waitFor(() => expect((document.activeElement as HTMLElement | null)?.dataset['eid']).toBe('k-003-gamma'));
});

it('does not move the focus on a refetch after a modified click that opened no panel (review F2)', async () => {
  const fake = api();
  stubApi(fake);
  const user = userEvent.setup();
  const { router, queryClient } = renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-003-gamma');
  await user.keyboard('{Control>}');
  await user.click(screen.getByRole('link', { name: /k-003-gamma/ }));
  await user.keyboard('{/Control}');
  expect(router.state.location.pathname).toBe(`/p/${PID}/memory`);
  const allTypes = screen.getByRole('link', { name: /^All types / });
  allTypes.focus();
  fake[LIST] = { status: 200, body: { ...ELEMENTS, elements: ELEMENTS.elements.slice(1) } };
  await act(() => queryClient.invalidateQueries({ queryKey: queryKeys.project(PID) }));
  await waitFor(() => expect(rows()).not.toContain('k-001-alpha'));
  expect(document.activeElement).toBe(allTypes);
});

it('focuses an archived originating row once the archived read is back (review F4)', async () => {
  stubApi(
    api({
      [`${LIST}/k-009-gone`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
      [`${LIST}/k-009-gone/history`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
    }),
  );
  const user = userEvent.setup();
  const { router, queryClient } = renderApp(`/p/${PID}/memory?type=kind-a`);
  await screen.findByText('Title of k-009-gone');
  await user.click(screen.getByRole('link', { name: /k-009-gone/ }));
  await waitFor(() => expect(document.querySelector('[data-element-view]')).not.toBeNull());
  // The archived list left the cache while the panel was open: the list reads it again.
  queryClient.removeQueries({ queryKey: queryKeys.project(PID, 'elements', { archived: true }) });
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/memory`));
  await waitFor(() => expect((document.activeElement as HTMLElement | null)?.dataset['eid']).toBe('k-009-gone'));
});

/** Stub the API with `fake`, holding the answer of `held` paths until `release()`. */
function stubHeld(
  fake: FakeApi,
  held: readonly string[],
): { fetch: ReturnType<typeof stubApi>; hold(): void; release(): void } {
  const inner = stubApi(fake);
  let holding = false;
  let release: () => void = () => {};
  let gate = Promise.resolve();
  const fetch = vi.fn(async (url: string) => {
    if (holding && held.includes(url)) await gate;
    return (inner as unknown as (u: string) => Promise<Response>)(url);
  });
  vi.stubGlobal('fetch', fetch);
  return {
    fetch,
    hold: () => {
      holding = true;
      gate = new Promise((r) => (release = r));
    },
    release: () => {
      holding = false;
      release();
    },
  };
}

it('shows no empty text for a deep-linked declared type until the configuration is read (review N3)', async () => {
  const net = stubHeld(api(), [CONFIG]);
  net.hold();
  renderApp(`/p/${PID}/memory?type=kind-e`);
  await screen.findByRole('link', { name: /^All types / });
  // The list is read, the configuration not yet: no verdict on the type.
  expect(screen.queryByText('No element matches these filters.')).toBeNull();
  expect(screen.queryByText('No kind-e yet')).toBeNull();
  net.release();
  expect(await screen.findByText('No kind-e yet')).toBeTruthy();
  expect(screen.queryByText('No element matches these filters.')).toBeNull();
});

it('drops the return row when the user moved the focus before the rows were complete (review N2)', async () => {
  const net = stubHeld(
    api({
      [`${LIST}/k-009-gone`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
      [`${LIST}/k-009-gone/history`]: { status: 404, body: { error: { code: 'not-found', message: 'x' } } },
    }),
    [ARCHIVED],
  );
  const user = userEvent.setup();
  const { router, queryClient } = renderApp(`/p/${PID}/memory?type=kind-a`);
  await screen.findByText('Title of k-009-gone');
  await user.click(screen.getByRole('link', { name: /k-009-gone/ }));
  await waitFor(() => expect(document.querySelector('[data-element-view]')).not.toBeNull());
  queryClient.removeQueries({ queryKey: queryKeys.project(PID, 'elements', { archived: true }) });
  net.hold();
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/memory`));
  // Before the archived read is back, the user goes to a filter.
  const allTypes = await screen.findByRole('link', { name: /^All types / });
  allTypes.focus();
  net.release();
  await screen.findByText('Title of k-009-gone');
  await act(async () => new Promise((r) => requestAnimationFrame(() => r(undefined))));
  expect(document.activeElement).toBe(allTypes);
});

it('closes an element page opened by URL to the Memory list (spec-011 §2; was the project, W3-22)', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/e/k-001-alpha`);
  await waitFor(() => expect(document.querySelector('[data-element-view]')).not.toBeNull());
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/memory`));
});

it('degrades without the type definitions: types from the elements, no buckets, a notice', async () => {
  const bare = ELEMENTS.elements.map(({ descriptor: _d, ...rest }) => rest);
  stubApi(
    api({
      [CONFIG]: {
        status: 200,
        body: {
          ...CONFIG_BODY,
          types: {
            error: { code: 'read-error', message: 'x', detail: { file: '.wingfoil/memory.yaml', kind: 'yaml' } },
          },
        },
      },
      [LIST]: {
        status: 200,
        body: { elements: bare, warnings: ['a CLI warning'], typesError: { code: 'read-error', message: 'x' } },
      },
    }),
  );
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  expect(typeFilters()).toEqual(['All types5', 'kind-a3', 'kind-m1', 'kind-z1']);
  expect(screen.queryByRole('list', { name: 'States' })).toBeNull();
  expect(
    screen.getByText('The type definitions could not be read: some filters, buckets or tones may be missing.'),
  ).toBeTruthy();
  expect(screen.getByText('a CLI warning')).toBeTruthy();
  // No descriptor, no tone class on the pill.
  const pill = within(screen.getByRole('link', { name: /k-001-alpha/ })).getByText('s2');
  expect(pill.className).not.toMatch(/tone-/);
});

it('notes unavailable type definitions when GET /config fails, keeping the buckets of the descriptors (review F6)', async () => {
  stubApi(api({ [CONFIG]: { status: 502, body: { error: { code: 'cli-output', message: 'bad' } } } }));
  renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  expect(
    await screen.findByText('The type definitions could not be read: some filters, buckets or tones may be missing.'),
  ).toBeTruthy();
  expect(typeFilters()).toEqual(['All types5', 'kind-a3', 'kind-m1', 'kind-z1']);
  expect(stateFilters()[1]).toBe('To approve2');
});

it('notes an events error and renders a failed list read from the catalogue', async () => {
  stubApi(api({ [LIST]: { status: 200, body: { ...ELEMENTS, eventsError: { code: 'internal', message: 'x' } } } }));
  renderApp(`/p/${PID}/memory`);
  expect(
    await screen.findByText('The repository history could not be read: the ages of the states may be missing.'),
  ).toBeTruthy();
  cleanup();
  stopEventStream();
  stubApi(api({ [LIST]: { status: 502, body: { error: { code: 'cli-output', message: 'bad' } } } }));
  renderApp(`/p/${PID}/memory`);
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toBe('WingFoil answered with an output the UI does not understand');
});

it('announces every refresh that changed the list, none for an unchanged one, cleared by a filter (review F3)', async () => {
  const fake = api();
  stubApi(fake);
  const user = userEvent.setup();
  const { queryClient } = renderApp(`/p/${PID}/memory`);
  await screen.findByText('Title of k-001-alpha');
  const status = screen.getByRole('status', { name: 'Memory list updates' });
  expect(status.textContent).toBe('');
  // Each announcement is a new node in the live region.
  const added: string[] = [];
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) added.push(n.textContent ?? '');
  }).observe(status, { childList: true, subtree: true });
  const refresh = async (elements: ListedElement[]) => {
    fake[LIST] = { status: 200, body: { ...ELEMENTS, elements } };
    await act(() => queryClient.invalidateQueries({ queryKey: queryKeys.project(PID) }));
  };
  // An unchanged refetch: nothing announced.
  await refresh(ELEMENTS.elements);
  expect(added).toEqual([]);
  await refresh([el('k-001-alpha', 'kind-a', 's3', { bucket: 'done', tone: 'done' })]);
  await waitFor(() => expect(added).toEqual(['The list was updated.']));
  expect(rows()).toEqual(['k-001-alpha']);
  await refresh([el('k-001-alpha', 'kind-a', 's1', { bucket: 'waiting' })]);
  await waitFor(() => expect(added).toEqual(['The list was updated.', 'The list was updated.']));
  expect(status.textContent).toBe('The list was updated.');
  // A filter change clears the announcement; going back to the first filter does not bring it back
  // (review N1).
  await user.click(screen.getByRole('link', { name: /^kind-a / }));
  await waitFor(() => expect(status.textContent).toBe(''));
  await user.click(screen.getByRole('link', { name: /^All types / }));
  await waitFor(() =>
    expect(screen.getByRole('link', { name: /^All types / }).getAttribute('aria-current')).toBe('page'),
  );
  expect(status.textContent).toBe('');
  expect(added).toHaveLength(2);
});

it('shows only catalogue keys with the key catalogue (spec-008 §6)', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/memory`, keyCatalogue(en));
  await screen.findByText('Title of k-001-alpha');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('memory.title');
  expect(screen.getByText('memory.bucket.toApprove')).toBeTruthy();
  expect(screen.getByText('memory.filter.allTypes')).toBeTruthy();
  expect(screen.getByText('memory.localChanges')).toBeTruthy();
});

// task-109 — the text filter. `001` is in the id of one element of each type that has elements.
const FIELD = 'Filter by title or id';

/** Longer than the announcement's pause (500 ms, task-109 design). */
const PAST_PAUSE_MS = 700;

const pause = (): Promise<void> => act(() => new Promise<void>((r) => setTimeout(r, PAST_PAUSE_MS)));

function field(): HTMLInputElement {
  return screen.getByRole('searchbox', { name: FIELD });
}

function updates(): HTMLElement {
  return screen.getByRole('status', { name: 'Memory list updates' });
}

/** Every filter link of the list `name`, as "<label><count>". */
function filtersOf(name: string): string[] {
  return within(screen.getByRole('list', { name })).getAllByRole('link').map(labelAndCount);
}

/** Open the list at `path` and wait for the field and the type definitions. */
async function openAt(path = `/p/${PID}/memory`): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp(path);
  await screen.findByRole('searchbox', { name: FIELD });
  await screen.findByText('3 types defined in .wingfoil/memory.yaml, each with its own life cycle.');
  return app;
}

describe('task-109 — the text filter', () => {
  it('US-M-01 — a labelled search field, with no keystroke lost, narrows the rows', async () => {
    stubApi(api());
    const user = userEvent.setup({ delay: null });
    const { router } = await openAt();
    expect(field().getAttribute('placeholder')).toBe(FIELD);
    await user.type(field(), 'Title of M-001');
    expect(field().value).toBe('Title of M-001');
    await waitFor(() => expect(rows()).toEqual(['m-001-delta']));
    expect(router.state.location.search).toEqual({ q: 'Title of M-001' });
  });

  it('US-M-01 — the counts of the types and the buckets follow the text, and clearing restores them', async () => {
    stubApi(api());
    const user = userEvent.setup();
    const { router } = await openAt();
    const types = typeFilters();
    const states = stateFilters();
    await user.type(field(), '001');
    await waitFor(() => expect(rows()).toEqual(['k-001-alpha', 'm-001-delta', 'z-001-stray']));
    // Every filter stays, a count of 0 included.
    expect(typeFilters()).toEqual(['All types3', 'kind-a1', 'kind-m1', 'kind-e0', 'kind-z1']);
    expect(stateFilters()).toEqual(['All states3', 'To approve2', 'In progress1', 'Waiting/drafts/closed0', 'Done0']);
    await user.clear(field());
    await waitFor(() => expect(rows()).toHaveLength(5));
    expect(typeFilters()).toEqual(types);
    expect(stateFilters()).toEqual(states);
    expect(router.state.location.search).toEqual({});
  });

  it('US-M-01 — the counts of a type and its states follow the text, archived elements included', async () => {
    stubApi(api());
    const user = userEvent.setup();
    await openAt(`/p/${PID}/memory?type=kind-a`);
    await screen.findByText('Title of k-009-gone');
    await user.type(field(), 'k-009');
    await waitFor(() => expect(rows()).toEqual(['k-009-gone']));
    expect(stateFilters()).toEqual(['All states1', 's10', 's20', 's31', 'odd0']);
    for (const link of within(screen.getByRole('list', { name: 'States' })).getAllByRole('link')) {
      expect(link.getAttribute('href')).toContain('q=k-009');
    }
    // The type counts stay on the non-archived elements.
    expect(typeFilters()).toEqual(['All types0', 'kind-a0', 'kind-m0', 'kind-e0', 'kind-z0']);
  });

  it('US-M-01 — the states of a bucket and the missing-references count follow the text', async () => {
    const valued = <T,>(value: T) => ({ value, origin: 'declared' as const });
    const ui: UiConfig = {
      status: { source: 'file' },
      taxonomy: {
        categories: [],
        patterns: valued([]),
        requires: valued([{ type: 'kind-a', categories: ['requirement' as const] }]),
      },
      progress: {
        mode: valued('sequence' as const),
        scope: { ...valued(null), current: null },
        phases: valued([]),
        iterates: valued(null),
        defects: valued(null),
      },
      holds: valued([]),
      artifacts: valued([]),
    };
    const flagged = ELEMENTS.elements.map((e) =>
      e.id.endsWith('alpha') || e.id.endsWith('beta') ? { ...e, missingCategories: ['requirement' as const] } : e,
    );
    stubApi(
      api({
        [CONFIG]: { status: 200, body: { ...CONFIG_BODY, ui } },
        [LIST]: {
          status: 200,
          body: { ...ELEMENTS, elements: flagged, missingReferences: { shown: true, unreadable: [], capped: [] } },
        },
      }),
    );
    await openAt(`/p/${PID}/memory?bucket=toApprove&q=alpha`);
    expect(rows()).toEqual(['k-001-alpha']);
    expect(filtersOf('In To approve')).toEqual(['s21', 'm20']);
    expect(filtersOf('Reference filters')).toEqual(['Missing required references1']);
    // The links of these two rows keep the text too.
    for (const name of ['In To approve', 'Reference filters']) {
      for (const link of within(screen.getByRole('list', { name })).getAllByRole('link')) {
        expect(link.getAttribute('href')).toContain('q=alpha');
      }
    }
  });

  it('AC-2 — every filter link and Clear filter keep the text; the sidebar link carries none', async () => {
    stubApi(api());
    const user = userEvent.setup();
    const { router } = await openAt(`/p/${PID}/memory?q=alpha`);
    const links = [
      ...within(screen.getByRole('list', { name: 'Element types' })).getAllByRole('link'),
      ...within(screen.getByRole('list', { name: 'States' })).getAllByRole('link'),
    ];
    for (const link of links) expect(link.getAttribute('href')).toContain('q=alpha');
    await user.click(screen.getByRole('link', { name: /^To approve / }));
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'alpha', bucket: 'toApprove' }));
    expect(screen.getByRole('link', { name: /^To approve / }).getAttribute('aria-current')).toBe('page');
    // The Active filter line names the other filter only: the field shows the text.
    const active = screen.getByRole('group', { name: 'Active filter' });
    expect(active.querySelector('.memory-active-name')?.textContent).toBe('To approve');
    await user.click(screen.getByRole('link', { name: 'Clear filter' }));
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'alpha' }));
    expect(field().value).toBe('alpha');
    expect(rows()).toEqual(['k-001-alpha']);
    const nav = screen.getByRole('navigation', { name: 'Project views' });
    await user.click(within(nav).getByRole('link', { name: 'Memory' }));
    await waitFor(() => expect(router.state.location.search).toEqual({}));
    await waitFor(() => expect(field().value).toBe(''));
    expect(rows()).toHaveLength(5);
  });

  it('AC-2 — a text replaces the history entry, and the field follows the address', async () => {
    stubApi(api());
    const user = userEvent.setup();
    const { router } = await openAt();
    await user.click(screen.getByRole('link', { name: /^kind-a / }));
    await waitFor(() => expect(router.state.location.search).toEqual({ type: 'kind-a' }));
    await user.type(field(), 'beta');
    await waitFor(() => expect(router.state.location.search).toEqual({ type: 'kind-a', q: 'beta' }));
    act(() => router.history.back());
    await waitFor(() => expect(router.state.location.search).toEqual({}));
    await waitFor(() => expect(field().value).toBe(''));
    act(() => router.history.forward());
    await waitFor(() => expect(field().value).toBe('beta'));
    expect(rows()).toEqual(['k-002-beta']);
  });

  it('AC-2 — a digits-only text survives the address', async () => {
    stubApi(api());
    const user = userEvent.setup();
    const { router } = await openAt();
    await user.type(field(), '1');
    await waitFor(() => expect(router.state.location.search).toEqual({ q: '1' }));
    const href = router.state.location.href;
    cleanup();
    stopEventStream();
    const reloaded = await openAt(href);
    expect(field().value).toBe('1');
    expect(reloaded.router.state.location.search).toEqual({ q: '1' });
  });

  it('AC-2 — typing reads no API route again', async () => {
    const fetch = stubApi(api());
    const user = userEvent.setup();
    await openAt();
    const before = paths(fetch);
    await user.type(field(), 'alpha');
    await waitFor(() => expect(rows()).toEqual(['k-001-alpha']));
    expect(paths(fetch)).toEqual(before);
  });

  it('M-01.7 — says no element matches the text, with the text shown as written', async () => {
    stubApi(api());
    const user = userEvent.setup({ delay: null });
    await openAt();
    await user.type(field(), 'zzz-no-such-element');
    expect(await screen.findByText('No element matches “zzz-no-such-element”')).toBeTruthy();
    expect(rows()).toEqual([]);
    expect(screen.queryByText('No element matches these filters.')).toBeNull();
  });

  it('M-01.7 — shows a hidden character of the text as a visible escape', async () => {
    stubApi(api());
    await openAt(`/p/${PID}/memory?q=${encodeURIComponent('zz‮zz')}`);
    expect(screen.getByText('No element matches “zz\\u202ezz”')).toBeTruthy();
  });

  it('M-01.7 — keeps the existing messages when the other filters alone list nothing', async () => {
    stubApi(api());
    const app = await openAt(`/p/${PID}/memory?type=kind-e&q=alpha`);
    expect(await screen.findByText('No kind-e yet')).toBeTruthy();
    expect(screen.queryByText('No element matches “alpha”')).toBeNull();
    await act(() =>
      app.router.navigate({ to: '/p/$pid/memory', params: { pid: PID }, search: { bucket: 'done', q: 'alpha' } }),
    );
    expect(await screen.findByText('No element matches these filters.')).toBeTruthy();
    expect(screen.queryByText('No element matches “alpha”')).toBeNull();
  });

  it('AC-3 — announces the result count once, after a pause in the typing, and when the text is cleared', async () => {
    stubApi(api());
    const user = userEvent.setup({ delay: null });
    await openAt();
    const status = updates();
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      if (status.textContent) seen.push(status.textContent);
    });
    observer.observe(status, { childList: true, subtree: true, characterData: true });
    await user.type(field(), '001');
    await waitFor(() => expect(status.textContent).toBe('3 elements'));
    expect(seen).toEqual(['3 elements']);
    await user.type(field(), '-a');
    await waitFor(() => expect(status.textContent).toBe('1 element'));
    await user.type(field(), 'zz');
    await waitFor(() => expect(status.textContent).toBe('No element'));
    await user.clear(field());
    await waitFor(() => expect(status.textContent).toBe('5 elements'));
    observer.disconnect();
  });

  it('AC-3 — announces nothing on a deep link, nor on another filter', async () => {
    stubApi(api());
    const user = userEvent.setup();
    await openAt(`/p/${PID}/memory?q=001`);
    expect(field().value).toBe('001');
    await pause();
    expect(updates().textContent).toBe('');
    await user.click(screen.getByRole('link', { name: /^kind-a / }));
    await screen.findByRole('link', { name: /^All states 1 element$/ });
    await pause();
    expect(updates().textContent).toBe('');
  });

  it('AC-3 — the field, the empty message and the count are catalogue keys', async () => {
    stubApi(api());
    const user = userEvent.setup({ delay: null });
    renderApp(`/p/${PID}/memory`, keyCatalogue(en));
    const box = await screen.findByRole('searchbox', { name: 'memory.filter.text' });
    await user.type(box, 'zzz');
    // The key build renders each key followed by its argument values (spec-008 §6).
    expect(await screen.findByText('memory.empty.text zzz')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('memory.count 0')).toBeTruthy());
  });
});
