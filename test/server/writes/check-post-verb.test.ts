// task-121 review rework (N-161 item 4, the checks after the verb): a write whose check *after* the
// CLI verb never settles releases the repository's write lock at the read bound and reports the
// verb's result as before; the verb ran once, and the next write of the lock key is not queued
// behind the stalled check. Real kanban copy, pinned CLI; the runner holds the git status reads
// from the moment the `memory approve` verb has finished.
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

const BOUND_MS = 2_000;
const TEST_BOUND_MS = 45_000;
const TEST_MS = 120_000;
const approves = (runner: AuditedRunner) => runner.wingfoilCommands().filter((c) => c.startsWith('memory approve'));

/** Holds the git status reads once the first `memory approve` has run, until `release()`. */
class AfterVerbRunner extends AuditedRunner {
  private holding = false;
  private readonly held: (() => void)[] = [];

  override async run(request: ProcessRequest): Promise<ProcessResult> {
    if (this.holding && endsWith(request.args, GIT_READ_ARGS.status)) {
      await new Promise<void>((resolve) => this.held.push(resolve));
    }
    const result = await super.run(request);
    if (approves(this).length > 0) this.holding = true;
    return result;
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
const live: { snapshots: Snapshots; runner: AfterVerbRunner }[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-121-postverb-');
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
  const runner = new AfterVerbRunner();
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
  const entry = { id: `p${n}`, path: fx.dir, name: fx.name, remote: '', addedAt: '2026-10-14T08:00:00Z', roleView: '' };
  const snapshot = await snapshots.open(entry.id, entry.path);
  await snapshot.view();
  return { writes, entry, runner };
}

const request = (pid: string) =>
  ({ pid, eid: 'task-001-login-form', verb: 'approve', expectedStatus: 'pending', reason: 'ok' }) as const;
const log = { warn: () => undefined, error: () => undefined, info: () => undefined } as never;

describe(
  'task-121 item 4 — a write whose check after the verb is dropped releases the lock',
  { timeout: TEST_MS },
  () => {
    it('the verb ran once, the write answers, and the next write of the lock key is not queued', async () => {
      const { writes, entry, runner } = await fresh();
      const first = await outcome(writes.write(entry, request(entry.id), log), TEST_BOUND_MS, 'the write');
      expect(first, 'the write answers though its check after the verb stalls').toHaveProperty('value');
      expect(approves(runner)).toHaveLength(1);
      runner.release();
      const second = await within(writes.write(entry, request(entry.id), log), TEST_BOUND_MS, 'the next write');
      expect(second.status).toBeLessThan(500);
    });
  },
);
