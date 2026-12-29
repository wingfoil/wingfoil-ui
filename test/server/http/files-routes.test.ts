// task-136 (spec-014 §2–§7, REQ-SEC-06, REQ-ARC-04) — red: `GET /api/p/:pid/files/tree` and
// `/files/content` widened to the project's working tree, confined to it.
//
// The seam the tests fix for green: `registerProjectRoutes(app, { store, snapshots, treeFs })` takes
// an optional `treeFs` — the working-tree read port (`TreeFs` of `server/src/reads/working-tree.ts`)
// with one more method, `readBytes(file): Promise<Buffer>` (spec-014 §4, the same descriptor rules
// and limit as `readFile`) — and every byte the two routes read goes through it, so a recording
// port sees them. `meta=true` and a refused path read nothing.
// Real git on a copy of the `custom` fixture (the harness identity), every body validated against
// `contracts/api/`.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies, each validated against its schema */
import { Ajv } from 'ajv';
import type { FastifyInstance } from 'fastify';
import { execFileSync } from 'node:child_process';
import { link, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { nodeTreeFs, type TreeFs } from '../../../server/src/reads/working-tree.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { auditedSnapshots } from '../snapshot/support.js';

const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });
const MIB = 1024 * 1024;

const ajv = new Ajv({ allErrors: true });
for (const dir of ['api', 'cli', 'files']) {
  for (const file of await readdir(path.join(REPO_ROOT, 'contracts', dir))) {
    ajv.addSchema(JSON.parse(await readFile(path.join(REPO_ROOT, 'contracts', dir, file), 'utf8')) as object);
  }
}
function expectSchema(file: string, body: unknown): void {
  const validate = ajv.getSchema(`https://wingfoil-ui.local/contracts/api/${file}`);
  expect(validate, file).toBeDefined();
  expect(validate!(body), `${file}: ${JSON.stringify(validate!.errors)}`).toBe(true);
}

/** The recording read port: the paths whose bytes were read, by either method. */
type Port = TreeFs & { readBytes(file: string): Promise<Buffer>; read: string[] };
function recording(): Port {
  const read: string[] = [];
  const base = nodeTreeFs as TreeFs & { readBytes?: (file: string) => Promise<Buffer> };
  return {
    ...nodeTreeFs,
    read,
    readFile: (f) => {
      read.push(f);
      return nodeTreeFs.readFile(f);
    },
    readBytes: (f) => {
      read.push(f);
      if (!base.readBytes) throw new Error('TreeFs.readBytes is not implemented');
      return base.readBytes(f);
    },
  };
}

let root: string;
let outside: string;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
let app: FastifyInstance | undefined;

const w = (fx: Fixture, rel: string, text: string | Buffer) =>
  mkdir(path.dirname(path.join(fx.dir, rel)), { recursive: true }).then(() => writeFile(path.join(fx.dir, rel), text));

