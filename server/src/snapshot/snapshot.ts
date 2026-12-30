/**
 * The snapshot of one project (adr-001 D6, REQ-STATE-01/02, REQ-PERF-05): the last observed
 * repository state and the reads cached for it.
 *
 * - **State.** {@link ProjectSnapshot.check} reads git (3–4 processes: status, the author email
 *   (bug-029: none when `GIT_AUTHOR_EMAIL` is set),
 *   `git remote`, and `branch.<b>.remote` when an upstream is printed — spec-010 §1, task-033 D33-7);
 *   concurrent checks are coalesced (one running, at most one queued). A read request never
 *   checks: it uses the last state, moved only by the repository watcher and the periodic check
 *   (`snapshots.ts`) — so reopening a view with no change starts no process (S-26.3). Writes
 *   (spec-004 §4 rows 7–9) must not trust it: they read git fresh, under the write lock.
 * - **Cache.** A {@link SnapshotView} is bound to one state; its reads are memoised per
 *   `<CLI generation>:<HEAD>.<working-tree hash>:<author email>` (the state's `contentKey`: a fetch
 *   that moves only a tracking ref re-runs no CLI read, task-033 D33-6), its derived values (the
 *   descriptors, which hold the copy) per full state key, and shared by every caller of that key:
 *   one CLI process per command and state. CLI refusals, unreadable output and direct-read errors
 *   are kept for the state (they would answer the same); timeouts and process failures are not.
 * - **CLI.** `discoverCli` runs once per CLI generation; {@link ProjectSnapshot.cliChanged}
 *   (`node_modules/wingfoil` changed) starts a new one (task-004 hand-over).
 * - **Marker.** An element carries *local changes* when its file is in the working-tree status
 *   (REQ-STATE-01).
 * - **Events.** The project-wide Memory events (spec-002 §3, one `git log -p`) are cached per HEAD
 *   and set of Memory directories (spec-002 §4: the working tree does not change them).
 * - **References.** The reference index (spec-012 §1, task-055) is a read of the view; the values
 *   of each element file are kept across states by `(path, blob id)` (spec-012 §8) in the
 *   snapshot's {@link ReferenceValueCache}, the Memory files' blobs read once per HEAD (one `git
 *   ls-tree -r`), the pattern results in its {@link PatternMemo}.
 * - **Version.** The detected CLI version comes from the registry's {@link VersionCache}: one
 *   `--version` per CLI resolution (adr-001 D3).
 * - **Tie** (bug-034, task-075; spec-012 §8, spec-004 §5 amended 2026-11-11). A read is kept for its
 *   state only when it read what that state's check saw: a direct read's files against the check's
 *   marks and the HEAD blobs ({@link mismatches}), a CLI read when no watcher event arrived after the
 *   check began ({@link ProjectSnapshot.touched}). Otherwise its value answers its callers, both memos
 *   of the state are dropped, a check is asked and, when it ends, `repo` is published also with the
 *   same key. The HEAD blobs of `.wingfoil/` and the Memory folders: one `git ls-tree -r` per HEAD,
 *   shared with the reference index.
 */
import { lstat } from 'node:fs/promises';
import path from 'node:path';
import type {
  DirectivesList,
  DnaPaths,
  DnaShow,
  MemoryMatch,
  MemoryYaml,
  SafeToolMessage,
  WorkflowList,
} from '@wingfoil-ui/contracts';
import { CliOutputError, CliRefusedError, type CliOutput, type WingfoilCli } from '../cli/adapter.js';
import type { WarningParts } from '../cli/commands.js';
import type { CliCommandOutputs } from '../cli/commands.js';
import { CliNotFoundError, type ResolvedCli } from '../cli/discovery.js';
import type { DetectedVersion } from '../cli/version.js';
import { VersionCache } from '../cli/version.js';
import { GitReadError, UNBORN_HEAD, type CommitSummary, type GitReads } from '../git/git.js';
import type { ObjectFormat } from '../references/cache.js';
import {
  eventsByElement,
  memoryDirectories,
  MemoryLogFormatError,
  parseMemoryLog,
  type MemoryEvent,
  type MemoryLog,
} from '../git/memory-log.js';
import { ARCHIVED_STATES } from '../presets/wingfoil.js';
import { DirectReadError, nodeReadFs, type ReadFs } from '../reads/confine.js';
import {
  directiveOfId,
  ProjectReads,
  witnessedFs,
  type ArchivedStatus,
  type DirectiveRead,
  type ElementRead,
  type ReadWitness,
} from '../reads/project-reads.js';
import type { LocalRoots } from '../git/redact.js';
import { buildReferenceIndex, PatternMemo } from '../references/build.js';
import { ReferenceValueCache } from '../references/cache.js';
import type { ReferenceIndex } from '../references/index.js';
import { readIndexEntry } from '../references/read.js';
import { effectiveUiConfig, UiYamlCache } from '../ui-config/effective.js';
import type { EffectiveUiConfig } from '../ui-config/types.js';
import { combinedHash, Fingerprinter } from './fingerprint.js';
import { uiYamlMark } from '../reads/ui-yaml.js';
import { repoState, sameState, type RepoState } from './state.js';
import { mismatches, Suspects, type ReadReport, type StateMarks } from './tie.js';

/** git's markers of an operation in progress, in the worktree's git directory (task-034 D34-3). */
export const OPERATION_MARKERS: readonly string[] = [
  'rebase-apply',
  'rebase-merge',
  'MERGE_HEAD',
  'CHERRY_PICK_HEAD',
  'REVERT_HEAD',
  'sequencer',
  'BISECT_LOG',
];

