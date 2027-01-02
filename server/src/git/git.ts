/**
 * The git reads of the snapshot (adr-001 D6, REQ-STATE-01/02) — only read operations of the
 * REQ-INT-06 allow-list, run through the process runner (argument arrays, no shell, 30 s timeout)
 * with `--no-optional-locks`, so that a read never writes `.git/index` (which would wake the
 * repository watcher):
 *
 * | Read | Command |
 * |------|---------|
 * | HEAD and the working tree, in one process | `git status --porcelain=v2 --branch -z --untracked-files=all` |
 * | the effective identity: the author the CLI authorises (`GIT_AUTHOR_EMAIL` of the environment, else `author.email`, else `user.email`; bug-029, SARD REQ-STATE-05) | `git config -z --get-regexp ^(author\|user)\.email$` (none when the variable is set) |
 * | the blobs of the Memory files at HEAD, once per new HEAD (the reference index's reuse, spec-012 §8) | `git ls-tree -r -z HEAD -- <Memory directories>` |
 * | the layout, once per project | `git rev-parse --show-prefix --absolute-git-dir --git-common-dir` |
 * | the URL of `origin`, when a project is added (duplicate check) and on every open (spec-006 §2, once per state) | `git remote get-url origin` |
 * | the Memory events, once per HEAD (spec-002 §3), with their sha order (`log --format=%H%x00`) | `git log --no-color --no-renames --no-ext-diff --no-textconv --unified=0 -p --format=… <HEAD> -- <Memory directories>` |
 * | a governed write's element file: its entry at HEAD and in the index, whether the executable bit counts (task-032, D32-1, review S2) | `git ls-tree -z HEAD -- <path>`, `git ls-files --stage -z -- <path>`, `git config --bool core.fileMode` |
 * | the same file in the working tree as `git add` would store it (clean filters applied, nothing written) | `git hash-object -- <path>` |
 * | the commits a governed write made, and the paths each changes (D32-4, review S4) | `git log --first-parent --format=… <before>..HEAD`, `git diff-tree … <sha>` |
 * | the remotes, with the status in every check (spec-010 §1, task-033) | `git remote` |
 * | the upstream's remote and merge ref of the branch; the user's ssh command (spec-010 §1, §4) | `git config --get branch.<branch>.remote`, `… .merge`, `git config --get core.sshCommand` |
 * | every URL of a remote (`insteadOf` applied), for the owner check of a local remote (D33-1) | `git remote get-url --all [--push] -- <remote>` |
 * | the files the incoming commits change (spec-010 §5 `local-changes-in-the-way`) | `git log --no-renames --name-only -z --format= HEAD..@{u}` |
 * | the preset write's row 7′: any entry at `.wingfoil/ui.yaml` in the index and at HEAD; its commit from an unborn start (task-060 D60-4, D60-8) | `git ls-files --stage -z -- <path>`, `git ls-tree -z HEAD -- <path>`, `git log --first-parent --format=… HEAD` |
 *
 * Git is never used to change a repository by these reads. {@link GitReads.indexWrite} runs the
 * preset write's `git add` and `git commit --only` of `.wingfoil/ui.yaml` (write class (b),
 * task-060; `git/index-write.ts`). The other writes are git transport (write class (c), adr-001 D7): the clone into a new, empty folder ({@link cloneArgs}, run by
 * `projects/clone.ts`) and, from v0.2, fetch, `pull --ff-only` and push (`git/transport.ts`).
 */
import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { access, lstat, stat } from 'node:fs/promises';
import path from 'node:path';
import type { ProcessResult, ProcessRunner } from '../process/runner.js';
import { MEMORY_LOG_FORMAT } from './memory-log.js';

/** HEAD of a repository without commits (`# branch.oid (initial)`). */
export const UNBORN_HEAD = '0'.repeat(40);

