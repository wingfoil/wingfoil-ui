// @vitest-environment jsdom
// task-088 review round 3: skipped parsing must not claim the document contains no summary.
import type { ElementDetail, MemoryHistory } from '@wingfoil-ui/contracts';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const EID = 'dl-002-x';
const PATH = 'docs/04_memory/dls/dl-002-x.md';
const TITLE = 'Bounded document';
const API = `/api/p/${PID}`;

function api(): FakeApi {
  const detail: ElementDetail = {
    element: {
      path: PATH,
      id: EID,
      title: TITLE,
      type: 'decision-log',
      status: 'in-discussion',
      tags: [],
      localChanges: false,
    },
    frontmatter: { id: EID, type: 'decision-log', title: TITLE, status: 'in-discussion' },
    body: `An actual summary paragraph.\n\n${'> # h\nlazy\n'.repeat(5000)}`,
    states: { sequence: ['draft', 'in-discussion', 'ready'], gates: {} },
  };
  const history: MemoryHistory = { id: EID, path: PATH, entries: [] };
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'custom', path: '/x', remote: null, availability: 'available' }] },
    },
    [API]: { status: 200, body: header({ kind: 'no-identity' }) },
    [`${API}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`${API}/elements/${EID}`]: { status: 200, body: detail },
    [`${API}/elements/${EID}/history`]: { status: 200, body: history },
  };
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

it.each(['page', 'side panel'])(
  'does not assert absence when the summary is skipped in the %s (UX §4.2)',
  async (view) => {
    stubApi(api());
    renderApp(view === 'page' ? `/p/${PID}/e/${EID}` : `/p/${PID}/directives?panel=${EID}`);
    const button = await screen.findByRole('button', { name: 'Open document' });
    const section = button.closest('section')!;
    expect(within(section).queryByText('No summary in the document.')).toBeNull();
  },
);
