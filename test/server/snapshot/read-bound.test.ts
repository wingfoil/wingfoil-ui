// task-117 AC-1, AC-2 (bug-064; D117-1 … D117-4) — a read of a project's state that never settles
// is bounded: past `readBoundMs` it is logged with its memo name, kind and state key, dropped from
// the memo, and its callers answered with a `ReadStalledError`; the next request reads again. On
// copies of the kanban fixture with the pinned CLI, no watcher, a read port that holds one file's
// reads until released (`StallingFs`), a bound of 10 s (above every legitimate read, D117-1). Each
// read is awaited under the test's own bound, so a read that hangs fails the test instead of its
// timeout.
import { readFile, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Snapshots, SnapshotsOptions } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger, outcome, StallingFs, within } from './stall.js';
import { auditedSnapshots } from './support.js';

/**
 * The bound of the tests' snapshots (the option D117-1 adds; the launcher sets none). Like
 * `READ_BOUND_MS`, it sits above every legitimate read of the fixture — a cold `memory search`, the
 * discovery, the CLI reads behind the header take longer than 500 ms on a loaded machine — so only
 * the read `StallingFs` holds meets it (D117-1, directive `determinism`).
 */
const BOUND_MS = 10_000;
/** The test's own bound on a read: far above `BOUND_MS`, below the test's timeout. */
const TEST_BOUND_MS = 45_000;
/** Each test waits on at most one bound at a time, plus its cold reads. */
const TEST_MS = 120_000;
const STALLED = { name: 'ReadStalledError', message: 'read pending past its bound' };
const DROPPED = 'read pending past its bound: dropped';

let ws: TempWorkspace;
let root: string;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const stallers: StallingFs[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-117-bound-');
  root = await realpath(ws.dir);
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(() => {
  for (const s of stallers.splice(0)) s.release();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws?.dispose();
});

async function fresh() {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  const staller = new StallingFs();
  stallers.push(staller);
  const logger = capturingLogger();
  // `readBoundMs` is the test option of D117-1, passed through `Snapshots.open`.
  const options = { fs: staller.fs, logger, readBoundMs: BOUND_MS } as Partial<SnapshotsOptions>;
  const audited = auditedSnapshots(fx.env, options);
  registries.push(audited.snapshots);
  const pid = `p${n}`;
  const snapshot = await audited.snapshots.open(pid, fx.dir);
  return { fx, pid, snapshot, staller, logger, ...audited };
}

/** The bound's log entries. */
const dropped = (logger: ReturnType<typeof capturingLogger>) => logger.warns.filter((w) => w.message === DROPPED);

describe('task-117 AC-1 — a read that stalls is bounded, logged and dropped', { timeout: TEST_MS }, () => {
  it('an element whose file read never settles rejects by the bound, logged with its memo, kind and state', async () => {
    const { pid, snapshot, staller, logger } = await fresh();
    const view = await snapshot.view();
    const [, second] = (await view.elements()).matches.map((m) => m.match);
    staller.stall(second!.path);
    const result = await outcome(view.element(second!.id), TEST_BOUND_MS, 'the stalled element read');
    expect(result).toHaveProperty('error');
    expect((result as { error: unknown }).error).toMatchObject(STALLED);
    const entries = dropped(logger);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.object).toMatchObject({
      pid,
      memo: `element:${second!.path}`,
      kind: 'direct',
      boundMs: BOUND_MS,
    });
    expect(entries[0]!.object.state).toEqual(expect.stringContaining(view.state.contentKey));
    // No repository text in the log entry beside the memo name.
    expect(Object.keys(entries[0]!.object).sort()).toEqual(['boundMs', 'kind', 'memo', 'pid', 'state']);
  });

  it('the next request of the same state reads the file again once it answers', async () => {
    const { snapshot, staller } = await fresh();
    const view = await snapshot.view();
    const [, second] = (await view.elements()).matches.map((m) => m.match);
    staller.stall(second!.path);
    await expect(within(view.element(second!.id), TEST_BOUND_MS, 'the stalled element read')).rejects.toMatchObject(
      STALLED,
    );
    staller.release();
    const again = await snapshot.view();
    expect(again.state.key).toBe(view.state.key);
    const read = await within(again.element(second!.id), TEST_BOUND_MS, 'the read after the bound');
    expect(read?.content.frontmatter.title).toBe(second!.title);
    // Read again, not served from the dropped entry: the file was asked for a second time.
    expect(staller.reads(second!.path)).toBe(2);
  });

  it('a derived value that never settles rejects by the bound, logged as `derived:<name>`, kind none', async () => {
    const { snapshot, logger } = await fresh();
    const view = await snapshot.view();
    const never = view.derived('x', () => new Promise<number>(() => undefined));
    await expect(within(never, TEST_BOUND_MS, 'the stalled derived value')).rejects.toMatchObject(STALLED);
    expect(dropped(logger).map((e) => e.object)).toEqual([
      expect.objectContaining({ memo: 'derived:x', kind: 'none', boundMs: BOUND_MS }),
    ]);
    // Dropped from the memo: the next compute runs.
    await expect(
      within(
        (await snapshot.view()).derived('x', () => Promise.resolve(7)),
        TEST_BOUND_MS,
        'the next derived',
      ),
    ).resolves.toBe(7);
  });

  it('a stalled `memory.yaml` bounds `memoryTypes()` and what reads it; the next view reads it again', async () => {
    const { snapshot, staller } = await fresh();
    const view = await snapshot.view();
    staller.stall(path.join('.wingfoil', 'memory.yaml'));
    // Started together, so the test waits on one bound, not three in a row.
    const reads = [
      ['memoryTypes()', view.memoryTypes()],
      ['uiConfig()', view.uiConfig()],
      ['eventLog()', view.eventLog()],
    ] as const;
    const results = await Promise.all(reads.map(([what, read]) => outcome<unknown>(read, TEST_BOUND_MS, what)));
    for (const [i, result] of results.entries()) {
      const what = reads[i]![0];
      expect(result, what).toHaveProperty('error');
      expect((result as { error: unknown }).error, what).toMatchObject(STALLED);
    }
    staller.release();
    await expect(
      within((await snapshot.view()).memoryTypes(), TEST_BOUND_MS, 'memoryTypes() after the bound'),
    ).resolves.toMatchObject({ types: expect.any(Object) });
  });
});

