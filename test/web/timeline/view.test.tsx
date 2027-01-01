// @vitest-environment jsdom
// task-139 — the Timeline page on the whole application with a stubbed API (AC-1 … AC-3; spec-015 §2;
// review round 1, F1 … F4): the open day read page after page by `offset` (the day cap and the
// response cap), the type filter kept by every range change and always removable, calendar dates
// formatted in the locale without moving, hostile display text, the bars above and below the date.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_a';
const BASE = `/api/p/${PID}/timeline/days`;
const SHA = (n: number): string => String(n).padStart(40, '0');

afterEach(() => {
  cleanup();
  stopEventStream();
  resetSession();
  vi.unstubAllGlobals();
});

function event(n: number, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    sha: SHA(n),
    timestamp: '2026-09-30T10:00:00Z',
    author: 'Sam <s@x>',
    operation: 'approve',
    type: 'task',
    id: `task-${String(n).padStart(3, '0')}-x`,
    from: 'pending',
    to: 'approved',
    approver: null,
    reason: null,
    ...over,
  };
}

function day(date: string, events: Record<string, unknown>[], over: Record<string, unknown> = {}): unknown {
  const creations = events.filter((e) => e.operation === 'add').length;
  return {
    date,
    creations,
    changes: events.length - creations,
    byType: [{ type: 'task', creations, changes: events.length - creations }],
    events,
    more: false,
    ...over,
  };
}

function answer(from: string, to: string, days: unknown[], over: Record<string, unknown> = {}): FakeApi[string] {
  return {
    status: 200,
    body: { from, to, timeZone: 'Europe/Rome', days, skipped: 0, truncated: false, first: '2026-09-28', ...over },
  };
}

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [`/api/p/${PID}`]: { status: 200, body: header({}) },
    ...over,
  };
}

const RANGE = '?from=2026-09-28&to=2026-09-30';

