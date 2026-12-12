// @vitest-environment jsdom
// task-102 (bug-058), red — plan rows #2 and #6: the main thread's side of the render Worker
// (design N-087), with the worker injected (a fake answering, failing or never answering) and fake
// timers, so the time limit is the only clock and no real time passes (directive `determinism`).
//
// `createRenderClient(makeWorker)` in `web/src/docs/render-client.ts`:
// - `renderBound` stays first (AC-2): a body above 128 KiB or 2 000 lines is Source with `size` or
//   `lines` and nothing is sent to the worker;
// - a worker answer is sanitised on the main thread (DOMPurify, spec-012 §9: the worker's output is
//   not trusted), the summary too;
// - no answer within `RENDER_TIME_LIMIT_MS` → Source with the reason `time`, the worker terminated
//   and a new one made for the next request; a worker that cannot start or fails → `time`;
// - an answer to no pending request (a body no longer shown, a terminated worker) is discarded.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createRenderClient,
  RENDER_TIME_LIMIT_MS,
  type RenderOutcome,
  type RenderWorker,
} from '../../../web/src/docs/render-client.js';
import type { RenderRequest, RenderResponse } from '../../../web/src/docs/render-work.js';

/** A fake worker: records what it is sent, answers when the test says so. */
class FakeWorker implements RenderWorker {
  sent: RenderRequest[] = [];
  terminated = false;
  onmessage: ((event: { data: RenderResponse }) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  postMessage(message: RenderRequest): void {
    this.sent.push(message);
  }
  terminate(): void {
    this.terminated = true;
  }
  answer(data: RenderResponse): void {
    this.onmessage?.({ data });
  }
  fail(): void {
    this.onerror?.(new Event('error'));
  }
}

/** A factory that makes fake workers and keeps them. */
function factory() {
  const workers: FakeWorker[] = [];
  const make = vi.fn(() => {
    const w = new FakeWorker();
    workers.push(w);
    return w;
  });
  return { workers, make };
}

/** The outcome of `promise` if it settled by now, else `'pending'`. */
async function settled(promise: Promise<RenderOutcome>): Promise<RenderOutcome | 'pending'> {
  let out: RenderOutcome | 'pending' = 'pending';
  void promise.then((o) => (out = o));
  await Promise.resolve();
  await Promise.resolve();
  return out;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('the render client: answers (task-102)', () => {
  it('sends the body with the configuration asked and returns the sanitised HTML', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('# Doc', { comments: 'keep', summary: false });
    const worker = workers[0]!;
    expect(worker.sent).toHaveLength(1);
    expect(worker.sent[0]).toMatchObject({ source: '# Doc', comments: 'keep', summary: false });
    worker.answer({ id: worker.sent[0]!.id, status: 'rendered', html: '<h1>Doc</h1>\n', elements: 1 });
    expect(await pending).toEqual({ status: 'rendered', html: '<h1>Doc</h1>\n' });
    client.dispose();
  });

  it('sanitises what the worker sends, the document and the summary (spec-012 §9)', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('body', { comments: 'drop', summary: true });
    const worker = workers[0]!;
    const hostile = '<p>ok</p><script>x()</script><p onclick="x()">c</p><a href="javascript:alert(1)">j</a>';
    worker.answer({ id: worker.sent[0]!.id, status: 'rendered', html: hostile, summary: hostile, elements: 4 });
    const outcome = await pending;
    expect(outcome.status).toBe('rendered');
    if (outcome.status !== 'rendered') return;
    for (const html of [outcome.html, outcome.summary ?? '']) {
      expect(html).toContain('<p>ok</p>');
      expect(html).not.toContain('<script');
      expect(html).not.toContain('onclick');
      expect(html).not.toContain('javascript:');
    }
    client.dispose();
  });

  it('gives no summary when the worker found none', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('# Only a heading', { comments: 'drop', summary: true });
    workers[0]!.answer({ id: workers[0]!.sent[0]!.id, status: 'rendered', html: '<h1>Only a heading</h1>', elements: 1 });
    const outcome = await pending;
    expect(outcome.status === 'rendered' && outcome.summary).toBeFalsy();
    client.dispose();
  });

