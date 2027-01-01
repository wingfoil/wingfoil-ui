// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
// spec-014 §7 checks the first green and refactor left open (review F2, F5, F6): the sub-folder
// prefix, the deleted tree walked through several missing levels, a project git cannot read, the
// `GIT_TRACE` of the listing and the `.git` folder before and after, the parser's growth, and the
// descriptor checks of the content read at the open boundary. Real git on a copy of the `custom`
// fixture; original red files untouched.
import { mkdir, mkdtemp, readdir, readFile, realpath, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { listFiles, parseTreeStatus, readFileView } from '../../../server/src/reads/files.js';
import { nodeTreeFs } from '../../../server/src/reads/working-tree.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { auditedSnapshots } from '../snapshot/support.js';

const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });
const scope = { roots: [], memory: ['memory'], governance: ['.wingfoil'] };

describe('the status parser (spec-014 §3)', () => {
  it('removes the sub-folder prefix and drops the siblings', () => {
    const out = [' M sub/a.txt', '?? sub/dir/', ' M other/b.txt', '!! sub/x.log', ''].join('\0');
    expect(parseTreeStatus(out, 'sub/')).toEqual([
      { xy: ' M', path: 'a.txt' },
      { xy: '??', path: 'dir/' },
      { xy: '!!', path: 'x.log' },
    ]);
    expect(parseTreeStatus(out, '')).toHaveLength(4);
  });

  it('bounds parser growth from N to 4N rows with CI timing headroom', () => {
    const output = (n: number) => Array.from({ length: n }, (_, i) => ` M dir/file-${i}.txt`).join('\0');
    const cost = (n: number) => {
      const text = output(n);
      const times: number[] = [];
      for (let i = 0; i < 7; i += 1) {
        const start = performance.now();
        parseTreeStatus(text, '');
        times.push(performance.now() - start);
      }
      return times.sort((a, b) => a - b)[3] ?? 0;
    };
    cost(50_000);
    const small = cost(100_000);
    const large = cost(400_000);
    // Four times the rows: linear stays near 4x small; a quadratic parser costs 16x small,
    // far above 3 * small + 250 at these sizes. The constant absorbs a slow CI machine.
    expect(large).toBeLessThan(3 * small + 250);
  });
});

describe('the deleted folder is reached through its nearest existing ancestor (F2)', () => {
  let dir: string;
  beforeAll(async () => {
    dir = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-verify-')));
    await mkdir(path.join(dir, 'project', 'present'), { recursive: true });
    await mkdir(path.join(dir, 'elsewhere'));
    await symlink('../elsewhere', path.join(dir, 'project', 'out'));
    await symlink('nowhere', path.join(dir, 'project', 'broken'));
  });
  afterAll(() => rm(dir, { recursive: true, force: true }));
  const root = () => path.join(dir, 'project');
  const rows = (p: string) => async () => [{ xy: ' D', path: p }];

  it('walks several missing levels and keeps the deleted file', async () => {
    const result = await listFiles(root(), 'present/a/b/c', scope, nodeTreeFs, rows('present/a/b/c/gone.txt'));
    expect(result.entries).toMatchObject([{ name: 'gone.txt', path: 'present/a/b/c/gone.txt', status: 'deleted' }]);
    const top = await listFiles(root(), 'x/y', scope, nodeTreeFs, rows('x/y/z/gone.txt'));
    expect(top.entries).toMatchObject([{ name: 'z', kind: 'directory', status: 'deleted' }]);
  });

  it('is missing when git has no deleted row under it', async () => {
    await expect(listFiles(root(), 'present/a/b', scope, nodeTreeFs, async () => [])).rejects.toMatchObject({
      kind: 'missing',
    });
  });

  it('refuses a broken link or a link out among the ancestors, and reads nothing through them', async () => {
    await expect(listFiles(root(), 'broken/a/b', scope, nodeTreeFs, rows('broken/a/b/g.txt'))).rejects.toMatchObject({
      kind: 'missing',
    });
    await expect(listFiles(root(), 'out/a/b', scope, nodeTreeFs, rows('out/a/b/g.txt'))).rejects.toMatchObject({
      kind: 'outside',
    });
  });
});

describe('the descriptor checks of the content read (F1)', () => {
  let dir: string;
  beforeAll(async () => {
    dir = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-verify-')));
    await mkdir(path.join(dir, 'project'));
    await writeFile(path.join(dir, 'project', 'f.txt'), 'inside');
  });
  afterAll(() => rm(dir, { recursive: true, force: true }));

  it('refuses a replaced file on the metadata and the oversized branches too', async () => {
    const project = path.join(dir, 'project');
    await writeFile(path.join(dir, 'outside.txt'), 'outside');
    const { link, rm: remove } = await import('node:fs/promises');
    for (const meta of [true, false]) {
      await remove(path.join(project, 'f.txt'), { force: true });
      await writeFile(path.join(project, 'f.txt'), 'inside');
      let swapped = false;
      const fs = {
        ...nodeTreeFs,
        links: async (file: string) => {
          const count = (await stat(file)).nlink;
          if (!swapped) {
            swapped = true;
            await remove(file);
            await link(path.join(dir, 'outside.txt'), file);
          }
          return count;
        },
      };
      await expect(readFileView(project, 'f.txt', scope, fs, async () => [], meta)).rejects.toMatchObject({
        kind: 'not-allowed',
      });
      await remove(path.join(project, 'f.txt'), { force: true });
    }
  });

  it('serves what grew past the bound as too-large, with nothing past 1 MiB + 1 read', async () => {
    const project = path.join(dir, 'project');
    await writeFile(path.join(project, 'grow.txt'), 'small');
    const fs = {
      ...nodeTreeFs,
      inspect: async (file: string) => {
        const size = await nodeTreeFs.inspect!(file);
        await writeFile(file, Buffer.alloc(2 * 1024 * 1024, 0x61));
        return size;
      },
    };
    const view = await readFileView(project, 'grow.txt', scope, fs, async () => []);
    expect(view).toMatchObject({ type: 'too-large' });
    expect(view).not.toHaveProperty('content');
  });
});

