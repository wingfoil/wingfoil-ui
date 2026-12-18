// @vitest-environment jsdom
// task-111 AC-1 (D111-3) — characterization: an element read with no `taxonomy` (no used `ui.yaml`)
// shows its values with no UI category tag, no missing reference warning and no `capped` line, on
// the element page and in the side panel. With one: `taxonomy.test.tsx`.
import type { ElementDetail, MemoryHistory, Today } from '@wingfoil-ui/contracts';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi } from '../shell/render.js';

const PID = 'p_a';
const EID = 'el-002-reset';
const BASE = `/api/p/${PID}/elements/${EID}`;

const DETAIL: ElementDetail = {
  element: {
    path: 'docs/el.md',
    id: EID,
    title: 'Password reset',
    type: 'kind-a',
    status: 's1',
    tags: [],
    localChanges: false,
  },
  frontmatter: { id: EID, type: 'kind-a', title: 'Password reset', status: 's1', ref: 'US-1' },
  body: 'A body.\n',
  states: { sequence: ['s1', 's2'], gates: {} },
};

const HISTORY: MemoryHistory = { id: EID, path: 'docs/el.md', entries: [] };

const TODAY: Today = { view: 'approver', requiresYou: [], waitingOnOthers: [] };

beforeEach(() => {
  resetSession();
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener(): void {}
      close(): void {}
    },
  );
  stubApi({
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [`/api/p/${PID}`]: {
      status: 200,
      body: header({
        identity: { kind: 'member', email: 'morgan@example.test', name: 'Morgan', roles: ['approver'] },
        roleViews: ['approver'],
        roleView: 'approver',
      }),
    },
    [`/api/p/${PID}/today?view=approver`]: { status: 200, body: TODAY },
    [`/api/p/${PID}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`/api/p/${PID}/events/memory?limit=10`]: { status: 200, body: { events: [] } },
    [BASE]: { status: 200, body: DETAIL },
    [`${BASE}/history`]: { status: 200, body: HISTORY },
  });
});
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

/** The view `root` shows the value and nothing a `taxonomy` would add. */
function expectNoTaxonomy(root: HTMLElement): void {
  expect(within(root).getByText('US-1')).toBeTruthy();
  expect(within(root).queryByText('UI category:')).toBeNull();
  expect(root.textContent).not.toMatch(/Missing required references|may be incomplete/i);
}

describe('an element of a project with no used ui.yaml (task-111 AC-1)', () => {
  it('shows no category and no warning on the element page', async () => {
    renderApp(`/p/${PID}/e/${EID}`);
    const page = await screen.findByRole('region', { name: 'Password reset' });
    await within(page).findByText('A body.');
    expectNoTaxonomy(page);
  });

  it('shows no category and no warning in the side panel', async () => {
    renderApp(`/p/${PID}/today?panel=${EID}`);
    const panel = await screen.findByRole('dialog', { name: 'Password reset' });
    await within(panel).findByText('A body.');
    expectNoTaxonomy(panel);
  });
});