/** Options of {@link ProjectSnapshot}. */
export interface ProjectSnapshotOptions {
  /** Opaque project id (the `pid` of the `repo` event). */
  pid: string;
  /** Project root (realpath). */
  root: string;
  /** The project folder relative to the repository's top level (`GitLayout.prefix`). */
  prefix: string;
  git: GitReads;
  /** Resolves the project's CLI (`discoverCli`), once per CLI generation. */
  discover: () => Promise<ResolvedCli>;
  /** The adapter for a resolved CLI. */
  cli: (resolved: ResolvedCli) => WingfoilCli;
  /** Read port of the direct reads (default: the local file system). */
  fs?: ReadFs;
  /** Called when a check finds a new state, or the CLI changed (not for the first state). */
  onChange?: (state: RepoState) => void;
  /**
   * Called once when a check fails with a {@link GitReadError} (a repository git cannot read,
   * task-101): the snapshot is then {@link ProjectSnapshot.unavailable} until a check succeeds.
   */
  onUnavailable?: () => void;
  /** The detected versions, shared by the server (default: one of its own). */
  versions?: VersionCache;
  /** Where parse warnings of the Memory events go (`{ pid, sha }` only). */
  logger?: { warn(object: object, message: string): void };
  /**
   * The repository's git common directory (realpath): the key of the write lock (task-032, D32-2).
   * Default: the project root.
   */
  commonDir?: string;
  /** The git directory (absolute), for the redaction of git's messages (task-033 D33-5). */
  gitDir?: string;
  /** The read bound in milliseconds (task-117 D117-1; default {@link READ_BOUND_MS}): for the tests. */
  readBoundMs?: number;
}

/**
 * How long a memoised read, or a per-HEAD cache's read, may stay pending before it is logged,
 * dropped and its callers answered with a {@link ReadStalledError} (task-117 D117-1, bug-064):
 * four times the process timeout (`DEFAULT_TIMEOUT_MS`), so a legitimate slow read never meets it.
 */
export const READ_BOUND_MS = 120_000;

/** A read pending past its bound (task-117 D117-3): never kept for the state; no repository text. */
export class ReadStalledError extends Error {
  constructor() {
    super('read pending past its bound');
    this.name = 'ReadStalledError';
  }
}

/** What the log entry of a stalled read names (D117-3): no repository text beside the memo name. */
interface StallLabel {
  memo: string;
  kind: string;
  state: string;
  /** The step still pending when the bound is met (task-121 item 2): read at the timer. */
  step?: string | undefined;
}

/** The Memory events of each element, oldest first (spec-002 §3). */
export type ElementEvents = ReadonlyMap<string, readonly MemoryEvent[]>;

/** The parsed Memory events of one HEAD: newest first as git lists them, and per element. */
interface MemoryEvents {
  all: readonly MemoryEvent[];
  /** The commits the parse skipped (spec-015 §2). */
  skipped: readonly string[];
  byElement: ElementEvents;
}

/** A `memory search` match with its marker. */
export interface MarkedElement {
  match: MemoryMatch;
  /** The element's file is in the working-tree status (REQ-STATE-01). */
  localChanges: boolean;
}

/** A `memory search` result with the markers. */
export interface ElementList {
  matches: MarkedElement[];
  /** The CLI's warnings (stderr lines) and the dropped matches, as the API passes them on. */
  warnings: SafeToolMessage[];
  /** The same in their parts, to merge several searches (task-070 review round 2 R2-F1). */
  warningParts: WarningParts;
  /** The CLI's message when nothing matched. */
  message?: SafeToolMessage;
}

/** An element read with its marker. */
export interface MarkedElementRead extends ElementRead {
  localChanges: boolean;
}

interface Generation {
  id: number;
  tools: Promise<{ cli: WingfoilCli; reads: ProjectReads }>;
}

/** Errors a repeated read in the same state would raise again: kept for the state. */
function deterministic(error: unknown): boolean {
  return (
    error instanceof CliRefusedError ||
    error instanceof CliOutputError ||
    error instanceof DirectReadError ||
    error instanceof CliNotFoundError ||
    sameForHead(error)
  );
}

/** Failures of the Memory event read that the same HEAD would give again (review round 3, M2). */
function sameForHead(error: unknown): boolean {
  return error instanceof MemoryLogFormatError || (error instanceof GitReadError && error.ended === 'overflow');
}

/** A memo name or cache key as a stalled read's log entry shows it: `:` for its `\0` separators (D117-3). */
function logged(key: string): string {
  return key.replaceAll('\0', ':');
}

/**
 * How a memoised read is tied to its state (D75-4, D75-6): `direct` by the files it read, `cli` by
 * the watcher's events, `none` for what reads no working-tree file (git's log, derived values).
 */
type TieKind = 'direct' | 'cli' | 'none';

/** One memo of a state: dead once dropped, then it stores nothing (D75-7). */
interface MemoHolder {
  key: string;
  values: Map<string, Promise<unknown>>;
  dead: boolean;
}

/** What a memoised read gets: the CLI, the reads and the read port, reporting to its tie. */
export interface ReadTools {
  cli: WingfoilCli;
  reads: ProjectReads;
  fs: ReadFs;
}

/** The working-tree folder of the governance files, listed with the Memory folders at HEAD. */
const WINGFOIL_DIR = '.wingfoil';

/**
 * The folders whose HEAD blobs the ties and the index read (D75-2): `.wingfoil` and the Memory
 * folders of `memoryYaml`, sorted, a folder inside another left out.
 */
