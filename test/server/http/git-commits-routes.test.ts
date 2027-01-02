// spec-015 §4, §5, §8, §9 — `GET /api/p/:pid/git/commits` and `/git/commits/:sha` (task-140 AC-1 …
// AC-4) on a copy of the kanban fixture (pinned CLI, real git) with a history of two branches, a
// merge and an octopus merge: the lanes asserted per row, the filters (`branch`, `author`,
// `memory`), the pages, the probes of §8 (an option-shaped ref, a non-hex `:sha`, control and bidi
// characters, a path with a newline, 1 001 files), the bodies against their schemas.
// Written red first (qa): the routes and the schemas do not exist yet.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { mkdir, readdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots, processKind, type AuditedRunner } from '../snapshot/support.js';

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

/** The shas of the history built by `buildHistory`, by role. */
interface History {
  base: string;
  f1: string;
  f2: string;
  m1: string;
  merge: string;
  a1: string;
  b1: string;
  c1: string;
  octopus: string;
  other: string;
  bidi: string;
}

const BIDI = 'evil \u202Egpj.exe \u0007 bell';
/** Whether `text` still holds the raw right-to-left override or the raw bell of the probes. */
const hasRaw = (text: string): boolean => text.includes('\u202E') || text.includes('\u0007');

async function commit(fx: Fixture, subject: string, when: number, author = 'Test Harness <harness@example.org>') {
  const date = new Date(Date.UTC(2026, 8, 1, 10, 0, 0) + when * 60_000).toISOString();
  const [name, email] = [author.replace(/ <.*$/, ''), author.replace(/^.*<|>$/g, '')];
  const env = {
    ...fx.env,
    GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_DATE: date,
    GIT_AUTHOR_NAME: name,
    GIT_AUTHOR_EMAIL: email,
    GIT_COMMITTER_NAME: name,
    GIT_COMMITTER_EMAIL: email,
  };
  await git(fx.dir, ['commit', '-q', '--allow-empty', '-m', subject], env);
  return (await git(fx.dir, ['rev-parse', 'HEAD'], fx.env)).stdout.trim();
}

async function buildHistory(fx: Fixture): Promise<History> {
  const g = (args: string[], env?: NodeJS.ProcessEnv) => git(fx.dir, args, env ?? fx.env);
  const mergeEnv = (t: number) => ({
    ...fx.env,
    GIT_AUTHOR_DATE: new Date(Date.UTC(2026, 8, 1, 10, 0, 0) + t * 60_000).toISOString(),
    GIT_COMMITTER_DATE: new Date(Date.UTC(2026, 8, 1, 10, 0, 0) + t * 60_000).toISOString(),
  });
  const base = await commit(fx, 'base of the tree', 100);
  await g(['checkout', '-q', '-b', 'feat']);
  const f1 = await commit(fx, 'feat one', 101);
  const f2 = await commit(fx, 'feat two', 102);
  await g(['checkout', '-q', 'main']);
  const m1 = await commit(fx, 'main one', 103);
  await g(['merge', '-q', '--no-ff', '-m', 'Merge feat', 'feat'], mergeEnv(104));
  const merge = (await g(['rev-parse', 'HEAD'])).stdout.trim();
  for (const [i, b] of ['a', 'b', 'c'].entries()) {
    await g(['checkout', '-q', '-b', b, merge]);
    await commit(fx, `${b} one`, 105 + i);
  }
  const a1 = (await g(['rev-parse', 'a'])).stdout.trim();
  const b1 = (await g(['rev-parse', 'b'])).stdout.trim();
  const c1 = (await g(['rev-parse', 'c'])).stdout.trim();
  await g(['checkout', '-q', 'main']);
  await g(['merge', '-q', '--no-ff', '-m', 'Octopus a b c', 'a', 'b', 'c'], mergeEnv(110));
  const octopus = (await g(['rev-parse', 'HEAD'])).stdout.trim();
  const other = await commit(fx, 'by someone else', 111, 'Sam Other <sam@example.org>');
  const bidi = await commit(fx, BIDI, 112, `Eve \u202Ex <eve@example.org>`);
  return { base, f1, f2, m1, merge, a1, b1, c1, octopus, other, bidi };
}

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-gitcommits-');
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
  fx: Fixture;
  runner: AuditedRunner;
  h: History;
  get(url: string): Promise<{ status: number; body: any }>;
}