/** The repository the tests list: one file of each git state, links, special files. */
async function populate(fx: Fixture): Promise<void> {
  const commit = async (message: string) => {
    await git(fx.dir, ['add', '-A'], fx.env);
    await git(fx.dir, ['commit', '-qm', message], fx.env);
  };
  await w(fx, '.gitignore', 'node_modules/\n*.log\nbuild/\n');
  for (const f of ['src/kept.ts', 'src/changed.ts', 'src/gone.ts', 'src/conflict.ts', 'old/dead.ts', 'old/dead2.ts']) {
    await w(fx, f, `base ${f}\n`);
  }
  await w(fx, 'only-ignored/x.log', 'x\n');
  await commit('files: base');
  await git(fx.dir, ['checkout', '-qb', 'other'], fx.env);
  await w(fx, 'src/conflict.ts', 'theirs\n');
  await commit('files: theirs');
  await git(fx.dir, ['checkout', '-q', '-'], fx.env);
  await w(fx, 'src/conflict.ts', 'ours\n');
  await commit('files: ours');
  await git(fx.dir, ['merge', 'other'], fx.env).catch(() => undefined);
  await w(fx, 'src/changed.ts', 'edited\n');
  await w(fx, 'src/added.ts', 'added\n');
  await git(fx.dir, ['add', 'src/added.ts'], fx.env);
  await rm(path.join(fx.dir, 'src/gone.ts'));
  await rm(path.join(fx.dir, 'old'), { recursive: true });
  await w(fx, 'src/fresh.ts', 'untracked\n');
  await w(fx, 'fresh/a.txt', 'untracked folder\n');
  await w(fx, 'src/debug.log', 'ignored\n');
  await w(fx, 'build/out.js', 'ignored folder\n');
  await w(fx, 'node_modules/dep/index.js', 'dep\n');
  await w(fx, 'notes/text.txt', 'line one\nline two\n');
  await w(fx, 'notes/empty.txt', '');
  await w(fx, 'notes/bin.dat', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01]));
  await w(fx, 'notes/latin1.txt', Buffer.from([0x63, 0x61, 0x66, 0xe9, 0x0a]));
  await w(fx, 'notes/big.txt', Buffer.alloc(MIB + 1, 0x61));
  await w(fx, 'notes/limit.txt', Buffer.alloc(MIB, 0x61));
  await w(fx, 'weird/a\u202eb\u0007c.txt', 'x\n');
  await w(fx, 'weird/-dash.txt', 'x\n');
  await w(fx, 'weird/:(top)x.txt', 'x\n');
  await w(fx, 'weird/glob*.txt', 'x\n');
  await mkdir(path.join(fx.dir, 'many'), { recursive: true });
  await Promise.all(
    Array.from({ length: 5001 }, (_, i) => writeFile(path.join(fx.dir, `many/f${String(i).padStart(5, '0')}`), '')),
  );
  // Links, inside and out; special files; a hard link.
  await symlink(path.join(outside, 'secret.txt'), path.join(fx.dir, 'notes/out-file'));
  await symlink(path.join(outside, 'dir'), path.join(fx.dir, 'notes/out-dir'));
  await symlink('../.git', path.join(fx.dir, 'notes/git-link'));
  await symlink('../.wingfoil', path.join(fx.dir, 'notes/gov-link'));
  await symlink('text.txt', path.join(fx.dir, 'notes/in-link'));
  await link(path.join(outside, 'secret.txt'), path.join(fx.dir, 'notes/hard.txt'));
  execFileSync('mkfifo', [path.join(fx.dir, 'notes/pipe')]);
  await symlink('/dev/zero', path.join(fx.dir, 'notes/zero'));
}

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-files-')));
  outside = path.join(root, 'outside');
  await mkdir(path.join(outside, 'dir'), { recursive: true });
  await writeFile(path.join(outside, 'secret.txt'), 'SECRET-OUTSIDE\n');
  await writeFile(path.join(outside, 'dir', 'inner.txt'), 'SECRET-INNER\n');
  template = await buildFixture('custom', { root: path.join(root, 'custom') });
  // The hard link and the listing are built per copy; the template is only the project.
}, HEAVY_MS);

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
  port: Port;
  get(url: string): Promise<{ status: number; body: any }>;
}

async function start(prepare: (fx: Fixture) => Promise<void> = populate): Promise<Console> {
  n += 1;
  const fx = await copyFixture(template, path.join(root, `copy-${n}`));
  await prepare(fx);
  const audited = auditedSnapshots(fx.env);
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
  const port = recording();
  app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(sink),
    security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
    register: (a) =>
      registerProjectRoutes(a, { store, snapshots: audited.snapshots, treeFs: port } as Parameters<
        typeof registerProjectRoutes
      >[1]),
  });
  const get = async (suffix: string) => {
    const res = await app!.inject({ method: 'GET', url: `/api/p/${entry.id}${suffix}`, headers: AUTH });
    return { status: res.statusCode, body: res.json() };
  };
  return { fx, port, get };
}

const tree = (c: Console, dir = '') => c.get(`/files/tree?path=${encodeURIComponent(dir)}`);
const content = (c: Console, file: string, extra = '') =>
  c.get(`/files/content?path=${encodeURIComponent(file)}${extra}`);
const byName = (body: any) => Object.fromEntries(body.entries.map((e: any) => [e.name, e]));

// A raw query value (already encoded as the caller wants it decoded once by the router).
const OUTSIDE = [
  '..',
  '%2e%2e',
  '%2e%2e%2F%2e%2e%2Foutside%2Fsecret.txt',
  'src%2F..%2F..%2Foutside',
  '..%2Foutside',
  '%2Fetc%2Fhosts',
  'C%3A%5CWindows%5Cwin.ini',
  'a%00b',
  '.git',
  '.git%2Fconfig',
  '.GIT%2Fconfig',
  'src%2F.git%2Fconfig',
  'notes%2Fout-file',
  'notes%2Fout-dir',
  'notes%2Fout-dir%2Finner.txt',
  'notes%2Fgit-link',
  'notes%2Fgit-link%2Fconfig',
];