  it('shows Source with the reason "elements" when the worker counted too many', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('*a*a', { comments: 'keep', summary: false });
    workers[0]!.answer({ id: workers[0]!.sent[0]!.id, status: 'source', reason: 'elements', elements: 99_999 });
    expect(await pending).toEqual({ status: 'source', reason: 'elements' });
    client.dispose();
  });

  it('uses one worker for successive requests', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    for (const source of ['a', 'b']) {
      const pending = client.render(source, { comments: 'keep', summary: false });
      const worker = workers[0]!;
      const request = worker.sent.at(-1)!;
      worker.answer({ id: request.id, status: 'rendered', html: `<p>${source}</p>`, elements: 1 });
      expect(await pending).toEqual({ status: 'rendered', html: `<p>${source}</p>` });
    }
    expect(make).toHaveBeenCalledTimes(1);
    client.dispose();
  });

  it('discards an answer to no pending request', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('current', { comments: 'keep', summary: false });
    const worker = workers[0]!;
    worker.answer({ id: worker.sent[0]!.id + 1000, status: 'rendered', html: '<p>stale</p>', elements: 1 });
    expect(await settled(pending)).toBe('pending');
    worker.answer({ id: worker.sent[0]!.id, status: 'rendered', html: '<p>current</p>', elements: 1 });
    expect(await pending).toEqual({ status: 'rendered', html: '<p>current</p>' });
    client.dispose();
  });
});

describe('the render client: the time limit and failures (task-102)', () => {
  it('is 3 seconds', () => {
    expect(RENDER_TIME_LIMIT_MS).toBe(3_000);
  });

  it('waits up to the limit, then shows Source with "time", terminates the worker and makes a new one', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('slow', { comments: 'keep', summary: false });
    await vi.advanceTimersByTimeAsync(RENDER_TIME_LIMIT_MS - 1);
    expect(await settled(pending)).toBe('pending');
    expect(workers[0]!.terminated).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toEqual({ status: 'source', reason: 'time' });
    expect(workers[0]!.terminated).toBe(true);

    // A late answer of the terminated worker changes nothing; the next request has a new worker.
    workers[0]!.answer({ id: workers[0]!.sent[0]!.id, status: 'rendered', html: '<p>late</p>', elements: 1 });
    const next = client.render('fast', { comments: 'keep', summary: false });
    expect(make).toHaveBeenCalledTimes(2);
    const fresh = workers[1]!;
    fresh.answer({ id: fresh.sent[0]!.id, status: 'rendered', html: '<p>fast</p>', elements: 1 });
    expect(await next).toEqual({ status: 'rendered', html: '<p>fast</p>' });
    client.dispose();
  });

  it('shows Source with "time" when the worker fails, and makes a new one for the next request', async () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    const pending = client.render('body', { comments: 'keep', summary: false });
    workers[0]!.fail();
    expect(await pending).toEqual({ status: 'source', reason: 'time' });
    const next = client.render('again', { comments: 'keep', summary: false });
    expect(make).toHaveBeenCalledTimes(2);
    workers[1]!.answer({ id: workers[1]!.sent[0]!.id, status: 'rendered', html: '<p>again</p>', elements: 1 });
    expect(await next).toEqual({ status: 'rendered', html: '<p>again</p>' });
    client.dispose();
  });

  it('shows Source with "time" when no worker can start, never a blank page', async () => {
    const client = createRenderClient(() => {
      throw new Error('Worker is not available');
    });
    expect(await client.render('body', { comments: 'keep', summary: false })).toEqual({
      status: 'source',
      reason: 'time',
    });
    client.dispose();
  });

  it('terminates its worker when disposed', () => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    void client.render('body', { comments: 'keep', summary: false });
    client.dispose();
    expect(workers[0]!.terminated).toBe(true);
  });
});

describe('the render client: the budget stays first (task-102 AC-2, task-088)', () => {
  it.each([
    ['lines', 'x\n'.repeat(2001)],
    ['size', 'a'.repeat(128 * 1024 + 1)],
  ] as const)('a body above the budget is Source with "%s" and is never sent', async (reason, source) => {
    const { workers, make } = factory();
    const client = createRenderClient(make);
    expect(await client.render(source, { comments: 'keep', summary: false })).toEqual({ status: 'source', reason });
    expect(workers.flatMap((w) => w.sent)).toEqual([]);
    client.dispose();
  });
});