describe('task-117 AC-2 — every read settles', { timeout: TEST_MS }, () => {
  it('while one read stalls, the other reads of the state and of another project answer; the stalled one settles by the bound', async () => {
    const { snapshot, staller, snapshots } = await fresh();
    const view = await snapshot.view();
    const [, second] = (await view.elements()).matches.map((m) => m.match);
    staller.stall(second!.path);
    const stalled = outcome(view.element(second!.id), TEST_BOUND_MS, 'the stalled element read');
    await within(
      Promise.all([view.dna(), view.elements(), view.memoryTypes()]),
      TEST_BOUND_MS,
      'the other reads of the state',
    );
    n += 1;
    const other = await copyFixture(template, path.join(root, `copy-${n}`));
    const otherView = await (await snapshots.open(`p${n}`, other.dir)).view();
    await within(
      Promise.all([otherView.elements(), otherView.memoryTypes()]),
      TEST_BOUND_MS,
      "another project's reads",
    );
    const result = await stalled;
    expect(result).toHaveProperty('error');
    expect((result as { error: unknown }).error).toMatchObject(STALLED);
  });

  it('a read stalled across a state change settles by the bound; the new state reads the new content', async () => {
    const { fx, snapshot, staller } = await fresh();
    const view = await snapshot.view();
    const [, second] = (await view.elements()).matches.map((m) => m.match);
    staller.stall(second!.path, { once: true });
    const stalled = outcome(view.element(second!.id), TEST_BOUND_MS, 'the stalled element read');
    const file = path.join(fx.dir, second!.path);
    await writeFile(file, (await readFile(file, 'utf8')).replace(/^title: .*$/m, 'title: "EDITED"'));
    const state = await snapshot.check();
    expect(state.key).not.toBe(view.state.key);
    const result = await stalled;
    expect(result).toHaveProperty('error');
    expect((result as { error: unknown }).error).toMatchObject(STALLED);
    const read = await within((await snapshot.view()).element(second!.id), TEST_BOUND_MS, 'the read of the new state');
    expect(read?.content.frontmatter.title).toBe('EDITED');
  });
});
