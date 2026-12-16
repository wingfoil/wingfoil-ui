// task-111 AC-2 (D111-1, D111-2; spec-012 Process Note 2026-12-16) — the `taxonomy` of
// `GET /api/p/:pid/elements/:eid` through the routes on copies of the custom fixture with the
// sw-life-cycle preset (pinned CLI, real git): every body valid against its schema, the categories
// those of `/traceability`, the missing ones those of `/elements`, a committed edit reflected.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { readdir, readFile, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import {
  buildFixture,
  copyFixture,
  setFrontmatterValue,
  usePresetUiConfig,
  type Fixture,
} from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots } from '../snapshot/support.js';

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

const DL_001 = 'dl-001-initialise-wingfoil-before-inception';
const TASK_002 = 'task-002-memory-list';
const TASK_004 = 'task-004-themes';

let ws: TempWorkspace;
let preset: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-element-taxonomy-');
  const root = await realpath(ws.dir);
  const template = await buildFixture('custom', { root: path.join(root, 'custom') });
  preset = await copyFixture(template, path.join(root, 'preset'));
  await usePresetUiConfig(preset);
}, 900_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

/** Add `tags` naming a requirement code and a `related` list to `id`, committed outside the UI. */
async function addLinks(fx: Fixture, id: string): Promise<void> {
  const files = (await git(fx.dir, ['ls-files', '-z'], fx.env)).stdout.split('\0');
  const rel = files.find((f) => path.basename(f) === `${id}.md`)!;
  const file = path.join(fx.dir, rel);
  const text = await readFile(file, 'utf8');
  const close = text.indexOf('\n---', 3);
  const head = text.slice(0, close).replace(/^tags:.*$/m, 'tags: ["US-M-09"]');
  const related = `related: ["${DL_001}", "not a reference", "US-M-05"]`;
  await writeFile(file, `${head}\n${related}${text.slice(close)}`);
  await git(fx.dir, ['commit', '-q', '-m', `docs: links on ${id}`, '--', rel], fx.env);
}

async function start() {
  n += 1;
  const fx = await copyFixture(preset, path.join(await realpath(ws.dir), `copy-${n}`));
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
  const get = async (url: string): Promise<any> => {
    const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}${url}`, headers: AUTH });
    expect(res.statusCode, res.body).toBe(200);
    return res.json();
  };
  const element = async (eid: string): Promise<any> => {
    const body = await get(`/elements/${eid}`);
    expectSchema('element.schema.json', body);
    return body;
  };
  /** Observe an outside change: these snapshots have no watcher and no periodic check. */
  const check = async (): Promise<void> => {
    await (await audited.snapshots.open(entry.id, fx.dir)).check();
  };
  return { fx, get, element, check };
}

describe('GET /api/p/:pid/elements/:eid — taxonomy (task-111 AC-2)', () => {
  it('G-01.9 the category of the type and of each reference, nothing missing', async () => {
    const c = await start();
    const body = await c.element(TASK_002);
    expect(body.taxonomy).toEqual({
      category: 'work',
      references: [{ field: 'ref', value: 'US-M-01', category: 'requirement' }],
      capped: false,
    });
  }, 300_000);

  it('lists pattern and element references in field then item order, an excluded field (tags) left out', async () => {
    const c = await start();
    await addLinks(c.fx, TASK_002);
    const body = await c.element(TASK_002);
    expect(body.taxonomy.references).toEqual([
      { field: 'ref', value: 'US-M-01', category: 'requirement' },
      { field: 'related', value: DL_001, category: 'decision' },
      { field: 'related', value: 'US-M-05', category: 'requirement' },
    ]);
    // The categories are those of the value's row on Traceability.
    const rows = (await c.get('/traceability?scope=project')).references as any[];
    for (const reference of body.taxonomy.references) {
      expect(rows.find((r) => r.id === reference.value)?.category, reference.value).toBe(reference.category);
    }
  }, 300_000);

  it('G-01.10 the missing categories are those of /elements', async () => {
    const c = await start();
    const list = (await c.get('/elements')).elements as any[];
    for (const id of [TASK_004, 'adr-001-local-server', TASK_002, 'bug-001-toast-overlap']) {
      const listed = list.find((e) => e.id === id);
      const body = await c.element(id);
      expect(body.taxonomy.missingCategories, id).toEqual(listed.missingCategories);
    }
    expect((await c.element(TASK_004)).taxonomy).toEqual({
      category: 'work',
      references: [],
      missingCategories: ['requirement'],
      capped: false,
    });
    expect((await c.element('bug-001-toast-overlap')).taxonomy).toEqual({
      category: 'defect',
      references: [],
      capped: false,
    });
  }, 300_000);

  it('reflects a committed edit', async () => {
    const c = await start();
    expect((await c.element(TASK_004)).taxonomy.missingCategories).toEqual(['requirement']);
    await setFrontmatterValue(c.fx, TASK_004, 'ref', 'US-M-07');
    await c.check();
    expect((await c.element(TASK_004)).taxonomy).toEqual({
      category: 'work',
      references: [{ field: 'ref', value: 'US-M-07', category: 'requirement' }],
      capped: false,
    });
  }, 300_000);
});
