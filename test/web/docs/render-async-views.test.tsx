// @vitest-environment jsdom
// task-102 (bug-058), red — plan rows #4 and #5: the views render through the Worker (design
// N-087), at component level on the whole application with a stubbed API and an injected worker
// (`setRenderWorkerFactory` of `web/src/docs/render-client.ts`): the Documentation view, a
// directive's page, an element's summary and document on its page and in the side panel.
//
// - While the worker parses, each view shows a loading status (`role="status"`): the documents
//   `docs.render.loading`, the summary `element.summary.loading` (row #5).
// - Two new reasons for Source, each with one catalogue string naming its limit (row #4): `time`
//   (no answer within `RENDER_TIME_LIMIT_MS`, or a worker that fails) and `elements` (more than
//   `RENDER_ELEMENT_LIMIT` elements): `docs.bound.notice.time`, `docs.bound.notice.elements`,
//   `element.summary.skipped.time`, `element.summary.skipped.elements`.
import type { ElementDetail, MemoryHistory } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { RENDER_TIME_LIMIT_MS, setRenderWorkerFactory, type RenderWorker } from '../../../web/src/docs/render-client.js';
import { RENDER_ELEMENT_LIMIT, type RenderRequest, type RenderResponse } from '../../../web/src/docs/render-work.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };
import { resetSession } from '../../../web/src/session/session.js';
import { BASE, BO, D_DEV, DIRECTIVES, header, PID, projectApi } from '../dna/data.js';
import { renderApp, stubApi, type FakeApi } from '../shell/render.js';

type Behaviour = 'never' | 'elements' | 'fail';

/** A worker that never answers, answers `elements`, or fails, on every request. */
class ScriptedWorker implements RenderWorker {
  onmessage: ((event: { data: RenderResponse }) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  constructor(private readonly behaviour: Behaviour) {}
  postMessage(message: RenderRequest): void {
    if (this.behaviour === 'never') return;
    queueMicrotask(() => {
      if (this.behaviour === 'fail') this.onerror?.(new Event('error'));
      else this.onmessage?.({ data: { id: message.id, status: 'source', reason: 'elements', elements: 99_999 } });
    });
  }
  terminate(): void {}
}

function useWorker(behaviour: Behaviour): void {
  setRenderWorkerFactory(() => new ScriptedWorker(behaviour));
}

const SECONDS = String(RENDER_TIME_LIMIT_MS / 1000);
const ELEMENTS = RENDER_ELEMENT_LIMIT.toLocaleString('en');

/** What the notice and the skipped summary name for each reason. */
const LIMIT_TEXT: Record<'elements' | 'fail', string> = { elements: ELEMENTS, fail: SECONDS };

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
  setRenderWorkerFactory(undefined);
});

describe('the catalogue (task-102)', () => {
  it('has one string for each new reason, for the notice and the skipped summary, and the loading status', () => {
    for (const reason of ['time', 'elements']) {
      expect(en).toHaveProperty([`docs.bound.notice.${reason}`]);
      expect(en).toHaveProperty([`element.summary.skipped.${reason}`]);
    }
    expect(en).toHaveProperty(['docs.render.loading']);
    expect(en).toHaveProperty(['element.summary.loading']);
  });
});

/** The notice of a body shown as Source: a status that names its limit and no other. */
async function expectNotice(behaviour: 'elements' | 'fail'): Promise<void> {
  const notice = await screen.findByText(/shown as source/);
  expect(notice.getAttribute('role')).toBe('status');
  expect(notice.textContent).toContain(LIMIT_TEXT[behaviour]);
  expect(notice.textContent).not.toContain('KiB');
  expect(notice.textContent).not.toMatch(/more than [\d,]+ lines/);
}

// --- Documentation --------------------------------------------------------------------------------

const DOC = 'docs/guide.md';
const DOC_TEXT = '# Guide\n\nSome text.';
const DOC_API: FakeApi = {
  ...projectApi(),
  '/api/projects': {
    status: 200,
    body: { projects: [{ id: PID, name: 'custom', path: '/x', remote: null, availability: 'available' }] },
  },
  [`${BASE}/docs`]: { status: 200, body: { roots: ['docs'], documents: [{ path: DOC, label: DOC }] } },
  [`${BASE}/files/content?path=${encodeURIComponent(DOC)}`]: {
    status: 200,
    body: { path: DOC, label: DOC, size: DOC_TEXT.length, content: DOC_TEXT },
  },
};

describe('the Documentation view through the worker (task-102)', () => {
  it('shows a loading status while the worker parses, and no article', async () => {
    useWorker('never');
    stubApi(DOC_API);
    renderApp(`/p/${PID}/docs/${DOC}`);
    const status = await screen.findByText(en['docs.render.loading']);
    expect(status.closest('[role="status"]')).not.toBeNull();
    expect(screen.queryByRole('article', { name: DOC })).toBeNull();
  });

  it.each(['elements', 'fail'] as const)('shows the body as Source under its notice: %s', async (behaviour) => {
    useWorker(behaviour);
    stubApi(DOC_API);
    renderApp(`/p/${PID}/docs/${DOC}`);
    await expectNotice(behaviour);
    expect((await screen.findByRole('region', { name: DOC })).textContent).toBe(DOC_TEXT);
    expect(screen.queryByRole('article', { name: DOC })).toBeNull();
  });
});

