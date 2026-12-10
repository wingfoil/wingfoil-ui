// task-101 (bug-057; spec-004 erratum, ruling N-086) — a repository configuration git cannot read
// (`fatal: bad config line …`, exit 128). task-094 made the identity readers answer "no identity" on
// it (kept below); task-101 makes the project header answer 200, read-only with no identity:
// `identity` `no-identity`, `readOnly` `not-in-team` and `repository-unavailable`, `repository: null`,
// `conditions: []`, `X-Repo-State: unavailable` (design items 1, 2), cold and warm. A warm failure
// drops the cached state and publishes `repo` with state `unavailable` once; the first check that
// succeeds publishes the new state again (item 4). The other project read routes keep 500
// `internal` (item 3, characterization), and a write stays refused and touches nothing (item 3,
// characterization). Git's message (the config marker) is never in a body.
import { Ajv } from 'ajv';
import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { readdir, readFile, mkdtemp, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { GitReadError } from '../../../server/src/git/git.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerElementWriteRoutes } from '../../../server/src/http/element-writes.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLocalIdentitySource } from '../../../server/src/identity/project-identity.js';
import { createLogger } from '../../../server/src/logging.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import { LocalProcessRunner } from '../../../server/src/process/runner.js';
import type { SnapshotsOptions } from '../../../server/src/snapshot/snapshots.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import type { StateStore } from '../../../server/src/state/store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { auditedSnapshots, processKind } from '../snapshot/support.js';

const MARKER = 'private-config-marker';
const AUTH = { authorization: 'Bearer test-token' };
const TIMEOUT = 'task-004-session-timeout'; // kanban: draft

const ajv = new Ajv({ allErrors: true });
const CONTRACTS = path.join(REPO_ROOT, 'contracts');
for (const dir of ['api', 'cli', 'files']) {
  for (const file of await readdir(path.join(CONTRACTS, dir))) {
    if (file.endsWith('.schema.json')) {
      ajv.addSchema(JSON.parse(await readFile(path.join(CONTRACTS, dir, file), 'utf8')) as object);
    }
  }
}
ajv.addSchema(JSON.parse(await readFile(path.join(CONTRACTS, 'capabilities.schema.json'), 'utf8')) as object);
const projectSchema = ajv.getSchema('https://wingfoil-ui.local/contracts/api/project.schema.json')!;

let root: string;
let template: Fixture;
let copies = 0;
let app: FastifyInstance | undefined;
let snapshots: Snapshots | undefined;

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-broken-config-review-')));
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(async () => {
  await app?.close();
  await snapshots?.closeAll();
  app = undefined;
  snapshots = undefined;
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

async function fresh(): Promise<Fixture> {
  return copyFixture(template, path.join(root, `copy-${++copies}`));
}

/** Replace `.git/config` with a file git cannot parse; answers the original bytes. */
async function breakConfig(fx: Fixture): Promise<Buffer> {
  const file = path.join(fx.dir, '.git', 'config');
  const original = await readFile(file);
  await writeFile(file, `[core\n\tbad line ${MARKER}\n`);
  return original;
}

/** Every path under `dir` with its size (`dir` for a directory), sorted. */
async function listing(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const rows = await Promise.all(
    entries.map(async (e) => {
      const full = path.join(e.parentPath, e.name);
      return `${path.relative(dir, full)}:${e.isFile() ? (await stat(full)).size : 'dir'}`;
    }),
  );
  return rows.sort();
}

interface Console {
  fx: Fixture;
  pid: string;
  store: StateStore;
  events: unknown[];
  runner: ReturnType<typeof auditedSnapshots>['runner'];
  snapshots: Snapshots;
  get: (suffix?: string) => Promise<LightMyRequestResponse>;
}

/** A console on a fresh kanban copy: the project routes and the governed writes. */
async function openConsole(options: Partial<SnapshotsOptions> = {}): Promise<Console> {
  const fx = await fresh();
  const audited = auditedSnapshots(fx.env, options);
  snapshots = audited.snapshots;
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
  const built = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
    security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
    register: (server) => {
      registerProjectRoutes(server, { store, snapshots: audited.snapshots });
      registerElementWriteRoutes(server, {
        store,
        snapshots: audited.snapshots,
        writeLock: new InProcessWriteLock(),
        bus: audited.bus,
      });
    },
  });
  app = built;
  return {
    fx,
    pid: entry.id,
    store,
    events: audited.events,
    runner: audited.runner,
    snapshots: audited.snapshots,
    get: (suffix = '') => built.inject({ method: 'GET', url: `/api/p/${entry.id}${suffix}`, headers: AUTH }),
  };
}

/** The degraded header of design item 1 (the kanban fixture's WingFoil is in range). */
function expectUnavailableHeader(response: LightMyRequestResponse, pid: string): void {
  expect(response.body).not.toContain(MARKER);
  expect(response.statusCode, response.body).toBe(200);
  expect(response.headers['x-repo-state']).toBe('unavailable');
  const body = response.json();
  expect(body).toMatchObject({
    id: pid,
    identity: { kind: 'no-identity' },
    roleViews: [],
    roleView: null,
    readOnly: [{ code: 'not-in-team' }, { code: 'repository-unavailable' }],
    repository: null,
    conditions: [],
  });
  expect(body.wingfoil).toMatchObject({ inRange: true, source: 'project' });
  expect(body.capabilities.capabilities.length).toBeGreaterThan(0);
  expect(typeof body.name).toBe('string');
  expect(projectSchema(body), JSON.stringify(projectSchema.errors)).toBe(true);
}

