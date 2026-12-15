// @vitest-environment jsdom
// task-110 — the count on Today's sidebar entry (US-T-02, T-02.8; D110-1…D110-3): the badge equals
// the length of Requires you, which the bell shows too (one Today read, AC-2); it follows the role
// view and the live refresh, is absent at zero or on a refused read, and names the entry for
// assistive technology (AC-3).
import type { ProjectHeader, Today, TodayActionRow } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from './render.js';

const PID = 'p_a';
const HEADER = `/api/p/${PID}`;
const TODAY = `/api/p/${PID}/today`;

function morgan(roleView: string): ProjectHeader {
  return header({
    identity: { kind: 'member', email: 'morgan@example.test', name: 'Morgan', roles: ['approver', 'tech-lead'] },
    roleViews: ['approver', 'tech-lead'],
    roleView,
  });
}

function row(id: string): TodayActionRow {
  return {
    element: { id, type: id.split('-')[0]!, title: `Title of ${id}`, status: 'pending', localChanges: false },
    descriptor: {
      id,
      type: id.split('-')[0]!,
      status: 'pending',
      kind: 'gate',
      tone: 'human',
      verbs: [],
      actor: { kind: 'none' },
      since: new Date().toISOString(),
    },
    action: 'approve',
  };
}

const today = (ids: string[]): Today => ({ view: 'approver', requiresYou: ids.map(row), waitingOnOthers: [] });

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [HEADER]: { status: 200, body: morgan('approver') },
    [`${TODAY}?view=approver`]: { status: 200, body: today(['task-001-login', 'bug-001-crash', 'task-002-x']) },
    ...over,
  };
}

const sidebar = () => screen.findByRole('navigation', { name: 'Project views' });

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

it('shows the Requires you count on the Today entry from any view, named for assistive technology (T-02.8, AC-3)', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const link = await within(await sidebar()).findByRole('link', { name: 'Today, 3 items require you' });
  expect(link.querySelector('.nav-count')?.textContent).toBe('3');
});

it('uses the singular for one item', async () => {
  stubApi(api({ [`${TODAY}?view=approver`]: { status: 200, body: today(['task-001-login']) } }));
  renderApp(`/p/${PID}/memory`);
  expect(await within(await sidebar()).findByRole('link', { name: 'Today, 1 item requires you' })).toBeTruthy();
});

it('agrees with the bell, from one Today read (AC-2)', async () => {
  const fetch = stubApi(api());
  renderApp(`/p/${PID}/memory`);
  const bell = await within(await screen.findByRole('banner')).findByRole('button', { name: /^Notifications, 3/ });
  const link = await within(await sidebar()).findByRole('link', { name: /^Today, 3 items/ });
  expect(bell.querySelector('.bell-count')?.textContent).toBe(link.querySelector('.nav-count')?.textContent);
  const reads = fetch.mock.calls.map((c) => String(c[0])).filter((p) => p.startsWith(TODAY));
  expect(reads).toEqual([`${TODAY}?view=approver`]);
});

it('shows no badge at zero, with the plain name', async () => {
  stubApi(api({ [`${TODAY}?view=approver`]: { status: 200, body: today([]) } }));
  renderApp(`/p/${PID}/memory`);
  const link = await within(await sidebar()).findByRole('link', { name: 'Today' });
  expect(link.querySelector('.nav-count')).toBeNull();
});

it('shows no badge when the Today read is refused', async () => {
  stubApi(api({ [`${TODAY}?view=approver`]: { status: 500, body: { error: { code: 'internal', message: 'x' } } } }));
  renderApp(`/p/${PID}/memory`);
  const link = await within(await sidebar()).findByRole('link', { name: 'Today' });
  expect(link.querySelector('.nav-count')).toBeNull();
});

it('reads Today for the header role view', async () => {
  stubApi(
    api({
      [HEADER]: { status: 200, body: morgan('tech-lead') },
      [`${TODAY}?view=tech-lead`]: { status: 200, body: today(['task-009-y']) },
    }),
  );
  renderApp(`/p/${PID}/memory`);
  expect(await within(await sidebar()).findByRole('link', { name: 'Today, 1 item requires you' })).toBeTruthy();
});

it('follows the live refresh when the repository changes (US-S-26)', async () => {
  const listeners: Record<string, (e: MessageEvent) => void> = {};
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener(type: string, fn: (e: MessageEvent) => void): void {
        listeners[type] = fn;
      }
      close(): void {}
    },
  );
  const responses = api();
  stubApi(responses);
  renderApp(`/p/${PID}/memory`);
  await within(await sidebar()).findByRole('link', { name: 'Today, 3 items require you' });
  responses[`${TODAY}?view=approver`] = { status: 200, body: today(['task-001-login']) };
  await waitFor(() => expect(listeners['repo']).toBeTypeOf('function'));
  listeners['repo']!(new MessageEvent('repo', { data: JSON.stringify({ pid: PID }) }));
  await within(await sidebar()).findByRole('link', { name: 'Today, 1 item requires you' });
});