describe('AC-3 — every path outside the repository is refused, on both routes (exit criterion)', () => {
  it.each(['/files/tree', '/files/content'])(
    '%s refuses each path as 404 not-found / outside, no machine path, 0 bytes read',
    async (route) => {
      const c = await start();
      const machine = [c.fx.dir, root, outside, path.dirname(c.fx.dir)];
      for (const raw of OUTSIDE) {
        const res = await c.get(`${route}?path=${raw}`);
        const text = JSON.stringify(res.body);
        expect(res.status, raw).toBe(404);
        expect(res.body.error, raw).toMatchObject({ code: 'not-found', detail: { kind: 'outside' } });
        for (const m of machine) expect(text, raw).not.toContain(m);
        expect(text, raw).not.toMatch(/SECRET-(OUTSIDE|INNER)/);
      }
      expect(c.port.read).toEqual([]);
    },
  );

  it('treats a doubly encoded separator as a literal name: missing, not outside', async () => {
    const c = await start();
    for (const route of ['/files/tree', '/files/content']) {
      const res = await c.get(`${route}?path=notes%252Ftext.txt`);
      expect(res.status).toBe(404);
      expect(res.body.error.detail.kind).toBe('missing');
    }
  });

  it('refuses a link into .wingfoil/ and a file under it as not-allowed, reading 0 bytes (REQ-ARC-04)', async () => {
    const c = await start();
    for (const p of ['.wingfoil/dna.yaml', 'notes/gov-link/dna.yaml']) {
      const res = await content(c, p);
      expect(res.status, p).toBe(404);
      expect(res.body.error.detail.kind, p).toBe('not-allowed');
    }
    expect(c.port.read).toEqual([]);
  });

  it('serves a link that stays inside the project; refuses a hard link and a FIFO as not-allowed, never blocking', async () => {
    const c = await start();
    expect((await content(c, 'notes/in-link')).body.content).toBe('line one\nline two\n');
    for (const p of ['notes/hard.txt', 'notes/pipe', 'notes/zero']) {
      const res = await content(c, p);
      expect(res.status, p).toBe(404);
      expect(['not-allowed', 'outside'], p).toContain(res.body.error.detail.kind);
      expect(JSON.stringify(res.body)).not.toContain('SECRET-OUTSIDE');
    }
    expect((await content(c, 'notes/hard.txt')).body.error.detail.kind).toBe('not-allowed');
    expect((await content(c, 'notes/pipe')).body.error.detail.kind).toBe('not-allowed');
  });

  it('drops the bytes of a file whose parent directory is swapped for a link out after the read check', async () => {
    const c = await start();
    const swapped: Port = {
      ...recording(),
      readBytes: async () => {
        // After the checks, before the read: `swap/` becomes a link to the outside folder.
        await rm(path.join(c.fx.dir, 'swap'), { recursive: true, force: true });
        await symlink(path.join(outside, 'dir'), path.join(c.fx.dir, 'swap'));
        return Buffer.from('SECRET-INNER\n');
      },
    };
    await w(c.fx, 'swap/inner.txt', 'mine\n');
    // Another console on the same project, with the swapping port (the seam is the option).
    const audited = auditedSnapshots(c.fx.env);
    registries.push(audited.snapshots);
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: c.fx.dir, name: c.fx.name, remote: '' });
    const second = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(sink),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (a) =>
        registerProjectRoutes(a, { store, snapshots: audited.snapshots, treeFs: swapped } as Parameters<
          typeof registerProjectRoutes
        >[1]),
    });
    try {
      const res = await second.inject({
        method: 'GET',
        url: `/api/p/${entry.id}/files/content?path=swap%2Finner.txt`,
        headers: AUTH,
      });
      expect(res.statusCode).toBe(404);
      expect(res.json().error.detail.kind).toBe('outside');
      expect(res.body).not.toContain('SECRET-INNER');
    } finally {
      await second.close();
    }
  });
});

