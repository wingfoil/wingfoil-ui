// @vitest-environment jsdom
// task-102 review: a retained render belongs to one project and document together.
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { setRenderWorkerFactory, type RenderWorker } from '../../../web/src/docs/render-client.js';
import type { RenderRequest, RenderResponse } from '../../../web/src/docs/render-work.js';
import { resetSession } from '../../../web/src/session/session.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const DOC = 'docs/guide.md';

class HeldWorker implements RenderWorker {
  sent: RenderRequest[] = [];
  onmessage: ((event: { data: RenderResponse }) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  postMessage(message: RenderRequest): void {
    this.sent.push(message);
  }
  terminate(): void {}
}

afterEach(() => {
  cleanup();
  stopEventStream();
  setRenderWorkerFactory(undefined);
  vi.unstubAllGlobals();
});

it('task-102 — does not show the previous project document while the same path in another project renders', async () => {
  resetSession();
  const worker = new HeldWorker();
  setRenderWorkerFactory(() => worker);
  const api: FakeApi = {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: {
        projects: ['p_first', 'p_second'].map((id) => ({
          id,
          name: id,
          path: `/${id}`,
          remote: null,
          availability: 'available',
        })),
      },
    },
  };
  for (const [pid, content] of [
    ['p_first', 'First project document.'],
    ['p_second', 'Second project document.'],
  ] as const) {
    api[`/api/p/${pid}/docs`] = {
      status: 200,
      body: { roots: ['docs'], documents: [{ path: DOC, label: DOC }] },
    };
    api[`/api/p/${pid}/files/content?path=${encodeURIComponent(DOC)}`] = {
      status: 200,
      body: { path: DOC, label: DOC, size: content.length, content },
    };
  }
  stubApi(api);
  const { router } = renderApp(`/p/p_first/docs/${DOC}`);
  await waitFor(() => expect(worker.sent).toHaveLength(1));
  await act(async () => {
    worker.onmessage?.({
      data: { id: worker.sent[0]!.id, status: 'rendered', html: '<p>First project document.</p>', elements: 1 },
    });
  });
  await screen.findByText('First project document.');

  await act(async () => {
    await router.navigate({ href: `/p/p_second/docs/${DOC}` });
  });
  await waitFor(() => expect(worker.sent).toHaveLength(2));
  expect(router.state.location.pathname).toBe(`/p/p_second/docs/${DOC}`);
  expect(worker.sent[1]!.source).toBe('Second project document.');
  expect(screen.queryByText('First project document.')).toBeNull();
  expect(screen.getByText('Rendering the document…').closest('[role="status"]')).not.toBeNull();
});
