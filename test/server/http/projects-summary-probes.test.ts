// task-105 design › Security probes (definition-of-done › design; Implementation Notes): the summary
// runs the reads of `/today` and `/progress` on every listed project and nothing else. On two
// fixture copies, a cold and a warm `GET /api/projects/summary` leave each project's `.git`
// unchanged (entries, sizes, mtimes and bytes); every process the summary starts (`file`, `args`,
// `cwd`, the project folder written as `<dir>`) is one a cold `/today` + `/progress` of the same
// fixture starts on a separate copy; every git process uses a subcommand of
// `GIT_ALLOWED_SUBCOMMANDS`; a deleted folder's item starts no process. The children's environment is
// the snapshot runner's (no spawn site added: the review checks the diff).
import { createHash } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { lstat, readdir, readFile, realpath, rm } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { GIT_ALLOWED_SUBCOMMANDS, gitSubcommand } from '../../../server/src/git/git.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import type { SpawnRecord } from '../../../server/src/process/runner.js';
import { ProjectList } from '../../../server/src/projects/project-list.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots, processKind } from '../snapshot/support.js';

const AUTH = { authorization: 'Bearer test-token' };
const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const sink = new Writable({ write: (_c, _e, cb) => cb() });

let ws: TempWorkspace;
let root: string;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-summary-probes-');
  root = await realpath(ws.dir);
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
  for (const s of registries.splice(0)) await s.closeAll();
});

afterAll(async () => {
  await ws.dispose();
});

async function copy(): Promise<Fixture> {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  await git(fx.dir, ['config', 'user.email', 'alex@example.test'], fx.env);
  return fx;
}

/** Every entry of `dir` (name, type, size, mtime) and the SHA-256 of every file (`process-audit.test.ts`). */
async function treeDigest(dir: string): Promise<string> {
  const hash = createHash('sha256');
  for (const name of (await readdir(dir, { recursive: true })).sort()) {
    const file = path.join(dir, name);
    const info = await lstat(file);
    hash.update(`${name}\0${info.isDirectory() ? 'd' : 'f'}\0${info.size}\0${info.mtimeMs}\0`);
    if (info.isFile()) hash.update(await readFile(file));
  }
  return hash.digest('hex');
}

async function world(dirs: readonly string[], env: NodeJS.ProcessEnv) {
  n += 1;
  const audited = auditedSnapshots(env);
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const ids: string[] = [];
  for (const dir of dirs) ids.push((await store.add({ path: dir, name: path.basename(dir), remote: '' })).id);
  const projects = new ProjectList({
    store,
    snapshots: audited.snapshots,
    bus: audited.bus,
    runner: audited.runner,
    writeLock: new InProcessWriteLock(),
    stateDir: path.join(root, `state-${n}`),
    env,
  });
  const app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(sink),
    security,
    register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots, projects }),
  });
  apps.push(app);
  const get = async (url: string) => (await app.inject({ method: 'GET', url, headers: AUTH })).statusCode;
  return { ids, get, runner: audited.runner };
}

/** Whether `file` is `dir` or inside it. */
function within(file: string, dir: string): boolean {
  const rel = path.relative(dir, file);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** A spawn record with the project folder written as `<dir>`. */
function normalised(record: SpawnRecord, dir: string): string {
  const swap = (s: string) => s.split(dir).join('<dir>');
  return JSON.stringify({ file: swap(record.file), args: record.args.map(swap), cwd: swap(record.cwd) });
}

describe('task-105 — security probes of the projects summary (design › Security)', () => {
  it('cold and warm summary: `.git` unchanged, the processes of a cold Today + progress only, git allowed, none for a deleted folder', async () => {
    // The reference: a cold /today and /progress on a separate copy.
    const ref = await copy();
    const r = await world([ref.dir], ref.env);
    expect(await r.get(`/api/p/${r.ids[0]}/today`)).toBe(200);
    expect(await r.get(`/api/p/${r.ids[0]}/progress`)).toBe(200);
    const allowed = new Set(r.runner.spawned.map((s) => normalised(s, ref.dir)));
    expect(allowed.size).toBeGreaterThan(0);

    const a = await copy();
    const b = await copy();
    const gone = await copy();
    const digests = [await treeDigest(path.join(a.dir, '.git')), await treeDigest(path.join(b.dir, '.git'))];
    const w = await world([a.dir, gone.dir, b.dir], a.env);
    await rm(gone.dir, { recursive: true, force: true });
    expect(await w.get('/api/projects/summary')).toBe(200);
    expect(await w.get('/api/projects/summary')).toBe(200);
    expect([await treeDigest(path.join(a.dir, '.git')), await treeDigest(path.join(b.dir, '.git'))]).toEqual(digests);

    expect(w.runner.spawned.length).toBeGreaterThan(0);
    for (const record of w.runner.spawned) {
      expect(within(record.cwd, gone.dir), record.args.join(' ')).toBe(false);
      const dir = within(record.cwd, a.dir) ? a.dir : b.dir;
      expect(within(record.cwd, dir), `${record.cwd}: outside the listed projects`).toBe(true);
      expect(allowed, normalised(record, dir)).toContain(normalised(record, dir));
      if (processKind(record) === 'git') {
        expect(GIT_ALLOWED_SUBCOMMANDS, record.args.join(' ')).toContain(gitSubcommand(record.args));
      } else {
        expect(processKind(record), record.file).toBe('wingfoil');
      }
    }
  }, 300_000);
});
