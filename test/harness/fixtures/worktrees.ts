/**
 * A fixture repository with worktrees (task-131 AC-4; spec-013 §10, the exit scenario): other
 * copies of the project on branches that each change one element after the merge-base and keep the
 * others that came from the base branch `main`, the remote's default branch set (`origin/HEAD`) so
 * the base branch resolves (spec-013 §3). The worktrees are made with `git worktree add -b` after
 * the fixture build, next to the fixture folder, so the temporary root removes them. They need git
 * 2.36 or later (the server's minimum): {@link gitHasWorktrees} tells a spec to skip below it.
 */
import { readFile, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { git, run } from '../run.js';
import type { Fixture } from './builder.js';

/** One element changed or removed on a worktree's branch. */
export interface WorktreeChange {
  /** The element's full id (its file is found by `git ls-files`). */
  id: string;
  /**
   * `change` appends a line to the element's file; `remove` deletes the file; `add` writes a copy of
   * it under `newId` (its `id:` line replaced), an element that exists on this branch only.
   */
  action: 'change' | 'remove' | 'add';
  /** The id of the element `add` makes. */
  newId?: string;
}

/** A worktree added to a fixture. */
export interface WorktreeCopy {
  /** The worktree folder (never put in a page or a body). */
  dir: string;
  /** Its branch, which is the copy's label. */
  branch: string;
}

/** Whether the machine's git is 2.36 or later (`worktree list -z`, spec-013 §2). */
export async function gitHasWorktrees(env: NodeJS.ProcessEnv): Promise<boolean> {
  const { stdout } = await run('git', ['--version'], { cwd: process.cwd(), env });
  const m = /git version (\d+)\.(\d+)/.exec(stdout);
  if (!m) return false;
  const [major, minor] = [Number(m[1]), Number(m[2])];
  return major > 2 || (major === 2 && minor >= 36);
}

/** The repository-relative path of the element `id`'s file in `dir`. */
async function fileOf(fx: Fixture, dir: string, id: string): Promise<string> {
  const { stdout } = await git(dir, ['ls-files', '--', `*${id}.md`], fx.env);
  const file = stdout.trim().split('\n')[0];
  if (!file) throw new Error(`addWorktree: no file for ${id} in the worktree`);
  return file;
}

/** Make `main` the base branch the server resolves: `origin/HEAD` points to `origin/main`. */
export async function setRemoteHead(fx: Fixture): Promise<void> {
  await git(fx.dir, ['remote', 'set-head', 'origin', 'main'], fx.env);
}

/**
 * Add the worktree `name` on the new branch `branch` off HEAD, with the CLI linked, and commit
 * `changes` on it, one commit each. Returns its folder and branch.
 */
export async function addWorktree(
  fx: Fixture,
  name: string,
  branch: string,
  changes: readonly WorktreeChange[] = [],
): Promise<WorktreeCopy> {
  const dir = `${fx.dir}-wt-${name}`;
  await git(fx.dir, ['worktree', 'add', '-q', '-b', branch, dir], fx.env);
  await symlink(path.join(fx.dir, 'node_modules'), path.join(dir, 'node_modules')).catch(() => undefined);
  for (const change of changes) {
    const file = await fileOf(fx, dir, change.id);
    if (change.action === 'remove') {
      await git(dir, ['rm', '-q', '--', file], fx.env);
    } else if (change.action === 'add') {
      if (change.newId === undefined) throw new Error('addWorktree: `add` needs a newId');
      const text = (await readFile(path.join(dir, file), 'utf8')).replace(`id: ${change.id}`, `id: ${change.newId}`);
      await writeFile(path.join(dir, path.dirname(file), `${change.newId}.md`), text);
      await git(dir, ['add', '--', '.'], fx.env);
    } else {
      const target = path.join(dir, file);
      await writeFile(target, `${await readFile(target, 'utf8')}\nChanged on ${branch}.\n`);
    }
    await git(dir, ['commit', '-q', '-a', '-m', `${change.action} ${change.id} on ${branch}`], fx.env);
  }
  return { dir, branch };
}
