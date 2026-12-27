/**
 * The work of a scheduler tick (spec-010 §6; task-034): the automatic fetch and the automatic
 * update of the listed projects whose snapshot is open (RP-18), one repository at a time, under its
 * write lock (taken by the {@link SyncScheduler}).
 *
 * | Step | What | Recorded |
 * |------|------|----------|
 * | scope | listed projects ∩ open snapshots, grouped by `lockKey` (D34-4) | — |
 * | fetch | per group and fetch target, once: the fresh check, then task-033's plan (no remote, no fetch target, a refspec outside `refs/remotes/`, a local remote of another user or unreadable → skipped, logged by code); `fetch` with no hook (D34-1), no askpass (D34-3), killed after 60 s (RP-20) | every project of the group: `lastSuccessAt`, or `lastError` (git's message redacted; `fetch-timeout`, D34-9); a stop records nothing |
 * | update | per project: `autoUpdate` on, behind the fetched upstream, identified (RP-14), no operation in progress (D34-3) → task-033's §5 checks on the fresh state, then `merge --ff-only` (D34-2), no hook, no time limit (D34-7) | a refusal or git's failure as `sync.update.lastError`; success clears it |
 *
 * Logs carry the project, the operation, codes, `ended` and the exit status — never git's text
 * (it may quote local paths and URLs).
 */
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import type { SyncError } from '@wingfoil-ui/contracts';
import { expandUser } from '../git/local-remote.js';
import { redactLocalPaths } from '../git/redact.js';
import { noHooksArgs, UNATTENDED_TIMEOUT_MS, unattendedEnv } from '../git/transport.js';
import { NO_HOOKS_PATH, noHooksPath } from '../projects/clone.js';
import type { ProcessResult } from '../process/runner.js';
import type { ProjectSnapshot } from '../snapshot/snapshot.js';
import type { Snapshots } from '../snapshot/snapshots.js';
import type { RepoState } from '../snapshot/state.js';
import type { StateStore } from '../state/store.js';
import { identified, type GitTransport, type TransportPlan } from '../writes/transport.js';
import type { SyncGroup, SyncWork } from './scheduler.js';

/** `file` resolved by the file system; `undefined` when it cannot be. */
const real = (file: string): Promise<string | undefined> => realpath(file).catch(() => undefined);

/** Whether `file` is `dir` or inside it. */
const within = (file: string, dir: string): boolean => file === dir || file.startsWith(dir + path.sep);

/**
 * The configuration key that makes an unattended run unsafe, or `undefined` (task-034 W4-5,
 * security review S1). An `include.path` / `includeIf` to a tracked file would let the incoming
 * commits set `remote.<r>.uploadpack`, `core.fsmonitor`, a filter driver, `core.sshCommand`, a
 * credential helper or `core.gitProxy`, which an unattended run would execute.
 *
 * Returns the triggering key — by section and name only (review R4-2), or `unresolved` when the git
 * directories cannot be resolved — when a file origin of the repository's scopes (`local`,
 * `worktree`) is not one of its own config files, when any file origin resolves inside the working
 * tree outside the git directories, when an include directive's target does (W4-11), or when an
 * origin cannot be resolved (fail closed); `undefined` otherwise. Relative origins are git's,
 * relative to the repository's top level.
 */