export function blobDirectories(memoryYaml: MemoryYaml | undefined): string[] {
  const dirs = [...new Set([WINGFOIL_DIR, ...(memoryYaml ? memoryDirectories(memoryYaml) : [])])].sort();
  if (dirs.includes('.')) return ['.'];
  return dirs.filter((dir) => !dirs.some((other) => other !== dir && dir.startsWith(`${other}/`)));
}

/** The snapshot of one project. */
export class ProjectSnapshot {
  /** Opaque project id. */
  readonly pid: string;
  /** Project root. */
  readonly root: string;
  private last: RepoState | undefined;
  private running: Promise<RepoState> | undefined;
  private queued: Promise<RepoState> | undefined;
  private generationId = 0;
  private generation: Generation | undefined;
  private memo: MemoHolder | undefined;
  private derivedMemo: MemoHolder | undefined;
  /** What each state's check saw (D75-1). */
  private readonly marksOf = new WeakMap<RepoState, StateMarks>();
  /** Checks started so far (D75-5). */
  private checksStarted = 0;
  /** The watcher's `repo` events so far (D75-6). */
  private repoEvents = 0;
  /** A check starting after this many have started publishes `repo` even with the same key (D75-7). */
  private republishAfter: number | undefined;
  /** The mismatches a later check may confirm (D75-5). */
  private readonly suspects = new Suspects();
  /** The check sequence whose files last pruned the suspects (review round 1 F-3). */
  private suspectsPrunedAt = 0;
  /** The key a same-key `repo` was last forced for: at most one per key (review round 1 F-2). */
  private republishedKey: string | undefined;

  private readonly fingerprints: Fingerprinter;
  /** The last `ui.yaml` content's parse and schema check (task-054 D54-7). */
  private readonly uiYaml = new UiYamlCache();
  private readonly versions: VersionCache;
  private events: { key: string; value: Promise<MemoryEvents> } | undefined;
  /** The element values kept across states (spec-012 §8). */
  private readonly referenceValues = new ReferenceValueCache();
  /** The pattern results kept across states (spec-012 §1, Q2-a). */
  private readonly patternMemo = new PatternMemo();
  /** The Memory files' blobs of one HEAD (`undefined`: not readable for it). */
  private blobs: { key: string; value: Promise<ReadonlyMap<string, string> | undefined> } | undefined;
  private originCache: { key: string; value: Promise<string> } | undefined;

  constructor(private readonly options: ProjectSnapshotOptions) {
    this.pid = options.pid;
    this.root = options.root;
    const depth = options.prefix.split('/').filter(Boolean).length;
    this.fingerprints = new Fingerprinter(
      path.resolve(options.root, ...Array<string>(depth).fill('..')),
      options.prefix,
    );
    this.versions = options.versions ?? new VersionCache();
  }

  /** The last observed state, or `undefined` before the first check and while {@link unavailable}. */
  current(): RepoState | undefined {
    return this.last;
  }

  /**
   * Whether the last check failed with a {@link GitReadError} (task-101, spec-004 erratum): the
   * cached state and its reads were dropped, so no member identity outlives it; the periodic check
   * keeps running, and the first check that succeeds publishes its state.
   */
  get unavailable(): boolean {
    return this.isUnavailable;
  }

  private isUnavailable = false;

  /** The last observed state; the first call checks. */
  state(): Promise<RepoState> {
    if (this.last) return Promise.resolve(this.last);
    // Concurrent first views share the first check.
    return this.queued ?? this.running ?? this.check();
  }

  /**
   * Read git now and move to the state found; publishes it (`onChange`) when it differs from the
   * previous one. A check asked while one runs is queued once, so a change made during the
   * running check is not missed.
   */
  check(): Promise<RepoState> {
    if (this.queued) return this.queued;
    if (this.running) {
      const start = (): Promise<RepoState> => {
        // Running from now on: a check asked meanwhile queues the next one.
        this.queued = undefined;
        return this.runCheck();
      };
      this.queued = this.running.then(start, start);
      return this.queued;
    }
    return this.runCheck();
  }

  /**
   * Key of the write lock (adr-001 D5, task-032 D32-2): the repository's git common directory, so
   * two listed projects in one repository (sub-folders, linked worktrees) queue together.
   */
  get lockKey(): string {
    return this.options.commonDir ?? this.root;
  }

  /** The worktree's git directory (task-034 W4-5). */
  get gitDir(): string {
    return this.options.gitDir ?? path.join(this.topLevel, '.git');
  }

  /** The repository's git common directory (the git directory when unknown), task-034 W4-7. */
  get commonDir(): string {
    return this.options.commonDir ?? this.options.gitDir ?? path.join(this.topLevel, '.git');
  }

  /** The git reads and transport of the project (task-033). */
  get git(): GitReads {
    return this.options.git;
  }

  /** The project folder relative to the repository's top level (`""` or ending in `/`). */
  get prefix(): string {
    return this.options.prefix;
  }

  /** The repository's top level (absolute): where git resolves a remote's relative path. */
  get topLevel(): string {
    const depth = this.options.prefix.split('/').filter(Boolean).length;
    return path.resolve(this.root, ...Array<string>(depth).fill('..'));
  }

  /**
   * The local folders a git or CLI message may quote, for `redactLocalPaths` (task-033 D33-5):
   * the project root and the repository's top level, git directory and common directory.
   */
  get localRoots(): { project: string[]; repository: string[] } {
    const top = this.topLevel;
    const repository = [top, this.options.gitDir, this.options.commonDir].filter((p): p is string => p !== undefined);
    return { project: [this.root], repository };
  }

