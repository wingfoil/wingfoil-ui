/**
 * task-130 review round 3 (F1): equal blobs are never ranked (spec-013 §7, dl-030 B.2). The newest
 * content group decides: when more than one present copy holds the newest blob, no copy is recent,
 * however their commit times differ; a unique newest blob keeps its marker.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies of the routes */
import type { FastifyInstance } from 'fastify';
import { readFile, realpath, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { buildFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { startGitConsole, type GitConsole } from './git-console.js';

const TIMEOUT = 'task-004-session-timeout';

let ws: TempWorkspace;
let template: Fixture;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-task-130-rework-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, 600_000);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

async function fileOf(fx: Fixture, dir: string): Promise<string> {
  const { stdout } = await git(dir, ['ls-files', '--', `*${TIMEOUT}.md`], fx.env);
  return path.join(dir, stdout.trim().split('\n')[0]!);
}

async function addWorktree(fx: Fixture, name: string): Promise<string> {
  const dir = `${fx.dir}-wt-${name}`;
  await git(fx.dir, ['worktree', 'add', '-q', '-b', `feature-${name}`, dir], fx.env);
  await symlink(path.join(fx.dir, 'node_modules'), path.join(dir, 'node_modules')).catch(() => undefined);
  return dir;
}

/** Append `note` to the element in `dir` and commit (the same `note` gives the same blob). */
async function commitNote(fx: Fixture, dir: string, note: string): Promise<void> {
  const file = await fileOf(fx, dir);
  await writeFile(file, `${await readFile(file, 'utf8')}\n${note}\n`);
  await git(dir, ['commit', '-q', '-am', `note ${note}`], fx.env);
}

const wait = () => new Promise((r) => setTimeout(r, 1100));

const start = (prepare: (fx: Fixture) => Promise<void>): Promise<GitConsole> =>
  startGitConsole(template, ws.dir, apps, registries, {
    prepare: async (fx) => {
      await git(fx.dir, ['remote', 'set-head', 'origin', 'main'], fx.env);
      await prepare(fx);
    },
  });

/** The labels of the copies marked recent for the element. */
async function recentLabels(c: GitConsole): Promise<string[]> {
  const r = await c.get(`/api/p/${c.pid}/elements/${TIMEOUT}/copies`);
  expect(r.status).toBe(200);
  expect(r.body.copies.filter((x: any) => x.state === 'present').length).toBeGreaterThanOrEqual(2);
  return r.body.copies.filter((x: any) => x.recent).map((x: any) => x.label);
}

describe('F1 — equal blobs are never ranked (spec-013 §7, dl-030 B.2)', () => {
  it('an older different blob and two identical newest blobs committed at different times → no recent copy', async () => {
    const c = await start(async (fx) => {
      const a = await addWorktree(fx, 'a');
      const b = await addWorktree(fx, 'b');
      await commitNote(fx, a, 'older');
      await wait();
      await commitNote(fx, b, 'newest');
      await wait();
      await commitNote(fx, fx.dir, 'newest'); // the default copy: the same blob as b, committed last
    });
    expect(await recentLabels(c)).toEqual([]);
  });

  it('all copies holding the same blob → no recent copy', async () => {
    const c = await start(async (fx) => {
      const a = await addWorktree(fx, 'a');
      await commitNote(fx, a, 'same');
      await wait();
      await commitNote(fx, fx.dir, 'same');
    });
    expect(await recentLabels(c)).toEqual([]);
  });

  it('a unique newest blob, older copies sharing another blob → that copy is recent', async () => {
    const c = await start(async (fx) => {
      const a = await addWorktree(fx, 'a');
      const b = await addWorktree(fx, 'b');
      await commitNote(fx, a, 'older');
      await commitNote(fx, b, 'older');
      await wait();
      await commitNote(fx, fx.dir, 'unique-newest');
    });
    expect(await recentLabels(c)).toHaveLength(1);
  });
});
