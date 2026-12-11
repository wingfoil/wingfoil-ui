// task-105 AC-1, AC-3 (D105-1 … D105-4; US-S-16 S-16.3, S-16.4, US-S-27; spec-012 §8) —
// `GET /api/projects/summary`, through the real routes on copies of the real fixtures (pinned CLI,
// real git): one item per listed project in the list's order; each figure equal to what the
// project's own `/today` and `/progress` answer on the same console; an unavailable project with
// its reason and no figure; one project's failing read never failing the others; any query
// parameter → 400 `invalid-request`; and the processes — a cold summary starts per available project
// at most the commands of its cold Today with the progress card, a warm one starts none. Every body
// validated against `contracts/api/projects.summary.response.schema.json`.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { mkdir, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { registerProjectListRoutes } from '../../../server/src/http/projects.js';
import { createLogger } from '../../../server/src/logging.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import { ProjectList } from '../../../server/src/projects/project-list.js';
import { nodeReadFs, type ReadFs } from '../../../server/src/reads/confine.js';
import type { SpawnRecord } from '../../../server/src/process/runner.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, usePresetUiConfig, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots, processKind, type AuditedRunner } from '../snapshot/support.js';

const SUMMARY = '/api/projects/summary';
const AUTH = { authorization: 'Bearer test-token' };
const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const sink = new Writable({ write: (_c, _e, cb) => cb() });
const MARKER = 'summary-probe-marker';
const BROKEN = `[core]\n\tfsmonitor = touch EXECUTED\n[core\n\tbad line ${MARKER}\n`;
/** A member holding seven roles (`test/harness/fixtures/team.ts`). */
const ALEX = 'alex@example.test';
/** An address no member of the fixtures' team holds: `/today` answers `view: null`. */
const OUTSIDER = 'nobody@example.test';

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
let root: string;
let kanban: Fixture;
let preset: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-summary-');
  root = await realpath(ws.dir);
  kanban = await buildFixture('kanban', { root: path.join(root, 'kanban') });
  // The custom fixture with the sw-life-cycle preset: completion 25 % (spec-012 §11, T-12.1).
  preset = await buildFixture('custom', { root: path.join(root, 'custom') });
  await usePresetUiConfig(preset);
}, HEAVY_MS);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
  for (const s of registries.splice(0)) await s.closeAll();
});

afterAll(async () => {
  await ws.dispose();
});

/**
 * A copy of `template` under a folder of its own; `email` set as the repository's `user.email`
 * (every fixture already makes Alex the current identity, so a non-member is an address set here).
 */
async function copy(template: Fixture, email: string = ALEX): Promise<Fixture> {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  await git(fx.dir, ['config', 'user.email', email], fx.env);
  return fx;
}

/** A folder that is not a WingFoil project (S-16.4: `not-wingfoil`). */
async function plainFolder(): Promise<string> {
  n += 1;
  const dir = path.join(root, `plain-${n}`);
  await mkdir(dir, { recursive: true });
  return dir;
}

interface WorldOptions {
  /** Overrides of the direct reads (by the absolute path). */
  fs?: (file: string) => Promise<string> | undefined;
}

/**
 * A console listing `dirs` in this order: the project routes (with the list, D105-3) and the list
 * routes over one audited snapshot registry and one in-memory state store.
 */
async function world(dirs: readonly string[], env: NodeJS.ProcessEnv, options: WorldOptions = {}) {
  n += 1;
  const fs: ReadFs = {
    ...nodeReadFs,
    readFile: async (file) => options.fs?.(file) ?? nodeReadFs.readFile(file),
  };
  const audited = auditedSnapshots(env, { fs });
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
    register: (a) => {
      registerProjectRoutes(a, { store, snapshots: audited.snapshots, projects });
      registerProjectListRoutes(a, { projects });
    },
  });
  apps.push(app);
  const get = async (url: string) => {
    const res = await app.inject({ method: 'GET', url, headers: AUTH });
    return { status: res.statusCode, body: res.json() as any, raw: res.body, headers: res.headers };
  };
  return { ids, get, runner: audited.runner as AuditedRunner, snapshots: audited.snapshots };
}
type World = Awaited<ReturnType<typeof world>>;

/** `GET /api/projects/summary`: 200 and a body valid against its schema. */
async function summary(w: World): Promise<any> {
  const res = await w.get(SUMMARY);
  expect(res.status, res.raw).toBe(200);
  expectSchema('projects.summary.response.schema.json', res.body);
  return res.body;
}

/** The item the summary must give for `pid`, from the project's own `/today` and `/progress` (D105-2, D105-3). */
async function expectedItem(w: World, pid: string): Promise<unknown> {
  const today = await w.get(`/api/p/${pid}/today`);
  expect(today.status, today.raw).toBe(200);
  const progress = await w.get(`/api/p/${pid}/progress`);
  expect(progress.status, progress.raw).toBe(200);
  const figure = progress.body.figures.completion;
  const completion =
    figure.state === 'shown'
      ? { state: 'shown', percent: figure.percent }
      : { state: 'unavailable', reason: { code: figure.reason.code } };
  const requiresYou =
    today.body.view === null
      ? { state: 'unavailable', reason: { code: 'not-in-team' } }
      : { state: 'shown', view: today.body.view, count: today.body.requiresYou.length };
  return { id: pid, state: 'shown', completion, requiresYou };
}

