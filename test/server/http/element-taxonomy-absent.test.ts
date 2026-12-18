// task-111 AC-1 (D111-3) — characterization: with no used `ui.yaml` (none, or one ignored as
// invalid) `GET /api/p/:pid/elements/:eid` carries no `taxonomy`, through the routes on copies of
// the custom fixture (pinned CLI, real git). With a used one: `element-taxonomy.test.ts`.
import type { FastifyInstance } from 'fastify';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });

let ws: TempWorkspace;
let custom: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-element-taxonomy-absent-');
  const root = path.join(await realpath(ws.dir), 'custom');
  await mkdir(root, { recursive: true });
  custom = await buildFixture('custom', { root });
}, 900_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

/** The `/config` status and two element bodies of a copy holding `uiYaml` (none when absent). */
async function read(uiYaml?: string) {
  n += 1;
  const fx = await copyFixture(custom, path.join(await realpath(ws.dir), `copy-${n}`));
  if (uiYaml !== undefined) {
    await writeFile(path.join(fx.dir, '.wingfoil/ui.yaml'), uiYaml);
    await git(fx.dir, ['add', '--', '.wingfoil/ui.yaml'], fx.env);
    await git(fx.dir, ['commit', '-q', '-m', 'chore(ui): a ui.yaml of the test'], fx.env);
  }
  const audited = auditedSnapshots(fx.env);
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
  const get = async (url: string): Promise<Record<string, unknown>> => {
    const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}${url}`, headers: AUTH });
    expect(res.statusCode, res.body).toBe(200);
    return res.json();
  };
  return {
    status: (await get('/config')).ui,
    elements: [await get('/elements/task-002-memory-list'), await get('/elements/task-004-themes')],
  };
}

describe('GET /api/p/:pid/elements/:eid — no used ui.yaml (task-111 AC-1)', () => {
  it('carries no taxonomy with no ui.yaml', async () => {
    const { status, elements } = await read();
    expect(status).toMatchObject({ status: { source: 'none' } });
    for (const body of elements) {
      expect(body).toHaveProperty('element');
      expect(body).not.toHaveProperty('taxonomy');
    }
  }, 300_000);

  it('carries no taxonomy with an ignored ui.yaml', async () => {
    const { status, elements } = await read('taxonomy: 7\n');
    expect(status).toMatchObject({ status: { source: 'ignored' } });
    for (const body of elements) {
      expect(body).toHaveProperty('element');
      expect(body).not.toHaveProperty('taxonomy');
    }
  }, 300_000);
});