describe('AC-1 — the tree and the git status of each entry (spec-014 §3)', () => {
  it('lists the root with .git never listed, ignored entries absent, folders marked and the governed folder flagged', async () => {
    const c = await start();
    const res = await tree(c);
    expect(res.status).toBe(200);
    expectSchema('file-tree.schema.json', res.body);
    const e = byName(res.body);
    expect(Object.keys(e)).not.toContain('.git');
    expect(Object.keys(e)).not.toContain('node_modules');
    expect(Object.keys(e)).not.toContain('build');
    expect(e['.wingfoil']).toMatchObject({ kind: 'directory', governed: true });
    expect(e['src']).toMatchObject({ kind: 'directory', status: 'changed' });
    expect(e['fresh']).toMatchObject({ kind: 'directory', status: 'untracked' });
    expect(e['notes']).toMatchObject({ kind: 'directory' });
    // A folder holding only an ignored file is not marked.
    expect(e['only-ignored']).toMatchObject({ kind: 'directory', status: 'unchanged' });
    // A folder absent from the disk with deleted rows under it is listed and reachable.
    expect(e['old']).toMatchObject({ kind: 'directory', status: 'deleted' });
    expect(res.body.more).toBe(0);
    expect(res.body).not.toHaveProperty('git');
    const kinds = res.body.entries.map((x: any) => x.kind);
    expect(kinds.indexOf('file') === -1 || kinds.lastIndexOf('directory') < kinds.indexOf('file')).toBe(true);
  });

  it('gives each file its status and sorts directories first, then by name', async () => {
    const c = await start();
    const res = await tree(c, 'src');
    expectSchema('file-tree.schema.json', res.body);
    const e = byName(res.body);
    expect(e['kept.ts']).toMatchObject({ kind: 'file', status: 'unchanged', path: 'src/kept.ts' });
    expect(e['changed.ts'].status).toBe('modified');
    expect(e['added.ts'].status).toBe('added');
    expect(e['gone.ts']).toMatchObject({ status: 'deleted' });
    expect(e['gone.ts']).not.toHaveProperty('size');
    expect(e['fresh.ts'].status).toBe('untracked');
    expect(e['conflict.ts'].status).toBe('conflicted');
    expect(e['kept.ts'].size).toBe(Buffer.byteLength('base src/kept.ts\n'));
    expect(Object.keys(e)).not.toContain('debug.log');
    const names = res.body.entries.map((x: any) => x.name);
    expect(names).toEqual([...names].sort());
  });

  it('lists the entries of an untracked folder as untracked, and a deleted folder from its deleted rows', async () => {
    const c = await start();
    expect(byName((await tree(c, 'fresh')).body)['a.txt'].status).toBe('untracked');
    const old = await tree(c, 'old');
    expect(old.status).toBe(200);
    expect(old.body.entries.map((e: any) => [e.name, e.status])).toEqual([
      ['dead.ts', 'deleted'],
      ['dead2.ts', 'deleted'],
    ]);
    expect((await content(c, 'old/dead.ts')).body.error.detail.kind).toBe('missing');
  });

  it('lists an ignored folder asked by path, each entry with status ignored', async () => {
    const c = await start();
    const res = await tree(c, 'build');
    expect(res.status).toBe(200);
    expect(res.body.entries.map((e: any) => [e.name, e.status])).toEqual([['out.js', 'ignored']]);
  });

  it('lists links as symlink and special files as other, never following or opening them', async () => {
    const c = await start();
    const e = byName((await tree(c, 'notes')).body);
    expect(e['out-file'].kind).toBe('symlink');
    expect(e['out-dir'].kind).toBe('symlink');
    expect(e['pipe'].kind).toBe('other');
    expect(c.port.read).toEqual([]);
  });

  it('keeps names as keys and labels escaped, and passes names starting with - or :( and a glob as literal paths', async () => {
    const c = await start();
    const res = await tree(c, 'weird');
    expectSchema('file-tree.schema.json', res.body);
    const names = res.body.entries.map((e: any) => e.name);
    expect(names).toContain('a\u202eb\u0007c.txt');
    const odd = res.body.entries.find((e: any) => e.name.includes('\u202e'));
    expect(odd.label.includes('\u202e') || odd.label.includes('\u0007')).toBe(false);
    expect(odd.path).toBe('weird/a\u202eb\u0007c.txt');
    expect(names).toEqual(expect.arrayContaining(['-dash.txt', ':(top)x.txt', 'glob*.txt']));
    for (const e of res.body.entries) expect(e.status).toBe('untracked');
  });

  it('caps a listing at 5 000 entries and counts the rest in more', async () => {
    const c = await start();
    const res = await tree(c, 'many');
    expect(res.body.entries).toHaveLength(5000);
    expect(res.body.more).toBe(1);
  });

  it('refuses meta on the tree and a non-directory as missing', async () => {
    const c = await start();
    const meta = await c.get('/files/tree?path=src&meta=true');
    expect(meta.status).toBe(400);
    expect(meta.body.error.code).toBe('invalid-request');
    const file = await tree(c, 'src/kept.ts');
    expect(file.status).toBe(404);
    expect(file.body.error.detail.kind).toBe('missing');
  });
});