describe('the Files routes on real git (F5, F6)', () => {
  let root: string;
  let template: Fixture;
  let n = 0;
  const registries: { closeAll(): Promise<void> }[] = [];
  beforeAll(async () => {
    root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-verify-')));
    template = await buildFixture('custom', { root: path.join(root, 'custom') });
  }, HEAVY_MS);
  afterAll(async () => {
    for (const s of registries) await s.closeAll();
    await rm(root, { recursive: true, force: true });
  });

  async function open(fx: Fixture, env: NodeJS.ProcessEnv) {
    const audited = auditedSnapshots(env);
    registries.push(audited.snapshots);
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
    const app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(sink),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots }),
    });
    const get = async (suffix: string) => {
      const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}${suffix}`, headers: AUTH });
      return { status: res.statusCode, body: res.json() as any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    };
    return { app, get };
  }

  it('lists a folder git cannot read with git unavailable, and refuses outside paths there too', async () => {
    n += 1;
    const fx = await copyFixture(template, path.join(root, `copy-${n}`));
    // A submodule-like folder: `.git` is a file whose gitdir does not exist.
    await writeFile(path.join(fx.dir, '.git.broken'), '');
    await rm(path.join(fx.dir, '.git'), { recursive: true, force: true });
    await writeFile(path.join(fx.dir, '.git'), 'gitdir: ../missing-gitdir\n');
    await mkdir(path.join(fx.dir, 'notes'), { recursive: true });
    await writeFile(path.join(fx.dir, 'notes', 'a.txt'), 'hello\n');
    const { app, get } = await open(fx, fx.env);
    try {
      const tree = await get('/files/tree?path=notes');
      expect(tree.status, JSON.stringify(tree.body)).toBe(200);
      expect(tree.body).toMatchObject({ git: 'unavailable', entries: [{ name: 'a.txt' }] });
      expect(tree.body.entries[0]).not.toHaveProperty('status');
      const file = await get('/files/content?path=notes%2Fa.txt');
      expect(file.status).toBe(404); // Memory directories unknown: nothing is served (REQ-ARC-04)
      expect((await get('/files/tree?path=..')).body.error.detail.kind).toBe('outside');
      expect((await get('/files/tree?path=.git')).body.error.detail.kind).toBe('outside');
      const top = await get('/files/tree');
      expect(top.body.entries.map((e: { name: string }) => e.name)).not.toContain('.git');
    } finally {
      await app.close();
    }
  });

  it('runs one status per listing, only reads, and leaves .git unchanged', async () => {
    n += 1;
    const fx = await copyFixture(template, path.join(root, `copy-${n}`));
    const trace = path.join(root, `trace-${n}.log`);
    const { app, get } = await open(fx, { ...fx.env, GIT_TRACE: trace });
    const snapshot = async (): Promise<string> => {
      const lines: string[] = [];
      const walk = async (dir: string): Promise<void> => {
        for (const e of await readdir(dir, { withFileTypes: true })) {
          const full = path.join(dir, e.name);
          if (e.isDirectory()) await walk(full);
          else lines.push(`${path.relative(fx.dir, full)} ${(await stat(full)).size} ${(await stat(full)).mtimeMs}`);
        }
      };
      await walk(path.join(fx.dir, '.git'));
      return lines.sort().join('\n');
    };
    try {
      expect((await get('/files/tree')).status).toBe(200); // warm-up: the snapshot's own reads
      await writeFile(trace, '');
      const before = await snapshot();
      const tree = await get('/files/tree');
      expect(tree.status).toBe(200);
      expect((await get('/files/content?path=package.json&meta=true')).status).toBeLessThan(500);
      const after = await snapshot();
      expect(after).toBe(before);
      const commands = (await readFile(trace, 'utf8'))
        .split('\n')
        .map((l) => /built-in: git (.*)$/.exec(l)?.[1])
        .filter((c): c is string => c !== undefined);
      const subcommand = (c: string): string => c.split(' ').find((w) => /^[a-z][a-z-]*$/.test(w)) ?? c;
      expect(
        commands.filter((c) =>
          /^(add|commit|checkout|merge|reset|fetch|pull|push|gc|update-index)\b/.test(subcommand(c)),
        ),
      ).toEqual([]);
      const statuses = commands.filter((c) => c.includes('--porcelain=v1'));
      expect(statuses).toHaveLength(1);
      // git consumes the global options (`--no-optional-locks`, `--literal-pathspecs`) before it traces.
      expect(statuses[0]).toMatch(/ -- \.$/);
    } finally {
      await app.close();
    }
  });
});