/** Whether `file` is `dir` or inside it. */
function within(file: string, dir: string): boolean {
  const rel = path.relative(dir, file);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** The processes started in `dir`. */
function startedIn(records: readonly SpawnRecord[], dir: string): SpawnRecord[] {
  return records.filter((r) => within(r.cwd, dir));
}

const wingfoilCommands = (records: readonly SpawnRecord[]): string[] =>
  records
    .filter((r) => processKind(r) === 'wingfoil')
    .map((r) =>
      r.args
        .slice(1)
        .join(' ')
        .replace(/^--format json /, ''),
    );
const gitLogs = (records: readonly SpawnRecord[]): number =>
  records.filter((r) => processKind(r) === 'git' && r.args.includes('log')).length;

describe('GET /api/projects/summary — the figures (AC-1, S-16.3)', () => {
  it('S-16.3: one item per listed project, in the order of GET /api/projects, each equal to its /today and /progress', async () => {
    const a = await copy(kanban);
    const b = await copy(preset);
    const w = await world([a.dir, b.dir], a.env);
    const body = await summary(w);
    const list = await w.get('/api/projects');
    expect(list.status).toBe(200);
    expect(body.projects.map((p: { id: string }) => p.id)).toEqual(list.body.projects.map((p: { id: string }) => p.id));
    expect(body.projects.map((p: { id: string }) => p.id)).toEqual(w.ids);
    expect(body.projects[0]).toEqual(await expectedItem(w, w.ids[0]!));
    expect(body.projects[1]).toEqual(await expectedItem(w, w.ids[1]!));
    // The custom fixture with the preset: 25 % (spec-012 §11); Alex holds seven roles: a role view.
    expect(body.projects[1].completion).toEqual({ state: 'shown', percent: 25 });
    expect(body.projects[1].requiresYou).toMatchObject({ state: 'shown' });
    expect(typeof body.projects[1].requiresYou.view).toBe('string');
    expect(Number.isInteger(body.projects[1].requiresYou.count)).toBe(true);
    // No repository text, no single state (D105-2).
    const res = await w.get(SUMMARY);
    expect(res.headers['x-repo-state']).toBeUndefined();
    for (const item of body.projects)
      expect(Object.keys(item).sort()).toEqual(['completion', 'id', 'requiresYou', 'state']);
  }, 300_000);

  it('the figures follow the remembered role view and the repository: equal again after a commit', async () => {
    const a = await copy(preset);
    const w = await world([a.dir], a.env);
    const first = await summary(w);
    expect(first.projects[0]).toEqual(await expectedItem(w, w.ids[0]!));
    await git(a.dir, ['commit', '--allow-empty', '-qm', 'outside the UI'], a.env);
    await (await w.snapshots.open(w.ids[0]!, a.dir)).check();
    const second = await summary(w);
    expect(second.projects[0]).toEqual(await expectedItem(w, w.ids[0]!));
  }, 300_000);

  it('a user not in the team: requiresYou not-in-team, completion still shown as /progress gives it', async () => {
    const a = await copy(preset, OUTSIDER);
    const w = await world([a.dir], a.env);
    const body = await summary(w);
    expect(body.projects[0].requiresYou).toEqual({ state: 'unavailable', reason: { code: 'not-in-team' } });
    expect(body.projects[0].completion).toEqual({ state: 'shown', percent: 25 });
    expect(body.projects[0]).toEqual(await expectedItem(w, w.ids[0]!));
  }, 300_000);

  it('an empty list → { projects: [] }', async () => {
    const w = await world([], kanban.env);
    expect(await summary(w)).toEqual({ projects: [] });
  });

  it('any query parameter → 400 invalid-request', async () => {
    const a = await copy(kanban);
    const w = await world([a.dir], a.env);
    for (const query of ['?view=developer', '?x=1', '?scope=current']) {
      const res = await w.get(`${SUMMARY}${query}`);
      expect(res.status, query).toBe(400);
      expect(res.body.error.code, query).toBe('invalid-request');
      // spec-004 §5: the envelope `{ error: { code, message, detail? } }`; the schema is its inner object.
      expect(Object.keys(res.body), query).toEqual(['error']);
      expectSchema('error.schema.json', res.body.error);
    }
  });
});

describe('GET /api/projects/summary — unavailable projects (AC-1, S-16.4, US-S-27)', () => {
  it('S-16.4: a deleted folder → folder-not-found, a folder without .wingfoil → not-wingfoil; the other project shown', async () => {
    const a = await copy(kanban);
    const gone = await copy(kanban);
    const plain = await plainFolder();
    const w = await world([gone.dir, a.dir, plain], a.env);
    await rm(gone.dir, { recursive: true, force: true });
    const body = await summary(w);
    expect(body.projects).toHaveLength(3);
    expect(body.projects[0]).toEqual({ id: w.ids[0], state: 'unavailable', reason: { code: 'folder-not-found' } });
    expect(body.projects[2]).toEqual({ id: w.ids[2], state: 'unavailable', reason: { code: 'not-wingfoil' } });
    expect(body.projects[1]).toEqual(await expectedItem(w, w.ids[1]!));
    // No read and no process for an unavailable project.
    expect(startedIn(w.runner.spawned, gone.dir)).toEqual([]);
    expect(startedIn(w.runner.spawned, plain)).toEqual([]);
  }, 300_000);

  it('US-S-27: an unreadable memory.yaml → both figures read-failed, the other project shown, 200', async () => {
    const a = await copy(kanban);
    const bad = await copy(preset);
    const w = await world([bad.dir, a.dir], a.env, {
      fs: (f) =>
        within(f, bad.dir) && f.endsWith(`${path.sep}memory.yaml`) ? Promise.reject(new Error('EACCES')) : undefined,
    });
    const body = await summary(w);
    expect(body.projects[0]).toEqual({
      id: w.ids[0],
      state: 'shown',
      completion: { state: 'unavailable', reason: { code: 'read-failed' } },
      requiresYou: { state: 'unavailable', reason: { code: 'read-failed' } },
    });
    expect(body.projects[1]).toEqual(await expectedItem(w, w.ids[1]!));
  }, 300_000);

  it('US-S-27: a git configuration git cannot read → repository-unavailable, the other project shown, no git text', async () => {
    const a = await copy(kanban);
    const broken = await copy(kanban);
    await writeFile(path.join(broken.dir, '.git', 'config'), BROKEN);
    const w = await world([a.dir, broken.dir], a.env);
    const res = await w.get(SUMMARY);
    expect(res.status, res.raw).toBe(200);
    expectSchema('projects.summary.response.schema.json', res.body);
    expect(res.raw).not.toContain(MARKER);
    expect(res.body.projects[1]).toEqual({
      id: w.ids[1],
      state: 'unavailable',
      reason: { code: 'repository-unavailable' },
    });
    expect(res.body.projects[0]).toEqual(await expectedItem(w, w.ids[0]!));
  }, 300_000);
});

describe('GET /api/projects/summary — cost (AC-3, D105-4, spec-012 §8)', () => {
  it('cold: per available project at most the CLI commands of a cold Today with the progress card and 2 git log; none for a deleted folder', async () => {
    // The reference: a cold Today page with the progress card, on a copy of its own.
    const ref = await copy(kanban);
    const r = await world([ref.dir], ref.env);
    expect((await r.get(`/api/p/${r.ids[0]}/today`)).status).toBe(200);
    expect((await r.get(`/api/p/${r.ids[0]}/progress`)).status).toBe(200);
    const page = wingfoilCommands(r.runner.spawned).sort();
    expect(gitLogs(r.runner.spawned)).toBe(2);

    const a = await copy(kanban);
    const b = await copy(kanban);
    const gone = await copy(kanban);
    const w = await world([a.dir, gone.dir, b.dir], a.env);
    await rm(gone.dir, { recursive: true, force: true });
    await summary(w);
    for (const fx of [a, b]) {
      const own = startedIn(w.runner.spawned, fx.dir);
      const commands = wingfoilCommands(own);
      console.info(
        `task-105 cold summary, one project: ${commands.length} CLI processes (${commands.join(', ')}), ${own.length - commands.length} git`,
      );
      expect(commands.length).toBeLessThanOrEqual(page.length);
      for (const c of commands) expect(page, c).toContain(c);
      expect(gitLogs(own)).toBe(2);
    }
    expect(startedIn(w.runner.spawned, gone.dir)).toEqual([]);
    // Every process of the summary was started in a listed project.
    expect(w.runner.spawned.every((s) => within(s.cwd, a.dir) || within(s.cwd, b.dir))).toBe(true);
  }, 300_000);

  it('warm: a repeated summary starts 0 processes for N projects', async () => {
    const a = await copy(kanban);
    const b = await copy(preset);
    const w = await world([a.dir, b.dir], a.env);
    const cold = await summary(w);
    const before = w.runner.spawned.length;
    expect(await summary(w)).toEqual(cold);
    await summary(w);
    expect(w.runner.spawned.length).toBe(before);
  }, 300_000);

  it('after a warm /today and /progress of each project, a summary starts 0 processes', async () => {
    const a = await copy(kanban);
    const b = await copy(preset);
    const w = await world([a.dir, b.dir], a.env);
    for (const pid of w.ids) {
      expect((await w.get(`/api/p/${pid}/today`)).status).toBe(200);
      expect((await w.get(`/api/p/${pid}/progress`)).status).toBe(200);
    }
    const before = w.runner.spawned.length;
    await summary(w);
    expect(w.runner.spawned.length).toBe(before);
  }, 300_000);
});
