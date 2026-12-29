// task-134 AC-1 (spec-016 §2, §3; spec-004 §3) — `GET /api/p/:pid/palette`, the palette's index, on
// copies of the kanban fixture (pinned CLI, real git): the live elements with their short ids, the
// *Requires you* rows with their action (the rows `/today` answers in the same state), no process
// for a second read in the same state, the actions' states (`not-in-team`, `unavailable`), the
// refusals (any query parameter → 400, an unknown project → 404 first), every body valid against
// `palette.schema.json`. RED: the route and the schema do not exist yet.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { readdir, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { REPO_STATE_HEADER } from '../../../server/src/snapshot/state.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, memberByName, OUTSIDER, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots, type AuditedRunner } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });

const ajv = new Ajv({ allErrors: true });
const CONTRACTS = path.join(REPO_ROOT, 'contracts');
for (const dir of ['api', 'cli', 'files']) {
  for (const file of await readdir(path.join(CONTRACTS, dir))) {
    ajv.addSchema(JSON.parse(await readFile(path.join(CONTRACTS, dir, file), 'utf8')) as object);
  }
}
ajv.addSchema(JSON.parse(await readFile(path.join(CONTRACTS, 'capabilities.schema.json'), 'utf8')) as object);
function expectSchema(file: string, body: unknown): void {
  const validate = ajv.getSchema(`https://wingfoil-ui.local/contracts/api/${file}`);
  expect(validate, file).toBeDefined();
  expect(validate!(body), `${file}: ${JSON.stringify(validate!.errors)}`).toBe(true);
}

let ws: TempWorkspace;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-palette-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, 600_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

interface Console {
  fx: Fixture;
  pid: string;
  runner: AuditedRunner;
  get(url: string): Promise<{ status: number; state: string | undefined; body: any }>;
  become(email: string): Promise<void>;
}

async function start(options: { failLog?: boolean; failSearch?: boolean; failDna?: boolean } = {}): Promise<Console> {
  n += 1;
  const fx = await copyFixture(template, path.join(await realpath(ws.dir), `copy-${n}`));
  const audited = auditedSnapshots(fx.env);
  const refuse = (arg: string, stderr: string, exitCode: number | null) => {
    const run = audited.runner.run.bind(audited.runner);
    audited.runner.run = async (request) =>
      request.args.includes(arg)
        ? { exitCode, signal: exitCode === null ? 'SIGKILL' : null, stdout: '', stderr, ended: 'exit', durationMs: 1 }
        : run(request);
  };
  if (options.failLog) refuse('log', '', null);
  if (options.failSearch) refuse('search', 'Error: search refused', 1);
  if (options.failDna) refuse('dna', 'Error: dna refused', 1);
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
  const app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(sink),
    security,
    register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots }),
  });
  apps.push(app);
  const get = async (url: string) => {
    const res = await app.inject({ method: 'GET', url, headers: AUTH });
    const header = res.headers[REPO_STATE_HEADER.toLowerCase()];
    return { status: res.statusCode, state: typeof header === 'string' ? header : undefined, body: res.json() };
  };
  const become = async (email: string) => {
    await git(fx.dir, ['config', 'user.email', email], fx.env);
    const snapshot = await audited.snapshots.open(entry.id, fx.dir);
    await snapshot.check();
    expect(snapshot.current()?.email).toBe(email);
  };
  return { fx, pid: entry.id, runner: audited.runner, get, become };
}