export async function worktreeConfigKey(
  snapshot: ProjectSnapshot,
  home?: string,
  /** Further working trees of the repository (resolved top levels): a file inside one is in the tree (task-130). */
  otherTrees: readonly string[] = [],
): Promise<string | undefined> {
  const top = await real(snapshot.topLevel);
  const gitDir = await real(snapshot.gitDir);
  const commonDir = await real(snapshot.commonDir);
  if (top === undefined || gitDir === undefined || commonDir === undefined) return 'unresolved';
  const inTree = (file: string): boolean =>
    [top, ...otherTrees].some((tree) => within(file, tree)) && !within(file, gitDir) && !within(file, commonDir);
  const own = new Set(
    (
      await Promise.all(
        [path.join(gitDir, 'config'), path.join(commonDir, 'config'), path.join(gitDir, 'config.worktree')].map(real),
      )
    ).filter((p): p is string => p !== undefined),
  );
  for (const { scope, origin, key, value } of await snapshot.git.configOrigins()) {
    if (!origin.startsWith('file:')) continue;
    // The key by section and name only: a subsection may hold a path or a URL (review R4-2).
    const named = sectionAndName(key);
    // The path as git opened it (no lexical `..` collapsing: the file system resolves it, S3-2).
    const opened = origin.slice('file:'.length);
    const holder = path.isAbsolute(opened) ? opened : `${snapshot.topLevel}/${opened}`;
    const file = await real(holder);
    if (file === undefined) return named;
    if ((scope === 'local' || scope === 'worktree') && !own.has(file)) return named;
    if (inTree(file)) return named;
    // W4-11 (security review S2-1): an include directive counts whether its file exists yet and
    // whether its condition holds now — a merge could bring the file, a checkout make it apply.
    if (key === 'include.path' || (key.startsWith('includeif.') && key.endsWith('.path'))) {
      // Relative to the folder of the holder as git opened it (a symlinked dotfile resolves from the
      // link's folder, S3-2).
      const target = await includeTarget(value, holder.slice(0, holder.lastIndexOf('/')) || '/', home);
      if (target === undefined || inTree(target)) return named;
    }
  }
  return undefined;
}

/** `section.name` of a configuration key (`remote.origin.url` → `remote.url`): never the subsection. */
function sectionAndName(key: string): string {
  const parts = key.split('.');
  return parts.length > 2 ? `${parts[0]}.${parts[parts.length - 1]}` : key;
}

/**
 * An include path resolved as git does: `~/` and `~user/` expanded, a relative one joined to the
 * folder of the including file as git opened it, then resolved by the file system (S3-2).
 * `undefined` (fail closed) when it cannot be resolved for sure.
 */
async function includeTarget(value: string, folder: string, home: string | undefined): Promise<string | undefined> {
  const expanded = expandUser(value, home);
  if (expanded === undefined) return undefined;
  return physicalPath(path.isAbsolute(expanded) ? expanded : `${folder}/${expanded}`);
}

/**
 * `file` resolved by the file system as git would open it (`..` after a symlink follows the link):
 * the realpath of its longest existing prefix, joined with the rest. `undefined` — fail closed —
 * when the rest holds `..` or `.` (a folder created later, e.g. a symlink, would change where it
 * leads; security review S3-2).
 */
async function physicalPath(file: string): Promise<string | undefined> {
  const parts = file.split('/');
  for (let n = parts.length; n > 0; n -= 1) {
    const prefix = parts.slice(0, n).join('/') || '/';
    const resolved = await real(prefix);
    if (resolved === undefined) continue;
    const rest = parts.slice(n).filter((p) => p !== '');
    if (rest.some((p) => p === '..' || p === '.')) return undefined;
    return path.join(resolved, ...rest);
  }
  return undefined;
}

/** Where the automatic sync logs: codes and kinds only. */
export interface AutoSyncLogger {
  info(object: object, message: string): void;
  warn(object: object, message: string): void;
  error(object: object, message: string): void;
}

/** Options of {@link AutoSync}. */
export interface AutoSyncOptions {
  store: Pick<StateStore, 'projects' | 'settings'>;
  snapshots: Snapshots;
  /** The routes' transport: its plan (the §5 checks) and its message redaction. */
  transport: GitTransport;
  logger: AutoSyncLogger;
  /** The hooks path of unattended runs (default the clone's `NO_HOOKS_PATH`, D34-1). */
  hooksPath?: string;
  /** Time limit of the automatic fetch (default {@link UNATTENDED_TIMEOUT_MS}); tests lower it. */
  timeoutMs?: number;
}

/** A fetch's outcome, shared by the projects of its group. */
type FetchOutcome =
  { kind: 'fetched'; at: Date } | { kind: 'failed'; error: Omit<SyncError, 'at'>; at: Date } | { kind: 'none' };

/** The automatic fetch and update. */
export class AutoSync implements SyncWork {
  /** Set by the stop sequence: no further project, no further process (review R5). */
  private stopping = false;
  /** The automatic merge running now, if any. */
  private merging: Promise<unknown> | undefined;

