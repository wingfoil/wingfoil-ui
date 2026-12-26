// spec-013 §2–§9 (task-130; dl-013, dl-030; REQ-INT-06, REQ-SEC-05, REQ-PERF-05) — red first: a
// project's repository with its worktrees. `GET /api/p/:pid/copies` lists the copies (the default
// first, no path), the branch label only for an element whose file changed on the branch after the
// merge-base (A), one element across copies (B), the refusals of §5 in their order, the unreadable
// copy (§2 checks), the laziness of the default views, and `merge-base` / `worktree list` in the
// allow-list. AC-4's exit test comes first. The repository the tests build needs git >= 2.36.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import type { FastifyInstance } from 'fastify';
import { mkdir, readFile, realpath, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { GIT_ALLOWED_SUBCOMMANDS } from '../../../server/src/git/git.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { expectSchema, startGitConsole, type GitConsole } from './git-console.js';

const LOGIN = 'task-001-login-form';
const TIMEOUT = 'task-004-session-timeout';

let ws: TempWorkspace;
let template: Fixture;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];
let counter = 0;

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-130-copies-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, 600_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

/** The repository-relative path of the element `id`'s file in `dir`. */
async function fileOf(fx: Fixture, dir: string, id: string): Promise<string> {
  const { stdout } = await git(dir, ['ls-files', '--', `*${id}.md`], fx.env);
  return stdout.trim().split('\n')[0]!;
}

/** Add a worktree `<name>` on a new branch off HEAD, with the CLI linked, and return its folder. */
async function addWorktree(fx: Fixture, name: string, branch: string): Promise<string> {
  const dir = `${fx.dir}-wt-${name}`;
  await git(fx.dir, ['worktree', 'add', '-q', '-b', branch, dir], fx.env);
  await symlink(path.join(fx.dir, 'node_modules'), path.join(dir, 'node_modules')).catch(() => undefined);
  return dir;
}

/** Change an element's file in `dir` and commit it. */
async function changeElement(fx: Fixture, dir: string, id: string, note: string): Promise<void> {
  const file = path.join(dir, await fileOf(fx, dir, id));
  await writeFile(file, `${await readFile(file, 'utf8')}\n${note}\n`);
  await git(dir, ['commit', '-q', '-am', `change ${id}`], fx.env);
}

/** A console on a fresh copy of the fixture with origin/HEAD set, after `prepare`. */
async function start(prepare: (fx: Fixture) => Promise<void> = async () => undefined): Promise<GitConsole> {
  counter += 1;
  return startGitConsole(template, ws.dir, apps, registries, {
    prepare: async (fx) => {
      await git(fx.dir, ['remote', 'set-head', 'origin', 'main'], fx.env);
      await prepare(fx);
    },
  });
}