describe('GET /api/p/:pid/palette — the index (spec-016 §2)', () => {
  it("lists the live elements as /elements does, with short ids, and Morgan's Requires you rows with their action", async () => {
    const c = await start();
    await c.become(memberByName('Morgan').email);
    const list = await c.get(`/api/p/${c.pid}/elements`);
    const today = await c.get(`/api/p/${c.pid}/today`);
    const res = await c.get(`/api/p/${c.pid}/palette`);
    expect(res.status).toBe(200);
    expectSchema('palette.schema.json', res.body);
    expect(res.state).toBe(list.state);
    expect(res.body.elements).toEqual(
      list.body.elements.map((e: any) => ({
        id: e.id,
        ...(e.shortId === undefined ? {} : { shortId: e.shortId }),
        title: e.title,
        type: e.type,
        status: e.status,
      })),
    );
    expect(res.body.elements.length).toBeGreaterThan(0);
    expect(res.body.elements.some((e: any) => e.id === 'task-001-login-form' && e.shortId === 'task-001')).toBe(true);
    expect(res.body.elementsMore).toBe(0);
    expect(res.body.actionsState).toBe('shown');
    expect(res.body.actionsMore).toBe(0);
    expect(today.body.requiresYou.length).toBeGreaterThan(0);
    expect(res.body.actions).toEqual(
      today.body.requiresYou.map((r: any) => {
        const { localChanges: _local, ...element } = r.element;
        return { ...element, action: r.action };
      }),
    );
    // Only the documented keys.
    for (const row of res.body.elements) {
      expect(Object.keys(row).every((k) => ['id', 'shortId', 'title', 'type', 'status'].includes(k))).toBe(true);
    }
    expect(Object.keys(res.body).sort()).toEqual([
      'actions',
      'actionsMore',
      'actionsState',
      'elements',
      'elementsMore',
    ]);
  });

  it('a second read in the same state spawns no process (AC-1, spec-016 §3)', async () => {
    const c = await start();
    await c.become(memberByName('Alex').email);
    expect((await c.get(`/api/p/${c.pid}/palette`)).status).toBe(200);
    const before = c.runner.spawned.length;
    const second = await c.get(`/api/p/${c.pid}/palette`);
    expect(second.status).toBe(200);
    expect(c.runner.spawned.length).toBe(before);
  });

  it('after /elements and /today of the same state, the palette spawns no process of its own', async () => {
    const c = await start();
    await c.become(memberByName('Alex').email);
    expect((await c.get(`/api/p/${c.pid}/elements`)).status).toBe(200);
    expect((await c.get(`/api/p/${c.pid}/today`)).status).toBe(200);
    const before = c.runner.spawned.length;
    expect((await c.get(`/api/p/${c.pid}/palette`)).status).toBe(200);
    expect(c.runner.spawned.length).toBe(before);
  });

  it('a user not in the team: the elements are listed, no action, actionsState not-in-team', async () => {
    const c = await start();
    await c.become(OUTSIDER.email);
    const res = await c.get(`/api/p/${c.pid}/palette`);
    expect(res.status).toBe(200);
    expectSchema('palette.schema.json', res.body);
    expect(res.body.actions).toEqual([]);
    expect(res.body.actionsState).toBe('not-in-team');
    expect(res.body.elements.length).toBeGreaterThan(0);
  });

  it('a refused dna show: the elements are listed, actionsState unavailable (never an error)', async () => {
    const c = await start({ failDna: true });
    const res = await c.get(`/api/p/${c.pid}/palette`);
    expect(res.status).toBe(200);
    expectSchema('palette.schema.json', res.body);
    expect(res.body.actions).toEqual([]);
    expect(res.body.actionsState).toBe('unavailable');
    expect(res.body.actionsMore).toBe(0);
    expect(res.body.elements.length).toBeGreaterThan(0);
  });

  it('unreadable Memory events: actionsState unavailable, the elements still answer', async () => {
    const c = await start({ failLog: true });
    await c.become(memberByName('Alex').email);
    const res = await c.get(`/api/p/${c.pid}/palette`);
    expect(res.status).toBe(200);
    expect(res.body.actionsState).toBe('unavailable');
    expect(res.body.actions).toEqual([]);
    expect(res.body.elements.length).toBeGreaterThan(0);
  });

  it('a failed memory search answers as /elements does, not a palette', async () => {
    const c = await start({ failSearch: true });
    const list = await c.get(`/api/p/${c.pid}/elements`);
    const res = await c.get(`/api/p/${c.pid}/palette`);
    expect(res.status).toBe(list.status);
    expect(res.status).not.toBe(200);
    expect(res.body).toEqual(list.body);
  });

  it('any query parameter, copy included, is 400 invalid-request', async () => {
    const c = await start();
    for (const query of ['copy=x', 'q=x', 'archived=true', 'view=developer', 'x=']) {
      const res = await c.get(`/api/p/${c.pid}/palette?${query}`);
      expect(res.status, query).toBe(400);
      expect(res.body).toEqual({ error: { code: 'invalid-request', message: expect.any(String) } });
    }
  });

  it('answers 404 to an unknown project before any 400, with no process', async () => {
    const c = await start();
    for (const url of ['/palette', '/palette?q=x', '/palette?copy=x']) {
      const res = await c.get(`/api/p/p_abcdefghijkl${url}`);
      expect(res.status, url).toBe(404);
      expect(res.body.error.code).toBe('not-found');
    }
    expect(c.runner.spawned).toHaveLength(0);
  });
});
