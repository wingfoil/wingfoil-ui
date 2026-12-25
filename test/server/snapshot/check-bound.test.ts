// task-121 AC-2 (design session 2, ruling N-161 (a), items 1–3 and 5; bug-065) — the check of a
// project's repository state (`ProjectSnapshot.check()`) is bounded like the reads of task-117: a
// check whose git read never settles is dropped at `readBoundMs`, logged with its `memo`, `kind` and
// `step`, and rejected with a `ReadStalledError`; the next `check()` and `view()` run again; a
// dropped check that settles late publishes nothing. Real kanban fixture copies and the pinned CLI;
// the stand-in is a runner that holds one git read (`HoldingRunner`) until released. Red-first: on
// the phase branch's head nothing bounds `runCheck()`, so each stalled check hangs and the test's
// own bound fails it.
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { GIT_READ_ARGS } from '../../../server/src/git/git.js';
import type { ProcessRequest, ProcessResult } from '../../../server/src/process/runner.js';
import type { Snapshots, SnapshotsOptions } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger, endsWith, outcome, within } from './stall.js';
import { AuditedRunner, auditedSnapshots } from './support.js';

/** Above every legitimate read of the fixture (task-117 D117-1, directive `determinism`). */
const BOUND_MS = 10_000;
/** The test's own bound on a check: far above `BOUND_MS`, below the test's timeout. */
const TEST_BOUND_MS = 45_000;
const TEST_MS = 120_000;
const STALLED = { name: 'ReadStalledError', message: 'read pending past its bound' };
const DROPPED = 'read pending past its bound: dropped';

type Git = 'status' | 'email' | 'remotes';

/** A runner that holds the git read whose arguments are `GIT_READ_ARGS[armed]`, until released. */
class HoldingRunner extends AuditedRunner {
  private armed: { args: readonly string[]; once: boolean } | undefined;
  private readonly held: (() => void)[] = [];
  /** Reads held so far. */
  hits = 0;

  hold(read: Git, options: { once?: boolean } = {}): void {
    this.armed = { args: GIT_READ_ARGS[read] as readonly string[], once: options.once ?? false };
  }

  override async run(request: ProcessRequest): Promise<ProcessResult> {
    const armed = this.armed;
    if (armed && endsWith(request.args, armed.args)) {
      if (armed.once) this.armed = undefined;
      this.hits += 1;
      await new Promise<void>((resolve) => this.held.push(resolve));
    }
    return super.run(request);
  }

  release(): void {
    this.armed = undefined;
    for (const resolve of this.held.splice(0)) resolve();
  }
}

let ws: TempWorkspace;
let root: string;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const holders: HoldingRunner[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-121-bound-');
  root = await realpath(ws.dir);
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(() => {
  for (const h of holders.splice(0)) h.release();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws?.dispose();
});

async function open(readFirst: boolean) {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  const runner = new HoldingRunner();
  holders.push(runner);
  const logger = capturingLogger();
  const options = { runner, logger, readBoundMs: BOUND_MS } as Partial<SnapshotsOptions>;
  const audited = auditedSnapshots(fx.env, options);
  registries.push(audited.snapshots);
  const snapshot = await audited.snapshots.open(`p${n}`, fx.dir);
  // The first state, read before anything is held.
  if (readFirst) await snapshot.view();
  return { fx, snapshot, runner, logger, events: audited.events };
}

const fresh = () => open(true);

const dropped = (logger: ReturnType<typeof capturingLogger>) => logger.warns.filter((w) => w.message === DROPPED);

describe('task-121 item 1 — a check that never settles is bounded, logged and dropped', { timeout: TEST_MS }, () => {
  it('check() rejects by the bound, logged with memo check, kind check and the step pending', async () => {
    const { snapshot, runner, logger } = await fresh();
    runner.hold('status');
    const result = await outcome(snapshot.check(), TEST_BOUND_MS, 'the stalled check');
    expect(result).toHaveProperty('error');
    expect((result as { error: unknown }).error).toMatchObject(STALLED);
    const entries = dropped(logger);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.object).toMatchObject({ memo: 'check', kind: 'check', step: 'status', boundMs: BOUND_MS });
  });

  it('the next check() and view() run again once the read answers', async () => {
    const { snapshot, runner } = await fresh();
    runner.hold('status', { once: true });
    await expect(within(snapshot.check(), TEST_BOUND_MS, 'the stalled check')).rejects.toMatchObject(STALLED);
    // `running` was cleared at the bound: this check starts fresh and settles (the hold was once).
    const next = await within(snapshot.check(), TEST_BOUND_MS, 'the check after the bound');
    const view = await within(snapshot.view(), TEST_BOUND_MS, 'the view after the bound');
    expect(view.state.key).toBe(next.key);
  });

  it('a check stalled before the first state: view() rejects by the bound, then answers', async () => {
    const { snapshot, runner } = await open(false);
    runner.hold('status', { once: true });
    await expect(within(snapshot.view(), TEST_BOUND_MS, 'the first view')).rejects.toMatchObject(STALLED);
    const view = await within(snapshot.view(), TEST_BOUND_MS, 'the view after the bound');
    expect(view.state.key).toBeTruthy();
  });
});

describe('task-121 item 2 — the entry names the step still pending', { timeout: TEST_MS }, () => {
  it.each<[Git]>([['status'], ['remotes']])('a stalled %s read is logged with that step', async (read) => {
    const { snapshot, runner, logger } = await fresh();
    runner.hold(read);
    const result = await outcome(snapshot.check(), TEST_BOUND_MS, `the check stalled on ${read}`);
    expect(runner.hits).toBeGreaterThan(0);
    expect((result as { error: unknown }).error).toMatchObject(STALLED);
    expect(dropped(logger)[0]!.object).toMatchObject({ memo: 'check', step: read });
  });
});

describe('task-121 item 3 — a dropped check that settles late publishes nothing', { timeout: TEST_MS }, () => {
  it('state() stays the newer check and no repo event is published for the late one', async () => {
    const { snapshot, runner, events } = await fresh();
    runner.hold('status', { once: true });
    await expect(within(snapshot.check(), TEST_BOUND_MS, 'the stalled check')).rejects.toMatchObject(STALLED);
    const newer = await within(snapshot.check(), TEST_BOUND_MS, 'the newer check');
    const before = events.length;
    runner.release();
    // Let the late run finish its remaining reads.
    await new Promise((resolve) => setTimeout(resolve, 2_000));
    expect(snapshot.current()).toBe(newer);
    expect(events.length).toBe(before);
  });
});

describe('task-121 item 5 — a check slower than the process timeout but under the bound is not cut', () => {
  it('a hold shorter than the bound ends with the state, nothing logged', { timeout: TEST_MS }, async () => {
    const { snapshot, runner, logger } = await fresh();
    runner.hold('status', { once: true });
    const check = snapshot.check();
    setTimeout(() => runner.release(), 1_500);
    const state = await within(check, TEST_BOUND_MS, 'the slow check');
    expect(state.key).toBeTruthy();
    expect(dropped(logger)).toEqual([]);
  });
});
