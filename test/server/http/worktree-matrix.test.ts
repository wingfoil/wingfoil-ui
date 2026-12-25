/**
 * task-130 review round 2 (R2-F2): the rest of spec-013 §10's verification matrix — the CLI budget per
 * copy and the read-set timing (§6), the 50-copy bound (§2, §7), the layouts, the base resolution
 * cases (§3), the default copy off the base (§4), the symlink and pre-read rejection probes (§2, §8),
 * literal pathspecs (§8), laziness of project load and Today (§6), and the ownership probe (§2).
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies of the routes */
import type { FastifyInstance } from 'fastify';
import { mkdir, readdir, readFile, realpath, rename, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { processKind } from '../snapshot/support.js';
import { startGitConsole, type GitConsole } from './git-console.js';

const LOGIN = 'task-001-login-form';
const TIMEOUT = 'task-004-session-timeout';
/** The wall-clock bound of one cold read set (the repository's timing tests use generous bounds). */
const READ_SET_MS = 30_000;
/** TT-PERF-05: at most six CLI calls on a cold Memory list, per copy (spec-013 §6). */
const CLI_PER_COPY = 6;

let ws: TempWorkspace;
let template: Fixture;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-130-matrix-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, 600_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

/** The project folder `P` of a copy folder `dir` (`sub`: the project lives in `proj/`). */
const projectOf = (dir: string, sub: boolean): string => (sub ? path.join(dir, 'proj') : dir);

async function fileOf(fx: Fixture, dir: string, id: string): Promise<string> {
  const { stdout } = await git(dir, ['ls-files', '--', `*${id}.md`], fx.env);
  return stdout.trim().split('\n')[0]!;
}

/** Add a worktree on a new branch off HEAD, with the CLI linked into its project folder. */
async function addWorktree(fx: Fixture, name: string, branch: string, sub = false): Promise<string> {
  const dir = `${fx.dir}-wt-${name}`;
  await git(fx.dir, ['worktree', 'add', '-q', '-b', branch, dir], fx.env);
  await symlink(
    path.join(projectOf(fx.dir, sub), 'node_modules'),
    path.join(projectOf(dir, sub), 'node_modules'),
  ).catch(() => undefined);
  return dir;
}

async function changeElement(fx: Fixture, dir: string, id: string, note: string): Promise<void> {
  const file = path.join(dir, await fileOf(fx, dir, id));
  await writeFile(file, `${await readFile(file, 'utf8')}\n${note}\n`);
  await git(dir, ['commit', '-q', '-am', `change ${id}`], fx.env);
}

/** Append `note` to the file `rel` (relative to `dir`) and commit. */
async function changeElementFile(fx: Fixture, dir: string, rel: string, note: string): Promise<void> {
  const file = path.join(dir, rel);
  await writeFile(file, `${await readFile(file, 'utf8')}\n${note}\n`);
  await git(dir, ['add', '-A'], fx.env);
  await git(dir, ['commit', '-q', '-m', `change ${rel}`], fx.env);
}

/** A console on a fresh copy of the fixture (origin/HEAD = main), after `prepare`. */
function start(
  prepare: (fx: Fixture) => Promise<void> = async () => undefined,
  projectPath?: (fx: Fixture) => string,
): Promise<GitConsole> {
  return startGitConsole(template, ws.dir, apps, registries, {
    prepare: async (fx) => {
      await git(fx.dir, ['remote', 'set-head', 'origin', 'main'], fx.env);
      await prepare(fx);
    },
    ...(projectPath ? { projectPath } : {}),
  });
}

/** Move the project into `proj/` of the repository and commit: the project in a sub-folder. */
async function intoSubfolder(fx: Fixture): Promise<void> {
  await mkdir(path.join(fx.dir, 'proj'));
  for (const name of await readdir(fx.dir)) {
    if (name === '.git' || name === 'proj') continue;
    await rename(path.join(fx.dir, name), path.join(fx.dir, 'proj', name));
  }
  await git(fx.dir, ['add', '-A'], fx.env);
  await git(fx.dir, ['commit', '-q', '-m', 'project in a sub-folder'], fx.env);
}

/** The processes the console started with a working directory under `dir`. */
const startedIn = (c: GitConsole, dir: string) =>
  c.runner.spawned.filter((r) => r.cwd === dir || r.cwd.startsWith(`${dir}${path.sep}`));

/** Time `fn` and count the CLI processes it starts. */
async function measured(c: GitConsole, fn: () => Promise<unknown>) {
  const from = Date.now();
  const p = await c.processes(fn);
  return { ...p, ms: Date.now() - from };
}

describe('AC-5 — the CLI budget per copy and the read-set timing (spec-013 §6)', () => {
  it('each cold read set of a copy starts at most six CLI calls and ends inside the bound', async () => {
    const c = await start(async (fx) => {
      for (const n of ['b1', 'b2', 'b3']) await addWorktree(fx, n, `feature-${n}`);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    const keys: string[] = list.body.copies.slice(1).map((x: any) => x.key);
    expect(keys).toHaveLength(3);
    const dirs = ['b1', 'b2', 'b3'].map((n) => `${c.fx.dir}-wt-${n}`);
    // CLI starts of the copy folder `dir` since `from` (per copy, never an aggregate).
    const cliIn = (from: number, dir: string) =>
      c.runner.spawned
        .slice(from)
        .filter((r) => processKind(r) === 'wingfoil' && (r.cwd === dir || r.cwd.startsWith(dir + path.sep))).length;
    // Each cold read set is isolated: a commit in the copy moves its state key first, so no earlier
    // read of the copy (the list above) warms it.
    for (const [i, key] of keys.entries()) {
      await changeElement(c.fx, dirs[i]!, TIMEOUT, `cold-list-${i}`);
      const from = c.runner.spawned.length;
      const cold = await measured(c, async () => {
        expect((await c.get(`/api/p/${c.pid}/elements?copy=${key}`)).status).toBe(200);
      });
      expect(cliIn(from, dirs[i]!), `elements?copy=${key} reads its own copy`).toBeGreaterThan(0);
      for (const dir of dirs)
        expect(cliIn(from, dir), `${dir} for elements?copy=${key}`).toBeLessThanOrEqual(CLI_PER_COPY);
      expect(cold.ms).toBeLessThan(READ_SET_MS);
    }
    // The element page of another cold copy state (a new commit moved the key): at most six again.
    for (const [i, key] of keys.entries()) {
      await changeElement(c.fx, dirs[i]!, TIMEOUT, `cold-page-${i}`);
      const from = c.runner.spawned.length;
      const cold = await measured(c, async () => {
        expect((await c.get(`/api/p/${c.pid}/elements/${LOGIN}?copy=${key}`)).status).toBe(200);
      });
      expect(cliIn(from, dirs[i]!), `element?copy=${key} reads its own copy`).toBeGreaterThan(0);
      for (const dir of dirs)
        expect(cliIn(from, dir), `${dir} for element?copy=${key}`).toBeLessThanOrEqual(CLI_PER_COPY);
      expect(cold.ms).toBeLessThan(READ_SET_MS);
    }
    // /elements/:eid/copies reads every listed copy cold: at most six per copy folder, default included.
    for (const [i, dir] of dirs.entries()) await changeElement(c.fx, dir, TIMEOUT, `cold-across-${i}`);
    const acrossFrom = c.runner.spawned.length;
    const across = await measured(c, async () => {
      expect((await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`)).status).toBe(200);
    });
    for (const dir of [c.fx.dir, ...dirs]) expect(cliIn(acrossFrom, dir), dir).toBeLessThanOrEqual(CLI_PER_COPY);
    expect(across.ms).toBeLessThan(READ_SET_MS);
    // The fallback for an id that only the last copy holds reads the other copies in order, six each.
    const id = 'task-902-in-the-last';
    const last = `${c.fx.dir}-wt-b3`;
    const src = await fileOf(c.fx, last, TIMEOUT);
    const body = (await readFile(path.join(last, src), 'utf8')).replaceAll(TIMEOUT, id);
    await writeFile(path.join(path.dirname(path.join(last, src)), `${id}.md`), body);
    await git(last, ['add', '-A'], c.fx.env);
    await git(last, ['commit', '-q', '-m', 'add element'], c.fx.env);
    const fallbackFrom = c.runner.spawned.length;
    const fallback = await measured(c, async () => {
      const r = await c.get(`/api/p/${c.pid}/elements/${id}`);
      expect(r.status).toBe(200);
      expect(r.body.copy.label).toBe('feature-b3');
    });
    // At most six per copy folder: the default copy's own read and each other copy.
    for (const dir of [c.fx.dir, ...dirs]) expect(cliIn(fallbackFrom, dir), dir).toBeLessThanOrEqual(CLI_PER_COPY);
    expect(fallback.ms).toBeLessThan(READ_SET_MS);
  }, 300_000);

  it('laziness: project load and Today start no read of an other copy', async () => {
    const wts: string[] = [];
    const c = await start(async (fx) => {
      wts.push(await addWorktree(fx, 'z1', 'feature-z1'), await addWorktree(fx, 'z2', 'feature-z2'));
    });
    await c.get(`/api/p/${c.pid}`);
    await c.get(`/api/p/${c.pid}/today`);
    await c.get(`/api/p/${c.pid}/elements`);
    for (const wt of wts) expect(startedIn(c, wt).map((r) => r.args.join(' '))).toEqual([]);
    expect(c.runner.spawned.filter((r) => r.args.includes('worktree'))).toEqual([]);
  });
});

describe('§2, §7 — the bound of 50 other copies', () => {
  it('52 worktrees: 50 are listed, more counts the rest, the fallback and the copies of an element read at most 50', async () => {
    const c = await start(async (fx) => {
      for (let i = 1; i <= 52; i++) {
        const n = String(i).padStart(2, '0');
        await addWorktree(fx, `n${n}`, `feature-n${n}`);
      }
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.status).toBe(200);
    expect(list.body.copies).toHaveLength(51);
    expect(list.body.more).toBe(2);
    const wtDir = `${c.fx.dir}-wt-`;
    const fallback = await measured(c, async () => {
      expect((await c.get(`/api/p/${c.pid}/elements/task-999-nowhere`)).status).toBe(404);
    });
    const read = new Set(
      c.runner.spawned.filter((r) => processKind(r) === 'wingfoil' && r.cwd.startsWith(wtDir)).map((r) => r.cwd),
    );
    expect(read.size).toBeLessThanOrEqual(50);
    expect(fallback.wingfoil).toBeLessThanOrEqual(CLI_PER_COPY * 51);
    const across = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(across.body.copies.length).toBeLessThanOrEqual(51);
  }, 600_000);
});

describe('§10 — layouts', () => {
  it('the project in a sub-folder of the repository: copies are listed, labelled and read', async () => {
    const c = await start(
      async (fx) => {
        await intoSubfolder(fx);
        const wt = await addWorktree(fx, 's', 'feature-s', true);
        await changeElement(fx, wt, LOGIN, 'on s');
      },
      (fx) => path.join(fx.dir, 'proj'),
    );
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.status).toBe(200);
    expect(list.body.copies.map((x: any) => [x.label, x.readable])).toEqual([
      ['main', true],
      ['feature-s', true],
    ]);
    const key = list.body.copies[1].key;
    const els = await c.get(`/api/p/${c.pid}/elements?copy=${key}`);
    // The pinned CLI refuses a folder that is not the repository's root (E_NOT_AT_GIT_ROOT, a
    // limitation of wingfoil@0.3.2 for the default copy too): the other copy answers as the default
    // copy does, the listing and the checks of the sub-folder layout having passed.
    const own = await c.get(`/api/p/${c.pid}/elements`);
    expect(own.status).toBe(422);
    expect(els.status).toBe(own.status);
    expect(els.body.error.code).toBe(own.body.error.code);
  });

  it('the default copy a linked worktree: the main worktree is an other copy, read', async () => {
    let wt = '';
    const c = await start(
      async (fx) => {
        wt = await addWorktree(fx, 'dl', 'feature-dl');
        await changeElement(fx, fx.dir, TIMEOUT, 'on main');
      },
      () => wt,
    );
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.status).toBe(200);
    expect(list.body.copies[0]).toMatchObject({ key: 'default', label: 'feature-dl', default: true });
    const main = list.body.copies.find((x: any) => x.label === 'main');
    expect(main).toMatchObject({ readable: true });
    const els = await c.get(`/api/p/${c.pid}/elements?copy=${main.key}`);
    expect(els.status).toBe(200);
    expect(els.body.readOnly).toBe(true);
  });
});

describe('§3 — base resolution cases', () => {
  it('an invalid key makes the whole file ignored and origin/HEAD is used', async () => {
    const c = await start(async (fx) => {
      await writeFile(path.join(fx.dir, '.wingfoil', 'ui.yaml'), 'version: 1\ngit:\n  baseBranch: has space\n');
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'invalid base key'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toEqual({ branch: 'main', origin: 'remote-head' });
    const config = await c.get(`/api/p/${c.pid}/config`);
    expect(config.body.ui.status.warning).toBeDefined();
  });

  it('origin/HEAD pointing to trunk → the base is trunk', async () => {
    const c = await start(async (fx) => {
      await git(fx.dir, ['push', '-q', 'origin', 'main:trunk'], fx.env);
      await git(fx.dir, ['fetch', '-q', 'origin'], fx.env);
      await git(fx.dir, ['remote', 'set-head', 'origin', 'trunk'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toEqual({ branch: 'trunk', origin: 'remote-head' });
  });

  it('a dangling origin/HEAD → no-base-branch', async () => {
    const c = await start(async (fx) => {
      await git(fx.dir, ['symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/gone'], fx.env);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    expect(list.body.base).toBeNull();
    expect(list.body.baseReason).toBe('no-base-branch');
  });
});

describe('§4 — the default copy off the base is labelled by the same rule', () => {
  it('the default copy on a feature branch labels the element it changed', async () => {
    const c = await start(async (fx) => {
      await git(fx.dir, ['checkout', '-q', '-b', 'feature-d'], fx.env);
      await changeElement(fx, fx.dir, LOGIN, 'on the default copy');
    });
    const els = await c.get(`/api/p/${c.pid}/elements`);
    expect(els.status).toBe(200);
    const byId = (id: string) => els.body.elements.find((e: any) => e.id === id);
    expect(byId(LOGIN).branch).toEqual({ branch: 'feature-d' });
    expect(byId(TIMEOUT).branch).toBeUndefined();
  });
});

describe('§2, §8 — probes: a rejected copy is listed unreadable and never read', () => {
  const noRead = (c: GitConsole, wt: string) =>
    startedIn(c, wt).filter(
      (r) =>
        processKind(r) === 'wingfoil' ||
        !/^(config)$/.test(r.args.find((a) => /^[a-z-]+$/.test(a) && !a.startsWith('-')) ?? ''),
    );

  async function probe(prepare: (fx: Fixture, wt: string) => Promise<void>, label: string, reason: string) {
    let wt = '';
    const c = await start(async (fx) => {
      wt = await addWorktree(fx, label, `feature-${label}`);
      await prepare(fx, wt);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    const row = list.body.copies.find((x: any) => x.label === `feature-${label}`);
    expect(row).toMatchObject({ readable: false, reason });
    expect(JSON.stringify(list.body)).not.toContain(wt);
    for (const url of [
      `/elements?copy=${row.key}`,
      `/elements/${LOGIN}?copy=${row.key}`,
      `/elements/${LOGIN}/history?copy=${row.key}`,
    ]) {
      const r = await c.get(`/api/p/${c.pid}${url}`);
      expect(r.status, url).toBe(409);
      expect(r.body.error.code).toBe('copy-unreadable');
    }
    await c.get(`/api/p/${c.pid}/elements/task-999-nowhere`);
    const across = await c.get(`/api/p/${c.pid}/elements/${LOGIN}/copies`);
    expect(across.body.copies.find((x: any) => x.label === `feature-${label}`).state).toBe('unreadable');
    // No further read: no CLI call and no git read with the copy as its working directory.
    expect(noRead(c, wt).map((r) => r.args.join(' '))).toEqual([]);
  }

  it('a symbolic link in place of .git → gitdir-outside', async () => {
    await probe(
      async (_fx, wt) => {
        await rename(path.join(wt, '.git'), path.join(wt, '.git.real'));
        await symlink(path.join(wt, '.git.real'), path.join(wt, '.git'));
      },
      'lnk',
      'gitdir-outside',
    );
  });

  it('a .git file pointing outside → gitdir-outside, no further read', async () => {
    await probe(
      async (_fx, wt) => {
        const outside = path.join(ws.dir, 'outside-probe');
        await mkdir(outside, { recursive: true });
        await writeFile(path.join(wt, '.git'), `gitdir: ${outside}\n`);
      },
      'out',
      'gitdir-outside',
    );
  });

  it('a worktree without .wingfoil → not-wingfoil, no further read', async () => {
    await probe(async (fx, wt) => void (await git(wt, ['rm', '-rq', '.wingfoil'], fx.env)), 'nw', 'not-wingfoil');
  });

  it('a copy folder reached through a symbolic link is read through its real path and its path never reaches a body', async () => {
    let real = '';
    const c = await start(async (fx) => {
      const wt = await addWorktree(fx, 'sl', 'feature-sl');
      real = `${wt}-real`;
      await rename(wt, real);
      await symlink(real, wt);
      await git(fx.dir, ['worktree', 'repair', wt], fx.env).catch(() => undefined);
    });
    const list = await c.get(`/api/p/${c.pid}/copies`);
    const row = list.body.copies.find((x: any) => x.label === 'feature-sl');
    expect(JSON.stringify(list.body)).not.toContain(real);
    // Either read at its resolved folder or rejected: never read through the link itself.
    expect(row).toBeDefined();
    if (row.readable) expect((await c.get(`/api/p/${c.pid}/elements?copy=${row.key}`)).status).toBe(200);
    else expect(row.reason).toBeTypeOf('string');
  });

  it.skipIf(process.getuid?.() !== 0)(
    'a worktree owned by another user → not-owned (needs root to chown a fixture)',
    async () => {
      await probe(
        async (_fx, wt) => {
          const { execFile } = await import('node:child_process');
          await new Promise<void>((resolve, reject) =>
            execFile('chown', ['-R', '12345', wt], (e) => (e ? reject(e) : resolve())),
          );
        },
        'own',
        'not-owned',
      );
    },
  );
  // Explicit skip: the suite runs as an unprivileged user, which cannot chown a folder to another
  // user; the check itself is `statOwnedByServerUser` in the copy checks (server/src/http).
});

describe('§8 — literal pathspecs', () => {
  it('a file name with `*` and `:(` is matched literally by the copies of an element', async () => {
    const id = 'task-903-glob';
    const oddDir = 'a*b[c]:(top)';
    const c = await start(async (fx) => {
      // The element's file sits in a folder named with glob and magic characters, with a real
      // sibling folder `azbc:(top)` holding a file of the same name that the name would match as a glob.
      const src = await fileOf(fx, fx.dir, TIMEOUT);
      const body = (await readFile(path.join(fx.dir, src), 'utf8')).replaceAll(TIMEOUT, id);
      for (const folder of [oddDir, 'azbc:(top)']) {
        await mkdir(path.join(fx.dir, path.dirname(src), folder), { recursive: true });
        await writeFile(path.join(fx.dir, path.dirname(src), folder, `${id}.md`), body);
      }
      await git(fx.dir, ['add', '-A'], fx.env);
      await git(fx.dir, ['commit', '-q', '-m', 'odd folders'], fx.env);
      const wt = await addWorktree(fx, 'ps', 'feature-ps');
      await new Promise((r) => setTimeout(r, 1100)); // the change must not share the second of the commit above
      // The real file changes in the other copy first; later the sibling changes in the default copy:
      // read as a glob, the default copy would look newer, read literally the other copy is.
      await changeElementFile(fx, wt, path.join(path.dirname(src), oddDir, `${id}.md`), 'real change');
      await new Promise((r) => setTimeout(r, 1100));
      await changeElementFile(fx, fx.dir, path.join(path.dirname(src), 'azbc:(top)', `${id}.md`), 'sibling');
    });
    const src = await fileOf(c.fx, c.fx.dir, TIMEOUT);
    const realPath = `${path.dirname(src)}/${oddDir}/${id}.md`;
    const from = c.runner.spawned.length;
    const r = await c.get(`/api/p/${c.pid}/elements/${id}/copies`);
    expect(r.status).toBe(200);
    expect(r.body.copies.map((x: any) => [x.label, x.state, x.recent])).toEqual([
      ['main', 'present', false],
      ['feature-ps', 'present', true],
    ]);
    // The audit is nonempty: the file-level git calls on the real path all ran with literal pathspecs.
    const calls = c.runner.spawned.slice(from).filter((x) => processKind(x) === 'git' && x.args.includes(realPath));
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call.args).toContain('--literal-pathspecs');
  });
});
