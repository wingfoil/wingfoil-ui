/**
 * The copies of a project's repository (spec-013 §1–§4; task-130; dl-013, dl-030): the worktrees
 * `git worktree list` reports, each checked before it is read (§2, §8), the base branch (§3) and
 * the branch label (§4). A worktree path comes from git's output only; it is resolved with
 * `realpath` here and never reaches a body, a command line or a pattern from a request: a request
 * names a copy by its key, compared as a string with the keys of the current list.
 */
import { createHash } from 'node:crypto';
import { lstat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import type { GitReads, WorktreeEntry } from '../git/git.js';
import { repositoryText } from '../http/serialise.js';
import type { ProjectSnapshot } from '../snapshot/snapshot.js';
import type { Snapshots } from '../snapshot/snapshots.js';
import { worktreeConfigKey } from '../sync/auto-sync.js';

/** The copy key of §1: `default`, or `w` and 16 lowercase hex digits. */
export const COPY_KEY = /^(?:default|w[0-9a-f]{16})$/;

/** The most other copies listed (§2). */
export const MAX_OTHER_COPIES = 50;

/** Why a copy is listed unreadable (spec-013 §2). */
export type UnreadableReason = 'not-owned' | 'gitdir-outside' | 'not-wingfoil' | 'config-in-worktree' | 'unreadable';

/** A copy of the project. */
export interface Copy {
  key: string;
  /** Escaped for display (class (b)). */
  label: string;
  default: boolean;
  readable: boolean;
  reason?: UnreadableReason;
  head?: string;
  /** The checked-out branch name, `null` when detached (internal: never in a body). */
  branch: string | null;
  /** The copy folder, resolved (internal: never in a body). */
  root: string;
}

/** The base branch of §3. */
export interface BaseBranch {
  branch: string;
  origin: 'ui.yaml' | 'remote-head';
  /** The commit the base ref resolves to (internal). */
  sha: string;
}

export type BaseResult =
  { base: BaseBranch; reason?: undefined } | { base: null; reason: 'no-base-branch' | 'base-branch-missing' };

/** The base branch (spec-013 §3): `ui.yaml`'s valid key decides, else `origin/HEAD`, else none. */
export async function resolveBase(git: GitReads, uiBaseBranch: string | null): Promise<BaseResult> {
  if (uiBaseBranch !== null) {
    for (const ref of [`refs/heads/${uiBaseBranch}`, `refs/remotes/origin/${uiBaseBranch}`]) {
      const sha = await git.commitOf(ref);
      if (sha !== undefined) return { base: { branch: uiBaseBranch, origin: 'ui.yaml', sha } };
    }
    return { base: null, reason: 'base-branch-missing' };
  }
  const target = await git.originHeadTarget();
  if (target !== undefined) {
    const sha = await git.commitOf(target);
    if (sha !== undefined) {
      return { base: { branch: target.slice('refs/remotes/origin/'.length), origin: 'remote-head', sha } };
    }
  }
  return { base: null, reason: 'no-base-branch' };
}

/** The changed paths of a copy after its merge-base, or why there is no label (spec-013 §4). */
export interface BranchLabels {
  /** `undefined`: no element of the copy carries a label. */
  paths?: ReadonlySet<string>;
  reason?: 'no-merge-base';
}

/**
 * The paths changed on a copy's branch after the merge-base with the base (§4): none when there is
 * no base, the copy is on the base branch, or HEAD is unborn.
 */
export async function branchLabels(
  git: GitReads,
  base: BaseResult,
  copy: { branch: string | null; head: string | undefined },
): Promise<BranchLabels> {
  if (base.base === null || copy.head === undefined || /^0+$/.test(copy.head)) return {};
  if (copy.branch === base.base.branch) return {};
  const mergeBase = await git.mergeBase(copy.head, base.base.sha);
  if (mergeBase === undefined) return { reason: 'no-merge-base' };
  return { paths: await git.changedBetween(mergeBase, copy.head) };
}

/** `refs/heads/<name>` → `<name>`. */
const branchOf = (ref: string | undefined): string | null =>
  ref?.startsWith('refs/heads/') ? ref.slice('refs/heads/'.length) : null;

/** The copy key of a resolved copy folder (§1). */
export const copyKey = (folder: string): string => `w${createHash('sha256').update(folder).digest('hex').slice(0, 16)}`;

/** Code unit order, the same on every machine (no locale). */
const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const real = (file: string): Promise<string | undefined> => realpath(file).catch(() => undefined);

/** Whether `file` is owned by the user the server runs as (every platform without `getuid`: yes). */
async function owned(file: string): Promise<boolean> {
  const uid = process.getuid?.();
  if (uid === undefined) return true;
  return (await lstat(file)).uid === uid;
}

/** Step 3 of §2 for one entry: the reason it is not read, or `undefined`. */
async function failedCheck(
  snapshots: Snapshots,
  commonDir: string,
  entry: WorktreeEntry,
  folder: string,
  key: string,
  main: boolean,
  trees: readonly string[],
): Promise<UnreadableReason | undefined> {
  try {
    const top = await real(entry.path);
    if (top === undefined) return 'unreadable';
    if (!(await owned(top)) || !(await owned(folder))) return 'not-owned';
    // The top level's `.git`, examined with lstat: no link followed.
    const dotGit = await lstat(path.join(top, '.git')).catch(() => undefined);
    if (dotGit === undefined) return 'gitdir-outside';
    if (main) {
      if (!dotGit.isDirectory() || (await real(path.join(top, '.git'))) !== commonDir) return 'gitdir-outside';
    } else {
      if (!dotGit.isFile()) return 'gitdir-outside';
      const line = (await readFile(path.join(top, '.git'), 'utf8')).split(/\r?\n/)[0] ?? '';
      if (!line.startsWith('gitdir: ')) return 'gitdir-outside';
      const target = await real(path.resolve(top, line.slice('gitdir: '.length)));
      const admin = await real(path.join(commonDir, 'worktrees'));
      if (target === undefined || admin === undefined || path.dirname(target) !== admin) return 'gitdir-outside';
    }
    const wingfoil = await lstat(path.join(folder, '.wingfoil')).catch(() => undefined);
    if (!wingfoil?.isDirectory()) return 'not-wingfoil';
    const snapshot = await snapshots.openCopy(key, folder);
    if ((await worktreeConfigKey(snapshot, undefined, trees)) !== undefined) return 'config-in-worktree';
    return undefined;
  } catch {
    return 'unreadable';
  }
}

/** What {@link listCopies} reads. */
export interface ListOptions {
  snapshots: Snapshots;
  /** The default copy's snapshot. */
  snapshot: ProjectSnapshot;
  /** Check only this copy (the request names it); the others are listed unchecked. */
  only?: string;
}

/**
 * The copies, the default first, then the other copies by label and key, at most
 * {@link MAX_OTHER_COPIES}; `more` counts the rest (spec-013 §2). Never cached: one `worktree list`
 * per call. Every check runs for every copy, or for `only`.
 */
export async function listCopies(options: ListOptions): Promise<{ copies: Copy[]; more: number }> {
  const { snapshots, snapshot, only } = options;
  const entries = await snapshot.git.worktreeList();
  const commonDir = (await real(snapshot.commonDir)) ?? snapshot.commonDir;
  const prefix = snapshot.prefix;
  const defaultRoot = snapshot.root;
  // Every working tree of the repository (§2, §8): a configuration file inside any of them is refused.
  const trees = (await Promise.all(entries.filter((e) => !e.bare && !e.prunable).map((e) => real(e.path)))).filter(
    (t): t is string => t !== undefined,
  );
  let defaultCopy: Copy | undefined;
  const others: Copy[] = [];
  for (const [index, entry] of entries.entries()) {
    if (entry.bare || entry.prunable) continue;
    const top = await real(entry.path);
    const folder = top === undefined ? undefined : await real(path.join(top, prefix));
    if (folder === undefined) continue;
    const isDefault = folder === defaultRoot;
    const key = isDefault ? 'default' : copyKey(folder);
    const branch = branchOf(entry.branch);
    const label = branch ?? `detached at ${(entry.head ?? '').slice(0, 7)}`;
    const copy: Copy = {
      key,
      label,
      default: isDefault,
      readable: true,
      branch,
      root: folder,
      ...(entry.head !== undefined ? { head: entry.head } : {}),
    };
    if (isDefault) {
      defaultCopy = copy;
      continue;
    }
    if (only === undefined || only === key) {
      const reason = await failedCheck(snapshots, commonDir, entry, folder, key, index === 0, trees);
      if (reason !== undefined) {
        copy.readable = false;
        copy.reason = reason;
        delete copy.head;
      }
    }
    others.push(copy);
  }
  // Two detached copies with one label: the key's first 4 hex digits tell them apart.
  const counts = new Map<string, number>();
  for (const c of others) if (c.branch === null) counts.set(c.label, (counts.get(c.label) ?? 0) + 1);
  for (const c of others) if (c.branch === null && counts.get(c.label)! > 1) c.label += ` · ${c.key.slice(0, 5)}`;
  others.sort((a, b) => compareText(a.label, b.label) || compareText(a.key, b.key));
  const shown = others.slice(0, MAX_OTHER_COPIES);
  const first: Copy = defaultCopy ?? {
    key: 'default',
    label: 'default',
    default: true,
    readable: true,
    branch: null,
    root: defaultRoot,
  };
  for (const c of [first, ...shown]) c.label = repositoryText(c.label);
  return { copies: [first, ...shown], more: others.length - shown.length };
}