  /**
   * Whether a git operation is in progress in this worktree (task-034 D34-3): one of git's own
   * markers (`wt-status.c`) in its git directory — a stopped `am` or rebase, a merge, cherry-pick or
   * revert not concluded, a sequence, a bisect. File checks only, no process; `false` without a
   * known git directory.
   */
  async operationInProgress(): Promise<boolean> {
    const gitDir = this.options.gitDir;
    if (gitDir === undefined) return false;
    const found = await Promise.all(
      OPERATION_MARKERS.map((name) =>
        lstat(path.join(gitDir, name)).then(
          () => true,
          () => false,
        ),
      ),
    );
    return found.includes(true);
  }

  /** {@link GitReads.sameEntryEverywhere} for a write (D32-1, review S2). */
  sameEntryEverywhere(file: string): Promise<boolean> {
    return this.options.git.sameEntryEverywhere(file);
  }

  /**
   * Whether the commit `sha` is a write on `file` (relative to the project root; review S4): it
   * changes that path only, and holds there the blob the working tree holds now (the file the CLI
   * just wrote).
   */
  async isWriteCommit(sha: string, file: string): Promise<boolean> {
    const changed = await this.options.git.changedPaths(sha);
    if (changed.length !== 1 || changed[0] !== `${this.options.prefix}${file}`) return false;
    const [committed, written] = await Promise.all([
      this.options.git.fileAt(sha, file),
      this.options.git.worktreeBlob(file),
    ]);
    return committed !== undefined && committed.blob === written;
  }

  /** {@link GitReads.commitsSince}: the commits a write made (D32-4). */
  commitsSince(before: string): Promise<CommitSummary[]> {
    return this.options.git.commitsSince(before);
  }

  /** The adapter of the current CLI generation (resolved on first use), for a write. */
  async cli(): Promise<WingfoilCli> {
    return (await this.tools(this.generationId)).cli;
  }

  /**
   * The watcher reported a possible change (called on every event, before its debounce; D75-6): a
   * CLI read completing after it is not kept for the state of a check that began before it.
   */
  touched(): void {
    this.repoEvents += 1;
  }

  /** The project's CLI may have changed: the next view resolves it again and reads afresh. */
  cliChanged(): void {
    this.generationId += 1;
    if (this.last) this.options.onChange?.(this.last);
  }

  /** A view bound to the last observed state (the first call checks). */
  async view(): Promise<SnapshotView> {
    const state = await this.state();
    const generation = this.generationId;
    // The CLI reads on what the CLI can see (D33-6); derived values (descriptors) on the full key.
    const key = `${generation}:${state.contentKey}:${state.email ?? ''}`;
    if (this.memo?.key !== key) this.memo = { key, values: new Map(), dead: false };
    const fullKey = `${generation}:${state.key}:${state.email ?? ''}`;
    if (this.derivedMemo?.key !== fullKey) this.derivedMemo = { key: fullKey, values: new Map(), dead: false };
    const reads = this.memo;
    const derived = this.derivedMemo;
    const marks = this.marksOf.get(state);
    const format: ObjectFormat = state.head.length === 64 ? 'sha256' : 'sha1';
    const fs = this.options.fs ?? nodeReadFs;
    // The view the memo serves, set below: a tie reads its `memory.yaml` for the HEAD listing.
    const bound: { view?: SnapshotView } = {};

    /** Drop both memos of the state, ask a check, republish when it ends (D75-7). */
    const drop = (): void => {
      if (reads.dead && derived.dead) return;
      for (const holder of [reads, derived]) {
        holder.dead = true;
        holder.values.clear();
      }
      if (this.memo === reads) this.memo = undefined;
      if (this.derivedMemo === derived) this.derivedMemo = undefined;
      this.republishAfter = this.checksStarted;
      this.check().catch((error: unknown) => {
        this.options.logger?.warn({ pid: this.pid, kind: (error as Error).name }, 'repository check failed');
      });
    };

    /** Whether a read of `kind` that reported `files` and `uiMarks` is tied to `state` (D75-4 … D75-6). */
    const tied = async (
      kind: TieKind,
      files: readonly ReadReport[],
      uiMarks: readonly string[],
      dirs: () => Promise<string[]>,
    ): Promise<boolean> => {
      if (!marks || kind === 'none') return true;
      if (kind === 'cli') return this.repoEvents === marks.events;
      if (files.length === 0 && uiMarks.length === 0) return true;
      const needsBlobs = files.some((f) => !marks.files.has(f.path));
      const blobs = needsBlobs ? await this.headBlobs(state.head, await dirs()) : undefined;
      // The suspects of files the newest state no longer lists go (review round 1 F-3).
      if (blobs && marks.seq > this.suspectsPrunedAt) {
        this.suspectsPrunedAt = marks.seq;
        this.suspects.prune((path) => marks.files.has(path) || blobs.has(path));
      }
      const fresh = mismatches(files, uiMarks, marks, blobs, format).filter(
        (m) => !this.suspects.accepts(m, marks.seq),
      );
      for (const m of fresh) this.suspects.record(m, this.checksStarted);
      return fresh.length === 0;
    };

    const memo = <T>(name: string, read: (tools: ReadTools) => Promise<T>, kind: TieKind = 'none'): Promise<T> => {
      const holder = name.startsWith('derived\0') ? derived : reads;
      const cached = holder.dead ? undefined : (holder.values.get(name) as Promise<T> | undefined);
      if (cached) return cached;
      const files: ReadReport[] = [];
      const uiMarks: string[] = [];
      const witness: ReadWitness = {
        file: (path, text) => files.push({ path, text }),
        uiYaml: (mark) => uiMarks.push(mark),
      };
      const run = this.tools(generation).then(({ cli, reads: shared }) =>
        read(
          kind === 'direct'
            ? {
                cli,
                reads: new ProjectReads({ root: this.options.root, cli, fs, witness }),
                fs: witnessedFs(fs, this.options.root, witness),
              }
            : { cli, reads: shared, fs },
        ),
      );
      // The folders of the HEAD listing: from this state's `memory.yaml` — for its own read, the
      // value it just read (`.wingfoil` alone when it failed), never a wait on itself.
      const own = name === MEMORY_YAML_MEMO;
      // A read settling after its memo was dropped still records its mismatches as suspects, so a
      // later check confirms them all at once (review round 1 F-4); it drops nothing again.
      const settle = async (result?: unknown): Promise<void> => {
        const dirs = async (): Promise<string[]> =>
          blobDirectories(
            own ? (result as MemoryYaml | undefined) : await bound.view!.memoryTypes().catch(() => undefined),
          );
        if (!(await tied(kind, files, uiMarks, dirs)) && !holder.dead) drop();
      };
      // The value stored is the bounded one (D117-2): every caller of the entry is answered at once;
      // on expiry the `catch` below drops the entry only if it is still this one (D117-3, D117-4).
      const value = this.bounded(
        run.then(
          async (result) => {
            await settle(result);
            return result;
          },
          async (error: unknown) => {
            await settle();
            throw error;
          },
        ),
        { memo: logged(name), kind, state: holder.key },
      );
      if (!holder.dead) {
        holder.values.set(name, value);
        value.catch((error: unknown) => {
          if (!deterministic(error) && holder.values.get(name) === value) holder.values.delete(name);
        });
      }
      return value;
    };
    const view = new SnapshotView(state, memo, {
      events: (dirs) => this.memoryEvents(state.head, dirs),
      origin: () => this.origin(state.key),
      versions: this.versions,
      uiYaml: this.uiYaml,
      roots: this.localRoots,
      references: {
        cache: this.referenceValues,
        memo: this.patternMemo,
        blobs: (memoryYaml) => this.headBlobs(state.head, blobDirectories(memoryYaml)),
        root: this.options.root,
      },
    });
    bound.view = view;
    return view;
  }

