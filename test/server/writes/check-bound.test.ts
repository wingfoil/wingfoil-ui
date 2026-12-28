// task-121 AC-2 (design session 2, item 4) — a write whose check never settles does not hold the
// repository's write lock for good: the check *before* the verb is dropped at the read bound, the
// write is refused as a stalled read before any `wingfoil memory` verb spawns, and the next write of
// the lock key runs. Real kanban copy, pinned CLI, a runner holding the git status reads until
// released. Red-first: on the phase branch's head the lock is held by the unbounded check, so the
// first write never answers (the test's own bound fails it).
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { InProcessEventBus } from '../../../server/src/events/bus.js';
import { GIT_READ_ARGS } from '../../../server/src/git/git.js';
import type { ProcessRequest, ProcessResult } from '../../../server/src/process/runner.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { GovernedWrites } from '../../../server/src/writes/governed.js';
import { buildFixture, copyFixture, memberByName, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger, endsWith, outcome, within } from '../snapshot/stall.js';
import { AuditedRunner } from '../snapshot/support.js';

const BOUND_MS = 10_000;
const TEST_BOUND_MS = 45_000;
const TEST_MS = 120_000;

/** Holds the git status reads (all of them) from `hold()` until `release()`. */
class HoldingRunner extends AuditedRunner {
  private holding = false;
  private readonly held: (() => void)[] = [];

  hold(): void {
    this.holding = true;
  }

  override async run(request: ProcessRequest): Promise<ProcessResult> {
    if (this.holding && endsWith(request.args, GIT_READ_ARGS.status)) {
      await new Promise<void>((resolve) => this.held.push(resolve));
    }
    return super.run(request);
  }

  release(): void {
    this.holding = false;
    for (const resolve of this.held.splice(0)) resolve();
  }
}

let ws: TempWorkspace;
let template: Fixture;
let root: string;
let n = 0;
const live: { snapshots: Snapshots; runner: HoldingRunner }[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-121-writes-');
  root = await realpath(ws.dir);
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(() => {
  for (const l of live) l.runner.release();
});

afterAll(async () => {
  for (const l of live) await l.snapshots.closeAll();
  await ws?.dispose();
});

async function fresh() {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  await git(fx.dir, ['config', 'user.email', memberByName('Morgan').email], fx.env);
  const runner = new HoldingRunner();
  const bus = new InProcessEventBus();
  const snapshots = new Snapshots({
    runner,
    bus,
    env: fx.env,
    watch: false,
    fallbackMs: 0,
    logger: capturingLogger(),
    readBoundMs: BOUND_MS,
  });
  live.push({ snapshots, runner });
  const writes = new GovernedWrites({
    store: undefined as never,
    snapshots,
    writeLock: new InProcessWriteLock(),
    bus,
  });
  const entry = {
    id: `p${n}`,
    path: fx.dir,
    name: fx.name,
    remote: '',
    addedAt: '2026-10-14T08:00:00Z',
    roleView: '',
  };
  const snapshot = await snapshots.open(entry.id, entry.path);
  await snapshot.view();
  return { writes, entry, runner };
}

const request = (pid: string) =>
  ({ pid, eid: 'task-001-login-form', verb: 'approve', expectedStatus: 'pending', reason: 'ok' }) as const;
const log = { warn: () => undefined, error: () => undefined, info: () => undefined } as never;

describe('task-121 item 4 — a write whose pre-verb check is dropped releases the lock', { timeout: TEST_MS }, () => {
  it('the write is refused as a stalled read, no memory verb spawns, the next write runs', async () => {
    const { writes, entry, runner } = await fresh();
    runner.hold();
    const first = await outcome(writes.write(entry, request(entry.id), log), TEST_BOUND_MS, 'the stalled write');
    expect(first).toHaveProperty('error');
    expect((first as { error: unknown }).error).toMatchObject({ name: 'ReadStalledError' });
    expect(runner.wingfoilCommands().filter((c) => c.startsWith('memory approve'))).toEqual([]);
    runner.release();
    // The lock key is free: the next write of the repository is not queued behind the first.
    const second = await within(writes.write(entry, request(entry.id), log), TEST_BOUND_MS, 'the next write');
    expect(second.status).toBeLessThan(500);
  });
});
