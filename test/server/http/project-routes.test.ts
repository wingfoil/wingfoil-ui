// spec-004 §3 v0.1 read routes over the snapshot (task-012): `GET /api/server`, `/api/p/:pid`,
// `/config`, `/elements[?archived=true]`, `/elements/:eid`, `/elements/:eid/history`,
// `/directives`, `/directives/:did`, `/docs`, `/files/tree`, `/files/content` — on copies of the
// kanban and custom fixtures (pinned CLI, real git), every body checked against its schema in
// `contracts/api/`, `X-Repo-State` on every read, 404 for unknown ids, a failed direct read scoped
// to its element (502 `read-error`), an unreadable `memory.yaml` degrading the type-dependent
// features only, a failed `dna show` confined to the DNA (S-27.1), and the identity read from the
// watched state (0 processes for `GET /api/p/:pid` and `PUT role-view` on a warm cache).
// The bodies are read as untyped JSON: each is validated against its schema first.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { appendFile, mkdtemp, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { rangeLabel, registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { registerRoleViewRoute } from '../../../server/src/http/role-view.js';
import { registerServerRoute } from '../../../server/src/http/server-route.js';
import { createSnapshotIdentitySource } from '../../../server/src/identity/snapshot-identity.js';
import { createLogger } from '../../../server/src/logging.js';
import { nodeReadFs, type ReadFs } from '../../../server/src/reads/confine.js';
import { REPO_STATE_HEADER } from '../../../server/src/snapshot/state.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import type { StateStore } from '../../../server/src/state/store.js';
import { pinnedCli, pinnedVersion, pinnedVersionText, REPO_ROOT } from '../../harness/cli.js';
import {
  addLongIdElement,
  addOperations,
  AMEND_REASON,
  buildFixture,
  copyFixture,
  installCliStub,
  PARK_REASON,
  type Fixture,
} from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git, run } from '../../harness/run.js';
import { auditedSnapshots, type AuditedRunner } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });
const STATE = /^[0-9a-f]{40}\.[0-9a-f]{16}$/;

// Every schema of contracts/ the API schemas refer to, by $id, so that `$ref`s resolve.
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

let root: string;
let kanbanTemplate: Fixture;
let customTemplate: Fixture;
/** The custom fixture with the WingFoil 0.3 operations (`addOperations`), built once (bug-028). */
let operationsTemplate: Fixture;
/**
 * The kanban fixture for element addressing (task-057): `task-003-logout` deprecated, a hand-made
 * `task-001-duplicate-number` (the short id `task-001` ambiguous), a hand-made archived
 * `task-002-old-reset` (the short id `task-002` live and archived), and a task with a 252-character
 * id ({@link longId}), submitted.
 */
let addressingTemplate: Fixture;
let longId: string;
let n = 0;
const registries: Snapshots[] = [];
let app: FastifyInstance | undefined;

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-routes-')));
  kanbanTemplate = await buildFixture('kanban', { root: path.join(root, 'kanban') });
  customTemplate = await buildFixture('custom', { root: path.join(root, 'custom') });
  // bug-028: the fixture content the CLI makes is built here, once, not in a test body.
  operationsTemplate = await copyFixture(customTemplate, path.join(root, 'operations'));
  await addOperations(operationsTemplate);
  addressingTemplate = await copyFixture(kanbanTemplate, path.join(root, 'addressing'));
  await addressingContent(addressingTemplate);
}, HEAVY_MS);

/** A hand-made element file next to `task-004-session-timeout` (P4 of task-057's design). */
async function handMade(fx: Fixture, id: string, title: string, status: string): Promise<void> {
  const dir = path.join(fx.dir, 'docs/memory/task');
  const text = (await readFile(path.join(dir, 'task-004-session-timeout.md'), 'utf8'))
    .replace(/^id: .*$/m, `id: ${id}`)
    .replace(/^title: .*$/m, `title: "${title}"`)
    .replace(/^status: .*$/m, `status: ${status}`);
  await writeFile(path.join(dir, `${id}.md`), text);
}

async function addressingContent(fx: Fixture): Promise<void> {
  await run(process.execPath, [pinnedCli().script, 'memory', 'deprecate', 'task-003-logout', '--reason', 'Obsolete'], {
    cwd: fx.dir,
    env: fx.env,
  });
  await handMade(fx, 'task-001-duplicate-number', 'Duplicate \u202enumber', 'draft');
  await handMade(fx, 'task-002-old-reset', 'Old reset', 'deprecated');
  await git(fx.dir, ['add', '-A'], fx.env);
  await git(fx.dir, ['commit', '-qm', 'docs: hand-made elements for the short ids'], fx.env);
  longId = (await addLongIdElement(fx)).id;
  // A full id equal to another element's short id (review round 1, m1): a live `task-004` beside
  // `task-004-session-timeout`, an archived `task-005` beside the live long-id `task-005-…`.
  await handMade(fx, 'task-004', 'Full id like a short id', 'draft');
  await handMade(fx, 'task-005', 'Archived full id like a short id', 'deprecated');
  await git(fx.dir, ['add', '-A'], fx.env);
  await git(fx.dir, ['commit', '-qm', 'docs: hand-made elements whose full id is a short id'], fx.env);
}

afterEach(async () => {
  await app?.close();
  app = undefined;
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await rm(root, { recursive: true, force: true });
});

interface Console {
  fx: Fixture;
  pid: string;
  store: StateStore;
  runner: AuditedRunner;
  get(url: string): Promise<{ status: number; state: string | undefined; body: any }>;
}