it('reads the rest of a capped day page by page, at the commit boundary offset', async () => {
  const first = Array.from({ length: 3 }, (_, i) => event(i + 1));
  const rest = [event(4), event(5)];
  const fetch = stubApi(
    api({
      [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [day('2026-09-30', first, { more: true })]),
      [`${BASE}?from=2026-09-30&to=2026-09-30`]: answer('2026-09-30', '2026-09-30', [
        day('2026-09-30', first, { more: true }),
      ]),
      [`${BASE}?from=2026-09-30&to=2026-09-30&offset=3`]: answer('2026-09-30', '2026-09-30', [day('2026-09-30', rest)]),
    }),
  );
  const user = userEvent.setup();
  renderApp(`/p/${PID}/timeline${RANGE}&day=2026-09-30`);
  const list = await screen.findByRole('list', { name: /Events of/ });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  await user.click(screen.getByRole('button', { name: 'Show more events' }));
  await waitFor(() =>
    expect(within(screen.getByRole('list', { name: /Events of/ })).getAllByRole('listitem')).toHaveLength(5),
  );
  expect(screen.getByText('5 events listed')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Show more events' })).toBeNull();
  expect(fetch.mock.calls.map((c) => c[0])).toContain(`${BASE}?from=2026-09-30&to=2026-09-30&offset=3`);
});

it('lists the events of an older day the whole-response cap left with its counts only', async () => {
  stubApi(
    api({
      [`${BASE}${RANGE}`]: answer(
        '2026-09-28',
        '2026-09-30',
        [day('2026-09-28', [event(1)], { events: [], more: true }), day('2026-09-30', [event(2)])],
        { truncated: true },
      ),
      [`${BASE}?from=2026-09-28&to=2026-09-28`]: answer('2026-09-28', '2026-09-28', [
        day('2026-09-28', [event(1, { timestamp: '2026-09-28T10:00:00Z' })]),
      ]),
    }),
  );
  const user = userEvent.setup();
  renderApp(`/p/${PID}/timeline${RANGE}`);
  expect(await screen.findByText(/some days show their counts only/)).toBeTruthy();
  await user.click(await screen.findByRole('button', { name: /Sep 28, 2026/ }));
  const list = await screen.findByRole('list', { name: 'Events of Sep 28, 2026' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
});

it('keeps the type filter on the fallback range, Earlier and Later, and lets an absent type go', async () => {
  stubApi(
    api({
      [`${BASE}`]: answer('2026-12-02', '2026-12-31', [], { first: '2026-09-28' }),
      [`${BASE}?from=2026-09-28&to=2026-10-27`]: answer('2026-09-28', '2026-10-27', [day('2026-09-28', [event(1)])]),
    }),
  );
  const user = userEvent.setup();
  const { router } = renderApp(`/p/${PID}/timeline?type=bug`);
  await waitFor(() => expect(router.state.location.search).toMatchObject({ from: '2026-09-28', type: ['bug'] }));
  const earlier = await screen.findByRole('link', { name: 'Earlier' });
  expect(decodeURIComponent(earlier.getAttribute('href') ?? '')).toContain('"bug"');
  expect(decodeURIComponent(screen.getByRole('link', { name: 'Later' }).getAttribute('href') ?? '')).toContain('"bug"');
  // `bug` is not a type of the range: still a pressed toggle, and a clear control.
  const pressed = screen.getByRole('button', { name: 'bug' });
  expect(pressed.getAttribute('aria-pressed')).toBe('true');
  await user.click(pressed);
  await waitFor(() => expect(router.state.location.search).not.toHaveProperty('type'));
});

it('keeps the type filter on "Go to the first event" of an empty range', async () => {
  stubApi(
    api({
      [`${BASE}?from=2026-12-01&to=2026-12-05`]: answer('2026-12-01', '2026-12-05', [], { first: '2026-09-28' }),
    }),
  );
  renderApp(`/p/${PID}/timeline?from=2026-12-01&to=2026-12-05&type=task`);
  const link = await screen.findByRole('link', { name: 'Go to the first event' });
  expect(decodeURIComponent(link.getAttribute('href') ?? '')).toContain('"task"');
  expect(link.getAttribute('href')).toContain('from=2026-09-28');
});

it('shows dates as locale calendar dates, never as ISO strings, and the bars above and below', async () => {
  stubApi(
    api({
      [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [
        day('2026-09-30', [event(1, { operation: 'add', from: null, to: null }), event(2)]),
      ]),
    }),
  );
  renderApp(`/p/${PID}/timeline${RANGE}`);
  const button = await screen.findByRole('button', { name: /Sep 30, 2026/ });
  expect(screen.getByText('Sep 28, 2026 – Sep 30, 2026')).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/2026-09-\d\d(?!T)/);
  const parts = [...button.children].map((c) => c.className);
  expect(parts[0]).toContain('timeline-bar-up');
  expect(parts[1]).toContain('timeline-date');
  expect(parts[2]).toContain('timeline-bar-down');
  // one scale for the range: the largest count (1 here) is the full height
  expect((button.children[0] as HTMLElement).style.height).toBe('96px');
  expect((button.children[2] as HTMLElement).style.height).toBe('96px');
});

it('scales both sides to the largest count of the range, with a visible minimum (I3)', async () => {
  const many = (n: number): Record<string, unknown>[] => Array.from({ length: n }, (_, i) => event(i + 1));
  stubApi(
    api({
      [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [
        day('2026-09-28', many(12)),
        day('2026-09-29', many(52)),
        day('2026-09-30', many(1)),
      ]),
    }),
  );
  renderApp(`/p/${PID}/timeline${RANGE}`);
  const height = async (label: RegExp): Promise<number> =>
    parseInt(((await screen.findByRole('button', { name: label })).children[2] as HTMLElement).style.height, 10);
  const twelve = await height(/Sep 28, 2026/);
  const fiftyTwo = await height(/Sep 29, 2026/);
  const one = await height(/Sep 30, 2026/);
  expect(fiftyTwo).toBe(96);
  expect(twelve).toBeGreaterThan(one);
  expect(twelve).toBeLessThan(fiftyTwo);
  expect(one).toBe(6);
});

it('shows the author by name, as the history does, and still escaped (I4)', async () => {
  stubApi(
    api({
      [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [day('2026-09-30', [event(1)])]),
      [`${BASE}?from=2026-09-30&to=2026-09-30`]: answer('2026-09-30', '2026-09-30', [day('2026-09-30', [event(1)])]),
    }),
  );
  renderApp(`/p/${PID}/timeline${RANGE}&day=2026-09-30`);
  const list = await screen.findByRole('list', { name: /Events of/ });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
  expect(list.textContent).toContain('Sam');
  expect(list.textContent).not.toContain('s@x');
});

it('shows hostile author text with visible escapes', async () => {
  stubApi(
    api({
      [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [
        day('2026-09-30', [event(1, { author: 'ev\u202eil' })]),
      ]),
      [`${BASE}?from=2026-09-30&to=2026-09-30`]: answer('2026-09-30', '2026-09-30', [
        day('2026-09-30', [event(1, { author: 'ev\u202eil' })]),
      ]),
    }),
  );
  renderApp(`/p/${PID}/timeline${RANGE}&day=2026-09-30`);
  const list = await screen.findByRole('list', { name: /Events of/ });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
  expect(list.textContent).not.toContain('\u202e');
  expect(list.textContent).toContain('ev\\u202eil');
});

it('offers a retry when the day cannot be read', async () => {
  const fake = api({
    [`${BASE}${RANGE}`]: answer('2026-09-28', '2026-09-30', [day('2026-09-30', [event(1)])]),
    [`${BASE}?from=2026-09-30&to=2026-09-30`]: {
      status: 500,
      body: { error: { code: 'internal', message: 'boom' } },
    },
  });
  stubApi(fake);
  const user = userEvent.setup();
  renderApp(`/p/${PID}/timeline${RANGE}&day=2026-09-30`);
  const retry = await screen.findByRole('button', { name: 'Try again' });
  stubApi({
    ...fake,
    [`${BASE}?from=2026-09-30&to=2026-09-30`]: answer('2026-09-30', '2026-09-30', [day('2026-09-30', [event(1)])]),
  });
  await user.click(retry);
  const list = await screen.findByRole('list', { name: /Events of/ });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
});