  /**
   * The blobs of the files at `head` under `dirs` ({@link blobDirectories}: `.wingfoil` and the
   * Memory folders; one `git ls-tree -r` per HEAD and set of directories);
   * `undefined` for an unborn HEAD or when the read fails (a partial clone's missing tree, a
   * timeout): then nothing is reused or stored for that state (spec-012 §8). Logged by kind only.
   */
  private headBlobs(head: string, dirs: readonly string[]): Promise<ReadonlyMap<string, string> | undefined> {
    const key = `${head}\0${dirs.join('\0')}`;
    if (this.blobs?.key === key) return this.blobs.value;
    const entry: { key: string; value: Promise<ReadonlyMap<string, string> | undefined> } = {
      key,
      value: Promise.resolve(undefined),
    };
    if (head !== UNBORN_HEAD) {
      entry.value = this.bounded(this.options.git.treeBlobs(dirs, head), {
        memo: 'blobs',
        kind: 'blobs',
        state: logged(key),
      }).catch((error: unknown) => {
        // A stalled listing is read again by the next request (D117-2); other failures stay.
        if (error instanceof ReadStalledError && this.blobs === entry) this.blobs = undefined;
        this.options.logger?.warn({ pid: this.pid, kind: (error as Error).name }, 'memory blobs unreadable: no reuse');
        return undefined;
      });
    }
    this.blobs = entry;
    return entry.value;
  }