/** The arguments of each read: the closed list this module runs. */
export const GIT_READ_ARGS = {
  status: ['--no-optional-locks', 'status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all'],
  // task-136 (spec-014 §3): the rows of one directory of the working tree, ignored ones included.
  treeStatus: [
    '--no-optional-locks',
    '--literal-pathspecs',
    'status',
    '--porcelain=v1',
    '-z',
    '--no-renames',
    '--untracked-files=normal',
    '--ignored=matching',
  ],
  // bug-029: the author's email as WingFoil resolves it (`author.email`, then `user.email`).
  email: ['--no-optional-locks', 'config', '-z', '--get-regexp', '^(author|user)\\.email$'],
  // task-129: the same read with the scope of each setting (`scope\tkey\nvalue`), for the source.
  emailScoped: ['--no-optional-locks', 'config', '--show-scope', '-z', '--get-regexp', '^(author|user)\\.email$'],
  layout: ['--no-optional-locks', 'rev-parse', '--show-prefix', '--absolute-git-dir', '--git-common-dir'],
  origin: ['--no-optional-locks', 'remote', 'get-url', 'origin'],
  // task-033 (spec-010 §1, §4, §5).
  remotes: ['--no-optional-locks', 'remote'],
  configGet: ['--no-optional-locks', 'config', '--get'],
  // task-034 (D34-5): every value of a multi-valued key (`remote.<r>.fetch`).
  configGetAll: ['--no-optional-locks', 'config', '-z', '--get-all'],
  // task-034 (W4-5): where every setting comes from (scope, origin), NUL-separated.
  configOrigins: ['--no-optional-locks', 'config', '--list', '--show-origin', '--show-scope', '-z'],
  remoteUrl: ['--no-optional-locks', 'remote', 'get-url'],
  incoming: [
    '--no-optional-locks',
    '-c',
    'core.quotePath=false',
    '-c',
    'log.showSignature=false',
    'log',
    '--no-color',
    '--no-renames',
    '--name-only',
    '-z',
    '--format=',
    'HEAD..@{u}',
  ],
  // `core.quotePath=false` for this invocation only: file names arrive as UTF-8, not escaped.
  memoryLog: [
    '--no-optional-locks',
    '-c',
    'core.quotePath=false',
    // No signature check output (`log.showSignature`) in the stream; no textconv or external diff.
    '-c',
    'log.showSignature=false',
    'log',
    '--no-color',
    '--no-renames',
    '--no-ext-diff',
    '--no-textconv',
    '--unified=0',
    '-p',
    `--format=${MEMORY_LOG_FORMAT}`,
  ],
  // The same walk without the patch: the authoritative sha order the patch read is cut at.
  memoryShas: ['--no-optional-locks', '-c', 'log.showSignature=false', 'log', '--no-renames', '--format=%H%x00'],
  // task-032 (D32-1, review S2): an element file's entry at a commit (mode, type, blob)…
  lsTree: ['--no-optional-locks', '--literal-pathspecs', 'ls-tree', '-z'],
  // …in the index (mode, blob, stage)…
  lsFiles: ['--no-optional-locks', '--literal-pathspecs', 'ls-files', '--stage', '-z'],
  // …whether the executable bit is tracked…
  fileMode: ['--no-optional-locks', 'config', '--bool', 'core.fileMode'],
  // …and the working-tree file as `git add` would store it: `hash-object` without `-w` writes nothing.
  hashObject: ['--no-optional-locks', 'hash-object', '--'],
  // task-032 (review S4): the paths a commit changes, relative to the repository's top level.
  changedPaths: [
    '--no-optional-locks',
    'diff-tree',
    '--no-commit-id',
    '--name-only',
    '-r',
    '-z',
    '--root',
    '--no-renames',
  ],
  // task-032 (D32-4): sha, committer time (epoch seconds) and subject of each commit since a write began.
  commits: [
    '--no-optional-locks',
    '-c',
    'log.showSignature=false',
    'log',
    '--first-parent',
    '--no-color',
    '--max-count=50',
    '--format=%H%x1f%ct%x1f%s%x1e',
  ],
  // task-140 (spec-015 §4.1): the ref listing, names then shas in the same order (HEAD first)…
  refNames: ['--no-optional-locks', 'rev-parse', '--symbolic-full-name', 'HEAD', '--branches', '--remotes'],
  refShas: ['--no-optional-locks', 'rev-parse', 'HEAD', '--branches', '--remotes'],
  // …HEAD alone, for the degraded listing…
  headSha: ['--no-optional-locks', 'rev-parse', 'HEAD'],
  // …the walk (§4.2; the start shas and `--` follow)…
  walk: [
    '--no-optional-locks',
    '-c',
    'log.showSignature=false',
    'log',
    '--no-color',
    '--no-ext-diff',
    '--no-textconv',
    '--topo-order',
    '--max-count=5000',
    '--format=%H%x00%P%x00%aI%x00%an <%ae>%x00%s%x00',
  ],
  // …and one commit (§5; the sha and `--` follow).
  commit: [
    '--no-optional-locks',
    '-c',
    'log.showSignature=false',
    'log',
    '-1',
    '--no-walk',
    '--no-color',
    '--format=%H%x00%P%x00%aI%x00%an <%ae>%x00%cI%x00%cn <%ce>%x00%B%x00',
  ],
  commitFiles: [
    '--no-optional-locks',
    'diff-tree',
    '-r',
    '-z',
    '--no-commit-id',
    '--name-status',
    '--no-renames',
    '--no-ext-diff',
    '--no-textconv',
  ],
} as const;

/** No fsmonitor program (task-034 W4-5): prefixed to every read of {@link GitReads}. */
export const NO_FSMONITOR: readonly string[] = ['-c', 'core.fsmonitor=false'];

/**
 * No transport in a read (task-046 D46-7): a partial clone's lazy fetch of a missing object would run
 * a promisor remote's `uploadpack` or `core.sshCommand`. Prefixed to every read of {@link GitReads};
 * the transport commands (`fetch`, `pull`, `push`, `clone`) keep their own protocol rules.
 */
export const NO_TRANSPORT: readonly string[] = ['-c', 'protocol.allow=never'];

/** One setting's scope (`system`, `global`, `local`, `worktree`, `command`) and origin (`file:<path>`, …). */
export interface ConfigOrigin {
  scope: string;
  origin: string;
  /** The setting's key (lower-case section and name) and value, as git lists them. */
  key: string;
  value: string;
}

/**
 * The git subcommands the server may run (REQ-INT-06): reads, `clone` into a new empty folder,
 * transport (v0.2) and the `ui.yaml` preset commit (v0.3). Never a merge commit — `merge` only as the
 * automatic update, `--ff-only` with the configured strategy and squash overridden (spec-010 §4,
 * task-034 D34-2) — and never rebase, reset, stash or checkout. The process audit checks every git
 * process against it.
 */
export const GIT_ALLOWED_SUBCOMMANDS: readonly string[] = [
  'rev-parse',
  'status',
  'log',
  'rev-list',
  'config',
  'remote',
  'clone',
  'fetch',
  'pull',
  'push',
  'add',
  'commit',
  // task-032 (D32-1, reviews S2, S4): reads of a governed write; `hash-object` never with `-w`.
  'hash-object',
  'ls-tree',
  'ls-files',
  'diff-tree',
  // task-130 (spec-013 §9, REQ-INT-06): `merge-base`, and `worktree` with `list` only.
  'merge-base',
  'worktree',
  // task-034 (SARD REQ-INT-06 v0.10, RP-41): the automatic update, `merge --ff-only` only.
  'merge',
];

/**
 * Settings of every clone, passed as `-c` arguments (the inherited `GIT_CONFIG_*` variables are
 * dropped by {@link gitEnv}): every transport refused by default (`protocol.allow=never`) and only
 * `https`, `http`, `ssh`, `git` and `file` allowed — so `ext::` (which runs a command) and `fd::`
 * are refused whatever the user's configuration says.
 */
export const CLONE_SETTINGS: readonly string[] = [
  '-c',
  'protocol.allow=never',
  ...['https', 'http', 'ssh', 'git', 'file'].flatMap((p) => ['-c', `protocol.${p}.allow=always`]),
];

/**
 * The transports of {@link CLONE_SETTINGS}, as `GIT_ALLOW_PROTOCOL` takes them (task-033 D33-2,
 * bug-013): that variable, when the server's environment holds it, overrides `protocol.allow`
 * whatever `-c` says, so every clone and transport sets it to exactly this list.
 */
export const ALLOWED_PROTOCOLS = 'https:http:ssh:git:file';