async function start(
  template: Fixture,
  options: {
    fs?: ReadFs;
    prepare?: (fx: Fixture) => Promise<void>;
    failLog?: boolean;
    name?: string;
    failUpdate?: boolean;
    /** Where the logger writes (default: nowhere). */
    log?: string[];
  } = {},
): Promise<Console> {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  await options.prepare?.(fx);
  const audited = auditedSnapshots(fx.env, options.fs ? { fs: options.fs } : {});
  if (options.failLog) {
    // A git log that ends badly (its output over the runner's limit), every other process real.
    const run = audited.runner.run.bind(audited.runner);
    audited.runner.run = async (request) =>
      request.args.includes('log')
        ? { exitCode: null, signal: 'SIGKILL', stdout: '', stderr: '', ended: 'overflow', durationMs: 1 }
        : run(request);
  }
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: options.name ?? fx.name, remote: '' });
  // A state that cannot be written (read-only folder, full disk).
  if (options.failUpdate)
    store.update = () => Promise.reject(Object.assign(new Error('EROFS /secret/path'), { name: 'StateWriteError' }));
  const logger = createLogger(
    options.log
      ? new Writable({
          write: (chunk: Buffer, _e, cb) => {
            options.log!.push(chunk.toString());
            cb();
          },
        })
      : sink,
  );
  app = await buildApp({
    staticDir: '/nonexistent',
    logger,
    security,
    register: (a) => {
      const identity = createSnapshotIdentitySource(audited.snapshots);
      registerServerRoute(a, { store, version: '9.9.9-test' });
      registerProjectRoutes(a, { store, snapshots: audited.snapshots });
      registerRoleViewRoute(a, { store, identity });
    },
  });
  const get = async (url: string) => {
    const res = await app!.inject({ method: 'GET', url, headers: AUTH });
    const header = res.headers[REPO_STATE_HEADER.toLowerCase()];
    return { status: res.statusCode, state: typeof header === 'string' ? header : undefined, body: res.json() };
  };
  return { fx, pid: entry.id, store, runner: audited.runner, get };
}

describe('GET /api/server', () => {
  it('answers the UI version, the supported range, the capability table and the state warnings', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get('/api/server');
    expect(res.status).toBe(200);
    expectSchema('server.schema.json', res.body);
    expect(res.body).toMatchObject({ version: '9.9.9-test', range: { min: '0.2.2', max: '0.3.x' }, warnings: [] });
    expect(res.body.range).toEqual({ min: '0.2.2', max: '0.3.x' });
    expect(res.body.capabilities.map((x: { id: string }) => x.id)).toContain('field-editing');
    expect(c.runner.spawned).toEqual([]);
  });
});