describe('AC-2 — a file’s content, its type and its bounds (spec-014 §4)', () => {
  it('answers text with lines, size and git status', async () => {
    const c = await start();
    const res = await content(c, 'notes/text.txt');
    expect(res.status).toBe(200);
    expectSchema('file-content.schema.json', res.body);
    expect(res.body).toMatchObject({
      path: 'notes/text.txt',
      type: 'text',
      content: 'line one\nline two\n',
      lines: 2,
      size: 18,
      status: 'untracked',
    });
    expect((await content(c, 'src/changed.ts')).body.status).toBe('modified');
    expect((await content(c, 'src/kept.ts')).body.status).toBe('unchanged');
    expect((await content(c, 'notes/empty.txt')).body).toMatchObject({ type: 'text', content: '', lines: 0 });
  });

  it('answers binary without content: a NUL byte, and invalid UTF-8 without one', async () => {
    const c = await start();
    for (const p of ['notes/bin.dat', 'notes/latin1.txt']) {
      const res = await content(c, p);
      expect(res.status, p).toBe(200);
      expectSchema('file-content.schema.json', res.body);
      expect(res.body.type, p).toBe('binary');
      expect(res.body, p).not.toHaveProperty('content');
      expect(res.body, p).not.toHaveProperty('lines');
    }
  });

  it('answers too-large above 1 MiB as 200 type too-large without reading, and serves exactly 1 MiB', async () => {
    const c = await start();
    const big = await content(c, 'notes/big.txt');
    expect(big.status).toBe(200);
    expectSchema('file-content.schema.json', big.body);
    expect(big.body).toMatchObject({ type: 'too-large', size: MIB + 1 });
    expect(big.body).not.toHaveProperty('content');
    expect(c.port.read.filter((f) => f.endsWith('big.txt'))).toEqual([]);
    const limit = await content(c, 'notes/limit.txt');
    expect(limit.body).toMatchObject({ type: 'text', size: MIB });
  });

  it('meta=true answers the entry without type, content or lines, reading 0 bytes; only "true" is accepted', async () => {
    const c = await start();
    const res = await content(c, 'notes/text.txt', '&meta=true');
    expect(res.status).toBe(200);
    expectSchema('file-content.schema.json', res.body);
    expect(res.body).toMatchObject({ path: 'notes/text.txt', size: 18 });
    for (const key of ['type', 'content', 'lines']) expect(res.body).not.toHaveProperty(key);
    expect(c.port.read).toEqual([]);
    for (const v of ['false', '1', 'yes', '']) {
      const bad = await content(c, 'notes/text.txt', `&meta=${v}`);
      expect(bad.status, v).toBe(400);
      expect(bad.body.error.code).toBe('invalid-request');
    }
  });

  it('serves files of the whole working tree, not only documents, and a document as before', async () => {
    const c = await start();
    expect((await content(c, 'src/kept.ts')).body.content).toBe('base src/kept.ts\n');
    expect((await content(c, 'docs/01_vision/02_product-vision.md')).status).toBe(200);
  });

  it('answers a missing file and a directory as missing, and requires path', async () => {
    const c = await start();
    expect((await content(c, 'src/none.ts')).body.error.detail.kind).toBe('missing');
    expect((await content(c, 'src')).body.error.detail.kind).toBe('missing');
    expect((await c.get('/files/content')).status).toBe(400);
  });

  it('never names a path of the machine in a refusal body', async () => {
    const c = await start();
    for (const p of ['src/none.ts', 'notes/out-file', 'notes/pipe', '.wingfoil/dna.yaml']) {
      const text = JSON.stringify((await content(c, p)).body);
      expect(text, p).not.toContain(c.fx.dir);
      expect(text, p).not.toContain(root);
    }
  });
});