// --- A directive's page ---------------------------------------------------------------------------

const DIRECTIVE_API = projectApi({
  [BASE]: { status: 200, body: header(BO, 'r-dev') },
  [`${BASE}/directives`]: { status: 200, body: DIRECTIVES },
  [`${BASE}/directives/d-dev`]: { status: 200, body: D_DEV },
});

describe("a directive's page through the worker (task-102)", () => {
  it('shows a loading status while the worker parses', async () => {
    useWorker('never');
    stubApi(DIRECTIVE_API);
    renderApp(`/p/${PID}/directives/d-dev`);
    const status = await screen.findByText(en['docs.render.loading']);
    expect(status.closest('[role="status"]')).not.toBeNull();
    expect(screen.queryByRole('article')).toBeNull();
  });

  it.each(['elements', 'fail'] as const)('shows the body as Source under its notice: %s', async (behaviour) => {
    useWorker(behaviour);
    stubApi(DIRECTIVE_API);
    renderApp(`/p/${PID}/directives/d-dev`);
    await expectNotice(behaviour);
    expect(screen.queryByRole('article')).toBeNull();
  });
});

// --- An element: summary and document, page and side panel ---------------------------------------

const EID = 'dl-002-x';
const PATH = 'docs/04_memory/dls/dl-002-x.md';
const TITLE = 'Worker document';
const BODY = 'An actual summary paragraph.\n\n## Part\n\nMore text.';

function elementApi(): FakeApi {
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
    body: BODY,
    states: { sequence: ['draft', 'in-discussion', 'ready'], gates: {} },
  };
  const history: MemoryHistory = { id: EID, path: PATH, entries: [] };
  return {
    ...projectApi(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'custom', path: '/x', remote: null, availability: 'available' }] },
    },
    [BASE]: { status: 200, body: header({ kind: 'no-identity' }) },
    [`${BASE}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`${BASE}/elements/${EID}`]: { status: 200, body: detail },
    [`${BASE}/elements/${EID}/history`]: { status: 200, body: history },
  };
}

const VIEWS = [
  ['page', `/p/${PID}/e/${EID}`],
  ['side panel', `/p/${PID}/directives?panel=${EID}`],
] as const;

/** The element's section holding *Open document*. */
async function elementSection(): Promise<HTMLElement> {
  const button = await screen.findByRole('button', { name: 'Open document' });
  return button.closest('section')!;
}

describe("an element's summary and document through the worker (task-102)", () => {
  it.each(VIEWS)('%s: the summary shows a loading status while the worker parses', async (_view, url) => {
    useWorker('never');
    stubApi(elementApi());
    renderApp(url);
    const section = await elementSection();
    const status = await within(section).findByText(en['element.summary.loading']);
    expect(status.closest('[role="status"]')).not.toBeNull();
    expect(within(section).queryByText('An actual summary paragraph.')).toBeNull();
    expect(within(section).queryByText('No summary in the document.')).toBeNull();
  });

  it.each(VIEWS)('%s: the document dialog shows a loading status while the worker parses', async (_view, url) => {
    useWorker('never');
    stubApi(elementApi());
    renderApp(url);
    await userEvent.click(await screen.findByRole('button', { name: 'Open document' }));
    const dialog = await screen.findByRole('dialog', { name: TITLE });
    const status = await within(dialog).findByText(en['docs.render.loading']);
    expect(status.closest('[role="status"]')).not.toBeNull();
  });

  it.each(VIEWS.flatMap(([view, url]) => (['elements', 'fail'] as const).map((b) => [view, url, b] as const)))(
    '%s: the skipped summary and the document name the reason: %s, %s',
    async (_view, url, behaviour) => {
      useWorker(behaviour);
      stubApi(elementApi());
      renderApp(url);
      const section = await elementSection();
      const skipped = await within(section).findByText(/The summary is not shown/);
      expect(skipped.textContent).toContain(LIMIT_TEXT[behaviour]);
      expect(skipped.textContent).not.toContain('KiB');
      expect(within(section).queryByText('No summary in the document.')).toBeNull();

      await userEvent.click(within(section).getByRole('button', { name: 'Open document' }));
      const dialog = await screen.findByRole('dialog', { name: TITLE });
      const notice = await within(dialog).findByText(/shown as source/);
      expect(notice.getAttribute('role')).toBe('status');
      expect(notice.textContent).toContain(LIMIT_TEXT[behaviour]);
      await waitFor(() =>
        expect(within(dialog).getByRole('radio', { name: 'Rendered' }).hasAttribute('disabled')).toBe(true),
      );
      expect(within(dialog).getByRole('region', { name: 'Source' }).textContent).toBe(BODY);
    },
  );
});
