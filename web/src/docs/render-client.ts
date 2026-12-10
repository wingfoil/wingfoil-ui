/**
 * The main thread's side of the render Worker (task-102, bug-058; design N-087): a body is parsed by
 * markdown-it off the main thread (`render.worker.ts`, `render-work.ts`), so a costly body within the
 * render budget no longer blocks the page.
 *
 * - {@link renderBound} stays first (task-088, AC-2): a body above 128 KiB or 2 000 lines is Source
 *   with the reason `size` or `lines`, and nothing is sent to the worker.
 * - The worker's answer is **not trusted**: its HTML and its summary are sanitised here by DOMPurify
 *   with the allow-list of step 1 (`sanitiseMarkdownHtml`; spec-012 §9, adr-002), and `finishDocument`
 *   runs its own DOMPurify pass last, as before the Worker.
 * - A body the worker counted above `RENDER_ELEMENT_LIMIT` is Source with the reason `elements`.
 * - No answer within {@link RENDER_TIME_LIMIT_MS}: Source with the reason `time`, the worker is
 *   terminated (its parse stops) and a new one is made for the next body. A worker that cannot start
 *   or fails is `time` too: a body is never a blank page.
 * - One worker, one body at a time, in the order asked: the time limit counts from the moment the
 *   body is sent, never while it waits behind another. An answer to no pending request — a late one of
 *   a terminated worker, a body no longer asked — is discarded.
 *
 * The time limit is the only clock (directive `determinism`): the tests inject the worker
 * ({@link createRenderClient}, {@link setRenderWorkerFactory}) and use fake timers.
 */
import { renderBound, sanitiseMarkdownHtml } from './render.js';
import type { RenderRequest, RenderResponse } from './render-work.js';

/** How long a body may take to be answered before it is shown as Source (task-102, N-087). */
export const RENDER_TIME_LIMIT_MS = 3000;

/** Why a body is shown as Source: a budget of task-088, or the Worker's time or element limit. */
export type SourceReason = 'lines' | 'size' | 'time' | 'elements';

/** A body rendered (sanitised HTML, and its summary when asked and found) or shown as Source. */
export type RenderOutcome =
  | { status: 'rendered'; html: string; summary?: string }
  | { status: 'source'; reason: SourceReason };

/** What the client needs of a worker (a `Worker`, or a fake in the tests). */
export interface RenderWorker {
  postMessage(message: RenderRequest): void;
  terminate(): void;
  onmessage: ((event: { data: RenderResponse }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}

/** Makes a worker; may throw (no worker can start). */
export type RenderWorkerFactory = () => RenderWorker;

/** How to render a body. */
export interface RenderOptions {
  /** HTML comments shown as text (`keep`) or left out (`drop`, an element's document). */
  comments: 'keep' | 'drop';
  /** Whether to give the summary (the first paragraph) too. */
  summary: boolean;
  /** Aborted: the body is no longer shown; its parse is dropped. */
  signal?: AbortSignal;
}

/** A client of one worker at a time. */
export interface RenderClient {
  render(source: string, options: RenderOptions): Promise<RenderOutcome>;
  /** Terminates the worker; pending bodies are answered `time`. */
  dispose(): void;
}

const TIME: RenderOutcome = { status: 'source', reason: 'time' };

interface Job {
  request: RenderRequest;
  resolve(outcome: RenderOutcome): void;
  signal: AbortSignal | undefined;
  onAbort(): void;
}

/** The outcome of a worker's answer: sanitised here (its output is not trusted). */
function outcomeOf(data: RenderResponse): RenderOutcome {
  if (data.status === 'source') return { status: 'source', reason: 'elements' };
  const outcome: RenderOutcome = { status: 'rendered', html: sanitiseMarkdownHtml(String(data.html)) };
  if (typeof data.summary === 'string') outcome.summary = sanitiseMarkdownHtml(data.summary);
  return outcome;
}

/** A client of the workers `makeWorker` makes (see the module's comment). */
export function createRenderClient(makeWorker: RenderWorkerFactory): RenderClient {
  let worker: RenderWorker | undefined;
  let current: Job | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const queue: Job[] = [];
  let nextId = 1;

  /** Terminate the worker: its parse stops and nothing it sends is heard. */
  function drop(): void {
    if (!worker) return;
    worker.onmessage = null;
    worker.onerror = null;
    worker.terminate();
    worker = undefined;
  }

  function settle(job: Job, outcome: RenderOutcome): void {
    job.signal?.removeEventListener('abort', job.onAbort);
    job.resolve(outcome);
  }

  /** Answer the current body and send the next one. */
  function finish(outcome: RenderOutcome): void {
    const job = current;
    current = undefined;
    clearTimeout(timer);
    timer = undefined;
    if (job) settle(job, outcome);
    pump();
  }

  /** The current body took too long or the worker failed: a new worker for the next one. */
  function fail(): void {
    drop();
    finish(TIME);
  }

  function start(): RenderWorker {
    const made = makeWorker();
    made.onmessage = (event) => {
      if (made !== worker || !current || event.data.id !== current.request.id) return;
      finish(outcomeOf(event.data));
    };
    made.onerror = () => {
      if (made !== worker) return;
      if (current) fail();
      else drop();
    };
    return made;
  }

  /** Send the next body when none is in the worker. */
  function pump(): void {
    while (!current && queue.length > 0) {
      const job = queue.shift()!;
      try {
        worker ??= start();
      } catch {
        settle(job, TIME);
        continue;
      }
      current = job;
      timer = setTimeout(fail, RENDER_TIME_LIMIT_MS);
      try {
        worker.postMessage(job.request);
      } catch {
        fail();
      }
    }
  }

  return {
    render(source, { comments, summary, signal }) {
      const bound = renderBound(source);
      if (!bound.within) return Promise.resolve({ status: 'source', reason: bound.reason });
      return new Promise<RenderOutcome>((resolve) => {
        const job: Job = {
          request: { id: nextId++, source, comments, summary },
          resolve,
          signal,
          onAbort: () => {
            if (current === job) fail();
            else {
              const at = queue.indexOf(job);
              if (at >= 0) queue.splice(at, 1);
              settle(job, TIME);
            }
          },
        };
        if (signal?.aborted) {
          resolve(TIME);
          return;
        }
        signal?.addEventListener('abort', job.onAbort);
        queue.push(job);
        pump();
      });
    },
    dispose() {
      drop();
      const pending = [...(current ? [current] : []), ...queue.splice(0)];
      current = undefined;
      clearTimeout(timer);
      timer = undefined;
      for (const job of pending) settle(job, TIME);
    },
  };
}

/** The console's worker: a module worker Vite builds under `assets/` (same origin, CSP unchanged). */
function moduleWorker(): RenderWorker {
  return new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' }) as unknown as RenderWorker;
}

let factory: RenderWorkerFactory = moduleWorker;
let shared: RenderClient | undefined;

/**
 * The factory of the views' worker; `undefined` restores the console's module worker. The shared
 * client is disposed: the next body starts a worker of the new factory (component tests, jsdom has no
 * `Worker`).
 */
export function setRenderWorkerFactory(next: RenderWorkerFactory | undefined): void {
  shared?.dispose();
  shared = undefined;
  factory = next ?? moduleWorker;
}

/** Render `source` through the views' shared client (one worker for the page). */
export function renderMarkdown(source: string, options: RenderOptions): Promise<RenderOutcome> {
  shared ??= createRenderClient(factory);
  return shared.render(source, options);
}
