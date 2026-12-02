// @vitest-environment jsdom
// task-088, N-052: a summary skipped by the budget says which limit the body crossed (UX §4.2).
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

function api(body: string): FakeApi {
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
    body,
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

const CASES = [
  ['lines', `An actual summary paragraph.\n\n${'x\n'.repeat(2500)}`, /more than 2,000 lines/],
  ['size', `An actual summary paragraph.\n\n${'x'.repeat(140_000)}`, /larger than 128 KiB/],
] as const;

it.each(
  CASES.flatMap(([reason, body, text]) => [
    ['page', reason, body, text] as const,
    ['side panel', reason, body, text] as const,
  ]),
)('the skipped summary names the limit crossed: %s, %s', async (view, _reason, body, text) => {
  stubApi(api(body));
  renderApp(view === 'page' ? `/p/${PID}/e/${EID}` : `/p/${PID}/directives?panel=${EID}`);
  const button = await screen.findByRole('button', { name: 'Open document' });
  const section = button.closest('section')!;
  expect(within(section).getByText(/The summary is not shown/).textContent).toMatch(text);
  expect(within(section).queryByText('No summary in the document.')).toBeNull();
});