/**
 * `git clone` of `url` into `directory` (write class (c)): quiet, so that the standard error holds
 * git's error message only; `url` and `directory` after `--`, never read as options.
 * `core.hooksPath` is set to `hooksPath`, a regular file of the server's own (nothing can exist
 * below it, so git finds no hook; `projects/clone.ts` `NO_HOOKS_PATH`, bug-008): a relative
 * `core.hooksPath` in the user's configuration (`.githooks`, `.husky`) would otherwise be resolved
 * in the new working tree and run the remote's committed `post-checkout` hook — no code of the
 * cloned repository runs at clone time (decided by the user 2026-10-06).
 */
export function cloneArgs(url: string, directory: string, hooksPath: string): string[] {
  return [...CLONE_SETTINGS, '-c', `core.hooksPath=${hooksPath}`, 'clone', '--quiet', '--', url, directory];
}

/** The subcommand of a git argument list: the first word after the global options (`-c k=v`, `-C dir`, `--…`). */
export function gitSubcommand(args: readonly string[]): string | undefined {
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]!;
    if (arg === '-c' || arg === '-C') i += 1;
    else if (!arg.startsWith('-')) return arg;
  }
  return undefined;
}

/** One entry of the porcelain status. */
export interface StatusEntry {
  /** The two status letters (`.M`, `R.`, `??`, `!!`, …). */
  code: string;
  /** Path relative to the repository's top level, as git prints it. */
  path: string;
  /** Original path of a rename or copy. */
  from?: string;
}

/** HEAD and the working tree. */
export interface WorkingTreeStatus {
  /** Commit of HEAD, or {@link UNBORN_HEAD}. */
  head: string;
  entries: StatusEntry[];
  /** First 16 hex digits of the SHA-256 of the entries (headers excluded). */
  hash: string;
  /** `# branch.head`: the branch checked out, `null` when detached (spec-010 §1). */
  branch?: string | null;
  /** `# branch.upstream`, when an upstream is configured. */
  upstream?: string;
  /** `# branch.ab`, printed only when the upstream's tracking ref exists. */
  ab?: { ahead: number; behind: number };
}

/** A regular file tracked at a commit. */
export interface TrackedFile {
  /** `100644` or `100755`. */
  mode: string;
  blob: string;
}

/** A commit listed by {@link GitReads.commitsSince}. */
export interface CommitSummary {
  sha: string;
  /** Committer time. */
  at: Date;
  subject: string;
}

/** Where a project sits in its repository. */
export interface GitLayout {
  /** The project folder relative to the repository's top level, with a trailing `/`, or `""`. */
  prefix: string;
  /** Absolute git directory (HEAD, index). */
  gitDir: string;
  /** Absolute common directory (refs, packed-refs, config; equal to `gitDir` outside a worktree). */
  commonDir: string;
}

/** A git read failed: git's message, verbatim (REQ-INT-06). */
export class GitReadError extends Error {
  constructor(
    message: string,
    /** How the process ended (`exit`, `timeout`, …). */
    readonly ended: ProcessResult['ended'] = 'exit',
    /** Exit status, when it exited. */
    readonly exitCode: number | null = null,
  ) {
    super(message);
    this.name = 'GitReadError';
  }
}

/**
 * Variables that make git read another repository, index or object store than the project's, or
 * inject configuration (a `user.email` the repository does not hold). Compared case-insensitively.
 */
const REDIRECTING_GIT_VARIABLES = new Set([
  'GIT_DIR',
  'GIT_WORK_TREE',
  'GIT_COMMON_DIR',
  'GIT_INDEX_FILE',
  'GIT_OBJECT_DIRECTORY',
  'GIT_ALTERNATE_OBJECT_DIRECTORIES',
  'GIT_NAMESPACE',
  'GIT_CEILING_DIRECTORIES',
  'GIT_DISCOVERY_ACROSS_FILESYSTEM',
  'GIT_CONFIG_PARAMETERS',
  'GIT_CONFIG_COUNT',
  // Legacy: `git config` reads and writes this file instead of the repository's (git 2.43 still).
  'GIT_CONFIG',
]);

/**
 * `env` without the variables that would redirect a git read away from the project (an inherited
 * `GIT_DIR` from a hook, a `GIT_CONFIG_KEY_<n>` injection). `HOME`, `GIT_CONFIG_GLOBAL` and
 * `GIT_CONFIG_NOSYSTEM` are kept: they choose the global configuration, as for the CLI. The process
 * runner applies it to every child (bug-002), {@link GitReads} to its own requests too.
 */
export function gitEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const clean: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) {
    const upper = key.toUpperCase();
    if (REDIRECTING_GIT_VARIABLES.has(upper) || /^GIT_CONFIG_(KEY|VALUE)_\d+$/.test(upper)) continue;
    clean[key] = value;
  }
  return clean;
}

/** No `git` executable on the `PATH`. */
export class GitNotFoundError extends Error {
  constructor() {
    super('git not found on the PATH');
    this.name = 'GitNotFoundError';
  }
}

/** A commit sha as a revision argument; anything else is refused (never an option). */
function commitArg(head: string): string {
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(head)) throw new GitReadError(`not a commit sha: ${head}`);
  return head;
}

/** The records of {@link GIT_READ_ARGS}`.commits`. */
function parseCommits(out: string): CommitSummary[] {
  return out
    .split('\x1e')
    .map((record) => record.replace(/^\s+/, ''))
    .filter((record) => record !== '')
    .flatMap((record) => {
      const [sha = '', time = '', ...subject] = record.split('\x1f');
      if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(sha) || !/^\d+$/.test(time)) return [];
      return [{ sha, at: new Date(Number(time) * 1000), subject: subject.join('\x1f') }];
    });
}

/** The NUL-terminated records of a `-z` output. */
function splitNul(stdout: string): string[] {
  return stdout.split(String.fromCharCode(0)).filter((record) => record !== '');
}

