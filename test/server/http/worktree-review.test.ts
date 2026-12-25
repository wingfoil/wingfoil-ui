// task-130, review round 1 (F1–F6): the classes the review found, each with a test. Written before the
// fixes (red first); the red file test/server/http/worktree-copies.test.ts is not modified.
// F1 the configuration guard covers every working tree; F2 an other copy offers no write verb; F3 the
// history route takes the copy; F4 explicit selection and fallback are separate; F5 labelReason and
// git.baseBranch are in the responses; F6 timing bound, subfolder-free literal paths, worktree list only.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import type { FastifyInstance } from 'fastify';
import { readFile, realpath, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { GIT_ALLOWED_SUBCOMMANDS, gitSubcommand } from '../../../server/src/git/git.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { expectSchema, startGitConsole } from './git-console.js';

const LOGIN = 'task-001-login-form';
const TIMEOUT = 'task-004-session-timeout';

let ws: TempWorkspace;
let template: Fixture;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-130-review-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, 600_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

async function fileOf(fx: Fixture, dir: string, id: string): Promise<string> {
  const { stdout } = await git(dir, ['ls-files', '--', `*${id}.md`], fx.env);
  return stdout.trim().split('\n')[0]!;
}

async function addWorktree(fx: Fixture, name: string, branch: string): Promise<string> {
  const dir = `${fx.dir}-wt-${name}`;
  await git(fx.dir, ['worktree', 'add', '-q', '-b', branch, dir], fx.env);
  await symlink(path.join(fx.dir, 'node_modules'), path.join(dir, 'node_modules')).catch(() => undefined);
  return dir;
}

/** A new element file `id` (a copy of TIMEOUT's) committed in `dir`. */
async function addElement(fx: Fixture, dir: string, id: string): Promise<void> {
  const src = await fileOf(fx, dir, TIMEOUT);
  const body = (await readFile(path.join(dir, src), 'utf8')).replaceAll(TIMEOUT, id);
  await writeFile(path.join(path.dirname(path.join(dir, src)), `${id}.md`), body);
  await git(dir, ['add', '-A'], fx.env);
  await git(dir, ['commit', '-q', '-m', `add ${id}`], fx.env);
}

const start = (
  prepare: (fx: Fixture) => Promise<void> = async () => undefined,
  env?: (fx: Fixture) => NodeJS.ProcessEnv,
) =>
  startGitConsole(template, ws.dir, apps, registries, {
    prepare: async (fx) => {
      await git(fx.dir, ['remote', 'set-head', 'origin', 'main'], fx.env);
      await prepare(fx);
    },
    ...(env ? { env } : {}),
  });

describe('F1 — the configuration guard covers every working tree (spec-013 §2, §8)', () => {
  it('a global configuration file inside the default tree with core.hooksPath → other copy config-in-worktree', async () => {
    const c = await start(
      async (fx) => {
        await addWorktree(fx, 'g', 'feature-g');
        await writeFile(path.join(fx.dir, 'global.gitconfig'), '[core]\n\thooksPath = .githooks\n');
      },
      (fx) => ({ ...fx.env, GIT_CONFIG_GLOBAL: path.join(fx.dir, 'global.gitconfig') }),
    );
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.copies.find((x: any) => x.label === 'feature-g')).toMatchObject({
      readable: false,
      reason: 'config-in-worktree',
    });
  });
});

describe('F2 — an other copy offers no write verb (spec-013 §5)', () => {
  it('list and detail descriptors of an other copy have no verbs; the default copy keeps them', async () => {
    const c = await start(async (fx) => {
      await addWorktree(fx, 'ro', 'feature-ro');
    });
    const key = (await c.get(`/api/p/${c.pid}/copies`)).body.copies[1].key;
    const other = await c.get(`/api/p/${c.pid}/elements?copy=${key}`);
    expectSchema('elements.schema.json', other.body);
    const described = other.body.elements.filter((e: any) => e.descriptor);
    expect(described.length).toBeGreaterThan(0);
    expect(described.every((e: any) => e.descriptor.verbs.length === 0)).toBe(true);
    const detail = await c.get(`/api/p/${c.pid}/elements/${TIMEOUT}?copy=${key}`);
    expect(detail.body.descriptor.verbs).toEqual([]);
    const base = await c.get(`/api/p/${c.pid}/elements`);
    expect(base.body.elements.some((e: any) => e.descriptor?.verbs.length > 0)).toBe(true);
  });
});

