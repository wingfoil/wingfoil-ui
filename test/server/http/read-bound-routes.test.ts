// task-117 AC-1, AC-3 (bug-064; D117-1 … D117-5) — through the routes: a request that waits on a
// read that never settles answers spec-004 §5's plain 500 `internal` once the read's bound passes
// (no new error code), and the next request answers 200; after an approve, the header, the element
// and `/progress` read while a commit moves the repository each answer. On copies of the kanban
// fixture (pinned CLI, real git), the project, element-write routes and the real snapshot registry,
// no watcher, a read port that holds one file's reads (`StallingFs`), a bound of 10 s (above every
// legitimate read, D117-1). Every request is awaited under the test's own bound, so a hung request
// fails the test.
import type { FastifyInstance } from 'fastify';
import { realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerElementWriteRoutes } from '../../../server/src/http/element-writes.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import type { Snapshots, SnapshotsOptions } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, memberByName, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger, StallingFs, within } from '../snapshot/stall.js';
import { auditedSnapshots } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });

const LOGIN = 'task-001-login-form'; // kanban: pending (gate)
const TIMEOUT = 'task-004-session-timeout'; // kanban: draft
/**
 * The bound of the tests' snapshots (D117-1's test option). Like `READ_BOUND_MS`, it sits above
 * every legitimate read — the discovery, a cold `memory search` and the CLI reads behind the header
 * take longer than 500 ms on a loaded machine — so only the read `StallingFs` holds meets it
 * (directive `determinism`).
 */
const BOUND_MS = 10_000;
/** The test's own bound on a request: far above `BOUND_MS`, below the test's timeout. */
const TEST_BOUND_MS = 45_000;
const TEST_MS = 180_000;
const INTERNAL = { error: { code: 'internal', message: 'Internal error' } };

let ws: TempWorkspace;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];
const stallers: StallingFs[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-117-routes-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, HEAVY_MS);

afterEach(async () => {
  for (const s of stallers.splice(0)) s.release();
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

async function start() {
  n += 1;
  const fx = await copyFixture(template, path.join(await realpath(ws.dir), `copy-${n}`));
  await git(fx.dir, ['config', 'user.email', memberByName('Morgan').email], fx.env);
  const staller = new StallingFs();
  stallers.push(staller);
  // `readBoundMs` is the test option of D117-1, passed through `Snapshots.open`.
  const options = { fs: staller.fs, logger: capturingLogger(), readBoundMs: BOUND_MS } as Partial<SnapshotsOptions>;
  const audited = auditedSnapshots(fx.env, options);
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
  const app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(sink),
    security,
    register: (a) => {
      registerProjectRoutes(a, { store, snapshots: audited.snapshots });
      registerElementWriteRoutes(a, {
        store,
        snapshots: audited.snapshots,
        writeLock: new InProcessWriteLock(),
        bus: audited.bus,
      });
    },
  });
  apps.push(app);
  const pid = entry.id;
  const get = async (url: string) => {
    const res = await app.inject({ method: 'GET', url, headers: AUTH });
    return { status: res.statusCode, body: res.json() };
  };
  const post = async (verb: string, eid: string, body: unknown) => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/p/${pid}/elements/${eid}/${verb}`,
      headers: { ...AUTH, 'content-type': 'application/json' },
      payload: JSON.stringify(body),
    });
    return { status: res.statusCode, body: res.json() };
  };
  const pathOf = async (id: string) => {
    const list = await get(`/api/p/${pid}/elements`);
    expect(list.status).toBe(200);
    const found = (list.body.elements as { id: string; path: string }[]).find((e) => e.id === id);
    if (!found) throw new Error(`no ${id}`);
    return found.path;
  };
  const snapshot = () => audited.snapshots.open(pid, fx.dir);
  return { fx, pid, staller, get, post, pathOf, snapshot };
}

describe('task-117 AC-1 — a request waiting on a stalled read answers', () => {
  it(
    'GET an element whose file read never settles → 500 internal by the bound; the next GET → 200',
    { timeout: TEST_MS },
    async () => {
      const c = await start();
      expect((await c.get(`/api/p/${c.pid}`)).status).toBe(200);
      const file = await c.pathOf(TIMEOUT);
      c.staller.stall(file);
      const url = `/api/p/${c.pid}/elements/${TIMEOUT}`;
      expect(await within(c.get(url), TEST_BOUND_MS, 'GET of the stalled element')).toEqual({
        status: 500,
        body: INTERNAL,
      });
      c.staller.release();
      const again = await within(c.get(url), TEST_BOUND_MS, 'GET after the bound');
      expect(again.status).toBe(200);
      expect(again.body.element.id).toBe(TIMEOUT);
    },
  );
});

describe('task-117 AC-3 — after an approve', () => {
  it(
    'the header, the element and /progress read while a commit moves the repository each answer',
    { timeout: TEST_MS },
    async () => {
      const c = await start();
      expect((await c.get(`/api/p/${c.pid}`)).status).toBe(200);
      const file = await c.pathOf(LOGIN);
      const approved = await within(
        c.post('approve', LOGIN, { expectedStatus: 'pending', reason: 'ok' }),
        TEST_BOUND_MS,
        'the approve',
      );
      expect(approved.status, JSON.stringify(approved.body)).toBe(200);

      // The next read of the element's file after the write never settles.
      c.staller.stall(file, { once: true });
      const urls = [`/api/p/${c.pid}`, `/api/p/${c.pid}/elements/${LOGIN}`, `/api/p/${c.pid}/progress`];
      const moves = (async () => {
        await writeFile(path.join(c.fx.dir, 'NOTES.md'), 'moved\n');
        await git(c.fx.dir, ['add', 'NOTES.md'], c.fx.env);
        await git(c.fx.dir, ['commit', '-qm', 'docs: a commit beside the reads'], c.fx.env);
        await (await c.snapshot()).check();
        // On the state the commit moved to: the element's file is read for it, if no read above did.
        return c.get(urls[1]!);
      })();
      const first = await within(
        Promise.all([...urls.map((url) => c.get(url)), moves]),
        TEST_BOUND_MS,
        'the reads beside the commit',
      );
      for (const [i, res] of first.entries()) expect([200, 500], `round 1 #${i}`).toContain(res.status);
      expect(c.staller.hits).toBe(1);

      const second = await within(Promise.all(urls.map((url) => c.get(url))), TEST_BOUND_MS, 'the second round');
      expect(second.map((res) => res.status)).toEqual([200, 200, 200]);
      expect(second[1]!.body.element.status).toBe('approved');
    },
  );
});