describe('GET /api/p/:pid — the project header', () => {
  it('names the project, its version in range, the identity and the repository state', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}`);
    expect(res.status).toBe(200);
    expectSchema('project.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    expect(res.body).toMatchObject({
      id: c.pid,
      name: 'kanban',
      wingfoil: {
        text: expect.stringMatching(pinnedVersionText()),
        version: pinnedVersion(),
        state: 'in-range',
        inRange: true,
        source: 'project',
      },
      identity: { kind: 'member', name: 'Alex' },
      readOnly: [],
      repository: { state: res.state, localChanges: 0 },
    });
    expect(res.body.capabilities.missing).toEqual([]);
    expect(res.body).not.toHaveProperty('dnaError');
  });

  it('starts 0 processes on a warm cache, also for PUT role-view (spec-004 §4 rows 1–6)', async () => {
    const c = await start(kanbanTemplate);
    await c.get(`/api/p/${c.pid}`);
    const before = c.runner.spawned.length;
    expect((await c.get(`/api/p/${c.pid}`)).status).toBe(200);
    const put = await app!.inject({
      method: 'PUT',
      url: `/api/p/${c.pid}/role-view`,
      headers: { ...AUTH, 'content-type': 'application/json' },
      payload: { role: 'developer' },
    });
    expect(put.statusCode).toBe(204);
    expect(c.runner.spawned.length).toBe(before);
    expect((await c.get(`/api/p/${c.pid}`)).body.roleView).toBe('developer');
    expect(c.runner.spawned.length).toBe(before);
  });

  it('marks the project read-only for a user who is not in the team', async () => {
    const c = await start(kanbanTemplate, {
      prepare: async (fx) => {
        await git(fx.dir, ['config', 'user.email', 'riley@example.test'], fx.env);
      },
    });
    const res = await c.get(`/api/p/${c.pid}`);
    expect(res.body.identity).toEqual({
      kind: 'not-in-team',
      email: 'riley@example.test',
      source: 'repository',
    });
    expect(res.body.readOnly).toEqual([{ code: 'not-in-team' }]);
    const elements = await c.get(`/api/p/${c.pid}/elements`);
    const verbs = elements.body.elements.flatMap((e: any) => e.descriptor.verbs);
    expect(verbs.length).toBeGreaterThan(0);
    expect(verbs.every((v: any) => v.enabled === false && v.reason.code === 'not-in-team')).toBe(true);
  });

  it('S-27.1: a failed dna show is reported, the header still answers', async () => {
    const c = await start(kanbanTemplate, {
      prepare: (fx) => appendFile(path.join(fx.dir, '.wingfoil', 'dna.yaml'), 'project: [unclosed\n  : :\n'),
    });
    const res = await c.get(`/api/p/${c.pid}`);
    expect(res.status).toBe(200);
    expectSchema('project.schema.json', res.body);
    expect(res.body.dnaError).toMatchObject({
      code: 'cli-refused',
      message: expect.stringMatching(/E_YAML_PARSE_ERROR/),
    });
    expect(res.body.name).toBe('kanban');
    const config = await c.get(`/api/p/${c.pid}/config`);
    expect(config.status).toBe(200);
    expectSchema('config.schema.json', config.body);
    expect(config.body.dna.error.code).toBe('cli-refused');
    expect(config.body.types.data.types).toHaveProperty('task');
    const elements = await c.get(`/api/p/${c.pid}/elements`);
    expect(elements.status).toBe(200);
    expect(elements.body.elements).toHaveLength(5);
  });
});

// Review round 3 m1 (pre-existing): a failed git status read (a bad configuration value) is a 500
// whose log line names the kind and the exit only, never git's message — it quotes the value.
// task-101 (spec-004 erratum, ruling N-086): the header answers 200, read-only with
// `repository-unavailable`; another read route keeps the 500. Neither body nor log quotes git.
describe("review round 3 m1 — a failed git read: git's message in neither the log nor the body", () => {
  it('a bad numeric config value from an included working-tree file', async () => {
    const ESC = String.fromCharCode(0x1b);
    const MARK = 'EVIL-MARKER-4711';
    const log: string[] = [];
    let dir = '';
    const c = await start(kanbanTemplate, {
      log,
      prepare: async (fx) => {
        dir = fx.dir;
        await writeFile(path.join(fx.dir, 'evil.cfg'), `[core]\n\tbigFileThreshold = "${ESC}[31m${MARK}"\n`);
        await git(fx.dir, ['config', 'include.path', '../evil.cfg'], fx.env);
      },
    });
    const header = await c.get(`/api/p/${c.pid}`);
    expect(header.status).toBe(200);
    expectSchema('project.schema.json', header.body);
    expect(header.body).toMatchObject({ repository: null, identity: { kind: 'no-identity' } });
    expect(JSON.stringify(header.body)).not.toContain(MARK);
    const res = await c.get(`/api/p/${c.pid}/elements`);
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { code: 'internal', message: 'Internal error' } });
    const written = log.join('');
    expect(written).toMatch(/repository unavailable/);
    expect(written).toMatch(/git read failed/);
    expect(written).not.toContain(MARK);
    expect(written).not.toContain(ESC);
    expect(written).not.toContain(dir);
  });
});

describe('review round 1 n1 — an unrecognised --version text reaches the header sanitised', () => {
  it('the project folder redacted, a control and a bidi character as visible escapes', async () => {
    const RLO = String.fromCharCode(0x202e);
    const ESC = String.fromCharCode(0x1b);
    let dir = '';
    const c = await start(kanbanTemplate, {
      prepare: async (fx) => {
        dir = fx.dir;
        await installCliStub(fx, { version: `banana ${fx.dir}/x ${ESC}[31m${RLO}txt` });
      },
    });
    const header = await c.get(`/api/p/${c.pid}`);
    expect(header.status).toBe(200);
    expectSchema('project.schema.json', header.body);
    expect(header.body.wingfoil).toMatchObject({ version: null, state: 'unrecognised', inRange: false });
    expect(header.body.wingfoil.text).toBe('banana <project>/x \\x1b[31m\\u202etxt');
    expect(JSON.stringify(header.body)).not.toContain(dir);
  });
});

describe('a version outside the range (user decision 2026-10-06, open point 26)', () => {
  it('names the range as "<min> to <max>" in the read-only reason and in every disabled verb', async () => {
    expect(rangeLabel()).toBe('0.2.2 to 0.3.x');
    const c = await start(kanbanTemplate, {
      prepare: async (fx) => void (await installCliStub(fx, { version: '0.4.0' })),
    });
    const header = await c.get(`/api/p/${c.pid}`);
    expect(header.status).toBe(200);
    expectSchema('project.schema.json', header.body);
    expect(header.body.wingfoil).toMatchObject({ version: '0.4.0', inRange: false, state: 'above' });
    expect(header.body.readOnly).toEqual([{ code: 'version-unsupported', range: '0.2.2 to 0.3.x' }]);
    const elements = await c.get(`/api/p/${c.pid}/elements`);
    const reasons = elements.body.elements.flatMap((e: any) => e.descriptor.verbs.map((v: any) => v.reason));
    expect(reasons.length).toBeGreaterThan(0);
    expect(reasons.every((r: any) => r.code === 'version-unsupported' && r.range === '0.2.2 to 0.3.x')).toBe(true);
  });
});

describe('name and remote refreshed on open (spec-006 §2, task-008 decision 28)', () => {
  it('updates the stored name from the DNA and the remote from origin, with no process on a warm cache', async () => {
    const c = await start(kanbanTemplate, { name: 'folder-name' });
    const origin = (await git(c.fx.dir, ['remote', 'get-url', 'origin'], c.fx.env)).stdout.trim();
    expect(origin).not.toBe('');
    expect(c.store.get(c.pid)).toMatchObject({ name: 'folder-name', remote: '' });
    expect((await c.get(`/api/p/${c.pid}`)).body.name).toBe('kanban');
    expect(c.store.get(c.pid)).toMatchObject({ name: 'kanban', remote: origin });
    const before = c.runner.spawned.length;
    expect((await c.get(`/api/p/${c.pid}`)).status).toBe(200);
    expect(c.runner.spawned.length).toBe(before);
  });

  it('is best-effort: a failed state write still answers the header with the fresh name', async () => {
    const c = await start(kanbanTemplate, { name: 'folder-name', failUpdate: true });
    for (let i = 0; i < 2; i += 1) {
      const header = await c.get(`/api/p/${c.pid}`);
      expect(header.status).toBe(200);
      expect(header.body.name).toBe('kanban');
    }
    expect(c.store.get(c.pid)?.name).toBe('folder-name');
  });

  it('keeps the stored name when the DNA has none, and an empty remote without origin', async () => {
    const c = await start(kanbanTemplate, {
      name: 'kept-name',
      prepare: async (fx) => {
        await git(fx.dir, ['remote', 'remove', 'origin'], fx.env);
        const dna = path.join(fx.dir, '.wingfoil', 'dna.yaml');
        await writeFile(dna, (await readFile(dna, 'utf8')).replace(/^ {2}name: .*$/m, ''));
      },
    });
    const header = await c.get(`/api/p/${c.pid}`);
    expect(header.status).toBe(200);
    expect(header.body.name).toBe('kept-name');
    expect(c.store.get(c.pid)).toMatchObject({ name: 'kept-name', remote: '' });
  });
});

describe('GET /api/p/:pid/config', () => {
  it('answers the DNA, the paths, the workflows and the types with their resolved states', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}/config`);
    expect(res.status).toBe(200);
    expectSchema('config.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    expect(res.body.dna.data.project.name).toBe('kanban');
    expect(res.body.paths.data).toHaveProperty('config');
    expect(res.body.workflows.data.workflows.length).toBeGreaterThan(0);
    for (const type of Object.values(res.body.types.data.types) as { states: { sequence: string[] } }[]) {
      expect(type.states.sequence.length).toBeGreaterThan(0);
    }
  });
});