/** Parse the output of {@link GIT_READ_ARGS}`.status` (porcelain v2, NUL-terminated records). */
export function parseStatus(stdout: string): WorkingTreeStatus {
  const records = stdout.split('\0');
  let head = UNBORN_HEAD;
  let branch: string | null | undefined;
  let upstream: string | undefined;
  let ab: { ahead: number; behind: number } | undefined;
  const entries: StatusEntry[] = [];
  const hashed: string[] = [];
  for (let i = 0; i < records.length; i += 1) {
    const record = records[i]!;
    if (record === '') continue;
    if (record.startsWith('# ')) {
      const oid = /^# branch\.oid (\S+)$/.exec(record)?.[1];
      if (oid && /^[0-9a-f]{40,64}$/.test(oid)) head = oid;
      const name = /^# branch\.head (.+)$/s.exec(record)?.[1];
      if (name !== undefined) branch = name === '(detached)' ? null : name;
      const upstreamName = /^# branch\.upstream (.+)$/s.exec(record)?.[1];
      if (upstreamName !== undefined) upstream = upstreamName;
      const counts = /^# branch\.ab \+(\d+) -(\d+)$/.exec(record);
      if (counts) ab = { ahead: Number(counts[1]), behind: Number(counts[2]) };
      continue;
    }
    hashed.push(record);
    switch (record[0]) {
      case '1':
        entries.push({ code: record.slice(2, 4), path: field(record, 8) });
        break;
      case '2': {
        const from = records[++i] ?? '';
        hashed.push(from);
        entries.push({ code: record.slice(2, 4), path: field(record, 9), from });
        break;
      }
      case 'u':
        entries.push({ code: record.slice(2, 4), path: field(record, 10) });
        break;
      case '?':
        entries.push({ code: '??', path: record.slice(2) });
        break;
      case '!':
        entries.push({ code: '!!', path: record.slice(2) });
        break;
    }
  }
  const hash = createHash('sha256').update(hashed.join('\0')).digest('hex').slice(0, 16);
  return {
    head,
    entries,
    hash,
    ...(branch !== undefined ? { branch } : {}),
    ...(upstream !== undefined ? { upstream } : {}),
    ...(ab ? { ab } : {}),
  };
}

/** What follows the first `spaces` spaces of `record` (the path, which may hold spaces). */
function field(record: string, spaces: number): string {
  let at = -1;
  for (let k = 0; k < spaces; k += 1) at = record.indexOf(' ', at + 1);
  return record.slice(at + 1);
}

/** Options of {@link GitReads}. */
export interface GitReadsOptions {
  /** Absolute path of `git` ({@link resolveGit}). */
  git: string;
  runner: ProcessRunner;
  /** The project root: working directory of every read. */
  cwd: string;
  /** Environment of the git processes (default: the server's), cleaned by {@link gitEnv}. */
  env?: NodeJS.ProcessEnv;
}

/** One entry of `git worktree list --porcelain -z` (spec-013 §2). */
export interface WorktreeEntry {
  path: string;
  head?: string;
  /** `refs/heads/<name>`. */
  branch?: string;
  detached?: boolean;
  bare: boolean;
  prunable: boolean;
}

/** The git reads of one project. */
export class GitReads {
  /** The reads' environment: {@link base} with {@link READ_GIT_ENV} (no transport, D46-7). */
  private readonly env: NodeJS.ProcessEnv;
  /** The server's environment cleaned by {@link gitEnv}: the base of {@link transport} (round 4 MAJOR-1). */
  private readonly base: NodeJS.ProcessEnv;

  constructor(private readonly options: GitReadsOptions) {
    // No transport (D46-7): `GIT_ALLOW_PROTOCOL=none` also overrides the repository's own
    // `protocol.<name>.allow` (review round 3 M1); `GIT_NO_LAZY_FETCH=1` where git honours it.
    this.base = gitEnv(options.env ?? process.env);
    this.env = { ...withoutNames(this.base, READ_GIT_ENV), ...READ_GIT_ENV };
  }

  /** HEAD and the working tree (one process). */
  async status(): Promise<WorkingTreeStatus> {
    return parseStatus((await this.read(GIT_READ_ARGS.status)).stdout);
  }

  /**
   * The raw `status --porcelain=v1 -z` rows under `dir` (task-136, spec-014 §3): `dir` is relative to
   * the project folder (`.` for the root), a literal pathspec after `--`; paths of the output are
   * relative to the repository's top level.
   */
  async treeStatus(dir: string): Promise<string> {
    return (await this.read([...GIT_READ_ARGS.treeStatus, '--', dir])).stdout;
  }

  /**
   * The email of the author the WingFoil CLI authorises (bug-029, SARD REQ-STATE-05; `wingfoil-cli`
   * W-39): `GIT_AUTHOR_EMAIL` of the environment when set (no process), else `author.email`, else
   * `user.email`; `undefined` when none (or blank).
   */
  async email(): Promise<string | undefined> {
    const fromEnv = authorEmailVariable(this.base);
    if (fromEnv !== undefined) return fromEnv.trim() || undefined;
    const result = await this.run(GIT_READ_ARGS.email);
    // `git config --get-regexp` exits 1 when no key matches, 128 (`fatal:`) when it cannot read the
    // configuration (W-50, task-094); a cut output is never read.
    if (!result.drained && result.ended === 'exit' && isNoIdentityExit(result.exitCode)) return undefined;
    return authorEmailOfConfig(this.check(result).stdout);
  }

  /**
   * {@link GitReads.email} with the source of the email (task-129): `environment` for
   * `GIT_AUTHOR_EMAIL`, else the scope git reports; one process, the scoped read.
   */
  async emailSource(): Promise<{ email: string; source?: EmailSource } | undefined> {
    const fromEnv = authorEmailVariable(this.base);
    if (fromEnv !== undefined) {
      const email = fromEnv.trim();
      return email === '' ? undefined : { email, source: 'environment' };
    }
    const result = await this.run(GIT_READ_ARGS.emailScoped);
    if (!result.drained && result.ended === 'exit' && isNoIdentityExit(result.exitCode)) return undefined;
    return authorEmailWithSource(this.check(result).stdout);
  }

  /**
   * The regular files at the commit `head` under `dirs` (Memory directories relative to the project):
   * path relative to the project root → blob id (one `git ls-tree -r`; no directory → no process).
   */
  async treeBlobs(dirs: readonly string[], head: string): Promise<Map<string, string>> {
    const blobs = new Map<string, string>();
    if (dirs.length === 0) return blobs;
    const out = (await this.read([...GIT_READ_ARGS.lsTree, '-r', commitArg(head), '--', ...dirs])).stdout;
    for (const record of splitNul(out)) {
      const entry = /^(?:100644|100755) blob ([0-9a-f]+)\t(.*)$/s.exec(record);
      if (entry) blobs.set(entry[2]!, entry[1]!);
    }
    return blobs;
  }