  constructor(private readonly options: AutoSyncOptions) {}

  /**
   * The server stops: no project is started any more and no merge is spawned — a merge the stop
   * sequence killed during its checkout would leave the working tree half updated (D34-7).
   */
  stop(): Promise<void> {
    this.stopping = true;
    if (this.merging) {
      this.options.logger.warn(
        { op: 'stop', code: 'waiting-for-update' },
        'stopping: the automatic update finishes first — send the signal again to stop at once',
      );
    }
    // A merge already running completes (W4-10 b): the stop sequence terminates processes after this.
    return (this.merging ?? Promise.resolve()).then(
      () => undefined,
      () => undefined,
    );
  }

  groups(): SyncGroup[] {
    const listed = new Set(this.options.store.projects().map((p) => p.id));
    const groups = new Map<string, SyncGroup>();
    for (const { pid, snapshot } of this.options.snapshots.openProjects()) {
      if (!listed.has(pid)) continue;
      const group = groups.get(snapshot.lockKey) ?? { key: snapshot.lockKey, pids: [] };
      group.pids.push(pid);
      groups.set(snapshot.lockKey, group);
    }
    return [...groups.values()];
  }

  async sync(group: SyncGroup): Promise<void> {
    let hooksPath: string;
    try {
      hooksPath = await noHooksPath(this.options.hooksPath ?? NO_HOOKS_PATH);
    } catch {
      // Fail closed: without a hooks path that runs nothing, nothing runs unattended.
      this.options.logger.error({ op: 'auto-sync', code: 'hooks-path-unusable' }, 'auto-sync skipped');
      return;
    }
    const fetched = new Map<string, FetchOutcome>();
    for (const pid of group.pids) {
      if (this.stopping) return;
      const snapshot = this.options.snapshots.get(pid);
      if (!snapshot || snapshot.lockKey !== group.key) continue;
      try {
        await this.project(pid, snapshot, hooksPath, fetched);
      } catch (error) {
        // A git read under the lock failed: its message may quote local paths — the kind only.
        const e = error as Error & { exitCode?: number | null };
        this.options.logger.warn(
          {
            project: pid,
            op: 'auto-sync',
            kind: e.name,
            ...(e.exitCode !== undefined ? { exitCode: e.exitCode } : {}),
          },
          'auto-sync failed',
        );
      }
    }
  }

  private async project(
    pid: string,
    snapshot: ProjectSnapshot,
    hooksPath: string,
    fetched: Map<string, FetchOutcome>,
  ): Promise<void> {
    const { transport, logger } = this.options;
    const state = await snapshot.check();
    if (state.remotes.length === 0) return;
    const configKey = await worktreeConfigKey(snapshot, this.options.transport.environment.HOME);
    if (configKey !== undefined) {
      logger.warn(
        { project: pid, op: 'auto-fetch', code: 'config-in-worktree', key: configKey },
        'automatic fetch skipped',
      );
      // Visible in the sidebar (W4-14): the user can fetch by hand.
      this.options.snapshots.sync.fetchFailed(pid, redactLocalPaths('', {}), new Date(), 'config-in-worktree');
      return;
    }
    const plan = await transport.plan(snapshot, state, 'fetch');
    if ('refusal' in plan) {
      logger.info({ project: pid, op: 'auto-fetch', code: plan.refusal.code }, 'automatic fetch skipped');
      return;
    }
    const remote = plan.remote ?? '';
    let outcome = fetched.get(remote);
    if (!outcome) {
      if (this.stopping) return;
      outcome = await this.fetch(pid, snapshot, plan, hooksPath);
      fetched.set(remote, outcome);
    }
    const sync = this.options.snapshots.sync;
    if (outcome.kind === 'failed') {
      sync.fetchFailed(pid, outcome.error.message, outcome.at, outcome.error.code);
      return;
    }
    if (outcome.kind === 'none') return;
    sync.fetched(pid, outcome.at);
    // The tracking ref moved: the key moves and `repo` goes out now (spec-010 §2).
    const after = await snapshot.check();
    await this.update(pid, snapshot, after, hooksPath);
  }

