/**
 * The render Worker (task-102, bug-058; design N-087): a module worker Vite builds under `assets/`,
 * served from the console's own origin (`script-src 'self'` covers it: `worker-src` falls back to it,
 * W3C CSP Level 3). It answers each body posted by `render-client.ts` with {@link renderInWorker}:
 * no DOM, no request; its HTML is sanitised on the main thread.
 */
import { renderInWorker, type RenderRequest } from './render-work.js';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<RenderRequest>) => void) | null;
  postMessage(message: unknown): void;
};

scope.onmessage = (event) => {
  scope.postMessage(renderInWorker(event.data));
};