  /**
   * The URL of `origin` as git resolves it (`url.<base>.insteadOf` applied), or `""` when the
   * repository has no `origin`. Rejects with {@link GitReadError} outside a repository.
   */
  async origin(): Promise<string> {
    const result = await this.run(GIT_READ_ARGS.origin);
    // `git remote get-url` exits 2 when the remote does not exist.
    if (result.ended === 'exit' && result.exitCode === 2) return '';
    return this.check(result).stdout.trim();
  }

  /** The remotes `git remote` lists (spec-010 §1), in its order. */
  async remotes(): Promise<string[]> {
    return (await this.read(GIT_READ_ARGS.remotes)).stdout
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== '');
  }

  /**
   * `git config --get <key>` (repository, global and system configuration, as git reads them), or
   * `undefined` when unset (exit 1) or empty. `key` is the server's own (`branch.<name>.remote`, …).
   */
  async configValue(key: string): Promise<string | undefined> {
    const result = await this.run([...GIT_READ_ARGS.configGet, key]);
    if (result.ended === 'exit' && result.exitCode === 1) return undefined;
    const value = this.check(result).stdout.replace(/\r?\n$/, '');
    return value === '' ? undefined : value;
  }

  /** Where each setting of the effective configuration comes from (task-034 W4-5). */
  async configOrigins(): Promise<ConfigOrigin[]> {
    const fields = (await this.read(GIT_READ_ARGS.configOrigins)).stdout.split(String.fromCharCode(0));
    const origins: ConfigOrigin[] = [];
    for (let i = 0; i + 2 < fields.length; i += 3) {
      const entry = fields[i + 2]!;
      const newline = entry.indexOf('\n');
      origins.push({
        scope: fields[i]!,
        origin: fields[i + 1]!,
        key: newline < 0 ? entry : entry.slice(0, newline),
        value: newline < 0 ? '' : entry.slice(newline + 1),
      });
    }
    return origins;
  }

  /**
   * Every value of `key` in git's order, empty values included (NUL-terminated, security review
   * round 2); `[]` when unset (exit 1). `key` is the server's own.
   */
  async configValues(key: string): Promise<string[]> {
    const result = await this.run([...GIT_READ_ARGS.configGetAll, key]);
    if (result.ended === 'exit' && result.exitCode === 1) return [];
    const values = this.check(result).stdout.split(String.fromCharCode(0));
    // Every value ends with a NUL: the last field is the empty rest.
    return values.slice(0, -1);
  }

  /**
   * Every URL git uses for the remote `name` (`insteadOf` applied; `push`: the push URLs), in its
   * order (review round 1 S2). A remote with no URL is opened by git as the path `name` itself:
   * `[name]` then (review round 1 S4).
   */
  async remoteUrls(name: string, push = false): Promise<string[]> {
    const result = await this.run([...GIT_READ_ARGS.remoteUrl, '--all', ...(push ? ['--push'] : []), '--', name]);
    // `git remote get-url` exits 2 when the remote does not exist.
    if (result.ended === 'exit' && result.exitCode === 2) return [name];
    const urls = this.check(result)
      .stdout.split(/\r?\n/)
      .map((u) => u.trim())
      .filter((u) => u !== '');
    return urls.length > 0 ? urls : [name];
  }

  /** The paths the commits of `HEAD..@{u}` change, relative to the repository's top level (spec-010 §5). */
  async incomingPaths(): Promise<string[]> {
    return [...new Set(splitNul((await this.read(GIT_READ_ARGS.incoming)).stdout).map((p) => p.replace(/^\n+/, '')))];
  }

  /**
   * Run a git transport command (task-033): no timeout unless given, `signal` cancels it (the
   * process group is killed), `env` added to the reads' environment. The outcome as it is.
   */
  transport(
    args: readonly string[],
    options: { env?: NodeJS.ProcessEnv; signal?: AbortSignal; timeoutMs?: number | null } = {},
  ): Promise<ProcessResult> {
    const { git, runner, cwd } = this.options;
    return runner.run({
      file: git,
      args,
      cwd,
      // The cleaned server environment, never the reads' no-transport variables: a pull or the
      // automatic update's merge on a partial clone needs git's lazy fetch (review round 4 MAJOR-1).
      env: { ...this.base, ...options.env },
      timeoutMs: options.timeoutMs ?? null,
      ...(options.signal ? { signal: options.signal } : {}),
    });
  }

  /** Prefix, git directory and common directory (one process). */
  async layout(): Promise<GitLayout> {
    const [prefix = '', gitDir = '', commonDir = ''] = (await this.read(GIT_READ_ARGS.layout)).stdout
      .split(/\r?\n/)
      .map((l) => l.trim());
    return {
      prefix,
      gitDir: path.resolve(this.options.cwd, gitDir),
      commonDir: path.resolve(this.options.cwd, commonDir),
    };
  }

  /**
   * The raw output of the spec-002 §3 read over `dirs` (Memory directories relative to the
   * project, see `memoryDirectories`) from the commit `head` — the observed state's HEAD, so that a
   * commit landing meanwhile does not change what is read; parse it with `parseMemoryLog`. No
   * directory → no process.
   */
  async memoryLog(dirs: readonly string[], head: string): Promise<string> {
    if (dirs.length === 0) return '';
    return (await this.read([...GIT_READ_ARGS.memoryLog, commitArg(head), '--', ...dirs])).stdout;
  }

  /** The shas of the same walk as {@link memoryLog} from `head`, newest first (no patch). */
  async memoryLogShas(dirs: readonly string[], head: string): Promise<string[]> {
    if (dirs.length === 0) return [];
    const out = (await this.read([...GIT_READ_ARGS.memoryShas, commitArg(head), '--', ...dirs])).stdout;
    return out
      .split(String.fromCharCode(0))
      .map((s) => s.trim())
      .filter((s) => s !== '');
  }

  /**
   * The entry of `file` (relative to the project root) at the commit `rev`: a regular file (mode
   * `100644` or `100755`) and its blob, or `undefined` (absent, a symlink, a folder, a submodule).
   */
  async fileAt(rev: string, file: string): Promise<TrackedFile | undefined> {
    const result = await this.run([...GIT_READ_ARGS.lsTree, rev === 'HEAD' ? rev : commitArg(rev), '--', file]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    const records = splitNul(this.check(result).stdout);
    const entry = records.length === 1 ? /^(100644|100755) blob ([0-9a-f]+)\t/.exec(records[0]!) : null;
    return entry ? { mode: entry[1]!, blob: entry[2]! } : undefined;
  }

  /**
   * The blob `git add` would store for `file` (clean filters applied, nothing written), or
   * `undefined` when there is no file to read.
   */
  async worktreeBlob(file: string): Promise<string | undefined> {
    const result = await this.run([...GIT_READ_ARGS.hashObject, file]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    return this.check(result).stdout.trim();
  }

  /**
   * Whether `file` (relative to the project root) is the same entry at HEAD, in the index and in
   * the working tree (task-032, D32-1, review S2) — whatever the status shows: an edit or a mode
   * change hidden by `assume-unchanged`, `skip-worktree`, `core.ignoreStat` or an fsmonitor still
   * differs here. HEAD and the index: one stage-0 entry each, a regular file, same mode and blob;
   * the working tree: a regular file (not a symlink), with the executable bit of that mode when
   * `core.fileMode` holds, and the blob `git add` would store. Anything missing is not the same.
   */
  async sameEntryEverywhere(file: string): Promise<boolean> {
    const atHead = await this.fileAt('HEAD', file);
    if (!atHead) return false;
    const staged = await this.run([...GIT_READ_ARGS.lsFiles, '--', file]);
    if (staged.ended === 'exit' && staged.exitCode !== 0) return false;
    const records = splitNul(this.check(staged).stdout);
    const index = records.length === 1 ? /^(\d{6}) ([0-9a-f]+) (\d)\t/.exec(records[0]!) : null;
    if (!index || index[3] !== '0' || index[1] !== atHead.mode || index[2] !== atHead.blob) return false;
    let stats;
    try {
      stats = await lstat(path.join(this.options.cwd, file));
    } catch {
      return false;
    }
    if (!stats.isFile()) return false;
    if (await this.fileModeTracked()) {
      const executable = (stats.mode & 0o100) !== 0;
      if (executable !== (atHead.mode === '100755')) return false;
    }
    return (await this.worktreeBlob(file)) === atHead.blob;
  }

  /** spec-015 §4.1: the symbolic full names of HEAD, the local and the remote-tracking branches. */
  async refNames(): Promise<string> {
    return (await this.read(GIT_READ_ARGS.refNames)).stdout;
  }

  /** spec-015 §4.1: the shas of the same refs, in the same order. */
  async refShas(): Promise<string> {
    return (await this.read(GIT_READ_ARGS.refShas)).stdout;
  }

  /** The sha of HEAD (throws when it does not resolve). */
  async headSha(): Promise<string> {
    return (await this.read(GIT_READ_ARGS.headSha)).stdout;
  }

  /** spec-015 §4.2: the walk from the start `shas` (already validated), at most 5 000 commits. */
  async walk(shas: readonly string[]): Promise<string> {
    return (await this.read([...GIT_READ_ARGS.walk, ...shas, '--'])).stdout;
  }

  /** spec-015 §5: one commit's record; `sha` is 40 or 64 lowercase hex digits. */
  async commitRecord(sha: string): Promise<string> {
    return (await this.read([...GIT_READ_ARGS.commit, sha, '--'])).stdout;
  }

  /** spec-015 §5: the files `sha` changes against its first parent (`--root` when it has none). */
  async commitFiles(sha: string, firstParent: string | undefined): Promise<string> {
    const args = [...GIT_READ_ARGS.commitFiles, ...(firstParent === undefined ? ['--root'] : [firstParent]), sha, '--'];
    return (await this.read(args)).stdout;
  }

  /** The paths the commit `sha` changes (against its first parent), relative to the repository's top level. */
  async changedPaths(sha: string): Promise<string[]> {
    return splitNul((await this.read([...GIT_READ_ARGS.changedPaths, commitArg(sha)])).stdout);
  }

  /**
   * spec-013 §2: the worktrees `git worktree list --porcelain -z` reports, in its order (git >= 2.36).
   * `worktree list` is the only form of `worktree` the server runs (REQ-INT-06).
   */
  async worktreeList(): Promise<WorktreeEntry[]> {
    const fields = (await this.read(['--no-optional-locks', 'worktree', 'list', '--porcelain', '-z'])).stdout.split(
      '\0',
    );
    const entries: WorktreeEntry[] = [];
    let current: WorktreeEntry | undefined;
    for (const field of fields) {
      if (field === '') {
        if (current) entries.push(current);
        current = undefined;
      } else if (field.startsWith('worktree ')) {
        current = { path: field.slice('worktree '.length), bare: false, prunable: false };
      } else if (current) {
        if (field.startsWith('HEAD ')) current.head = field.slice('HEAD '.length);
        else if (field.startsWith('branch ')) current.branch = field.slice('branch '.length);
        else if (field === 'bare') current.bare = true;
        else if (field === 'detached') current.detached = true;
        else if (field === 'prunable' || field.startsWith('prunable ')) current.prunable = true;
      }
    }
    if (current) entries.push(current);
    return entries;
  }

  /** The commit `ref` names (`rev-parse --verify --quiet`), or `undefined`. `ref` is the server's own. */
  async commitOf(ref: string): Promise<string | undefined> {
    const result = await this.run([
      '--no-optional-locks',
      'rev-parse',
      '--verify',
      '--quiet',
      '--end-of-options',
      `${ref}^{commit}`,
    ]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    return this.check(result).stdout.trim() || undefined;
  }

  /** The full name `refs/remotes/origin/HEAD` points to, or `undefined` (absent or not symbolic). */
  async originHeadTarget(): Promise<string | undefined> {
    const result = await this.run([
      '--no-optional-locks',
      'rev-parse',
      '--symbolic-full-name',
      'refs/remotes/origin/HEAD',
    ]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    const name = this.check(result).stdout.trim();
    return name.startsWith('refs/remotes/origin/') && name !== 'refs/remotes/origin/HEAD' ? name : undefined;
  }

  /** `git merge-base a b` of two commits, or `undefined` when they share none. */
  async mergeBase(a: string, b: string): Promise<string | undefined> {
    const result = await this.run(['--no-optional-locks', 'merge-base', commitArg(a), commitArg(b)]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    return this.check(result).stdout.trim() || undefined;
  }

  /** spec-013 §4: the paths changed from `from` to `to`, relative to the top level. */
  async changedBetween(from: string, to: string): Promise<Set<string>> {
    const args = [
      '--no-optional-locks',
      'diff-tree',
      '-r',
      '--name-only',
      '-z',
      '--no-renames',
      commitArg(from),
      commitArg(to),
    ];
    return new Set(splitNul((await this.read(args)).stdout));
  }

  /** spec-013 §7: whether `file` (relative to the project folder) has uncommitted changes (`status --porcelain`). */
  async hasUncommitted(file: string): Promise<boolean> {
    const args = ['--no-optional-locks', '--literal-pathspecs', 'status', '--porcelain', '-z', '--', file];
    return (await this.read(args)).stdout !== '';
  }

  /** spec-013 §7: the blob of `file` (relative to the project folder) at HEAD, or `undefined`. */
  async blobOf(file: string): Promise<string | undefined> {
    const result = await this.run(['--no-optional-locks', 'rev-parse', '--verify', '--quiet', `HEAD:./${file}`]);
    if (result.ended === 'exit' && result.exitCode !== 0) return undefined;
    return this.check(result).stdout.trim() || undefined;
  }

  /** spec-013 §7: the committer time of the last commit of HEAD that touches `file`, or `undefined`. */
  async lastCommitTime(file: string): Promise<number | undefined> {
    const args = [
      '--no-optional-locks',
      '--literal-pathspecs',
      '-c',
      'log.showSignature=false',
      'log',
      '-1',
      '--format=%ct',
      'HEAD',
      '--',
      file,
    ];
    const out = (await this.read(args)).stdout.trim();
    return out === '' ? undefined : Number(out);
  }

  /** `core.fileMode` (default `true`): whether git tracks the executable bit. */
  private async fileModeTracked(): Promise<boolean> {
    const result = await this.run(GIT_READ_ARGS.fileMode);
    // `git config` exits 1 when the key is not set.
    if (result.ended === 'exit' && result.exitCode === 1) return true;
    return this.check(result).stdout.trim() !== 'false';
  }

  /** The first-parent commits of `<before>..HEAD`, newest first, at most 50 (task-032, D32-4). */
  async commitsSince(before: string): Promise<CommitSummary[]> {
    return parseCommits((await this.read([...GIT_READ_ARGS.commits, `${commitArg(before)}..HEAD`])).stdout);
  }

  /**
   * Whether the index holds any entry at `file` or below it (any stage, intent-to-add,
   * `skip-worktree`; task-060 D60-4). `file` is relative to the project root.
   */
  async hasIndexEntry(file: string): Promise<boolean> {
    return splitNul((await this.read([...GIT_READ_ARGS.lsFiles, '--', file])).stdout).length > 0;
  }

  /** Whether HEAD holds any entry at `file` (a blob, a tree, a link, a submodule; task-060 D60-4). */
  async hasHeadEntry(file: string): Promise<boolean> {
    return splitNul((await this.read([...GIT_READ_ARGS.lsTree, 'HEAD', '--', file])).stdout).length > 0;
  }

  /** The first-parent commits of HEAD, newest first, at most 50: {@link commitsSince} for an unborn start. */
  async commitsFromRoot(): Promise<CommitSummary[]> {
    return parseCommits((await this.read([...GIT_READ_ARGS.commits, 'HEAD'])).stdout);
  }

  /**
   * Run the preset write's `git add` or `git commit` (task-060 D60-7; `git/index-write.ts` builds the
   * arguments) with the CLI's variables (spec-001 §1) and {@link INDEX_WRITE_GIT_CONFIG}, the default
   * timeout; the outcome as it is. Any other subcommand throws before a process starts.
   */
  indexWrite(args: readonly string[]): Promise<ProcessResult> {
    if (!INDEX_WRITE_SUBCOMMANDS.includes(gitSubcommand(args) ?? '')) {
      return Promise.reject(new Error(`not an index write: ${gitSubcommand(args) ?? '(none)'}`));
    }
    const { git, runner, cwd } = this.options;
    return runner.run({
      file: git,
      args,
      cwd,
      env: { ...withoutNames(this.base, CLI_GIT_ENV), ...CLI_GIT_ENV },
      gitConfig: INDEX_WRITE_GIT_CONFIG,
    });
  }

  private run(args: readonly string[]): Promise<ProcessResult> {
    const { git, runner, cwd } = this.options;
    // No fsmonitor program in the server's own reads: the configuration may name one from the
    // working tree (task-034 W4-5, security review S1); no transport, no lazy fetch (task-046 D46-7).
    return runner.run({ file: git, args: [...NO_FSMONITOR, ...NO_TRANSPORT, ...args], cwd, env: this.env });
  }

  private async read(args: readonly string[]): Promise<ProcessResult> {
    return this.check(await this.run(args));
  }

  private check(result: ProcessResult): ProcessResult {
    // A cut output may be incomplete: never read (task-034 W4-13), fail closed.
    if (result.drained)
      throw new GitReadError('git output cut: its pipes were held open', result.ended, result.exitCode);
    if (result.ended === 'exit' && result.exitCode === 0) return result;
    const message =
      result.stderr.trim() ||
      (result.ended === 'exit' ? `git exited with status ${String(result.exitCode)}` : `git ended: ${result.ended}`);
    throw new GitReadError(message, result.ended, result.exitCode);
  }
}

/**
 * The absolute path of the first `git` on the `PATH` of `env` (absolute entries only: a relative
 * entry would resolve against the project folder). On Windows `git.exe`.
 */
export async function resolveGit(
  env: NodeJS.ProcessEnv = process.env,
  platform: NodeJS.Platform = process.platform,
): Promise<string> {
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') ?? 'PATH';
  const windows = platform === 'win32';
  const name = windows ? 'git.exe' : 'git';
  // The delimiter follows the platform rules; paths are the server's own (its file system).
  for (const entry of (env[key] ?? '').split(windows ? ';' : ':')) {
    if (!path.isAbsolute(entry)) continue;
    const candidate = path.join(entry, name);
    if (await runnable(candidate, platform)) return candidate;
  }
  throw new GitNotFoundError();
}

async function runnable(file: string, platform: NodeJS.Platform): Promise<boolean> {
  try {
    if (!(await stat(file)).isFile()) return false;
    if (platform !== 'win32') await access(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** `env` without any spelling of the variables `names` (case-insensitive on Windows). */
export function withoutNames(env: NodeJS.ProcessEnv, names: Readonly<Record<string, string>>): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) if (!Object.hasOwn(names, key.toUpperCase())) out[key] = value;
  return out;
}

/**
 * The transport variables of every non-transport git process (task-046 D46-7): no protocol at all —
 * `GIT_ALLOW_PROTOCOL` wins over every `protocol.allow` and `protocol.<name>.allow` setting, whatever
 * the scope (review round 3 M1) — and no lazy fetch where git honours `GIT_NO_LAZY_FETCH`. The
 * transport commands (`git/transport.ts`, `projects/clone.ts`) set their own allowed list.
 */
export const READ_GIT_ENV: Readonly<Record<string, string>> = { GIT_ALLOW_PROTOCOL: 'none', GIT_NO_LAZY_FETCH: '1' };

/**
 * The git settings of every WingFoil process (spec-001 §1; moved from `cli/adapter.ts` for the
 * preset write, task-060 D60-7): no fsmonitor program (task-046 D46-6), no transport at all (D46-7:
 * a lazy fetch would run a promisor remote's `uploadpack` or `core.sshCommand`).
 */
export const CLI_GIT_CONFIG: readonly (readonly [string, string])[] = [
  ['core.fsmonitor', 'false'],
  ['protocol.allow', 'never'],
  // No signature check in a history read (review round 5 s-minor-1: 0.2.2's `git log --follow`
  // would run a configured `gpg.program`); the server's own log reads set it too.
  ['log.showSignature', 'false'],
];

/** The git variables of every WingFoil process (task-046 D46-5, D46-7). */
export const CLI_GIT_ENV: Readonly<Record<string, string>> = { GIT_OPTIONAL_LOCKS: '0', ...READ_GIT_ENV };

/**
 * The git settings of the preset write's `add` and `commit` (task-060 D60-7), given to the process
 * and every hook it runs: the CLI's, and no automatic maintenance (task-033 D33-3: a commit runs
 * `git maintenance run --auto`, which may detach and outlive the process group).
 */
export const INDEX_WRITE_GIT_CONFIG: readonly (readonly [string, string])[] = [
  ...CLI_GIT_CONFIG,
  ['maintenance.auto', 'false'],
  ['gc.auto', '0'],
];

/** The only subcommands `GitReads.indexWrite` runs. */
export const INDEX_WRITE_SUBCOMMANDS: readonly string[] = ['add', 'commit'];

/**
 * `PATH` of `env` with its absolute entries only (review round 1 R3): a relative entry would be
 * resolved in the repository, where git and its helpers run (`ssh`, `git-remote-*`, a credential
 * helper), and run a program the repository ships. The rule of `resolveGit`; since task-046 D46-8
 * the process runner applies it to every child (WingFoil runs a bare `git` in the project root).
 */
export function absolutePath(
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform = process.platform,
): {
  key: string;
  value: string | undefined;
} {
  const key =
    Object.keys(env).find((k) => (platform === 'win32' ? k.toUpperCase() === 'PATH' : k === 'PATH')) ?? 'PATH';
  const sep = platform === 'win32' ? ';' : ':';
  const isAbsolute = platform === 'win32' ? path.win32.isAbsolute : path.posix.isAbsolute;
  const value = env[key];
  return {
    key,
    value:
      value === undefined
        ? undefined
        : value
            .split(sep)
            .filter((e) => e !== '' && isAbsolute(e))
            .join(sep),
  };
}

/**
 * Whether a finished `git config --get-regexp` for the author email means "no identity": status 1
 * (no key) or 128 (`fatal:`, a configuration git cannot read — WingFoil's `readGitIdentity`,
 * `wingfoil-cli` W-50). Shared by both identity readers (task-094).
 */
export function isNoIdentityExit(exitCode: number | null): boolean {
  return exitCode === 1 || exitCode === 128;
}

/** `GIT_AUTHOR_EMAIL` of `env` (any letter case on Windows), or `undefined` when it is not set. */
export function authorEmailVariable(
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform = process.platform,
): string | undefined {
  if (platform !== 'win32') return env['GIT_AUTHOR_EMAIL'];
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'GIT_AUTHOR_EMAIL');
  return key === undefined ? undefined : env[key];
}

/**
 * The author email of a `git config -z --get-regexp '^(author|user)\.email$'` output (`key\nvalue\0`
 * per setting, lowest scope first): the last `author.email`, else the last `user.email`, each
 * trimmed, a blank one falling through — WingFoil's `resolveField` (`dist/core/git-identity.js`).
 */
export function authorEmailOfConfig(stdout: string): string | undefined {
  const values = new Map<string, string>();
  for (const record of stdout.split(String.fromCharCode(0))) {
    const newline = record.indexOf('\n');
    if (newline >= 0) values.set(record.slice(0, newline), record.slice(newline + 1).trim());
  }
  return values.get('author.email') || values.get('user.email') || undefined;
}

/** Where the effective author email comes from (task-129, `Identity.source`). */
export type EmailSource = 'environment' | 'repository' | 'global' | 'system';

/**
 * The author email of a `git config --show-scope -z --get-regexp '^(author|user)\.email$'` output
 * (`scope<NUL>key<LF>value<NUL>` per setting) with the source of the winning key: the same rule as
 * {@link authorEmailOfConfig} (last `author.email`, else last `user.email`, a blank one falling
 * through). `local` and `worktree` are the `repository`; an unknown scope leaves the source out.
 */
export function authorEmailWithSource(stdout: string): { email: string; source?: EmailSource } | undefined {
  const values = new Map<string, { value: string; scope: string }>();
  // With `-z` git ends the scope with a NUL, not a tab: `scope NUL key LF value NUL`.
  let scope = '';
  for (const token of stdout.split(String.fromCharCode(0))) {
    const newline = token.indexOf('\n');
    if (newline < 0) {
      scope = token;
      continue;
    }
    values.set(token.slice(0, newline), { value: token.slice(newline + 1).trim(), scope });
  }
  const winner = [values.get('author.email'), values.get('user.email')].find((v) => v !== undefined && v.value !== '');
  if (winner === undefined) return undefined;
  const scopes: Record<string, EmailSource> = {
    local: 'repository',
    worktree: 'repository',
    global: 'global',
    system: 'system',
  };
  const source = scopes[winner.scope];
  return source === undefined ? { email: winner.value } : { email: winner.value, source };
}