  /**
   * `promise`, or a {@link ReadStalledError} once it has been pending past the read bound (task-117
   * D117-1 … D117-3): then logged once at warn with `label`. The timer does not hold the process
   * and is cleared when `promise` settles; a late settle answers no one.
   */
  private bounded<T>(promise: Promise<T>, label: StallLabel, onDrop?: () => void): Promise<T> {
    const boundMs = this.options.readBoundMs ?? READ_BOUND_MS;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        onDrop?.();
        this.options.logger?.warn({ pid: this.pid, ...label, boundMs }, 'read pending past its bound: dropped');
        reject(new ReadStalledError());
      }, boundMs);
      timer.unref();
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error: unknown) => {
          clearTimeout(timer);
          reject(error);
        },
      );
    });
  }

  /**
   * The Memory events at `head` over `dirs`: one `git log -p <head>` and its sha list per HEAD and
   * set of directories, shared by concurrent callers; a refused shape or an oversized log is kept
   * for the HEAD, other failures are not. An unborn HEAD has none.
   */
  private memoryEvents(head: string, dirs: readonly string[]): Promise<MemoryEvents> {
    const key = `${head}\0${dirs.join('\0')}`;
    if (this.events?.key === key) return this.events.value;
    const value = this.bounded(
      (async (): Promise<MemoryEvents> => {
        if (head === UNBORN_HEAD) return { all: [], skipped: [], byElement: new Map() };
        const [stdout, shas] = await Promise.all([
          this.options.git.memoryLog(dirs, head),
          this.options.git.memoryLogShas(dirs, head),
        ]);
        const log = parseMemoryLog(stdout, shas);
        for (const sha of log.warnings) {
          this.options.logger?.warn({ pid: this.pid, sha }, 'memory event skipped or without a status line');
        }
        return { all: log.events, skipped: log.skipped, byElement: eventsByElement(log.events) };
      })(),
      { memo: 'events', kind: 'events', state: logged(key) },
    );
    const entry = { key, value };
    this.events = entry;
    // A refused shape or an oversized log answers the same for this HEAD: kept, like the
    // deterministic read errors; transient failures (timeout, spawn) are read again.
    value.catch((error: unknown) => {
      if (!sameForHead(error) && this.events === entry) this.events = undefined;
    });
    return value;
  }

  /** The URL of `origin`, read once per state (a failed read is not kept). */
  private origin(key: string): Promise<string> {
    if (this.originCache?.key === key) return this.originCache.value;
    const entry = {
      key,
      value: this.bounded(this.options.git.origin(), { memo: 'origin', kind: 'origin', state: key }),
    };
    this.originCache = entry;
    entry.value.catch(() => {
      if (this.originCache === entry) this.originCache = undefined;
    });
    return entry.value;
  }

  private runCheck(): Promise<RepoState> {
    // task-121: the check is bounded like the reads. A run dropped at the bound goes on in the
    // background but publishes and stores nothing (item 3); `pending` names the step still waiting.
    let dropped = false;
    const pending = new Set<string>();
    const step = <T>(name: string, promise: Promise<T>): Promise<T> => {
      pending.add(name);
      return promise.finally(() => pending.delete(name));
    };
    const alive = (): void => {
      if (dropped) throw new ReadStalledError();
    };
    const inner = (async () => {
      this.checksStarted += 1;
      const seq = this.checksStarted;
      const events = this.repoEvents;
      const git = this.options.git;
      const read = async () => {
        const [status, email, remotes] = await Promise.all([
          step('status', git.status()),
          step('email', git.emailSource()),
          step('remotes', git.remotes()),
        ]);
        // spec-010 §1: a remote upstream is one whose `branch.<b>.remote` is a listed remote.
        const branchRemote =
          status.upstream !== undefined && status.branch
            ? await step('branchRemote', git.configValue(`branch.${status.branch}.remote`))
            : undefined;
        return { status, email, remotes, branchRemote };
      };
      let found: Awaited<ReturnType<typeof read>>;
      try {
        found = await read();
      } catch (error) {
        alive();
        if (error instanceof GitReadError) this.markUnavailable();
        throw error;
      }
      alive();
      const { status, email: emailRead, remotes, branchRemote } = found;
      const email = emailRead?.email;
      // The content of the listed files too: a second edit of a modified or untracked file leaves
      // the porcelain status unchanged (review F1).
      // And the mark of ui.yaml whatever git says of it: an ignored file is in no status entry
      // (task-068 AC-2, spec-001 §4.4). File reads only, no process.
      const [measured, uiMark] = await Promise.all([
        step(
          'fingerprint',
          this.fingerprints.measure(status.entries, () => !dropped),
        ),
        step('uiMark', uiYamlMark(this.root)),
      ]);
      alive();
      const next = repoState(
        { ...status, hash: combinedHash(status.hash, measured.hash, uiMark) },
        email,
        this.options.prefix,
        {
          remotes,
          ...(branchRemote !== undefined ? { branchRemote } : {}),
        },
        emailRead?.source,
      );
      // Discovery next, still without touching shared state (task-121 review): what this check
      // found is collected locally and committed below, after the last await, only if it is live.
      const generationFound = await step('discovery', this.cliFoundAgain());
      alive();
      // What this check saw, for the reads of its state (D75-1): the marks by project-relative path.
      const files = new Map<string, string>();
      for (const [file, mark] of measured.marks) files.set(file.slice(this.options.prefix.length), mark);
      this.marksOf.set(next, { files, ui: uiMark, seq, events });
      const previous = this.last;
      this.last = next;
      // The first state read after the repository was unavailable is published (task-101 item 4).
      const recovered = this.isUnavailable;
      this.isUnavailable = false;
      const cliFound = generationFound !== undefined;
      if (generationFound !== undefined && this.generationId === generationFound) this.generationId += 1;
      // A check started after a drop publishes the state even when it did not move (D75-7).
      // At most once per key (review round 1 F-2): an outside writer firing the watcher would else
      // drop every CLI read and force a same-key `repo`, whose refetch is dropped again.
      const republish = this.republishAfter !== undefined && seq > this.republishAfter;
      if (republish) this.republishAfter = undefined;
      const moved = previous !== undefined && (!sameState(previous, next) || cliFound);
      const forced = republish && !moved && this.republishedKey !== next.key;
      if (moved) this.republishedKey = undefined;
      if (forced) this.republishedKey = next.key;
      if (recovered || (previous && (moved || forced))) this.options.onChange?.(next);
      return next;
    })();
    const run = this.bounded(
      inner,
      {
        memo: 'check',
        kind: 'check',
        state: this.last?.key ?? 'none',
        get step() {
          return [...pending][0];
        },
      },
      () => {
        dropped = true;
      },
    );
    this.running = run;
    const clear = (): void => {
      if (this.running === run) this.running = undefined;
    };
    void run.then(clear, clear);
    return run;
  }

  /**
   * A check failed with a {@link GitReadError} (task-101 item 4): drop the cached state and the
   * reads memoised for it, and call `onUnavailable` once (not again while it stays unavailable).
   */
  private markUnavailable(): void {
    this.last = undefined;
    for (const holder of [this.memo, this.derivedMemo]) {
      if (!holder) continue;
      holder.dead = true;
      holder.values.clear();
    }
    this.memo = undefined;
    this.derivedMemo = undefined;
    if (this.isUnavailable) return;
    this.isUnavailable = true;
    this.options.onUnavailable?.();
  }

  /**
   * When the current CLI generation found no CLI (a `PATH` change is not watched), look again at
   * each check; a CLI found starts a new generation (review F9). Discovery reads files only.
   */
  private async cliFoundAgain(): Promise<number | undefined> {
    const generation = this.generation;
    if (!generation || generation.id !== this.generationId) return undefined;
    const missing = await generation.tools.then(
      () => false,
      (error: unknown) => error instanceof CliNotFoundError,
    );
    if (!missing) return undefined;
    try {
      await this.options.discover();
    } catch {
      return undefined;
    }
    // The generation to replace: the check starts the new one once it commits (a dropped check
    // must not invalidate the generation, task-121).
    return generation.id;
  }

  private tools(id: number): Generation['tools'] {
    if (this.generation?.id !== id) {
      // Bounded (D117-2): a stalled discovery is dropped by the `catch` below and resolved again.
      const tools = this.bounded(
        this.options.discover().then((resolved) => {
          const cli = this.options.cli(resolved);
          const reads = new ProjectReads({
            root: this.options.root,
            cli,
            ...(this.options.fs ? { fs: this.options.fs } : {}),
          });
          return { cli, reads };
        }),
        { memo: 'tools', kind: 'tools', state: String(id) },
      );
      const generation: Generation = { id, tools };
      this.generation = generation;
      // A discovery that failed for another reason than "no CLI" is retried by the next read.
      tools.catch((error: unknown) => {
        if (!(error instanceof CliNotFoundError) && this.generation === generation) this.generation = undefined;
      });
    }
    return this.generation.tools;
  }
}

