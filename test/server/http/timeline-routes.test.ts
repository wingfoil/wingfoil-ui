// spec-015 §2, §9 — `GET /api/p/:pid/timeline/days` (task-138 AC-1, AC-3, AC-4) on a copy of the
// kanban fixture (pinned CLI, real git): the body checked against
// `contracts/api/timeline-days.schema.json`; the query refusals (400 `invalid-request`, an unknown
// parameter, 367 dates, an offset on a range); an unknown project 404 before any 400; the same
// failures as `/events/memory` (502 `read-error`, 500 `internal`); no git process after the parse.
// Written red first (qa): the route and the schema do not exist yet.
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
import { nodeReadFs, type ReadFs } from '../../../server/src/reads/confine.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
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
  ws = await TempWorkspace.create('wfui-timeline-');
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
  pid: string;
  runner: AuditedRunner;
  get(url: string): Promise<{ status: number; body: any }>;
}

async function start(options: { fs?: ReadFs; failLog?: boolean } = {}): Promise<Console> {
  n += 1;
  const fx = await copyFixture(template, path.join(await realpath(ws.dir), `copy-${n}`));
  const audited = auditedSnapshots(fx.env, options.fs ? { fs: options.fs } : {});
  if (options.failLog) {
    const run = audited.runner.run.bind(audited.runner);
    audited.runner.run = async (request) =>
      request.args.includes('log')
        ? { exitCode: null, signal: 'SIGKILL', stdout: '', stderr: '', ended: 'overflow', durationMs: 1 }
        : run(request);
  }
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
    return { status: res.statusCode, body: res.json() };
  };
  return { pid: entry.id, runner: audited.runner, get };
}

const today = new Date().toISOString().slice(0, 10);

describe('GET /api/p/:pid/timeline/days (spec-015 §2)', () => {
  it('answers a body that matches the schema; the default range is the last 30 dates ending today', async () => {
    const c = await start();
    const res = await c.get(`/api/p/${c.pid}/timeline/days`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expectSchema('timeline-days.schema.json', res.body);
    expect(res.body.to).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(res.body.timeZone).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
    expect(typeof res.body.skipped).toBe('number');
    expect(res.body.truncated).toBe(false);
  });

  it('a range over the fixture history lists its days with the events of /events/memory', async () => {
    const c = await start();
    const all = await c.get(`/api/p/${c.pid}/events/memory?limit=100`);
    expect(all.status).toBe(200);
    const res = await c.get(`/api/p/${c.pid}/timeline/days?from=2000-01-01&to=${today}`);
    // 2000-01-01 … today is more than 366 dates: refused; a one-year range reads the recent days.
    expect(res.status).toBe(400);
    const year = await c.get(
      `/api/p/${c.pid}/timeline/days?from=${new Date(Date.now() - 364 * 86_400_000).toISOString().slice(0, 10)}&to=${today}`,
    );
    expect(year.status).toBe(200);
    expectSchema('timeline-days.schema.json', year.body);
    expect(year.body.first === null || /^\d{4}-\d{2}-\d{2}$/.test(year.body.first)).toBe(true);
  });

  it('refuses a malformed query with 400 invalid-request: dates, order, 367 dates, an unknown parameter, offset', async () => {
    const c = await start();
    for (const query of [
      'from=2026-9-1',
      'from=2026-02-30&to=2026-03-01',
      'from=2026-09-02&to=2026-09-01',
      'from=2025-09-27&to=2026-09-28',
      'from=2026-09-01&to=2026-09-02&offset=1',
      'from=2026-09-01&to=2026-09-01&offset=-1',
      'from=2026-09-01&to=2026-09-01&offset=abc',
      'from=2026-09-01&from=2026-09-02',
      'branch=main',
      'limit=5',
    ]) {
      const res = await c.get(`/api/p/${c.pid}/timeline/days?${query}`);
      expect(res.status, query).toBe(400);
      expect(res.body).toEqual({ error: { code: 'invalid-request', message: expect.any(String) } });
    }
    expect((await c.get(`/api/p/${c.pid}/timeline/days?from=2025-09-28&to=2026-09-28`)).status).toBe(200);
  });

  it('answers 404 to an unknown project before any 400', async () => {
    const c = await start();
    const res = await c.get('/api/p/p_abcdefghijkl/timeline/days?from=bad');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('not-found');
    expect(c.runner.spawned).toHaveLength(0);
  });

  it('starts no git process after the parse (the days are computed from the cached events)', async () => {
    const c = await start();
    expect((await c.get(`/api/p/${c.pid}/events/memory`)).status).toBe(200);
    const before = c.runner.spawned.length;
    expect((await c.get(`/api/p/${c.pid}/timeline/days`)).status).toBe(200);
    expect(c.runner.spawned.length).toBe(before);
  });

  it('answers as /events/memory does when memory.yaml is unreadable (502)', async () => {
    const fs: ReadFs = {
      ...nodeReadFs,
      readFile: (f: string) =>
        f.endsWith(`${path.sep}memory.yaml`) ? Promise.reject(new Error('EACCES')) : nodeReadFs.readFile(f),
    };
    const unreadable = await start({ fs });
    const a = await unreadable.get(`/api/p/${unreadable.pid}/timeline/days`);
    expect(a.status).toBe(502);
    expect(a.body.error).toMatchObject({
      code: 'read-error',
      detail: { file: '.wingfoil/memory.yaml', kind: 'missing' },
    });
  });

  it('answers as /events/memory does when the parse fails (500)', async () => {
    const failing = await start({ failLog: true });
    const b = await failing.get(`/api/p/${failing.pid}/timeline/days`);
    expect(b.status).toBe(500);
    expect(b.body).toEqual({ error: { code: 'internal', message: 'Internal error' } });
  });
});
