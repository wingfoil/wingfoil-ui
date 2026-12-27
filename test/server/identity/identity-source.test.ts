// task-129 — where the git email comes from (AC-1, Finding 1 of the design): the optional `source`
// of the `member`, `not-in-team` and `ambiguous` identities — `repository` (git scope local or
// worktree), `global` (scope global), `environment` (`GIT_AUTHOR_EMAIL`); absent when the scope is
// unknown, never guessed; `no-identity` carries none. Real git, pinned CLI, kanban fixture.
import type { ProjectEntry } from '@wingfoil-ui/contracts';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createLocalIdentitySource } from '../../../server/src/identity/project-identity.js';
import { LocalProcessRunner } from '../../../server/src/process/runner.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';

let root: string;
let built: Fixture;
let copies = 0;
const runner = new LocalProcessRunner();

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-identity-src-')));
  built = await buildFixture('kanban', { root: path.join(root, 'built') });
}, 600_000);
afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

async function fresh(): Promise<{ fx: Fixture; entry: ProjectEntry }> {
  const fx = await copyFixture(built, path.join(root, `copy-${++copies}`));
  const entry: ProjectEntry = {
    id: 'p_abcdefghijkl',
    path: fx.dir,
    name: 'kanban',
    remote: '',
    addedAt: '2026-10-05T00:00:00Z',
    roleView: '',
  };
  return { fx, entry };
}

describe('the source of the identity email (task-129, AC-1)', () => {
  it('is `repository` for an email of the repository configuration', async () => {
    const { fx, entry } = await fresh();
    await git(fx.dir, ['config', 'user.email', 'jordan@example.test'], fx.env);
    const id = await createLocalIdentitySource({ runner, env: fx.env }).identify(entry);
    expect(id).toMatchObject({ kind: 'member', name: 'Jordan', source: 'repository' });
  }, 120_000);

  it('is `global` for an email of the global configuration', async () => {
    const { fx, entry } = await fresh();
    await git(fx.dir, ['config', '--unset', 'user.email'], fx.env);
    await git(fx.dir, ['config', '--global', 'user.email', 'riley@example.test'], fx.env);
    const id = await createLocalIdentitySource({ runner, env: fx.env }).identify(entry);
    expect(id).toEqual({ kind: 'not-in-team', email: 'riley@example.test', source: 'global' });
  }, 120_000);

  it('is `environment` for GIT_AUTHOR_EMAIL, which wins over the configuration', async () => {
    const { fx, entry } = await fresh();
    await git(fx.dir, ['config', 'user.email', 'jordan@example.test'], fx.env);
    const env = { ...fx.env, GIT_AUTHOR_EMAIL: 'riley@example.test' };
    const id = await createLocalIdentitySource({ runner, env }).identify(entry);
    expect(id).toEqual({ kind: 'not-in-team', email: 'riley@example.test', source: 'environment' });
  }, 120_000);

  it('follows the key that wins: author.email of the repository over a global user.email', async () => {
    const { fx, entry } = await fresh();
    await git(fx.dir, ['config', '--global', 'user.email', 'jordan@example.test'], fx.env);
    await git(fx.dir, ['config', 'author.email', 'riley@example.test'], fx.env);
    const id = await createLocalIdentitySource({ runner, env: fx.env }).identify(entry);
    expect(id).toEqual({ kind: 'not-in-team', email: 'riley@example.test', source: 'repository' });
  }, 120_000);

  it('has none for no identity', async () => {
    const { fx, entry } = await fresh();
    await git(fx.dir, ['config', '--unset', 'user.email'], fx.env).catch(() => undefined);
    const id = await createLocalIdentitySource({ runner, env: fx.env }).identify(entry);
    expect(id).toEqual({ kind: 'no-identity' });
  }, 120_000);
});