  private async fetch(
    pid: string,
    snapshot: ProjectSnapshot,
    plan: Extract<TransportPlan, { args: unknown }>,
    hooksPath: string,
  ): Promise<FetchOutcome> {
    const { transport } = this.options;
    const result = await snapshot.git.transport([...noHooksArgs(hooksPath), ...(plan.args ?? [])], {
      env: unattendedEnv(await transport.sshConfigured(snapshot), transport.environment),
      timeoutMs: this.options.timeoutMs ?? UNATTENDED_TIMEOUT_MS,
    });
    this.logged(pid, 'auto-fetch', result);
    const at = new Date();
    if (result.ended === 'exit' && result.exitCode === 0) return { kind: 'fetched', at };
    // The server stops (or the process could not be watched to its end): not a failure of the remote.
    if (result.ended === 'terminated' || result.ended === 'cancelled') return { kind: 'none' };
    if (result.ended === 'timeout') {
      const message =
        result.stderr.trim() === '' ? redactLocalPaths('', {}) : transport.message(snapshot, result, plan.urls);
      return { kind: 'failed', error: { code: 'fetch-timeout', message }, at };
    }
    return { kind: 'failed', error: { message: transport.message(snapshot, result, plan.urls) }, at };
  }

  private async update(pid: string, snapshot: ProjectSnapshot, state: RepoState, hooksPath: string): Promise<void> {
    const { transport, logger, store } = this.options;
    const sync = this.options.snapshots.sync;
    if (!store.settings().autoUpdate || state.behind === 0) return;
    // RP-14: only for a user identified in the team (the team is cached on HEAD and the working tree).
    if (!(await identified(await snapshot.view()))) return;
    const configKey = await worktreeConfigKey(snapshot, this.options.transport.environment.HOME);
    if (configKey !== undefined) {
      logger.warn(
        { project: pid, op: 'auto-update', code: 'config-in-worktree', key: configKey },
        'automatic update skipped',
      );
      sync.updateFailed(pid, { code: 'config-in-worktree' }, state.copy, new Date());
      return;
    }
    if (await snapshot.operationInProgress()) {
      logger.info({ project: pid, op: 'auto-update', code: 'operation-in-progress' }, 'automatic update skipped');
      return;
    }
    const plan = await transport.plan(snapshot, state, 'update', true);
    if ('refusal' in plan) {
      const { code, detail } = plan.refusal;
      if (code === 'no-fetch-target' || code === 'refspec-outside-remotes') return;
      sync.updateFailed(pid, { code, ...(detail ? { detail } : {}) }, state.copy, new Date());
      return;
    }
    if (plan.args === undefined || this.stopping) return;
    const env = unattendedEnv(await transport.sshConfigured(snapshot), transport.environment);
    if (this.stopping) return;
    const running = snapshot.git.transport([...noHooksArgs(hooksPath), ...plan.args], {
      env,
      // D34-7: no time limit — a killed checkout leaves the working tree half updated.
      timeoutMs: null,
    });
    this.merging = running;
    let result: ProcessResult;
    try {
      result = await running;
    } finally {
      this.merging = undefined;
    }
    this.logged(pid, 'auto-update', result);
    const after = await snapshot.check();
    if (result.ended === 'terminated' || result.ended === 'cancelled') return;
    if (result.ended === 'exit' && result.exitCode === 0) {
      if (after.ahead !== 0 || after.behind !== 0) {
        // D34-2 post-condition: a fast-forward leaves HEAD at the upstream (review R4, W4-9).
        logger.error({ project: pid, op: 'auto-update', code: 'merge-not-fast-forward' }, 'automatic update');
        sync.updateFailed(pid, { code: 'merge-not-fast-forward' }, after.copy, new Date());
        return;
      }
      sync.updated(pid);
      return;
    }
    sync.updateFailed(
      pid,
      { code: 'git-refused', message: transport.message(snapshot, result, plan.urls) },
      after.copy,
      new Date(),
    );
  }

  private logged(pid: string, op: string, result: ProcessResult): void {
    this.options.logger.info({ project: pid, op, ended: result.ended, exitCode: result.exitCode }, 'git transport');
  }
}
