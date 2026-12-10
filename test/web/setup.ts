/**
 * Vitest setup of every test file (`vitest.config.ts` `setupFiles`). In the jsdom component tests
 * (`test/web/`), Testing Library's async queries (`findBy…`, `waitFor`) wait up to 10 s instead of
 * 1 s: the first render of a file under external load took longer than 1 s (bug-004, task-018's
 * "shows the element…"). A wrong value still fails, only later.
 *
 * jsdom has no `Worker`: the views' render Worker (task-102, `web/src/docs/render-client.ts`) is
 * replaced by an in-process one that answers each body with the Worker's own handler
 * (`renderInWorker`) on a microtask, so the views render as in the browser, asynchronously. A test
 * that needs another worker sets its own (`setRenderWorkerFactory`).
 */
if (typeof document !== 'undefined') {
  const { configure } = await import('@testing-library/react');
  configure({ asyncUtilTimeout: 10_000 });

  const { setRenderWorkerFactory } = await import('../../web/src/docs/render-client.js');
  const { renderInWorker } = await import('../../web/src/docs/render-work.js');
  type Client = import('../../web/src/docs/render-client.js').RenderWorker;
  setRenderWorkerFactory(() => {
    const worker: Client = {
      onmessage: null,
      onerror: null,
      postMessage(message) {
        queueMicrotask(() => worker.onmessage?.({ data: renderInWorker(message) }));
      },
      terminate() {
        worker.onmessage = null;
      },
    };
    return worker;
  });
}
