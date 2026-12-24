// task-121 review rework (N-161 item 1, the watcher): the set-up of the file watcher at a project's
// opening is bounded. A watcher whose `started` never settles lets `open()` go on past the read
// bound — logged with `step: 'watcher'`, the project answering — and one that settles late changes
// nothing. A stand-in watcher released by the test; the bound is short, nothing else is waited on.
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InProcessEventBus } from '../../../server/src/events/bus.js';
import { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger, within } from './stall.js';
import { AuditedRunner } from './support.js';

const BOUND_MS = 1_000;
const TEST_BOUND_MS = 45_000;
const DROPPED = 'read pending past its bound: dropped';

let ws: TempWorkspace;
let template: Fixture;
let root: string;
let n = 0;
const registries: Snapshots[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-121-watcher-');
  root = await realpath(ws.dir);
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws?.dispose();
});

async function registry(started: Promise<void>) {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  const logger = capturingLogger();
  let closed = 0;
  const snapshots = new Snapshots({
    runner: new AuditedRunner(),
    bus: new InProcessEventBus(),
    env: fx.env,
    logger,
    fallbackMs: 0,
    readBoundMs: BOUND_MS,
    watchRepository: () => ({ started, close: () => void (closed += 1) }),
  });
  registries.push(snapshots);
  return { fx, snapshots, logger, closed: () => closed };
}

describe('task-121 — the watcher set-up is bounded', { timeout: 120_000 }, () => {
  it('open() goes on past the bound, logged with step watcher, and the project answers', async () => {
    const { fx, snapshots, logger } = await registry(new Promise<void>(() => undefined));
    const snapshot = await within(snapshots.open('w1', fx.dir), TEST_BOUND_MS, 'open with a watcher that never starts');
    const entries = logger.warns.filter((w) => w.message === DROPPED);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.object).toMatchObject({ memo: 'watcher', kind: 'watcher', step: 'watcher', boundMs: BOUND_MS });
    const view = await within(snapshot.view(), TEST_BOUND_MS, 'the view after the bound');
    expect(view.state.key).toBeTruthy();
    // Recovery: a later open of the same project is the same snapshot, not a second set-up.
    expect(await within(snapshots.open('w1', fx.dir), TEST_BOUND_MS, 'the second open')).toBe(snapshot);
  });

  it('a watcher that starts late changes nothing: no second entry, the check still answers', async () => {
    let start!: () => void;
    const started = new Promise<void>((resolve) => (start = resolve));
    const { fx, snapshots, logger } = await registry(started);
    const snapshot = await within(snapshots.open('w2', fx.dir), TEST_BOUND_MS, 'open');
    start();
    await new Promise((resolve) => setImmediate(resolve));
    const state = await within(snapshot.check(), TEST_BOUND_MS, 'a check after the late start');
    expect(state.key).toBeTruthy();
    expect(logger.warns.filter((w) => w.message === DROPPED)).toHaveLength(1);
  });

  it('a watcher that starts within the bound logs nothing', async () => {
    const { fx, snapshots, logger } = await registry(Promise.resolve());
    await within(snapshots.open('w3', fx.dir), TEST_BOUND_MS, 'open');
    expect(logger.warns.filter((w) => w.message === DROPPED)).toEqual([]);
  });
});