describe('GET /api/p/:pid/elements', () => {
  it('lists every element with its marker and descriptor (M-01.1, M-01.2)', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements`);
    expect(res.status).toBe(200);
    expectSchema('elements.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    const elements = res.body.elements as any[];
    expect(elements.filter((e) => e.type === 'task')).toHaveLength(4);
    expect(elements.filter((e) => e.type === 'bug')).toHaveLength(1);
    expect(elements.every((e) => e.localChanges === false && e.descriptor.id === e.id)).toBe(true);
    expect(
      elements
        .filter((e) => e.descriptor.bucket === 'to-approve')
        .map((e) => e.id)
        .sort(),
    ).toEqual(['bug-001-crash-on-save', 'task-001-login-form']);
    const rejected = elements.find((e) => e.id === 'task-002-password-reset').descriptor;
    expect(rejected.rejection).toMatchObject({ by: 'Morgan', reason: 'Missing acceptance criteria' });
  });

  it('adds the archived elements with ?archived=true', async () => {
    const c = await start(kanbanTemplate);
    const plain = await c.get(`/api/p/${c.pid}/elements`);
    const all = await c.get(`/api/p/${c.pid}/elements?archived=true`);
    expect(all.status).toBe(200);
    expectSchema('elements.schema.json', all.body);
    expect(all.body.elements.length).toBeGreaterThanOrEqual(plain.body.elements.length);
    expect((await c.get(`/api/p/${c.pid}/elements?archived=maybe`)).status).toBe(400);
  });

  it('marks an element with local changes and disables its verbs', async () => {
    const c = await start(kanbanTemplate, {
      prepare: async (fx) => {
        const file = path.join(fx.dir, 'docs/memory/task/task-001-login-form.md');
        await writeFile(file, (await readFile(file, 'utf8')).replace('title: "Login form"', 'title: "Login form v2"'));
      },
    });
    const res = await c.get(`/api/p/${c.pid}/elements`);
    const task = res.body.elements.find((e: any) => e.id === 'task-001-login-form');
    expect(task).toMatchObject({ title: 'Login form v2', localChanges: true });
    expect(task.descriptor.verbs.every((v: any) => v.reason?.code === 'local-changes')).toBe(true);
    expect((await c.get(`/api/p/${c.pid}`)).body.repository.localChanges).toBe(1);
  });
});

describe('GET /api/p/:pid/elements/:eid and /history', () => {
  it('answers one element with its frontmatter, body, descriptor and required fields', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-002-password-reset`);
    expect(res.status).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    expect(res.body.element).toMatchObject({ id: 'task-002-password-reset', localChanges: false });
    expect(res.body.frontmatter).toMatchObject({ id: 'task-002-password-reset', status: 'draft' });
    expect(typeof res.body.body).toBe('string');
    expect(res.body.descriptor.rejection.by).toBe('Morgan');
    expect(Array.isArray(res.body.required)).toBe(true);
  });

  it('answers the resolved states of the element type, for the state machine chips (task-018)', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-001-login-form`);
    expectSchema('element.schema.json', res.body);
    // kanban: every type takes `defaults.states` (spec-001 §4.1).
    expect(res.body.states).toEqual({
      sequence: ['draft', 'pending', 'approved'],
      gates: { pending: { reject: 'draft' } },
    });
  });

  it('answers an element of a type memory.yaml does not declare: undeclared descriptor, no states (task-018)', async () => {
    // The server reads memory.yaml without the `bug` type; the CLI still lists the bug element.
    const fs: ReadFs = {
      ...nodeReadFs,
      readFile: async (f) => {
        const text = await nodeReadFs.readFile(f);
        return f.endsWith(`${path.sep}memory.yaml`) ? text.replace(/\n {2}bug:\n(?: {4}.*\n)+/, '\n') : text;
      },
    };
    const c = await start(kanbanTemplate, { fs });
    const res = await c.get(`/api/p/${c.pid}/elements/bug-001-crash-on-save`);
    expect(res.status).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.body.descriptor.kind).toBe('undeclared');
    expect(res.body.required).toEqual([]);
    expect(res.body).not.toHaveProperty('states');
  });

  it('answers the type states of an archived element (task-018)', async () => {
    // `task-003-logout` is deprecated in the addressing fixture (built once, bug-028).
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-003-logout`);
    expect(res.status).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.body.element.status).toBe('deprecated');
    expect(res.body.descriptor.kind).toBe('archived');
    expect(res.body.states).toEqual({
      sequence: ['draft', 'pending', 'approved'],
      gates: { pending: { reject: 'draft' } },
    });
  });

  it('answers the memory history of an element', async () => {
    const c = await start(kanbanTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-002-password-reset/history`);
    expect(res.status).toBe(200);
    expectSchema('history.schema.json', res.body);
    expect(res.body.entries.map((e: any) => e.operation)).toEqual(['add', 'submit', 'reject']);
  });

  // task-048 (bug-026): WingFoil 0.3.x's operations in the history and in the Memory events. The
  // operations are committed once in the file's hook (bug-028): each body reads one history.
  const historyOf = async (c: Console, id: string) => {
    const res = await c.get(`/api/p/${c.pid}/elements/${id}/history`);
    expect(res.status, id).toBe(200);
    expectSchema('history.schema.json', res.body);
    return res.body.entries as any[];
  };

  it('answers the history of a plan closed by hand', async () => {
    const entries = await historyOf(await start(operationsTemplate), 'history-probe-plan');
    expect(entries.map((e) => [e.operation, e.from, e.to])).toEqual([
      ['add', null, 'draft'],
      ['submit', 'draft', 'active'],
      ['finalize', 'active', 'done'],
    ]);
  });

  it('answers the history of a parked element, contract fields only', async () => {
    const parked = await historyOf(await start(operationsTemplate), 'task-005-parked-work');
    expect(parked.slice(-2).map((e) => [e.operation, e.from, e.to, e.reason])).toEqual([
      ['start', 'backlog', 'in-progress', null],
      ['park', 'in-progress', 'backlog', PARK_REASON],
    ]);
    // D48-8: the entries carry the contract's fields only (0.3.x's `wingfoil` is commit text).
    for (const e of parked) {
      expect(Object.keys(e).sort()).toEqual([
        'approver',
        'author',
        'from',
        'operation',
        'reason',
        'sha',
        'subject',
        'timestamp',
        'to',
      ]);
    }
  });

  it('answers the history of an amended element', async () => {
    const amended = (await historyOf(await start(operationsTemplate), 'dl-002-use-fastify')).at(-1);
    expect([amended.operation, amended.approver, amended.reason]).toEqual([
      'amend',
      'Morgan <morgan@example.test> (approver)',
      AMEND_REASON,
    ]);
  });

  it('lists the 0.3 operations but assign in the Memory events', async () => {
    const c = await start(operationsTemplate);
    const res = await c.get(`/api/p/${c.pid}/events/memory?limit=100`);
    expect(res.status).toBe(200);
    expectSchema('memory-events.schema.json', res.body);
    const ops = new Set((res.body.events as any[]).map((e) => e.operation));
    for (const op of ['start', 'finalize', 'sync', 'amend', 'park']) expect(ops.has(op), op).toBe(true);
    expect(ops.has('assign')).toBe(false);
  });

  it('answers 404 to an unknown element, also on /history, starting no history process', async () => {
    const c = await start(kanbanTemplate);
    for (const url of ['task-999-nothing', 'task-999-nothing/history', '..%2F..%2Fetc%2Fhosts']) {
      const res = await c.get(`/api/p/${c.pid}/elements/${url}`);
      expect(res.status, url).toBe(404);
      expect(res.body.error.code).toBe('not-found');
    }
    expect(c.runner.wingfoilCommands().filter((x) => x.startsWith('memory history'))).toEqual([]);
  });

  it('scopes a failed direct read to its element: 502 read-error, the others readable', async () => {
    const c = await start(kanbanTemplate, {
      prepare: (fx) =>
        appendFile(path.join(fx.dir, 'docs/memory/task/task-003-logout.md'), `\n${'x'.repeat(5 * 1024 * 1024 + 10)}\n`),
    });
    const res = await c.get(`/api/p/${c.pid}/elements/task-003-logout`);
    expect(res.status).toBe(502);
    expect(res.body).toEqual({
      error: {
        code: 'read-error',
        message: expect.stringContaining('docs/memory/task/task-003-logout.md'),
        detail: { file: 'docs/memory/task/task-003-logout.md', kind: 'shape' },
      },
    });
    expect((await c.get(`/api/p/${c.pid}/elements/task-001-login-form`)).status).toBe(200);
    expect((await c.get(`/api/p/${c.pid}/elements`)).status).toBe(200);
  });
});

describe('an unreadable memory.yaml degrades the type-dependent features only (spec-004 §5)', () => {
  it('serves the elements without descriptor, the element without required fields', async () => {
    const fs: ReadFs = {
      ...nodeReadFs,
      readFile: (f) =>
        f.endsWith(`${path.sep}memory.yaml`) ? Promise.reject(new Error('EACCES')) : nodeReadFs.readFile(f),
    };
    const c = await start(kanbanTemplate, { fs });
    const list = await c.get(`/api/p/${c.pid}/elements`);
    expect(list.status).toBe(200);
    expectSchema('elements.schema.json', list.body);
    expect(list.body.elements).toHaveLength(5);
    expect(list.body.elements.every((e: any) => e.descriptor === undefined)).toBe(true);
    // spec-011 §1: without memory.yaml no element has a short id (task-057 AC-1).
    expect(list.body.elements.filter((e: any) => 'shortId' in e)).toEqual([]);
    expect(list.body.typesError).toEqual({
      code: 'read-error',
      message: expect.any(String),
      detail: { file: '.wingfoil/memory.yaml', kind: 'missing' },
    });
    const one = await c.get(`/api/p/${c.pid}/elements/task-001-login-form`);
    expect(one.status).toBe(200);
    expect(one.body).not.toHaveProperty('descriptor');
    expect(one.body.element).not.toHaveProperty('shortId');
    expect(one.body).not.toHaveProperty('required');
    expect(one.body).not.toHaveProperty('states');
    expect((await c.get(`/api/p/${c.pid}/config`)).body.types.error.detail.kind).toBe('missing');
  });
});

describe('a failed Memory event read degrades the actors only (review round 1, finding 5)', () => {
  it('serves the elements with descriptors computed without events, and eventsError', async () => {
    const c = await start(kanbanTemplate, { failLog: true });
    const list = await c.get(`/api/p/${c.pid}/elements`);
    expect(list.status).toBe(200);
    expectSchema('elements.schema.json', list.body);
    expect(list.body.elements).toHaveLength(5);
    expect(list.body.elements.every((e: any) => e.descriptor !== undefined)).toBe(true);
    expect(list.body.eventsError).toEqual({ code: 'internal', message: expect.any(String) });
    const one = await c.get(`/api/p/${c.pid}/elements/task-002-password-reset`);
    expect(one.status).toBe(200);
    expectSchema('element.schema.json', one.body);
    expect(one.body.descriptor).not.toHaveProperty('rejection');
    expect(one.body.eventsError.code).toBe('internal');
  });
});

describe('one odd commit loses at most its own event (review round 2, finding A)', () => {
  it('a NUL past 8000 bytes and a bad ident: events kept, the refusal or skip cached for the HEAD', async () => {
    const c = await start(kanbanTemplate, {
      prepare: async (fx) => {
        // A text file past git's 8000-byte binary check, with a NUL: the patch holds a NUL.
        await writeFile(path.join(fx.dir, 'docs/memory/task/blob.txt'), `${'a'.repeat(9000)}\0z\n`);
        await git(fx.dir, ['add', '-A'], fx.env);
        await git(fx.dir, ['commit', '-qm', 'wf(task): add blob'], fx.env);
        // A wf commit whose author date git cannot print (`%aI` stays literal).
        const file = path.join(fx.dir, 'docs/memory/task/task-003-logout.md');
        await appendFile(file, '\nedited\n');
        await git(fx.dir, ['add', '-A'], fx.env);
        const tree = (await git(fx.dir, ['write-tree'], fx.env)).stdout.trim();
        const parent = (await git(fx.dir, ['rev-parse', 'HEAD'], fx.env)).stdout.trim();
        const raw = `tree ${tree}\nparent ${parent}\nauthor Mallory <m@x.test> notadate\ncommitter Mallory <m@x.test> 1700000000 +0000\n\nwf(task): submit task-003-logout\n`;
        const objects = path.join(fx.dir, '.git', 'raw-commit');
        await writeFile(objects, raw);
        const sha = (
          await git(fx.dir, ['hash-object', '-t', 'commit', '-w', '--literally', objects], fx.env)
        ).stdout.trim();
        await rm(objects);
        await git(fx.dir, ['update-ref', 'HEAD', sha], fx.env);
      },
    });
    const first = await c.get(`/api/p/${c.pid}/elements`);
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body).not.toHaveProperty('eventsError');
    const rejected = first.body.elements.find((e: any) => e.id === 'task-002-password-reset');
    expect(rejected.descriptor.rejection.by).toBe('Morgan');
    const before = c.runner.spawned.length;
    expect((await c.get(`/api/p/${c.pid}/elements`)).body).toEqual(first.body);
    expect(c.runner.spawned.length).toBe(before);
  });
});

describe('GET /api/p/:pid/directives', () => {
  it('lists the directives with "only mine" for the role view, and answers one with its body', async () => {
    const c = await start(customTemplate);
    const list = await c.get(`/api/p/${c.pid}/directives`);
    expect(list.status).toBe(200);
    expectSchema('directives.schema.json', list.body);
    expect(list.state).toMatch(STATE);
    const first = list.body.entries[0];
    const one = await c.get(`/api/p/${c.pid}/directives/${first.frontmatter.id}`);
    expect(one.status).toBe(200);
    expectSchema('directive.schema.json', one.body);
    expect(one.body.frontmatter.id).toBe(first.frontmatter.id);
    expect(typeof one.body.body).toBe('string');
    expect(list.body.entries.some((e: any) => e.mine === true)).toBe(true);
    expect((await c.get(`/api/p/${c.pid}/directives/nothing-here`)).status).toBe(404);
  });
});

describe('GET /api/p/:pid/directives with a custom directive overriding a built-in one (bug-025)', () => {
  it('lists one entry in force per id, the overridden built-ins marked, and keeps the warning', async () => {
    const c = await start(customTemplate, {
      prepare: async (fx) => {
        const builtIn = await readFile(path.join(fx.dir, '.wingfoil/directives/built-in/testing.md'), 'utf8');
        await writeFile(
          path.join(fx.dir, '.wingfoil/directives/custom/testing.md'),
          builtIn
            .replace('kind: built-in', 'kind: custom')
            .replace('title: "Testing"', 'title: "Testing (project override)"')
            .replace('# Directive — Testing', '# Directive — Testing, as this project runs it'),
        );
        await git(fx.dir, ['add', '-A'], fx.env);
        await git(fx.dir, ['commit', '-qm', 'chore(wingfoil): override the built-in testing directive'], fx.env);
        // Jordan, a developer: `testing` is bound to developer and qa.
        await git(fx.dir, ['config', 'user.email', 'jordan@example.test'], fx.env);
      },
    });
    const list = await c.get(`/api/p/${c.pid}/directives`);
    expect(list.status).toBe(200);
    expectSchema('directives.schema.json', list.body);
    const inForce = list.body.entries.filter((e: any) => !e.overridden);
    const ids: string[] = inForce.map((e: any) => e.frontmatter.id);
    expect(ids.length).toBe(new Set(ids).size);
    const testing = inForce.filter((e: any) => e.frontmatter.id === 'testing');
    expect(testing.map((e: any) => [e.path, e.frontmatter.title])).toEqual([
      ['directives/custom/testing.md', 'Testing (project override)'],
    ]);
    expect((await c.get(`/api/p/${c.pid}`)).body.roleView).toBe('developer');
    expect(testing[0].roles).toContain('developer');
    expect(testing[0].mine).toBe(true);
    // This repository's own governance (the packs adoption, GA3-11) also overrides the built-in
    // `definition-of-done` of methodology/scrum: one entry for it too, and its warning first.
    const dod = inForce.filter((e: any) => e.frontmatter.id === 'definition-of-done');
    expect(dod.map((e: any) => e.path)).toEqual(['directives/custom/definition-of-done.md']);
    // task-114 (R-06.6, D114-1, D114-2): each kind from the folder (the override declares any
    // `frontmatter.kind`), and the overridden built-ins listed too, never "mine" (D114-5).
    for (const e of list.body.entries) {
      expect(e.kind, e.path).toBe(e.path.startsWith('directives/built-in/') ? 'built-in' : 'custom');
      expect(typeof e.overridden, e.path).toBe('boolean');
    }
    const overridden = list.body.entries.filter((e: any) => e.overridden);
    expect(overridden.map((e: any) => [e.path, e.kind, e.mine])).toEqual([
      ['directives/built-in/definition-of-done.md', 'built-in', false],
      ['directives/built-in/testing.md', 'built-in', false],
    ]);
    // In the CLI's order: the built-in folder before the custom one.
    const listedPaths: string[] = list.body.entries.map((e: any) => e.path);
    expect(listedPaths.indexOf('directives/built-in/testing.md')).toBeLessThan(
      listedPaths.indexOf('directives/custom/testing.md'),
    );
    expect(list.body.warnings).toEqual([
      "directive 'definition-of-done' defined in directives/built-in/definition-of-done.md, directives/custom/definition-of-done.md; using directives/custom/definition-of-done.md",
      "directive 'testing' defined in directives/built-in/testing.md, directives/custom/testing.md; using directives/custom/testing.md",
    ]);
    const one = await c.get(`/api/p/${c.pid}/directives/testing`);
    expect(one.body.entry.path).toBe('directives/custom/testing.md');
    expect(one.body.body).toContain('# Directive — Testing, as this project runs it');
    expectSchema('directive.schema.json', one.body);
    expect(one.body.entry).toMatchObject({ kind: 'custom', overridden: false });

    // task-114 D114-3: the overridden built-in of the id, by `?overridden=true`.
    const shadowed = await c.get(`/api/p/${c.pid}/directives/testing?overridden=true`);
    expect(shadowed.status, JSON.stringify(shadowed.body)).toBe(200);
    expectSchema('directive.schema.json', shadowed.body);
    expect(shadowed.body.entry).toMatchObject({
      path: 'directives/built-in/testing.md',
      kind: 'built-in',
      overridden: true,
    });
    expect(shadowed.body.body).toContain('# Directive — Testing');
    expect(shadowed.body.body).not.toContain('as this project runs it');
    // `false` is the file in force, as without the parameter (parsed like `?archived=`).
    const inForceAgain = await c.get(`/api/p/${c.pid}/directives/testing?overridden=false`);
    expect(inForceAgain.body.entry.path).toBe('directives/custom/testing.md');
    // An id with no overridden file, and any other value of the parameter.
    const none = await c.get(`/api/p/${c.pid}/directives/wingfoil-cli?overridden=true`);
    expect(none.status).toBe(404);
    for (const value of ['1', 'yes']) {
      const res = await c.get(`/api/p/${c.pid}/directives/testing?overridden=${value}`);
      expect(res.status, `overridden=${value}`).toBe(400);
    }
  });
});

describe('GET /api/p/:pid/docs and /files (R-08.1, REQ-SEC-06)', () => {
  it('indexes paths.docs without the Memory and plan files', async () => {
    const c = await start(customTemplate);
    const res = await c.get(`/api/p/${c.pid}/docs`);
    expect(res.status).toBe(200);
    expectSchema('docs.schema.json', res.body);
    const paths = res.body.documents.map((d: { path: string }) => d.path);
    expect(paths).toContain('docs/01_vision/02_product-vision.md');
    expect(paths.filter((p: string) => p.startsWith('docs/04_memory/') || p.startsWith('docs/05_plans/'))).toEqual([]);
  });

  it('answers a document, refuses traversal as outside with 0 bytes of the target', async () => {
    const c = await start(customTemplate);
    const ok = await c.get(
      `/api/p/${c.pid}/files/content?path=${encodeURIComponent('docs/01_vision/02_product-vision.md')}`,
    );
    expect(ok.status).toBe(200);
    expectSchema('file-content.schema.json', ok.body);
    const hosts = await readFile('/etc/hosts', 'utf8').catch(() => 'no-hosts-file-here');
    for (const p of ['../../../etc/hosts', '%2e%2e%2f%2e%2e%2fetc%2fhosts', '/etc/hosts', 'docs/../../x']) {
      const res = await c.get(`/api/p/${c.pid}/files/content?path=${p.includes('%') ? p : encodeURIComponent(p)}`);
      expect(res.status, p).toBe(404);
      expect(res.body.error).toMatchObject({ code: 'not-found', detail: { kind: 'outside' } });
      expect(JSON.stringify(res.body)).not.toContain(hosts.trim().split('\n')[0]);
    }
    const memory = await c.get(`/api/p/${c.pid}/files/content?path=${encodeURIComponent('.wingfoil/dna.yaml')}`);
    expect(memory.body.error.detail.kind).toBe('not-allowed');
    expect((await c.get(`/api/p/${c.pid}/files/content`)).status).toBe(400);
  });

  it('lists the working tree one level at a time, confined', async () => {
    const c = await start(customTemplate);
    // spec-014 §3 (task-136): the whole working tree, the Memory folder flagged governed.
    const res = await c.get(`/api/p/${c.pid}/files/tree?path=docs`);
    expect(res.status).toBe(200);
    expectSchema('file-tree.schema.json', res.body);
    expect(res.body.entries.map((e: any) => e.name)).toEqual(['01_vision', '04_memory']);
    expect(res.body.entries.find((e: any) => e.name === '04_memory').governed).toBe(true);
    const top = await c.get(`/api/p/${c.pid}/files/tree`);
    expect(top.status).toBe(200);
    expectSchema('file-tree.schema.json', top.body);
    const out = await c.get(`/api/p/${c.pid}/files/tree?path=..`);
    expect(out.status).toBe(404);
    expect(out.body.error.detail.kind).toBe('outside');
  });
});

describe('unknown project ids', () => {
  it.each([
    '',
    '/config',
    '/elements',
    '/elements/task-001-login-form',
    '/elements/task-001-login-form/history',
    '/directives',
    '/directives/x',
    '/docs',
    '/files/tree',
    '/files/content?path=docs',
  ])('GET /api/p/<unknown>%s → 404 not-found, no process', async (suffix) => {
    const c = await start(kanbanTemplate);
    for (const pid of ['p_zzzzzzzzzzzz', '..%2F..%2Fetc', c.pid.toUpperCase()]) {
      const res = await c.get(`/api/p/${pid}${suffix}`);
      expect(res.status, pid).toBe(404);
      expect(res.body).toEqual({ error: { code: 'not-found', message: expect.any(String) } });
    }
    expect(c.runner.spawned).toEqual([]);
  });
});

// spec-011 §1–§4 (task-057): short ids in the read bodies, the resolution of the element read
// (Q1-a: a full id first, live before archived), the 409 of an ambiguous short id, the full id only
// on the history, and the read and history of an element whose id is 252 characters long (bug-019).
describe('element addressing — short ids and long ids (spec-011, task-057)', () => {
  const ARCHIVED_SEARCH = /^memory search --status /;

  it('serves shortId on the list rows and the element read (AC-1)', async () => {
    const c = await start(kanbanTemplate);
    const list = await c.get(`/api/p/${c.pid}/elements`);
    expectSchema('elements.schema.json', list.body);
    for (const e of list.body.elements as any[]) expect(e.shortId, e.id).toBe(/^[a-z]+-\d+/.exec(e.id)![0]);
    const one = await c.get(`/api/p/${c.pid}/elements/task-002-password-reset`);
    expectSchema('element.schema.json', one.body);
    expect(one.body.element.shortId).toBe('task-002');
  });

  it('serves no shortId for ids without a number: a release and the plans (AC-1)', async () => {
    const custom = await start(customTemplate);
    const rows = (await custom.get(`/api/p/${custom.pid}/elements`)).body.elements as any[];
    const release = rows.find((e) => e.id === 'minor-v0.1');
    expect(release).toBeDefined();
    expect(release).not.toHaveProperty('shortId');
    expect(rows.filter((e) => e.type === 'plan' && 'shortId' in e)).toEqual([]);
    expect(rows.find((e) => e.id.startsWith('task-'))?.shortId).toMatch(/^task-\d+$/);
  });

  it('a short id → 200 with the full id; a live element is chosen over an archived one (AC-2)', async () => {
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-002`);
    expect(res.status).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    expect(res.body.element).toMatchObject({ id: 'task-002-password-reset', shortId: 'task-002' });
  });

  it('a full id wins over an equal short id: live task-004 beside task-004-session-timeout (AC-2)', async () => {
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-004`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.body.element).toMatchObject({ id: 'task-004', title: 'Full id like a short id', status: 'draft' });
  });

  it('an archived full id wins over a live short id: archived task-005 beside task-005-… (Q1-a)', async () => {
    expect(longId.startsWith('task-005-')).toBe(true);
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-005`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.body.element).toMatchObject({ id: 'task-005', status: 'deprecated' });
  });

  it('a live full id starts no archived search (E3)', async () => {
    const c = await start(addressingTemplate);
    expect((await c.get(`/api/p/${c.pid}/elements/task-002-password-reset`)).status).toBe(200);
    expect(c.runner.wingfoilCommands().filter((x) => ARCHIVED_SEARCH.test(x))).toEqual([]);
  });

  it('an archived element is reached by its short id when no live element has it (E3)', async () => {
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-003`);
    expect(res.status).toBe(200);
    expectSchema('element.schema.json', res.body);
    expect(res.body.element).toMatchObject({ id: 'task-003-logout', status: 'deprecated', shortId: 'task-003' });
  });

  it('an ambiguous short id → 409 ambiguous-id with the candidates, titles escaped (AC-2)', async () => {
    const c = await start(addressingTemplate);
    const res = await c.get(`/api/p/${c.pid}/elements/task-001`);
    expect(res.status).toBe(409);
    expectSchema('element.refusal.schema.json', res.body);
    expect(res.state).toMatch(STATE);
    expect(res.body).toEqual({
      error: {
        code: 'ambiguous-id',
        message: expect.any(String),
        detail: {
          candidates: [
            {
              id: 'task-001-duplicate-number',
              shortId: 'task-001',
              title: 'Duplicate \\u202enumber',
              type: 'task',
              status: 'draft',
            },
            { id: 'task-001-login-form', shortId: 'task-001', title: 'Login form', type: 'task', status: 'pending' },
          ],
          more: 0,
        },
      },
    });
  });

  it.each(['task-999', 'task-3', 'task-0003', 'TASK-003', 'task-003-', 'task-003-logou'])(
    'an unknown id %s → 404 not-found (E2)',
    async (eid) => {
      const c = await start(addressingTemplate);
      const res = await c.get(`/api/p/${c.pid}/elements/${eid}`);
      expect(res.status).toBe(404);
      expectSchema('element.refusal.schema.json', res.body);
      expect(res.body).toEqual({ error: { code: 'not-found', message: expect.any(String) } });
    },
  );

  it('the history takes the full id only: a short id → 404, no wingfoil process on a read state (AC-2)', async () => {
    const c = await start(addressingTemplate);
    expect((await c.get(`/api/p/${c.pid}/elements?archived=true`)).status).toBe(200);
    const before = c.runner.wingfoilCommands().length;
    for (const eid of ['task-002', 'task-003']) {
      const res = await c.get(`/api/p/${c.pid}/elements/${eid}/history`);
      expect(res.status, eid).toBe(404);
      expect(res.body.error.code).toBe('not-found');
    }
    expect(c.runner.wingfoilCommands().slice(before)).toEqual([]);
  });

  it('reads an element whose id is 252 characters long and its history (bug-019, AC-3)', async () => {
    expect(longId).toHaveLength(252);
    const c = await start(addressingTemplate);
    const one = await c.get(`/api/p/${c.pid}/elements/${longId}`);
    expect(one.status, JSON.stringify(one.body)).toBe(200);
    expectSchema('element.schema.json', one.body);
    expect(one.body.element).toMatchObject({ id: longId, status: 'pending', shortId: longId.slice(0, 8) });
    const history = await c.get(`/api/p/${c.pid}/elements/${encodeURIComponent(longId)}/history`);
    expect(history.status).toBe(200);
    expectSchema('history.schema.json', history.body);
    expect(history.body.entries.map((e: any) => e.operation)).toEqual(['add', 'submit']);
  });
});