describe('AC-4 — the exit test: one project, its copies and branch labels (spec-013 §10)', () => {
  it('lists three copies and labels only the element changed on each branch', async () => {
    let wtA = '';
    let wtB = '';
    const c = await start(async (fx) => {
      wtA = await addWorktree(fx, 'a', 'feature-a');
      wtB = await addWorktree(fx, 'b', 'feature-b');
      await changeElement(fx, wtA, LOGIN, 'on a');
      await changeElement(fx, wtB, TIMEOUT, 'on b');
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.status).toBe(200);
    expectSchema('copies.schema.json', list.body);
    expect(list.body.base).toEqual({ branch: 'main', origin: 'remote-head' });
    expect(list.body.copies).toHaveLength(3);
    expect(list.body.copies[0]).toMatchObject({ key: 'default', label: 'main', default: true, readable: true });
    expect(list.body.copies.map((x: any) => x.label).slice(1)).toEqual(['feature-a', 'feature-b']);
    // No path in the body (spec-013 §8).
    expect(JSON.stringify(list.body)).not.toContain(wtA);
    expect(JSON.stringify(list.body)).not.toContain(wtB);

    for (const [label, changed, kept] of [
      ['feature-a', LOGIN, TIMEOUT],
      ['feature-b', TIMEOUT, LOGIN],
    ] as const) {
      const key = list.body.copies.find((x: any) => x.label === label).key;
      const els = await c.get(`/api/p/${c.pid}/elements?copy=${key}`);
      expect(els.status).toBe(200);
      expectSchema('elements.schema.json', els.body);
      expect(els.body.copy).toEqual({ key, label });
      expect(els.body.readOnly).toBe(true);
      const byId = (id: string) => els.body.elements.find((e: any) => e.id === id);
      expect(byId(changed).branch).toEqual({ branch: label });
      expect(byId(kept).branch).toBeUndefined();
    }
    const base = await c.get(`/api/p/${c.pid}/elements`);
    expect(base.body.readOnly).toBeFalsy();
    expect(base.body.elements.some((e: any) => e.branch !== undefined)).toBe(false);
  });
});

describe('AC-2 — the base branch (spec-013 §3)', () => {
  it('no origin/HEAD and no key → no base, no label, with the reason', async () => {
    let wt = '';
    counter += 1;
    const c = await startGitConsole(template, ws.dir, apps, registries, {
      prepare: async (fx) => {
        await git(fx.dir, ['remote', 'set-head', 'origin', '--delete'], fx.env).catch(() => undefined);
        wt = await addWorktree(fx, 'nb', 'feature-nb');
        await changeElement(fx, wt, LOGIN, 'x');
      },
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toBeNull();
    expect(list.body.baseReason).toBe('no-base-branch');
    const key = list.body.copies[1].key;
    const els = await c.get(`/api/p/${c.pid}/elements?copy=${key}`);
    expect(els.body.elements.some((e: any) => e.branch !== undefined)).toBe(false);
  });

  it('a valid ui.yaml key naming no branch → base-branch-missing, no fall-through', async () => {
    const c = await start(async (fx) => {
      await writeFile(path.join(fx.dir, '.wingfoil', 'ui.yaml'), 'version: 1\ngit:\n  baseBranch: nope\n');
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'ui.yaml base'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toBeNull();
    expect(list.body.baseReason).toBe('base-branch-missing');
  });

  it('a valid ui.yaml key decides over origin/HEAD', async () => {
    const c = await start(async (fx) => {
      await git(fx.dir, ['branch', 'trunk'], fx.env);
      await writeFile(path.join(fx.dir, '.wingfoil', 'ui.yaml'), 'version: 1\ngit:\n  baseBranch: trunk\n');
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'ui.yaml base'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toEqual({ branch: 'trunk', origin: 'ui.yaml' });
  });
});

describe('AC-1 — the checks of an other copy (spec-013 §2, §8)', () => {
  it('a .git file pointing outside the common directory → unreadable gitdir-outside, not read', async () => {
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'evil', 'feature-evil');
      const outside = path.join(ws.dir, `outside-${counter}`);
      await mkdir(outside, { recursive: true });
      await writeFile(path.join(wt, '.git'), `gitdir: ${outside}\n`);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    const evil = list.body.copies.find((x: any) => x.label === 'feature-evil');
    expect(evil).toMatchObject({ readable: false, reason: 'gitdir-outside' });
    expect(evil.head).toBeUndefined();
    const read = await c.get(`/api/p/${c.pid}/elements?copy=${evil.key}`);
    expect(read.status).toBe(409);
    expect(read.body.error.code).toBe('copy-unreadable');
    expect(read.body.error.detail).toEqual({ reason: 'gitdir-outside' });
  });

  it('a worktree whose folder has no .wingfoil → not-wingfoil', async () => {
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'nw', 'feature-nw');
      await git(wt, ['rm', '-rq', '.wingfoil'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.copies.find((x: any) => x.label === 'feature-nw')).toMatchObject({
      readable: false,
      reason: 'not-wingfoil',
    });
  });

  it('a worktree added and removed between two requests shows at once (never cached)', async () => {
    const c = await start();
    expect((await c.get(`/api/p/${c.pid}/copies`)).body.copies).toHaveLength(1);
    const wt = await addWorktree(c.fx, 'late', 'feature-late');
    const two = await c.get(`/api/p/${c.pid}/copies`);
    expect(two.body.copies).toHaveLength(2);
    const key = two.body.copies[1].key;
    await git(c.fx.dir, ['worktree', 'remove', '--force', wt], c.fx.env);
    expect((await c.get(`/api/p/${c.pid}/copies`)).body.copies).toHaveLength(1);
    const gone = await c.get(`/api/p/${c.pid}/elements?copy=${key}`);
    expect(gone.status).toBe(404);
    expect(gone.body.error.code).toBe('unknown-copy');
  });
});

describe('§5 — the refusals of `copy`, in order', () => {
  it('a malformed key → 400 invalid-request; an unknown key → 404 unknown-copy', async () => {
    const c = await start();
    for (const bad of ['x', 'W0123456789abcdef', 'w123', '../etc', 'default%00']) {
      const r = await c.get(`/api/p/${c.pid}/elements?copy=${encodeURIComponent(bad)}`);
      expect(r.status, bad).toBe(400);
      expect(r.body.error.code, bad).toBe('invalid-request');
    }
    const unknown = await c.get(`/api/p/${c.pid}/elements?copy=w0123456789abcdef`);
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('unknown-copy');
  });

  it('submit, approve and reject with `copy` → 400 invalid-request, before any read (AC-5)', async () => {
    const c = await start(async (fx) => {
      await addWorktree(fx, 'w', 'feature-w');
    });
    await c.get(`/api/p/${c.pid}/elements`);
    for (const verb of ['submit', 'approve', 'reject']) {
      const p = await c.processes(async () => {
        const r = await c.app.inject({
          method: 'POST',
          url: `/api/p/${c.pid}/elements/${TIMEOUT}/${verb}?copy=default`,
          headers: { authorization: 'Bearer test-token', 'content-type': 'application/json' },
          payload: '{}',
        });
        expect(r.statusCode, verb).toBe(400);
        expect(r.json().error.code, verb).toBe('invalid-request');
      });
      expect(p.wingfoil, verb).toBe(0);
    }
  });
});

describe('AC-3 — one element across copies (spec-013 §7)', () => {
  it('an element only in an other copy: the fallback answers 200 with copy and readOnly', async () => {
    const id = 'task-900-only-on-a-branch';
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'o', 'feature-o');
      const src = await fileOf(fx, wt, TIMEOUT);
      const body = (await readFile(path.join(wt, src), 'utf8')).replaceAll(TIMEOUT, id);
      await writeFile(path.join(path.dirname(path.join(wt, src)), `${id}.md`), body);
      await git(wt, ['add', '-A'], fx.env);
      await git(wt, ['commit', '-q', '-m', 'add element'], fx.env);
    });
    const r = await c.get(`/api/p/${c.pid}/elements/${id}`);
    expect(r.status).toBe(200);
    expectSchema('element.schema.json', r.body);
    expect(r.body.readOnly).toBe(true);
    expect(r.body.copy.label).toBe('feature-o');
    // The default list never shows it.
    const list = await c.get(`/api/p/${c.pid}/elements`);
    expect(list.body.elements.some((e: any) => e.id === id)).toBe(false);
    // An unknown id stays a 404 not-found as today.
    expect((await c.get(`/api/p/${c.pid}/elements/task-901-nothing`)).status).toBe(404);
  });

  it('an explicit copy without the element → 404 not-found with detail.copy', async () => {
    const id = 'task-901-only-on-main';
    const c = await start(async (fx) => {
      await addWorktree(fx, 'p', 'feature-p');
      const src = await fileOf(fx, fx.dir, TIMEOUT);
      const body = (await readFile(path.join(fx.dir, src), 'utf8')).replaceAll(TIMEOUT, id);
      await writeFile(path.join(path.dirname(path.join(fx.dir, src)), `${id}.md`), body);
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'add element on main'], fx.env);
    });
    const key = (await c.get(`/api/p/${c.pid}/copies`)).body.copies[1].key;
    const r = await c.get(`/api/p/${c.pid}/elements/${id}?copy=${key}`);
    expect(r.status).toBe(404);
    expectSchema('element.refusal.schema.json', r.body);
    expect(r.body.error.code).toBe('not-found');
    expect(r.body.error.detail.copy).toEqual({ key, label: 'feature-p' });
  });

  it('the most recent copy: the same blob in two copies → none; a newer commit → that one', async () => {
    let wt = '';
    const c = await start(async (fx) => {
      wt = await addWorktree(fx, 'r', 'feature-r');
    });
    const same = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(same.status).toBe(200);
    expectSchema('element-copies.schema.json', same.body);
    expect(same.body.copies.every((x: any) => x.state === 'present' && x.recent === false)).toBe(true);
    await new Promise((r) => setTimeout(r, 1100));
    await changeElement(c.fx, wt, LOGIN, 'newer');
    const newer = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(newer.body.copies.filter((x: any) => x.recent).map((x: any) => x.label)).toEqual(['feature-r']);
  });

  it('one uncommitted change marks that copy; two mark none', async () => {
    let wt = '';
    const c = await start(async (fx) => {
      wt = await addWorktree(fx, 'u', 'feature-u');
    });
    const file = async (dir: string) => path.join(dir, await fileOf(c.fx, dir, LOGIN));
    await writeFile(await file(wt), `${await readFile(await file(wt), 'utf8')}\nwip\n`);
    const one = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(one.body.copies.filter((x: any) => x.recent).map((x: any) => x.label)).toEqual(['feature-u']);
    await writeFile(await file(c.fx.dir), `${await readFile(await file(c.fx.dir), 'utf8')}\nwip main\n`);
    const two = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(two.body.copies.some((x: any) => x.recent)).toBe(false);
  });
});

describe('AC-5 — laziness and the allow-list (spec-013 §6, §9)', () => {
  it('the default list and element page with two worktrees start no read of an other copy', async () => {
    const c = await start(async (fx) => {
      await addWorktree(fx, 'l1', 'feature-l1');
      await addWorktree(fx, 'l2', 'feature-l2');
    });
    await c.warm();
    const p = await c.processes(async () => {
      await c.get(`/api/p/${c.pid}/elements`);
      await c.get(`/api/p/${c.pid}/elements/${LOGIN}`);
    });
    expect(p.commands.filter((x) => /\bworktree\b/.test(x))).toEqual([]);
    expect(p.wingfoil).toBe(0);
  });

  it('GIT_ALLOWED_SUBCOMMANDS gains merge-base and worktree (REQ-INT-06, §9)', () => {
    expect(GIT_ALLOWED_SUBCOMMANDS).toContain('merge-base');
    expect(GIT_ALLOWED_SUBCOMMANDS).toContain('worktree');
  });
});