async function start(options: { history?: boolean; from?: Fixture } = {}): Promise<Console> {
  n += 1;
  const fx = await copyFixture(options.from ?? template, path.join(await realpath(ws.dir), `copy-${n}`));
  const h = options.history === false ? ({} as History) : await buildHistory(fx);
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
  const get = async (url: string) => {
    const res = await app.inject({ method: 'GET', url, headers: AUTH });
    return { status: res.statusCode, body: res.json() };
  };
  return { pid: entry.id, fx, runner: audited.runner, h, get };
}

const commitsOf = (body: any): any[] => body.commits;
const row = (body: any, sha: string): any => commitsOf(body).find((c) => c.sha === sha);

describe('GET /api/p/:pid/git/commits (spec-015 §4)', () => {
  it('answers a body that matches the schema with HEAD, the listed refs and the walk', async () => {
    const c = await start();
    const res = await c.get(`/api/p/${c.pid}/git/commits`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expectSchema('git-commits.schema.json', res.body);
    expect(res.body.head).toEqual({ sha: c.h.bidi, ref: 'refs/heads/main' });
    const names = res.body.refs.map((r: any) => r.name);
    for (const name of ['refs/heads/main', 'refs/heads/feat', 'refs/heads/a', 'refs/heads/b', 'refs/heads/c']) {
      expect(names).toContain(name);
    }
    expect(res.body.refs.every((r: any) => r.kind === 'branch' || r.kind === 'remote')).toBe(true);
    expect(res.body.filtered).toBe(false);
    expect(res.body.truncated).toBe(false);
    expect(res.body.refsState).toBe('listed');
    expect(commitsOf(res.body)[0].sha).toBe(c.h.bidi);
    expect(row(res.body, c.h.a1).refs).toContain('refs/heads/a');
  });

  it('puts HEAD’s first-parent line in lane 0 and every commit in a lane of the width', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    for (const sha of [c.h.bidi, c.h.other, c.h.octopus, c.h.merge, c.h.m1, c.h.base]) {
      expect(row(body, sha).lane, sha).toBe(0);
    }
    for (const r of commitsOf(body)) {
      expect(r.lane).toBeGreaterThanOrEqual(0);
      expect(r.lane).toBeLessThan(body.width);
    }
  });

  it('draws the octopus merge with one parent line per parent, in distinct lanes, first parent in its own', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    const o = row(body, c.h.octopus);
    expect(o.parents.map((p: any) => p.sha)).toEqual([c.h.merge, c.h.a1, c.h.b1, c.h.c1]);
    expect(o.parents[0].lane).toBe(o.lane);
    expect(new Set(o.parents.map((p: any) => p.lane)).size).toBe(4);
    expect(o.parents.every((p: any) => p.inWalk === true)).toBe(true);
    // each side commit sits in the lane its child's line was given (single-slot parents)
    for (const [sha, i] of [
      [c.h.a1, 1],
      [c.h.b1, 2],
      [c.h.c1, 3],
    ] as const) {
      expect(row(body, sha).lane).toBe(o.parents[i].lane);
      expect(row(body, sha).lane).toBeGreaterThan(0);
    }
    expect(body.width).toBeGreaterThanOrEqual(4);
  });

  it('puts the feature branch of the merge in a lane right of HEAD’s and joins it at the merge', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    const merge = row(body, c.h.merge);
    expect(merge.parents.map((p: any) => p.sha)).toEqual([c.h.m1, c.h.f2]);
    expect(merge.parents[1].lane).toBeGreaterThan(0);
    expect(row(body, c.h.f2).lane).toBe(merge.parents[1].lane);
    expect(row(body, c.h.f1).lane).toBe(row(body, c.h.f2).lane);
    expect(row(body, c.h.base).lane).toBe(0);
    // every parent line names a row of the walk and the lane of that row or a slot joining it
    const lanes = new Map(commitsOf(body).map((r) => [r.sha, r.lane]));
    for (const r of commitsOf(body)) {
      for (const p of r.parents) {
        if (p.inWalk) expect(lanes.has(p.sha), `${r.sha} → ${p.sha}`).toBe(true);
      }
    }
  });

  it('is deterministic: the same state gives the same rows', async () => {
    const c = await start();
    const a = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    const b = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    expect(b.body).toEqual(a.body);
  });

  it('marks the Memory commits from the spec-002 parse and lists a non-wf commit with no memory', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=500`);
    expect(row(body, c.h.base).memory).toBeUndefined();
    const marked = commitsOf(body).filter((r) => r.memory);
    expect(marked.length).toBeGreaterThan(0);
    for (const r of marked) {
      expect(r.subject.startsWith('wf(')).toBe(true);
      for (const m of r.memory) {
        expect(Object.keys(m).sort()).toEqual(['from', 'id', 'operation', 'to', 'type']);
      }
    }
    const events = await c.get(`/api/p/${c.pid}/events/memory?limit=100`);
    const ids = new Set(events.body.events.map((e: any) => e.id));
    for (const r of marked) for (const m of r.memory) expect(ids.has(m.id)).toBe(true);
  });

  it('narrows the walk with branch (lanes recomputed) and refuses a name that is not listed', async () => {
    const c = await start();
    const res = await c.get(`/api/p/${c.pid}/git/commits?branch=${encodeURIComponent('refs/heads/feat')}&limit=500`);
    expect(res.status).toBe(200);
    expectSchema('git-commits.schema.json', res.body);
    expect(commitsOf(res.body)[0].sha).toBe(c.h.f2);
    expect(row(res.body, c.h.octopus)).toBeUndefined();
    expect(res.body.filtered).toBe(false);
    expect(commitsOf(res.body).every((r) => r.lane === 0)).toBe(true);
    for (const bad of ['feat', 'refs/heads/nope', '--output=x', '-x', '']) {
      const refused = await c.get(`/api/p/${c.pid}/git/commits?branch=${encodeURIComponent(bad)}`);
      expect(refused.status, bad).toBe(404);
      expect(refused.body.error.code).toBe('not-found');
      expect(refused.body.error.detail).toEqual({ kind: 'unknown-ref' });
    }
  });

  it('never runs git for an option-shaped branch, and names no option or caller value in a command line', async () => {
    const c = await start();
    await c.get(`/api/p/${c.pid}/git/commits`); // warm the snapshot
    const before = c.runner.spawned.length;
    const res = await c.get(`/api/p/${c.pid}/git/commits?branch=${encodeURIComponent('--output=/tmp/x')}`);
    expect(res.status).toBe(404);
    const after = c.runner.spawned
      .slice(before)
      .filter((r) => processKind(r) === 'git' && !r.args.includes('rev-parse'));
    expect(after).toEqual([]);
    for (const r of c.runner.spawned) {
      expect(r.args.some((a: string) => a.includes('--output'))).toBe(false);
    }
  });

  it('lists a branch named -x as refs/heads/-x and starts its walk from its sha', async () => {
    const c = await start();
    await git(c.fx.dir, ['update-ref', 'refs/heads/-x', c.h.f1], c.fx.env);
    const all = await c.get(`/api/p/${c.pid}/git/commits`);
    expect(all.body.refs.map((r: any) => r.name)).toContain('refs/heads/-x');
    const res = await c.get(`/api/p/${c.pid}/git/commits?branch=${encodeURIComponent('refs/heads/-x')}`);
    expect(res.status).toBe(200);
    expect(commitsOf(res.body)[0].sha).toBe(c.h.f1);
    for (const r of c.runner.spawned.filter((q) => q.args.includes('log') && q.args.includes('--topo-order'))) {
      const ix = r.args.indexOf('log');
      const tail = r.args.slice(ix + 1);
      const dashed = tail.filter((a: string) => a.startsWith('-'));
      expect(
        dashed.every(
          (a: string) =>
            /^--(no-color|no-ext-diff|no-textconv|topo-order|max-count=\d+|format=.*)$/.test(a) || a === '--',
        ),
      ).toBe(true);
    }
  });

  it('hides rows with author and memory after the lanes, keeps each lane, and answers filtered: true', async () => {
    const c = await start();
    const full = (await c.get(`/api/p/${c.pid}/git/commits?limit=500`)).body;
    const byAuthor = await c.get(`/api/p/${c.pid}/git/commits?author=${encodeURIComponent('SAM@example.org')}`);
    expect(byAuthor.status).toBe(200);
    expectSchema('git-commits.schema.json', byAuthor.body);
    expect(commitsOf(byAuthor.body).map((r) => r.sha)).toEqual([c.h.other]);
    expect(byAuthor.body.filtered).toBe(true);
    expect(row(byAuthor.body, c.h.other).lane).toBe(row(full, c.h.other).lane);
    expect(byAuthor.body.width).toBe(full.width);

    const memory = await c.get(`/api/p/${c.pid}/git/commits?memory=true&limit=500`);
    expect(memory.status).toBe(200);
    expect(memory.body.filtered).toBe(true);
    expect(commitsOf(memory.body).length).toBeGreaterThan(0);
    for (const r of commitsOf(memory.body)) {
      expect(r.memory?.length).toBeGreaterThan(0);
      expect(r.lane).toBe(row(full, r.sha).lane);
    }
    const both = await c.get(
      `/api/p/${c.pid}/git/commits?memory=true&author=${encodeURIComponent('nobody@example.org')}`,
    );
    expect(commitsOf(both.body)).toEqual([]);
    expect(both.body.more).toBe(false);
  });

  it('pages the rows with offset and limit and tells whether rows follow', async () => {
    const c = await start();
    const full = commitsOf((await c.get(`/api/p/${c.pid}/git/commits?limit=500`)).body);
    expect(full.length).toBeGreaterThan(8);
    const first = await c.get(`/api/p/${c.pid}/git/commits?limit=5`);
    const second = await c.get(`/api/p/${c.pid}/git/commits?limit=5&offset=5`);
    expect(commitsOf(first.body).map((r) => r.sha)).toEqual(full.slice(0, 5).map((r) => r.sha));
    expect(commitsOf(second.body).map((r) => r.sha)).toEqual(full.slice(5, 10).map((r) => r.sha));
    expect(first.body.more).toBe(true);
    expect((await c.get(`/api/p/${c.pid}/git/commits?limit=500`)).body.more).toBe(false);
    // the lanes of a page are those of the whole walk
    expect(commitsOf(second.body)[0].lane).toBe(full[5].lane);
  });

  it('refuses a malformed query with 400 invalid-request', async () => {
    const c = await start();
    for (const query of [
      'limit=0',
      'limit=501',
      'limit=abc',
      'offset=-1',
      'offset=5000',
      'offset=1.5',
      'memory=false',
      'memory=1',
      'memory=true&memory=true',
      'from=2026-09-01',
      'copy=x',
      'branch=refs/heads/main&branch=refs/heads/feat',
    ]) {
      const res = await c.get(`/api/p/${c.pid}/git/commits?${query}`);
      expect(res.status, query).toBe(400);
      expect(res.body.error.code, query).toBe('invalid-request');
    }
  });

  it('answers 404 for an unknown project before any 400', async () => {
    const c = await start({ history: false });
    const res = await c.get('/api/p/nope/git/commits?limit=0');
    expect(res.status).toBe(404);
  });

  it('escapes control and bidi characters of subjects and authors (the tool-text sanitiser)', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=1`);
    const r = commitsOf(body)[0];
    expect(r.sha).toBe(c.h.bidi);
    expect(hasRaw(`${r.subject}${r.author}`)).toBe(false);
    expect(r.subject).toContain('gpj.exe');
  });

  it('lists a branch named with control and bidi characters with an escaped label and a raw name key', async () => {
    const c = await start();
    const name = 'odd\u202Ebranch';
    await git(c.fx.dir, ['branch', name, c.h.f1], c.fx.env);
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?limit=1`);
    const ref = body.refs.find((r: any) => r.name === `refs/heads/${name}`);
    expect(ref).toBeDefined();
    expect(ref.label).not.toMatch(/\u202E/);
    expect(ref.kind).toBe('branch');
    expect(ref.sha).toBe(c.h.f1);
  });

  it('cuts a history of 5 001 commits at 5 000 rows and says so', async () => {
    const c = await start({ history: false });
    // 5 001 empty commits in one `git fast-import` process (stdin), a linear branch `deep`
    const lines: string[] = [];
    for (let i = 0; i < 5001; i += 1) {
      lines.push('commit refs/heads/deep', `committer T <t@example.org> ${1_790_000_000 + i} +0000`, 'data 2', `c\n`);
      lines.push(''); // consecutive commits to one ref chain on the previous one
    }
    const fi = spawn('git', ['fast-import', '--quiet'], { cwd: c.fx.dir, env: c.fx.env });
    let stderr = '';
    fi.stderr.on('data', (d) => (stderr += String(d)));
    const done = new Promise<number | null>((resolve) => fi.on('close', resolve));
    fi.stdin.end(lines.join('\n') + '\n');
    expect(await done, stderr).toBe(0);
    const res = await c.get(`/api/p/${c.pid}/git/commits?branch=${encodeURIComponent('refs/heads/deep')}&limit=500`);
    expect(res.status, JSON.stringify(res.body).slice(0, 200)).toBe(200);
    expect(res.body.truncated).toBe(true);
    const last = await c.get(
      `/api/p/${c.pid}/git/commits?branch=${encodeURIComponent('refs/heads/deep')}&limit=500&offset=4500`,
    );
    expect(commitsOf(last.body)).toHaveLength(500);
    expect(last.body.more).toBe(false);
  }, 120_000);

  it('answers 200 with head null and no commits for an empty repository', async () => {
    const c = await start({ history: false });
    const empty = path.join(await realpath(ws.dir), `empty-${n}`);
    await mkdir(empty, { recursive: true });
    await git(empty, ['init', '-q', '-b', 'main'], c.fx.env);
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: empty, name: 'empty', remote: '' });
    const audited = auditedSnapshots(c.fx.env);
    registries.push(audited.snapshots);
    const app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(sink),
      security,
      register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots }),
    });
    apps.push(app);
    const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}/git/commits`, headers: AUTH });
    expect(res.statusCode, res.body).toBe(200);
    expectSchema('git-commits.schema.json', res.json());
    expect(res.json()).toMatchObject({ head: null, refs: [], commits: [], more: false });
  });

  it('reads the listing and the walk through the git guards and no other program', async () => {
    const c = await start();
    await c.get(`/api/p/${c.pid}/git/commits`);
    const reads = c.runner.spawned.filter((r) => r.args.includes('rev-parse') || r.args.includes('log'));
    expect(reads.length).toBeGreaterThan(0);
    for (const r of c.runner.spawned) expect(processKind(r)).toBe('git');
    const walks = c.runner.spawned.filter((r) => r.args.includes('--topo-order'));
    expect(walks.length).toBeGreaterThan(0);
    for (const r of walks) {
      expect(r.args).toContain('--no-optional-locks');
      expect(r.args).toContain('core.fsmonitor=false');
      expect(r.args).toContain('protocol.allow=never');
      expect(r.args).toContain('--max-count=5000');
      expect(r.args.at(-1)).toBe('--');
    }
  });
});

