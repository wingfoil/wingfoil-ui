/**
 * The email of the git author a project's CLI authorises (REQ-STATE-05, amended for bug-029):
 * `GIT_AUTHOR_EMAIL` of the environment, else `author.email`, else `user.email` — the order of
 * WingFoil's `readGitIdentity` (`wingfoil-cli` W-39), never `EMAIL` nor git's hostname guess; the
 * configuration read by git in the project folder (the repository's, else the global one).
 * A read of git for what the CLI does not expose (directive `cli-only-writes` rule 2), through the
 * process runner: argument array, no shell, the 30 s timeout.
 */
import {
  authorEmailOfConfig,
  authorEmailWithSource,
  type EmailSource,
  authorEmailVariable,
  gitEnv,
  GIT_READ_ARGS,
  isNoIdentityExit,
  NO_FSMONITOR,
  NO_TRANSPORT,
  READ_GIT_ENV,
  withoutNames,
} from '../git/git.js';
import type { ProcessRunner } from '../process/runner.js';

/**
 * `git config` failed other than "unset" or "unreadable configuration" (a timeout, a kill, a cut
 * output, an unexpected status). Status 128 — a configuration git cannot read — is no identity,
 * not this error (task-094, W-50).
 */
export class GitConfigError extends Error {
  constructor(
    /** How the process ended (`exit <status>`, `timeout`, …); never git's own text. */
    readonly reason: string,
  ) {
    super(`git config (author email) failed: ${reason}`);
    this.name = 'GitConfigError';
  }
}

/** Options of {@link readGitEmail}. */
export interface GitEmailOptions {
  runner: ProcessRunner;
  /** Absolute path of `git` (`resolveGit` of `git/git.ts`). */
  git: string;
  /** Environment of the git process (default: the server's). */
  env?: NodeJS.ProcessEnv;
  signal?: AbortSignal;
}

/**
 * The author email in `root` (the environment cleaned by `gitEnv` of `git/git.ts`, so the
 * project's own repository configuration is the one read): `GIT_AUTHOR_EMAIL` when set (trimmed,
 * blank → `undefined`, no process), else one `git config -z --get-regexp '^(author|user)\.email$'`
 * — `undefined` when nothing matches (exit 1), when git cannot read the configuration (exit 128,
 * `fatal:`; W-50, task-094) or when the value is blank. Any other end is a {@link GitConfigError}.
 * This is the identity read only: a repository whose configuration git cannot read still fails the
 * repository state (`status()`, `remotes()`), which the project routes answer as 500 `internal`
 * (spec-004 §6 and Process Notes, task-094).
 */
export async function readGitEmail(root: string, options: GitEmailOptions): Promise<string | undefined> {
  const base = gitEnv(options.env ?? process.env);
  const fromEnv = authorEmailVariable(base);
  if (fromEnv !== undefined) return fromEnv.trim() || undefined;
  const stdout = await runConfigRead(root, options, base, GIT_READ_ARGS.email);
  return stdout === undefined ? undefined : authorEmailOfConfig(stdout);
}

/** The author email and where it comes from (task-129); no `source` when git's scope is unknown. */
export interface GitEmail {
  email: string;
  source?: EmailSource;
}

/**
 * {@link readGitEmail} with the source of the email (task-129): `environment` for
 * `GIT_AUTHOR_EMAIL`, else the scope git reports (`git config --show-scope`), a second read apart
 * so the snapshot's own read keeps its arguments.
 */
export async function readGitEmailSource(root: string, options: GitEmailOptions): Promise<GitEmail | undefined> {
  const base = gitEnv(options.env ?? process.env);
  const fromEnv = authorEmailVariable(base);
  if (fromEnv !== undefined) {
    const email = fromEnv.trim();
    return email === '' ? undefined : { email, source: 'environment' };
  }
  const stdout = await runConfigRead(root, options, base, GIT_READ_ARGS.emailScoped);
  return stdout === undefined ? undefined : authorEmailWithSource(stdout);
}

/** One `git config` read of the author email: its stdout, or `undefined` for no identity. */
async function runConfigRead(
  root: string,
  options: GitEmailOptions,
  base: NodeJS.ProcessEnv,
  readArgs: readonly string[],
): Promise<string | undefined> {
  const result = await options.runner.run({
    file: options.git,
    // As every `GitReads` read (review round 5 s-nit-4): no fsmonitor, no transport.
    args: [...NO_FSMONITOR, ...NO_TRANSPORT, ...readArgs],
    cwd: root,
    env: { ...withoutNames(base, READ_GIT_ENV), ...READ_GIT_ENV },
    ...(options.signal ? { signal: options.signal } : {}),
  });
  // A cut output may be incomplete (task-034 W4-13).
  if (result.drained) throw new GitConfigError('pipes-held');
  // No key (exit 1) or a configuration git cannot read (exit 128, W-50): no identity.
  if (result.ended === 'exit' && isNoIdentityExit(result.exitCode)) return undefined;
  if (result.ended !== 'exit' || result.exitCode !== 0) {
    // stderr may quote the configuration: only how the process ended is kept.
    throw new GitConfigError(result.ended === 'exit' ? `exit ${String(result.exitCode)}` : result.ended);
  }
  return result.stdout;
}