describe('F3 — history takes the copy (spec-013 §5)', () => {
  it('malformed → 400, unknown → 404, an element only in the chosen copy → 200, absent there → 404', async () => {
    const id = 'task-900-only-on-a-branch';
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'h', 'feature-h');
      await addElement(fx, wt, id);
    });
    const key = (await c.get(`/api/p/${c.pid}/copies`)).body.copies[1].key;
    expect((await c.get(`/api/p/${c.pid}/elements/${LOGIN}/history?copy=x`)).status).toBe(400);
    const unknown = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/history?copy=w0123456789abcdef`);
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('unknown-copy');
    const there = await c.get(`/api/p/${c.pid}/elements/${id}/history?copy=${key}`);
    expect(there.status).toBe(200);
    expect((await c.get(`/api/p/${c.pid}/elements/${id}/history`)).status).toBe(404);
  });
});

describe('F4 — explicit selection and fallback are separate (spec-013 §7)', () => {
  it('explicit copy=default never falls back; a short id never falls back; the first holder in order wins', async () => {
    const id = 'task-900-review-only';
    const c = await start(async (fx) => {
      const a = await addWorktree(fx, 'fa', 'feature-a');
      const b = await addWorktree(fx, 'fb', 'feature-b');
      await addElement(fx, a, id);
      await addElement(fx, b, id);
      await new Promise((r) => setTimeout(r, 1100));
      // The newest commit is on feature-b: the fallback still takes feature-a (label order).
      const file = path.join(b, await fileOf(fx, b, id));
      await writeFile(file, `${await readFile(file, 'utf8')}\nnewer\n`);
      await git(b, ['commit', '-q', '-am', 'newer'], fx.env);
    });
    const dflt = await c.get(`/api/p/${c.pid}/elements/${id}?copy=default`);
    expect(dflt.status).toBe(404);
    expect(dflt.body.error.detail.copy.key).toBe('default');
    expect((await c.get(`/api/p/${c.pid}/elements/task-900`)).status).toBe(404);
    const fallback = await c.get(`/api/p/${c.pid}/elements/${id}`);
    expect(fallback.status).toBe(200);
    expect(fallback.body.copy.label).toBe('feature-a');
  });

  it('/elements/:eid/copies requires the full id', async () => {
    const id = 'task-900-full-id';
    const c = await start(async (fx) => {
      await addElement(fx, await addWorktree(fx, 'fi', 'feature-fi'), id);
    });
    expect((await c.get(`/api/p/${c.pid}/elements/task-900/copies`)).status).toBe(404);
    expect((await c.get(`/api/p/${c.pid}/elements/${id}/copies`)).status).toBe(200);
  });
});

describe('F5 — labelReason and git.baseBranch in the responses (spec-013 §4, §9)', () => {
  it('an unrelated branch → labelReason no-merge-base', async () => {
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'orphan', 'feature-orphan');
      await git(wt, ['checkout', '-q', '--orphan', 'unrelated'], fx.env);
      await git(wt, ['commit', '-q', '-m', 'root', '--allow-empty'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expectSchema('copies.schema.json', list.body);
    expect(list.body.copies[1].labelReason).toBe('no-merge-base');
    expect(list.body.copies[0].labelReason).toBeUndefined();
  });

  it('the ui config carries git.baseBranch with its origin', async () => {
    const c = await start(async (fx) => {
      await git(fx.dir, ['branch', 'trunk'], fx.env);
      await writeFile(path.join(fx.dir, '.wingfoil', 'ui.yaml'), 'version: 1\ngit:\n  baseBranch: trunk\n');
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'ui.yaml base'], fx.env);
    });
    const config = await c.get(`/api/p/${c.pid}/config`);
    expect(config.body.ui.git).toEqual({ baseBranch: { value: 'trunk', origin: 'declared' } });
    expectSchema('ui-config.schema.json', config.body.ui);
  });

  it('the ui config without the key carries a null git.baseBranch, inferred', async () => {
    const none = await start();
    const bare = await none.get(`/api/p/${none.pid}/config`);
    expect(bare.body.ui.git).toEqual({ baseBranch: { value: null, origin: 'inferred' } });
    expectSchema('ui-config.schema.json', bare.body.ui);
  });
});

describe('F6 — timing bound and the process audit (spec-013 §6, §9)', () => {
  it('three worktrees: the copy list and an other copy answer inside a generous bound', async () => {
    const c = await start(async (fx) => {
      for (const n of ['t1', 't2', 't3']) await addWorktree(fx, n, `feature-${n}`);
    });
    const started = Date.now();
    const list = await c.get(`/api/p/${c.pid}/copies`);
    const key = list.body.copies[1].key;
    expect((await c.get(`/api/p/${c.pid}/elements?copy=${key}`)).status).toBe(200);
    expect(Date.now() - started).toBeLessThan(30_000);
  });

  it('the default list of a project with a worktree starts no worktree read', async () => {
    const c = await start(async (fx) => {
      await addWorktree(fx, 'd1', 'feature-d1');
    });
    await c.warm();
    const p = await c.processes(async () => {
      await c.get(`/api/p/${c.pid}/elements`);
    });
    expect(p.commands.filter((x) => /\bworktree\b/.test(x))).toEqual([]);
  });

  it('the server runs `worktree` in its list form only (REQ-INT-06): no write form in the sources', async () => {
    expect(GIT_ALLOWED_SUBCOMMANDS).toContain('worktree');
    expect(gitSubcommand(['worktree', 'list', '--porcelain', '-z'])).toBe('worktree');
    const source = await readFile(path.join(process.cwd(), 'server', 'src', 'git', 'git.ts'), 'utf8');
    const uses = [...source.matchAll(/'worktree',\s*'([a-z-]+)'/g)].map((m) => m[1]!);
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.every((u) => u === 'list')).toBe(true);
  });
});