const unavailableEvents = (events: unknown[], pid: string) =>
  events.filter((e) => JSON.stringify(e) === JSON.stringify({ event: 'repo', data: { pid, state: 'unavailable' } }));

describe('task-094 — broken configuration through the identity source (kept)', () => {
  it('the local identity source still reads DNA through the real pinned CLI', async () => {
    const fx = await fresh();
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
    await breakConfig(fx);
    const source = createLocalIdentitySource({ runner: new LocalProcessRunner(), env: fx.env });
    expect(await source.identify(entry)).toEqual({ kind: 'no-identity' });
  });
});

describe('task-101 AC-1 — the project header on an unreadable repository configuration', () => {
  it('row 1 — cold: 200, no identity, read-only, repository null, X-Repo-State unavailable; the email is never read', async () => {
    const c = await openConsole();
    await breakConfig(c.fx);
    const response = await c.get();
    expectUnavailableHeader(response, c.pid);
    // No identity is ever guessed: no `git config --get-regexp …email` process ran.
    const emailReads = c.runner.spawned.filter(
      (r) => processKind(r) === 'git' && r.args.includes('--get-regexp') && r.args.some((a) => /email/.test(a)),
    );
    expect(emailReads).toEqual([]);
  });

  it('row 2 — warm: a failed check drops the cached member, publishes `repo` unavailable once, the header degrades', async () => {
    const c = await openConsole();
    const before = await c.get();
    expect(before.statusCode, before.body).toBe(200);
    expect(before.json()).toMatchObject({ identity: { kind: 'member' } });
    await breakConfig(c.fx);
    const snapshot = await c.snapshots.open(c.pid, c.fx.dir);
    // The repository check keeps its failure (task-094 AC-2).
    await expect(snapshot.check()).rejects.toBeInstanceOf(GitReadError);
    // The cached state is dropped: no member identity outlives it.
    expect(snapshot.current()).toBeUndefined();
    expect(unavailableEvents(c.events, c.pid)).toHaveLength(1);
    // A second failing check publishes nothing more.
    await expect(snapshot.check()).rejects.toBeInstanceOf(GitReadError);
    expect(unavailableEvents(c.events, c.pid)).toHaveLength(1);
    expectUnavailableHeader(await c.get(), c.pid);
  });

  it('row 3 — warm, repaired: the next check succeeds, publishes the new state, the header is the member again', async () => {
    const c = await openConsole();
    expect((await c.get()).statusCode).toBe(200);
    const original = await breakConfig(c.fx);
    const snapshot = await c.snapshots.open(c.pid, c.fx.dir);
    await expect(snapshot.check()).rejects.toBeInstanceOf(GitReadError);
    await writeFile(path.join(c.fx.dir, '.git', 'config'), original);
    const next = await snapshot.check();
    expect(snapshot.current()).toBe(next);
    expect(c.events.at(-1)).toEqual({ event: 'repo', data: { pid: c.pid, state: next.key } });
    const after = await c.get();
    expect(after.statusCode, after.body).toBe(200);
    expect(after.headers['x-repo-state']).not.toBe('unavailable');
    expect(after.json()).toMatchObject({ identity: { kind: 'member' }, readOnly: [] });
    expect(after.json().repository).not.toBeNull();
  });

  it('row 3 — the periodic check keeps running while unavailable and publishes the repaired state by itself', async () => {
    const c = await openConsole({ fallbackMs: 100 });
    expect((await c.get()).statusCode).toBe(200);
    const original = await breakConfig(c.fx);
    await vi.waitFor(() => expect(unavailableEvents(c.events, c.pid)).toHaveLength(1), { timeout: 10_000 });
    const seen = c.events.length;
    await writeFile(path.join(c.fx.dir, '.git', 'config'), original);
    // No request and no manual check: the periodic check alone finds the repaired repository.
    await vi.waitFor(
      () => {
        const later = c.events.slice(seen) as { event: string; data: { pid: string; state: string } }[];
        expect(later.some((e) => e.event === 'repo' && e.data.pid === c.pid && e.data.state !== 'unavailable')).toBe(
          true,
        );
      },
      { timeout: 10_000 },
    );
    expect(unavailableEvents(c.events, c.pid)).toHaveLength(1);
  });
});

describe('task-101 item 3 — the other routes on an unreadable configuration (characterization)', () => {
  it.each(['/today', '/elements'])('row 4 — cold GET %s keeps 500 internal, leaking nothing', async (suffix) => {
    const c = await openConsole();
    await breakConfig(c.fx);
    const response = await c.get(suffix);
    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: { code: 'internal', message: 'Internal error' } });
    expect(response.body).not.toContain(MARKER);
  });

  it('row 5 — a submit is refused, starts no wingfoil process and leaves `.git` as it was', async () => {
    const c = await openConsole();
    await breakConfig(c.fx);
    const gitDir = path.join(c.fx.dir, '.git');
    const files = await listing(gitDir);
    const response = await app!.inject({
      method: 'POST',
      url: `/api/p/${c.pid}/elements/${TIMEOUT}/submit`,
      headers: { ...AUTH, 'content-type': 'application/json' },
      payload: JSON.stringify({ expectedStatus: 'draft' }),
    });
    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.body).not.toContain(MARKER);
    expect(c.runner.count('wingfoil')).toBe(0);
    expect(await listing(gitDir)).toEqual(files);
  });
});