describe('GET /api/p/:pid/git/commits/:sha (spec-015 §5)', () => {
  it('answers a commit with its full message, committer, parents and changed files', async () => {
    const c = await start();
    await writeFile(path.join(c.fx.dir, 'added.txt'), 'x\n');
    await git(c.fx.dir, ['add', 'added.txt'], c.fx.env);
    await git(c.fx.dir, ['commit', '-q', '-m', 'add a file\n\nBody line one.\nBody line two.'], c.fx.env);
    const sha = (await git(c.fx.dir, ['rev-parse', 'HEAD'], c.fx.env)).stdout.trim();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${sha}`);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expectSchema('git-commit.schema.json', res.body);
    expect(res.body.sha).toBe(sha);
    expect(res.body.message).toContain('Body line two.');
    expect(res.body.messageTruncated).toBe(false);
    expect(res.body.files).toEqual([{ path: 'added.txt', label: 'added.txt', status: 'added' }]);
    expect(res.body.filesMore).toBe(0);
    expect(res.body.parents).toHaveLength(1);
    expect(res.body.memory).toBeUndefined();
  });

  it('names the element of a Memory commit (the parse, not a re-parse of the subject)', async () => {
    const c = await start();
    const { body } = await c.get(`/api/p/${c.pid}/git/commits?memory=true&limit=1`);
    const top = commitsOf(body)[0];
    const res = await c.get(`/api/p/${c.pid}/git/commits/${top.sha}`);
    expect(res.status).toBe(200);
    expectSchema('git-commit.schema.json', res.body);
    expect(res.body.memory).toEqual(top.memory);
    expect(res.body.files.length).toBeGreaterThan(0);
  });

  it('shows a root commit with --root and a merge against its first parent', async () => {
    const c = await start();
    const roots = (await git(c.fx.dir, ['rev-list', '--max-parents=0', 'HEAD'], c.fx.env)).stdout.trim().split('\n');
    const root = await c.get(`/api/p/${c.pid}/git/commits/${roots[0]}`);
    expect(root.status).toBe(200);
    expect(root.body.parents).toEqual([]);
    expect(root.body.files.length).toBeGreaterThan(0);
    expect(root.body.files.every((f: any) => f.status === 'added')).toBe(true);
    const merge = await c.get(`/api/p/${c.pid}/git/commits/${c.h.merge}`);
    expect(merge.status).toBe(200);
    expect(merge.body.parents).toHaveLength(2);
    expect(merge.body.files).toEqual([]); // the fixture's side commits are empty: nothing against the first parent
  });

  it('answers a path with a newline as one file, escaped in its label, raw in its key', async () => {
    const c = await start();
    const odd = 'odd\nname.txt';
    await writeFile(path.join(c.fx.dir, odd), 'x\n');
    await git(c.fx.dir, ['add', '--', odd], c.fx.env);
    await git(c.fx.dir, ['commit', '-q', '-m', 'odd path'], c.fx.env);
    const sha = (await git(c.fx.dir, ['rev-parse', 'HEAD'], c.fx.env)).stdout.trim();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${sha}`);
    expect(res.body.files).toHaveLength(1);
    expect(res.body.files[0].path).toBe(odd);
    expect(res.body.files[0].label).not.toContain('\n');
  });

  it('caps the files at 1 000 and counts the rest', async () => {
    const c = await start();
    const dir = path.join(c.fx.dir, 'many');
    await mkdir(dir, { recursive: true });
    for (let i = 0; i < 1001; i += 1) await writeFile(path.join(dir, `f${i}.txt`), `${i}\n`);
    await git(c.fx.dir, ['add', '--', 'many'], c.fx.env);
    await git(c.fx.dir, ['commit', '-q', '-m', 'many files'], c.fx.env);
    const sha = (await git(c.fx.dir, ['rev-parse', 'HEAD'], c.fx.env)).stdout.trim();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${sha}`);
    expect(res.status).toBe(200);
    expect(res.body.files).toHaveLength(1000);
    expect(res.body.filesMore).toBe(1);
  }, 120_000);

  it('caps the message at 64 KiB and says so', async () => {
    const c = await start();
    const long = 'm'.repeat(70 * 1024);
    await git(c.fx.dir, ['commit', '-q', '--allow-empty', '-m', `long\n\n${long}`], c.fx.env);
    const sha = (await git(c.fx.dir, ['rev-parse', 'HEAD'], c.fx.env)).stdout.trim();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${sha}`);
    expect(res.status).toBe(200);
    expect(res.body.messageTruncated).toBe(true);
    expect(Buffer.byteLength(res.body.message)).toBeLessThanOrEqual(64 * 1024);
  });

  it('escapes control and bidi characters of the message and the committer', async () => {
    const c = await start();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${c.h.bidi}`);
    expect(res.status).toBe(200);
    expect(hasRaw(`${res.body.message}${res.body.author}${res.body.committer}`)).toBe(false);
  });

  it('refuses a :sha that is not 40 or 64 hex digits with 400 invalid-request', async () => {
    const c = await start();
    for (const bad of [
      'HEAD',
      '--all',
      'abc',
      'main',
      'ABCDEF0123456789ABCDEF0123456789ABCDEF01',
      `${'a'.repeat(39)}`,
      `${'a'.repeat(41)}`,
    ]) {
      const res = await c.get(`/api/p/${c.pid}/git/commits/${encodeURIComponent(bad)}`);
      expect(res.status, bad).toBe(400);
      expect(res.body.error.code, bad).toBe('invalid-request');
    }
  });

  it('answers 404 unknown-commit for an absent sha, a tag object and a tree', async () => {
    const c = await start();
    await git(c.fx.dir, ['tag', '-a', '-m', 'annotated', 'v9', c.h.f1], c.fx.env);
    const tag = (await git(c.fx.dir, ['rev-parse', 'v9'], c.fx.env)).stdout.trim();
    const tree = (await git(c.fx.dir, ['rev-parse', 'HEAD^{tree}'], c.fx.env)).stdout.trim();
    for (const sha of ['0'.repeat(40), tag, tree]) {
      const res = await c.get(`/api/p/${c.pid}/git/commits/${sha}`);
      expect(res.status, sha).toBe(404);
      expect(res.body.error.code).toBe('not-found');
      expect(res.body.error.detail).toEqual({ kind: 'unknown-commit' });
    }
  });

  it('reads through the git guards with two processes and the sha after them', async () => {
    const c = await start();
    await c.get(`/api/p/${c.pid}/git/commits`); // warm the snapshot
    const before = c.runner.spawned.length;
    await c.get(`/api/p/${c.pid}/git/commits/${c.h.merge}`);
    const reads = c.runner.spawned.slice(before);
    expect(reads.map((r) => r.args.find((a) => a === 'log' || a === 'diff-tree')).sort()).toEqual(['diff-tree', 'log']);
    for (const r of reads) {
      expect(r.args).toContain('--no-optional-locks');
      expect(r.args).toContain('protocol.allow=never');
      expect(r.args.at(-1)).toBe('--');
      expect(r.args).toContain(c.h.merge);
    }
  });

  it('takes no copy parameter and refuses an unknown one', async () => {
    const c = await start();
    const res = await c.get(`/api/p/${c.pid}/git/commits/${c.h.merge}?copy=x`);
    expect(res.status).toBe(400);
  });
});