type Memo = <T>(name: string, read: (tools: ReadTools) => Promise<T>, kind?: TieKind) => Promise<T>;

/** The memo name of the `memory.yaml` read (its own value gives the folders of its tie). */
const MEMORY_YAML_MEMO = 'memory.yaml';

/** What a view reads beyond its memo: the snapshot's event cache and the version cache. */
interface ViewSources {
  events(dirs: readonly string[]): Promise<MemoryEvents>;
  origin(): Promise<string>;
  versions: VersionCache;
  /** The parse cache of `ui.yaml`. */
  uiYaml: UiYamlCache;
  /** The folders a `ui.yaml` failure may quote. */
  roots: LocalRoots;
  /** What the reference index keeps across states and reads. */
  references: {
    cache: ReferenceValueCache;
    memo: PatternMemo;
    /** The HEAD blobs of {@link blobDirectories} for `memoryYaml`. */
    blobs(memoryYaml: MemoryYaml): Promise<ReadonlyMap<string, string> | undefined>;
    root: string;
  };
}

/**
 * The reads of one project in one repository state, cached (REQ-PERF-05). Build it with
 * {@link ProjectSnapshot.view}; every method of every view of the same state shares one result.
 */
export class SnapshotView {
  /** @internal */
  constructor(
    /** The state this view reads; its `key` is the `X-Repo-State` header (spec-004 §5). */
    readonly state: RepoState,
    private readonly memo: Memo,
    private readonly sources: ViewSources,
  ) {}

  /**
   * A value derived from this view's reads (e.g. the action descriptors), computed once per state
   * and shared like the reads; `name` must not collide with a read's (use a `derived:` prefix).
   */
  derived<T>(name: string, compute: () => Promise<T>): Promise<T> {
    return this.memo(`derived\0${name}`, () => compute());
  }

  /**
   * A value derived from this view's content reads only — never from the copy against the remote —
   * computed once per **content key** like the reads themselves (spec-012 §8; task-059 D59-9): a
   * fetch that moves only a tracking ref recomputes nothing. `compute` must not read the copy
   * (`state.copy`, `ahead`/`behind`) nor anything that depends on it (the descriptors' rule 4).
   */
  contentDerived<T>(name: string, compute: () => Promise<T>): Promise<T> {
    return this.memo(`content\0${name}`, () => compute());
  }

  /**
   * The URL of `origin` (`""` without one), read once per state: a `git remote set-url` alone does
   * not move the state, so it is seen with the next state change.
   */
  origin(): Promise<string> {
    return this.sources.origin();
  }

  /** The project's CLI version against the supported range (one `--version` per CLI resolution). */
  detected(): Promise<DetectedVersion> {
    return this.memo('detected version', ({ cli }) => this.sources.versions.detect(cli), 'cli');
  }

  /**
   * The Memory events of every element, oldest first (spec-002 §3), from one `git log -p` over the
   * Memory directories of `memory.yaml` — cached per HEAD. Rejects as {@link memoryTypes} does.
   */
  events(): Promise<ElementEvents> {
    return this.memoryEvents().then((events) => events.byElement);
  }

  /**
   * The Memory events of the project, newest first in git's order (spec-002 §3; the bell's
   * *Updates*, spec-004 §3): the same read and cache as {@link events}, no other process.
   */
  eventLog(): Promise<readonly MemoryEvent[]> {
    return this.memoryEvents().then((events) => events.all);
  }

  /** The same parse with the commits it skipped (spec-015 §2): the Timeline's days. */
  memoryLog(): Promise<MemoryLog> {
    return this.memoryEvents().then((events) => ({
      events: [...events.all],
      warnings: [],
      skipped: [...events.skipped],
    }));
  }

  private memoryEvents(): Promise<MemoryEvents> {
    return this.memo('memory events', async () => this.sources.events(memoryDirectories(await this.memoryTypes())));
  }

  /** True when the file at `path` (relative to the project root) has local changes (REQ-STATE-01). */
  hasLocalChanges(path: string): boolean {
    return this.state.changed.has(path);
  }

  /** `wingfoil --version`, as text. */
  version(): Promise<string> {
    return this.memo('--version', ({ cli }) => cli.version(), 'cli');
  }

  /** `dna show`. */
  dna(): Promise<CliOutput<DnaShow>> {
    return this.memo('dna show', ({ reads }) => reads.dna(), 'cli');
  }

  /** `paths`. */
  paths(): Promise<CliOutput<DnaPaths>> {
    return this.memo('paths', ({ reads }) => reads.paths(), 'cli');
  }

  /** `workflow list`. */
  workflows(): Promise<CliOutput<WorkflowList>> {
    return this.memo('workflow list', ({ reads }) => reads.workflows(), 'cli');
  }

  /** `directives list`. */
  directives(): Promise<CliOutput<DirectivesList>> {
    return this.memo('directives list', ({ reads }) => reads.directives(), 'cli');
  }

  /** `memory search` (the elements that are not archived), each with its marker. */
  async elements(): Promise<ElementList> {
    return this.mark(await this.search());
  }

  /** `memory search --status <status>`, each with its marker. */
  async archivedElements(status: ArchivedStatus): Promise<ElementList> {
    return this.mark(await this.archived(status));
  }

  /** `memory history <id>`. */
  history(id: string): Promise<CliOutput<CliCommandOutputs['memory history']>> {
    return this.memo(`memory history\0${id}`, ({ reads }) => reads.history(id), 'cli');
  }

  /** The type definitions (`.wingfoil/memory.yaml`, direct read). */
  memoryTypes(): Promise<MemoryYaml> {
    return this.memo(MEMORY_YAML_MEMO, ({ reads }) => reads.memoryTypes(), 'direct');
  }

  /**
   * The effective `.wingfoil/ui.yaml` of this state (spec-005 §2–§3, task-054 D54-1): the working
   * tree's file when it is used, the inferred values otherwise, each with its origin; read once per
   * state, no process. Rejects as {@link memoryTypes} does when `memory.yaml` cannot be read (the
   * semantic checks and the inferred values need it).
   */
  uiConfig(): Promise<EffectiveUiConfig> {
    return this.memo(
      'ui.yaml',
      async ({ reads }) => {
        const [entry, types] = await Promise.all([reads.uiYaml(), this.memoryTypes()]);
        return effectiveUiConfig(entry, types, this.sources.roots, this.sources.uiYaml);
      },
      'direct',
    );
  }

  /**
   * The reference index of this state (spec-012 §1, §8; task-055 D55-8), built once per state from
   * the cached `memory search`, `memory.yaml` and the effective `ui.yaml`: every listed element file
   * read (at most 16 at a time) unless its values are reused by `(path, blob id)`; no CLI process
   * beyond those reads. Rejects as {@link elements} and {@link uiConfig} do; never for one file.
   */
  referenceIndex(): Promise<ReferenceIndex> {
    return this.memo(
      'reference index',
      async ({ fs }) => {
        const [list, memoryYaml, ui] = await Promise.all([this.search(), this.memoryTypes(), this.uiConfig()]);
        const { cache, memo, blobs, root } = this.sources.references;
        const matches = list.data.matches;
        cache.prune(new Set(matches.map((m) => m.path)));
        const source = cache.source({
          blobs: await blobs(memoryYaml),
          changed: this.state.changed,
          format: this.state.head.length === 64 ? 'sha256' : 'sha1',
          read: (match) => readIndexEntry(root, match, fs),
        });
        return buildReferenceIndex({
          matches,
          memoryYaml,
          categories: ui.categories.value,
          patterns: ui.patterns.value,
          source,
          memo,
        });
      },
      'direct',
    );
  }

  /**
   * The element `id`, looked up in the cached `memory search`, then in the archived lists (each
   * run at most once per state); its file read once per state. `undefined` when the CLI lists no
   * element with that id.
   */
  async element(id: string): Promise<MarkedElementRead | undefined> {
    let match = (await this.search()).data.matches.find((m) => m.id === id);
    for (const status of ARCHIVED_STATES) {
      match ??= (await this.archived(status)).data.matches.find((m) => m.id === id);
    }
    if (!match) return undefined;
    const found = match;
    const content = await this.memo(`element\0${found.path}`, ({ reads }) => reads.elementFromMatch(found), 'direct');
    return { match: found, content, localChanges: this.hasLocalChanges(found.path) };
  }

  /** The directive `id` (the one in force when several files declare it), from the cached list. */
  async directive(id: string, overridden = false): Promise<DirectiveRead | undefined> {
    const entry = directiveOfId((await this.directives()).data, id, overridden);
    if (!entry) return undefined;
    const content = await this.memo(
      `directive\0${entry.path}`,
      ({ reads }) => reads.directiveFromEntry(entry),
      'direct',
    );
    return { entry, content };
  }

  private search(): Promise<CliOutput<CliCommandOutputs['memory search']>> {
    return this.memo('memory search', ({ reads }) => reads.elements(), 'cli');
  }

  private archived(status: ArchivedStatus): Promise<CliOutput<CliCommandOutputs['memory search']>> {
    return this.memo(`memory search --status ${status}`, ({ reads }) => reads.archivedElements(status), 'cli');
  }

  private mark(output: CliOutput<CliCommandOutputs['memory search']>): ElementList {
    const { matches, message } = output.data;
    return {
      matches: matches.map((match) => ({ match, localChanges: this.hasLocalChanges(match.path) })),
      warnings: output.warnings,
      warningParts: output.warningParts,
      ...(message !== undefined ? { message } : {}),
    };
  }
}
