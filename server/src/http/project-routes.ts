/**
 * The v0.1 project read routes of spec-004 §3 (task-012), assembled from the snapshot (task-010),
 * the CLI adapter and direct reads (task-005), the version range (task-006), the identity (task-009)
 * and the action descriptor (task-011):
 *
 * | Route | Body (`contracts/api/`) |
 * |-------|-------------------------|
 * | `GET /api/p/:pid` | `project.schema.json` — header: name, version and range state, capabilities, identity, role views, read-only reasons, repository status and conditions (v0.2, task-033: spec-010 §3, §7) |
 * | `GET /api/p/:pid/config` | `config.schema.json` — DNA, paths, workflows, resolved types, each section its read or its error; the effective `ui.yaml` (`ui`, v0.3, task-068: `ui-config.schema.json`, its echoed strings escaped), absent when `memory.yaml` cannot be read |
 * | `GET /api/p/:pid/elements[?archived=true]` | `elements.schema.json` — elements with marker and descriptor |
 * | `GET /api/p/:pid/elements/:eid` | `element.schema.json` — frontmatter, body, descriptor, required fields, type states; `:eid` a full or a short id (spec-011 §3: 404 and 409 `element.refusal.schema.json`) |
 * | `GET /api/p/:pid/elements/:eid/history` | `history.schema.json` — `memory history` |
 * | `GET /api/p/:pid/directives`, `/directives/:did[?overridden=true]` | `directives.schema.json`, `directive.schema.json` |
 * | `GET /api/p/:pid/docs` | `docs.schema.json` — the documentation index |
 * | `GET /api/p/:pid/files/tree?path=`, `/files/content?path=` | `file-tree.schema.json`, `file-content.schema.json` |
 * | `GET /api/p/:pid/today?view=` | `today.schema.json` — Requires you, Waiting on others, all-roles summary (v0.2, task-031) |
 * | `GET /api/p/:pid/events/memory?before=&limit=` | `memory-events.schema.json` — Memory events, newest first (v0.2, task-031) |
 * | `GET /api/p/:pid/timeline/days?from=&to=&offset=` | `timeline-days.schema.json` — Memory events per local day (v0.3.3, task-138, spec-015 §2) |
 * | `GET /api/p/:pid/progress` | `progress.schema.json` — the progress card's figures (v0.3, task-059: spec-012 §3) |
 * | `GET /api/p/:pid/traceability?scope=` | `traceability.schema.json` — references, completion, coverage, missing references (v0.3, task-074: spec-012 §4) |
 * | `GET /api/p/:pid/palette` | `palette.schema.json` — the command palette's index: the live elements and the pending actions, bounded (v0.3.3, task-134: spec-016) |
 * | `GET /api/projects/summary` | `projects.summary.response.schema.json` — per listed project its completion and Requires you count, from the functions of `/progress` and `/today` (v0.3.2, task-105: Process Notes of spec-004 and spec-012, 2026-12-10); registered with the `projects` option |
 *
 * Every read goes through the project's snapshot view — one CLI process per command and repository
 * state (REQ-PERF-05) — and answers `X-Repo-State`. An unknown `:pid` is 404 before anything is
 * read; an unknown `:eid`/`:did` is 404 (looked up in the CLI's lists, never a path built from it).
 * The element read resolves a short id too (spec-011 §3, task-057); history takes the full id only.
 * Element bodies and rows carry `shortId` (spec-011 §1), derived from `memory.yaml` here. Every text
 * a body takes from a tool or the repository is written by the rules of `serialise.ts` (spec-004 §5,
 * task-056): titles escaped, commit texts — history, Memory events, the descriptor's `rejection` —
 * through the sanitiser of tool messages after the descriptor matched the emails, keys and document
 * content as read.
 * A failed direct read is a 502 `read-error` of that element or directive only; an unreadable
 * `memory.yaml` degrades the type-dependent parts only; a failed `dna show` stays in the DNA
 * (S-27.1). A refused working-tree path is a 404 `not-found` with `detail.kind` (`outside`: the
 * "outside the repository" marker of REQ-SEC-06).
 */
import type { FastifyBaseLogger, FastifyInstance, FastifyReply } from 'fastify';
import type {
  ActionDescriptor,
  ApiCapabilityReason,
  ApiError,
  ApiFixedError,
  BranchLabel,
  ConfigSection,
  CopyRef,
  DirectiveDetail,
  DirectiveList,
  DocumentationIndex,
  DnaMember,
  DnaShow,
  ElementDetail,
  ElementList,
  ElementRef,
  ListedElement,
  MemoryMatch,
  MemoryYaml,
  ProjectConfig,
  ProjectEntry,
  ProjectHeader,
  ProjectListItem,
  ProjectSummaryItem,
  ProjectsSummaryResponse,
  ReadOnlyReason,
  RequiredField,
  StateMachine,
  SummaryCompletion,
  SummaryRequiresYou,
  Today,
  TodayRow,
  MemoryEventsPage,
  MissingReferences,
  PaletteAction,
  PaletteEntry,
  PaletteResponse,
  Progress,
  Traceability,
  TraceabilityScope,
  UnavailableProjectHeader,
} from '@wingfoil-ui/contracts';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CliError, cliErrorEnvelope, type CliOutput, type WingfoilCli } from '../cli/adapter.js';
import { evaluateCapabilities } from '../cli/capabilities.js';
import { mergeToolLines, type WarningParts } from '../cli/commands.js';
import { CliNotFoundError } from '../cli/discovery.js';
import { compareSemVer, parseSemVer, supportedRange, type DetectedVersion, type VersionCache } from '../cli/version.js';
import { describeElement, heldOf, type CopyState, type DescriptorHolds } from '../descriptor/descriptor.js';
import { today } from '../descriptor/today.js';
import { branchLabels, COPY_KEY, listCopies, resolveBase, type BaseResult, type Copy } from '../worktrees/copies.js';
import { GitReadError } from '../git/git.js';
import { repositoryStatus, type SyncStatus } from '../git/sync-status.js';
import { MEMORY_EVENTS_MAX_LIMIT, memoryDirectories, memoryEventsPage } from '../git/memory-log.js';
import { TimelineRequestError, timelineDays, type TimelineDays } from '../git/timeline.js';
import {
  isSha,
  listRefs,
  marksOf,
  readCommit,
  readCommitFiles,
  walkOf,
  type MemoryMark,
  type ParentLine,
  type RefEntry,
} from '../git/commit-walk.js';

/** The body of `GET /git/commits` (`git-commits.schema.json`). */
interface GitCommits {
  head: { sha: string; ref?: string } | null;
  refs: { name: string; label: string; kind: 'branch' | 'remote'; sha: string }[];
  refsMore: boolean;
  refsState: 'listed' | 'unavailable';
  commits: {
    sha: string;
    parents: ParentLine[];
    lane: number;
    timestamp: string;
    author: string;
    subject: string;
    refs: string[];
    memory?: MemoryMark[];
  }[];
  more: boolean;
  width: number;
  filtered: boolean;
  truncated: boolean;
  skipped: number;
}

/** The body of `GET /git/commits/:sha` (`git-commit.schema.json`). */
interface GitCommit {
  sha: string;
  parents: string[];
  timestamp: string;
  author: string;
  committedAt: string;
  committer: string;
  message: string;
  messageTruncated: boolean;
  files: { path: string; label: string; status: string }[];
  filesMore: number | null;
  memory?: MemoryMark[];
}
import { directivesForRoleView, identityView } from '../identity/identity.js';
import { identityOf } from '../identity/snapshot-identity.js';
import { ARCHIVED_QUERY, BUG_FIELD, DONE_FIELD, TRACEABILITY_SCOPES } from '../presets/api.js';
import { ARCHIVED_STATES, LIMITS_SINCE } from '../presets/wingfoil.js';
import { DirectReadError } from '../reads/confine.js';
import { shortIdsOf, type ShortIds } from '../reads/short-id.js';
import { resolveStates } from '../reads/memory-yaml.js';
import { directiveKind, directivesInForce, overriddenBuiltIns, ProjectReads } from '../reads/project-reads.js';
import { listFiles, parseTreeStatus, readFileView, type StatusRows } from '../reads/files.js';
import {
  documentationIndex,
  documentationScope,
  nodeTreeFs,
  WorkingTreeError,
  type DocumentationScope,
  type FilesFs,
} from '../reads/working-tree.js';
import type { ElementEvents, ProjectSnapshot, SnapshotView } from '../snapshot/snapshot.js';
import { REPO_STATE_HEADER, repoStateHeader, type RepoState } from '../snapshot/state.js';
import { UNAVAILABLE_STATE, type Snapshots } from '../snapshot/snapshots.js';
import { stripUserinfo, type StateStore } from '../state/store.js';
import type { ProjectList } from '../projects/project-list.js';
import { envelope } from './app.js';
import { resolveElementId } from './element-address.js';
import { uiConfigBody } from '../ui-config/body.js';
import { elementRef, progressBody, traceabilityParts, type TraceabilityParts } from '../project-state/bodies.js';
import { currentElement, scopeType } from '../project-state/current.js';
import { elementTaxonomy } from '../project-state/element-taxonomy.js';
import { missingCategories } from '../project-state/missing.js';
import { naturalOrder } from '../project-state/order.js';
import type { UiCategory } from '../ui-config/types.js';
import {
  descriptorBody,
  directiveBody,
  directiveFrontmatterBody,
  dnaBody,
  frontmatterBody,
  historyBody,
  identityBody,
  matchBody,
  memoryEventBody,
  repositoryText,
  workflowsBody,
  toolTextSanitiser,
  type TextSanitiser,
} from './serialise.js';

/** Prefix of every route of this module. */
export const PROJECT_PATH = '/api/p/:pid';

/** What the routes need. */
export interface ProjectRoutesOptions {
  /** The project list: `:pid` → the project's folder. */
  store: StateStore;
  /** The snapshots of the open projects (the launcher's). */
  snapshots: Snapshots;
  /**
   * The project list, for `GET /api/projects/summary`'s order and availability (task-105 D105-3);
   * without it the summary route is not registered.
   */
  projects?: ProjectList;
  /** The read port of the Files routes (default: the local file system); the tests' seam (task-136). */
  treeFs?: FilesFs;
}

/** A read that failed in a way the API reports (spec-004 §5), with its HTTP status. */
interface Refusal {
  status: number;
  error: ApiError;
}

/** `file` of a direct read relative to the project: directive and `memory.yaml` paths are `.wingfoil/`'s. */
type ReadBase = '' | '.wingfoil/';

/**
 * The log fields of a {@link GitReadError}: the kind and the exit only — git's message may quote
 * configuration values and paths (review round 3 m1; task-101, task-105).
 */
function gitReadLog(error: GitReadError): {
  kind: 'git-read';
  ended: GitReadError['ended'];
  exitCode: GitReadError['exitCode'];
} {
  return { kind: 'git-read', ended: error.ended, exitCode: error.exitCode };
}

/**
 * The spec-004 §5 refusal of a read error, or `undefined` for an unexpected one. A
 * {@link DirectReadError} is logged as `{ kind, file }` only (its message quotes file values),
 * `outside` at warn level.
 */
function refusalOf(error: unknown, base: ReadBase, log: FastifyBaseLogger): Refusal | undefined {
  if (error instanceof CliError || error instanceof CliNotFoundError) {
    const { status, body } = cliErrorEnvelope(error);
    return { status, error: body.error };
  }
  if (error instanceof DirectReadError) {
    const file = `${base}${error.file}`;
    if (error.kind === 'outside') log.warn({ kind: error.kind, file }, 'direct read refused');
    else log.info({ kind: error.kind, file }, 'direct read failed');
    const reason = error.kind === 'outside' ? 'outside the project' : error.kind;
    // The page shows the file through the catalogue: a repository path, class (b) (task-072 D72-9).
    const shown = repositoryText(file);
    return {
      status: 502,
      error: {
        code: 'read-error',
        message: `Cannot read ${shown}: ${reason}`,
        detail: { file: shown, kind: error.kind },
      },
    };
  }
  if (error instanceof GitReadError) {
    // Logged as the repository check logs it (snapshots.ts); the body is the plain 500.
    log.error(gitReadLog(error), 'git read failed');
    return { status: 500, error: { code: 'internal', message: 'Internal error' } };
  }
  if (error instanceof WorkingTreeError) {
    if (error.kind === 'outside') log.warn({ kind: error.kind }, 'working-tree path refused');
    return { status: 404, error: { code: 'not-found', message: 'Not found', detail: { kind: error.kind } } };
  }
  return undefined;
}

/** The read, or its refusal; unexpected errors propagate (500 `internal`). */
async function settle<T>(
  read: Promise<T>,
  base: ReadBase,
  log: FastifyBaseLogger,
): Promise<{ ok: true; value: T } | { ok: false; refusal: Refusal }> {
  try {
    return { ok: true, value: await read };
  } catch (error) {
    const refusal = refusalOf(error, base, log);
    if (!refusal) throw error;
    return { ok: false, refusal };
  }
}

/** A refusal thrown through a handler, answered as its envelope. */
class Refused extends Error {
  constructor(readonly refusal: Refusal) {
    super(refusal.error.code);
  }
}

/** The value of a settled read, or throw its refusal. */
function valueOf<T>(settled: { ok: true; value: T } | { ok: false; refusal: Refusal }): T {
  if (!settled.ok) throw new Refused(settled.refusal);
  return settled.value;
}

const notFound = (): Refused => new Refused({ status: 404, error: { code: 'not-found', message: 'Not found' } });

/**
 * The label of the supported range in a `version-unsupported` reason: `<min> to <max>`, e.g.
 * `0.2.2 to 0.2.x` (decided by the user 2026-10-06).
 */
export function rangeLabel(): string {
  const { min, max } = supportedRange();
  return `${min} to ${max}`;
}

/** The team of the DNA, none when `dna show` failed (the identity then matches no member). */
function membersOf(dna: { ok: true; value: CliOutput<DnaShow> } | { ok: false }): DnaMember[] {
  return dna.ok ? dna.value.data.team.members : [];
}

/**
 * The descriptor inputs of a view (spec-003), or why there are none (an unreadable `memory.yaml`):
 * `describe(match, localChanges, events)` gives the descriptor of one element.
 */
type DescriptorInputs =
  | {
      ok: true;
      memoryYaml: MemoryYaml;
      describe(match: MemoryMatch, localChanges: boolean, events: ElementEvents): ActionDescriptor;
    }
  | { ok: false; refusal: Refusal };

/** The required fields of `type` and whether `frontmatter` lacks each (G-01.3). */
export function requiredFields(
  memoryYaml: MemoryYaml,
  type: string,
  frontmatter: Record<string, unknown>,
): RequiredField[] {
  return (memoryYaml.types[type]?.required ?? []).map((field) => {
    const value = frontmatter[field];
    const missing =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0);
    return { field, missing };
  });
}

/** The resolved states of `type` (spec-001 §4.1) for the panel's state machine; none for an undeclared type. */
function statesOf(memoryYaml: MemoryYaml, type: string): { states?: StateMachine } {
  const states = resolveStates(memoryYaml, type);
  return states ? { states } : {};
}

/** The reads of one request on one project. */
class ProjectRead {
  constructor(
    readonly entry: ProjectEntry,
    readonly root: string,
    readonly view: SnapshotView,
    readonly log: FastifyBaseLogger,
    private readonly store: StateStore,
    /** The sync status (spec-010 §3, task-033). */
    readonly sync: SyncStatus,
    readonly snapshot: ProjectSnapshot,
    /** The registry, to open an other copy (spec-013 §6). */
    readonly snapshots: Snapshots,
    /** An other copy (spec-013 §5): its descriptors offer no write verb, whatever route builds them. */
    private readonly otherCopy = false,
  ) {}

  /** The reads of an other copy of this project's repository (spec-013 §5): same project, its own snapshot. */
  onCopy(snapshot: ProjectSnapshot, view: SnapshotView): ProjectRead {
    return new ProjectRead(
      this.entry,
      snapshot.root,
      view,
      this.log,
      this.store,
      this.sync,
      snapshot,
      this.snapshots,
      true,
    );
  }

  /**
   * The rule of tool messages and commit texts for this project (class (a), `serialise.ts`): the
   * CLI adapter's sanitiser — the project's and the repository's folders, the CLI's package folder,
   * the home directory —, or the same without the CLI's folder when no CLI resolves. Once per request.
   */
  toolText(): Promise<TextSanitiser> {
    this.sanitiser ??= this.snapshot.cli().then(
      (cli) => toolTextSanitiser({ ...this.snapshot.localRoots, ...wingfoilRoot(cli.resolved.packageDir) }),
      () => toolTextSanitiser(this.snapshot.localRoots),
    );
    return this.sanitiser;
  }

  private sanitiser: Promise<TextSanitiser> | undefined;

  settle<T>(read: Promise<T>, base: ReadBase = ''): ReturnType<typeof settle<T>> {
    return settle(read, base, this.log);
  }

  /** The descriptor inputs, once per state. */
  descriptorInputs(): Promise<DescriptorInputs> {
    return this.view.derived('descriptor inputs', async (): Promise<DescriptorInputs> => {
      const types = await this.settle(this.view.memoryTypes(), '.wingfoil/');
      if (!types.ok) return types;
      const [dna, detected] = await Promise.all([this.settle(this.view.dna()), this.view.detected()]);
      const members = membersOf(dna);
      const memoryYaml = types.value;
      const enablement = {
        identified: identityOf(this.view, members).kind === 'member',
        version: { supported: detected.inRange, range: rangeLabel() },
        // Rule 4 of spec-003 §6 (REQ-STATE-04, task-033): the copy of this state.
        copy: descriptorCopy(this.view.state),
      };
      const none: ReadonlySet<string> = new Set();
      const holds = await this.holds();
      const occupancy = await this.occupancy(memoryYaml, detected);
      return {
        ok: true,
        memoryYaml,
        // Rule 3 of spec-003 §6 looks only at the element itself.
        describe: (match, localChanges, events) => {
          const described = describeElement(match, events.get(match.id) ?? [], {
            memoryYaml,
            members,
            enablement: { ...enablement, localChanges: localChanges ? new Set([match.id]) : none },
            ...(holds ? { holds } : {}),
            ...(occupancy ? { occupancy } : {}),
          });
          // spec-013 §5: an element of an other copy is read-only; no verb, in a list or a page.
          return this.otherCopy ? { ...described, verbs: [] } : described;
        },
      };
    });
  }

  /**
   * Rule 5's count (spec-003 §6; task-073 D73-3): the non-archived elements of `memory search` by
   * type and status — the search every route already reads, cached for the state, so no process is
   * added — only for a WingFoil version that enforces `limits` ({@link LIMITS_SINCE}) and a
   * `memory.yaml` where some machine declares one; otherwise `undefined` (no limit applies).
   */
  private async occupancy(
    memoryYaml: MemoryYaml,
    detected: DetectedVersion,
  ): Promise<((type: string, state: string) => number) | undefined> {
    const version = detected.version === null ? undefined : parseSemVer(detected.version);
    if (!version || compareSemVer(version, parseSemVer(LIMITS_SINCE)!) < 0) return undefined;
    const machines = [memoryYaml.defaults?.states, ...Object.values(memoryYaml.types).map((t) => t.states)];
    if (!machines.some((m) => m?.limits !== undefined)) return undefined;
    const counts = new Map<string, number>();
    for (const { match } of (await this.view.elements()).matches) {
      const key = `${match.type}\0${match.status}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return (type, state) => counts.get(`${type}\0${state}`) ?? 0;
  }

  /**
   * The held gates of this state (spec-005 §4a, spec-003 §3; task-069 D69-4): the `holds` of the
   * effective `ui.yaml` (an ignored or absent file holds nothing → `undefined`), and the reference
   * index (spec-012 §1) built only when one of them is `when-references-done`. Called once per state
   * from {@link descriptorInputs}, after `memory.yaml` was read, and by `/progress`'s pending gates
   * (task-059 D59-6).
   */
  async holds(): Promise<DescriptorHolds | undefined> {
    const table = (await this.view.uiConfig()).holds.value;
    if (table.size === 0) return undefined;
    const counted = [...table.values()].some((states) => [...states.values()].includes('when-references-done'));
    const index = counted ? await this.view.referenceIndex() : undefined;
    return {
      condition: (type, state) => table.get(type)?.get(state),
      referencingNotDone: (id) => index?.referencingNotDone(id) ?? 0,
    };
  }

  /**
   * The Memory events (spec-002 §3), or none and why: a failed or refused `git log` degrades the
   * actors, `rejection` and `since` of the descriptors only (review round 1, finding 5). Not kept
   * for the state: the next request reads again.
   */
  async events(): Promise<{ events: ElementEvents; error?: ApiError }> {
    try {
      return { events: await this.view.events() };
    } catch (error) {
      this.log.warn({ kind: (error as Error).name }, 'memory events unavailable');
      return { events: new Map(), error: { code: 'internal', message: 'Memory events unavailable' } };
    }
  }

  /**
   * spec-006 §2: the stored name and remote follow the project on every open — the DNA name (kept
   * when the DNA has none) and `origin` without credentials. Written only when one differs; no CLI
   * work happens inside the store's transaction, and on a warm cache no process starts. Best-effort:
   * a failed `origin` read or state write leaves the entry as it is and is logged by kind only.
   */
  async refreshEntry(name: string): Promise<void> {
    let remote: string;
    try {
      remote = stripUserinfo(await this.view.origin());
    } catch (error) {
      this.log.warn({ kind: (error as Error).name }, 'origin unreadable: project entry not refreshed');
      return;
    }
    if (name === this.entry.name && remote === this.entry.remote) return;
    try {
      await this.store.update(this.entry.id, { name, remote });
    } catch (error) {
      // Best-effort: a state that cannot be written (read-only folder, full disk) never fails the
      // header; the kind only (the message may quote paths).
      this.log.warn({ kind: (error as Error).name }, 'project entry not refreshed: state not written');
    }
  }

  /**
   * The current element of `progress.scope` as an `ElementRef` (spec-012 §2, §3; task-059 D59-2), once
   * per content key; `null` when no scope applies or no element is current. Rejects as
   * {@link SnapshotView.referenceIndex} does (a failed `memory search`, an unreadable `memory.yaml`).
   */
  currentRef(): Promise<ElementRef | null> {
    return this.view.contentDerived('current element', async () => {
      const ui = await this.view.uiConfig();
      if (scopeType(ui) === null) return null;
      const [index, memoryYaml, list, shortIds] = await Promise.all([
        this.view.referenceIndex(),
        this.view.memoryTypes(),
        this.view.elements(),
        this.shortIds(),
      ]);
      const current = currentElement(index, memoryYaml, ui);
      const match = current && list.matches.find((m) => m.match.id === current.id)?.match;
      return current && match ? elementRef(current, match, shortIds) : null;
    });
  }

  /** The short ids of this state's elements (spec-011 §1): none when `memory.yaml` is unreadable. */
  shortIds(): Promise<ShortIds> {
    // The direct read only (no CLI process), once per state: the resolution needs no descriptor.
    return this.view.derived('short ids', async () => {
      const types = await this.settle(this.view.memoryTypes(), '.wingfoil/');
      return shortIdsOf(types.ok ? types.value : undefined);
    });
  }

  /**
   * The element read's `:eid` resolved (spec-011 §3): its full id, or a 409 `ambiguous-id` or 404
   * `not-found` thrown. The archived lists are read only when no live element has `eid` as full id.
   */
  async resolve(eid: string): Promise<string> {
    const { view } = this;
    const resolution = await resolveElementId(eid, {
      live: async () => (await view.elements()).matches.map((m) => m.match),
      retired: async () => {
        const matches: MemoryMatch[] = [];
        for (const status of ARCHIVED_STATES)
          matches.push(...(await view.archivedElements(status)).matches.map((m) => m.match));
        return matches;
      },
      shortIds: await this.shortIds(),
    });
    if (resolution === undefined) throw notFound();
    if ('ambiguous' in resolution) {
      throw new Refused({
        status: 409,
        error: { code: 'ambiguous-id', message: 'Ambiguous id', detail: resolution.ambiguous },
      });
    }
    return resolution.id;
  }

  /** The non-archived `memory search` match of the full id `id` only (spec-013 §7: no short id, no archive). */
  async liveMatch(id: string): Promise<{ match: MemoryMatch; localChanges: boolean } | undefined> {
    return (await this.view.elements()).matches.find((m) => m.match.id === id);
  }

  /** The `memory search` match of `id`, then the archived ones; `undefined` when none. */
  async findMatch(id: string): Promise<{ match: MemoryMatch; localChanges: boolean } | undefined> {
    const found = (await this.view.elements()).matches.find((m) => m.match.id === id);
    if (found) return found;
    for (const status of ARCHIVED_STATES) {
      const archived = (await this.view.archivedElements(status)).matches.find((m) => m.match.id === id);
      if (archived) return archived;
    }
    return undefined;
  }

  /** The documentation scope: `paths.docs` minus the Memory directories (all of it when unknown). */
  documentationScope(): Promise<DocumentationScope> {
    return this.view.derived('documentation scope', async () => {
      const [paths, types] = await Promise.all([this.view.paths(), this.settle(this.view.memoryTypes(), '.wingfoil/')]);
      // Without memory.yaml the Memory directories are unknown: nothing is served (REQ-ARC-04).
      const memory = types.ok ? memoryDirectories(types.value) : ['.'];
      return documentationScope({
        docs: paths.data.docs ?? [],
        memoryDirectories: memory,
        governance: paths.data.governance ?? [],
      });
    });
  }
}

/** The CLI's package folder as a root of `redactLocalPaths`, when it has one. */
function wingfoilRoot(packageDir: string | undefined): { wingfoil?: string[] } {
  return packageDir === undefined ? {} : { wingfoil: [packageDir] };
}

/** `{ shortId }` of an element that has one, else nothing (the field is absent, spec-011 §5). */
function shortIdField(shortIds: ShortIds, element: { id: string; type: string }): { shortId?: string } {
  const shortId = shortIds(element);
  return shortId === undefined ? {} : { shortId };
}

/**
 * The `/elements` row of a match (`elements.schema.json` `definitions.row`; task-074 D74-6): its
 * title escaped, its short id, marker and descriptor (commit texts through `sanitise`); also the
 * element rows of `/traceability`.
 */
function listedRow(
  match: MemoryMatch,
  localChanges: boolean,
  shortIds: ShortIds,
  descriptor: ActionDescriptor | undefined,
  sanitise: TextSanitiser,
): ListedElement {
  return {
    ...matchBody(match),
    ...shortIdField(shortIds, match),
    localChanges,
    ...(descriptor ? { descriptor: descriptorBody(descriptor, sanitise) } : {}),
  };
}

/** The descriptor input of rule 4 (spec-003 §6) from a state's copy (spec-010 §1). */
function descriptorCopy(state: RepoState): CopyState {
  switch (state.copy) {
    case 'behind':
      return { state: 'behind', commits: state.behind };
    case 'diverged':
      return { state: 'diverged' };
    case 'detached':
      return { state: 'detached' };
    default:
      return { state: 'ok' };
  }
}

/** `GET /api/p/:pid`. */
async function header(read: ProjectRead): Promise<ProjectHeader> {
  const { view, entry } = read;
  const [detected, dna] = await Promise.all([view.detected(), read.settle(view.dna())]);
  const members = membersOf(dna);
  const ids = identityView(identityOf(view, members), entry.roleView);
  const range = supportedRange();
  const readOnly: ReadOnlyReason[] = [];
  if (ids.identity.kind !== 'member') readOnly.push({ code: 'not-in-team' });
  if (!detected.inRange) readOnly.push({ code: 'version-unsupported', range: rangeLabel() });
  const name = (dna.ok ? dna.value.data.project?.name : undefined) ?? entry.name;
  await read.refreshEntry(name);
  return {
    id: entry.id,
    // The project's name and the identity's names and email: class (b) (task-072 D72-3, D72-4),
    // after the identity was matched and the stored name refreshed on the raw values.
    name: repositoryText(name),
    wingfoil: wingfoilOf(detected),
    capabilities: evaluateCapabilities(detected, range),
    ...ids,
    identity: identityBody(ids.identity),
    readOnly,
    repository: repositoryStatus(view.state, read.sync.of(entry.id, view.state.copy)),
    // spec-001 §6, spec-010 §7 (RP-25).
    conditions: view.state.remotes.length > 0 ? ['has-remote'] : [],
    ...(dna.ok ? {} : { dnaError: dna.refusal.error }),
  };
}

/**
 * `GET /api/p/:pid` on a repository git cannot read (task-101, spec-004 erratum of 2026-12-10,
 * ruling N-086): no identity is read or guessed — `no-identity`, no role view —, read-only
 * `not-in-team` and `repository-unavailable` (and `version-unsupported` when it applies), no
 * repository status and no condition; the name, version, capabilities and `dnaError` from the
 * project's own CLI, which reads no git. The stored entry is not refreshed (its `origin` is git's).
 */
async function unavailableHeader(
  entry: ProjectEntry,
  cli: WingfoilCli,
  versions: VersionCache,
  log: FastifyBaseLogger,
): Promise<UnavailableProjectHeader> {
  const reads = new ProjectReads({ root: entry.path, cli });
  const [detected, dna] = await Promise.all([versions.detect(cli), settle(reads.dna(), '', log)]);
  const ids = identityView({ kind: 'no-identity' }, entry.roleView);
  const readOnly: ReadOnlyReason[] = [{ code: 'not-in-team' }, { code: 'repository-unavailable' }];
  if (!detected.inRange) readOnly.push({ code: 'version-unsupported', range: rangeLabel() });
  const name = (dna.ok ? dna.value.data.project?.name : undefined) ?? entry.name;
  return {
    id: entry.id,
    name: repositoryText(name),
    wingfoil: wingfoilOf(detected),
    capabilities: evaluateCapabilities(detected, supportedRange()),
    ...ids,
    identity: identityBody(ids.identity),
    readOnly,
    repository: null,
    conditions: [],
    ...(dna.ok ? {} : { dnaError: dna.refusal.error }),
  };
}

/**
 * The header's version. Its `text` is the printed `--version` text as `detectVersion` passes it on:
 * through the adapter's sanitiser (review rounds 1 n1, 2 n7 — bounded, the project and CLI folders
 * redacted, control and bidi characters as visible escapes).
 */
function wingfoilOf(detected: DetectedVersion): ProjectHeader['wingfoil'] {
  const { text, version, state, inRange, source } = detected;
  return { text, version, state, inRange, source };
}

/** One `/config` section, its data through `body` (task-072 D72-2: the DNA and the workflows). */
function section<T>(
  settled: { ok: true; value: CliOutput<T> } | { ok: false; refusal: Refusal },
  body: (data: T) => T = (data) => data,
): ConfigSection<T> {
  if (!settled.ok) return { error: settled.refusal.error };
  const { warnings } = settled.value;
  const data = body(settled.value.data);
  return warnings.length > 0 ? { data, warnings } : { data };
}

/** `GET /api/p/:pid/config`. */
async function config(read: ProjectRead): Promise<ProjectConfig> {
  const { view } = read;
  const [dna, paths, workflows, types, ui] = await Promise.all([
    read.settle(view.dna()),
    read.settle(view.paths()),
    read.settle(view.workflows()),
    read.settle(view.memoryTypes(), '.wingfoil/'),
    // The effective ui.yaml (spec-012 §2, task-068): it needs memory.yaml, so it settles as the
    // types do; a refusal adds no section (the types carry the error).
    read.settle(view.uiConfig(), '.wingfoil/'),
  ]);
  const resolved = (yaml: MemoryYaml): MemoryYaml => ({
    ...yaml,
    types: Object.fromEntries(
      Object.entries(yaml.types).map(([name, def]) => [name, { ...def, states: resolveStates(yaml, name)! }]),
    ),
  });
  return {
    dna: section(dna, dnaBody),
    paths: section(paths),
    workflows: section(workflows, workflowsBody),
    types: types.ok ? { data: resolved(types.value) } : { error: types.refusal.error },
    ...(ui.ok ? { ui: uiConfigBody(ui.value, await currentOrNull(read)) } : {}),
  };
}

/**
 * `/config`'s `scope.current` (task-059 D59-2, Q6): the derived element, `null` when the reads it
 * needs fail — the other sections report those failures; `/progress` answers them.
 */
async function currentOrNull(read: ProjectRead): Promise<ElementRef | null> {
  const settled = await read.settle(read.currentRef(), '.wingfoil/');
  return settled.ok ? settled.value : null;
}

/**
 * The missing-reference flag of a state (spec-012 §5, task-059 D59-7): `requires` from the
 * effective `ui.yaml`; the reference index built only when it names a type (`shown`). Once per
 * content key.
 */
function missingOf(
  read: ProjectRead,
): Promise<{ references: MissingReferences; categories: ReadonlyMap<string, readonly UiCategory[]> }> {
  return read.view.contentDerived('missing references', async () => {
    const requires = (await read.view.uiConfig()).requires.value;
    if (requires.size === 0) return { references: { shown: false, unreadable: [], capped: [] }, categories: new Map() };
    const index = await read.view.referenceIndex();
    return {
      references: { shown: true, unreadable: naturalOrder(index.unreadable), capped: naturalOrder(index.capped) },
      categories: missingCategories(index, requires),
    };
  });
}

/** `GET /api/p/:pid/elements[?archived=true]`. */
async function elements(read: ProjectRead, archived: boolean, target: Target): Promise<ElementList> {
  const { view } = read;
  const list = await view.elements();
  const matches = [...list.matches];
  const lists: WarningParts[] = [list.warningParts];
  if (archived) {
    for (const status of ARCHIVED_STATES) {
      const more = await view.archivedElements(status);
      matches.push(...more.matches);
      // The archived searches' warnings too — a dropped archived match included (task-070 D70-4).
      lists.push(more.warningParts);
    }
  }
  // Each text once (every search repeats the CLI's own warnings; the page keys the notice's rows by
  // text, review round 1 F4), under one cap and one count line (F2), the repeated stderr's cut counted
  // once (round 2 R2-F1).
  const warnings = mergeToolLines(lists);
  const inputs = await read.descriptorInputs();
  const events = inputs.ok ? await read.events() : undefined;
  const shortIds = await read.shortIds();
  const sanitise = await read.toolText();
  // spec-012 §5: only with a readable memory.yaml (the effective ui.yaml needs it); the listed
  // elements only — the archived ones are not indexed (TQ-3).
  const missing = inputs.ok ? await missingOf(read) : undefined;
  const live = new Set(list.matches.map((m) => m.match.path));
  const listed: ListedElement[] = matches.map(({ match, localChanges }) => {
    const categories = live.has(match.path) ? missing?.categories.get(match.id) : undefined;
    const descriptor = inputs.ok && events ? inputs.describe(match, localChanges, events.events) : undefined;
    return {
      ...listedRow(match, localChanges, shortIds, descriptor, sanitise),
      ...(categories ? { missingCategories: [...categories] } : {}),
      ...branchOf(target, match.path),
    };
  });
  return {
    ...(target.copy ? { copy: target.copy, readOnly: true as const } : {}),
    elements: listed,
    warnings,
    ...(list.message !== undefined ? { message: list.message } : {}),
    ...(inputs.ok ? {} : { typesError: inputs.refusal.error }),
    ...(missing ? { missingReferences: missing.references } : {}),
    ...(events?.error ? { eventsError: events.error } : {}),
  };
}

/**
 * The element read's `taxonomy` (task-111 D111-2): only with a used `ui.yaml`; `undefined` too when
 * the reads it needs fail, so that the element is still served.
 */
async function taxonomyOf(
  read: ProjectRead,
  match: MemoryMatch,
  frontmatter: Readonly<Record<string, unknown>>,
): Promise<ElementDetail['taxonomy']> {
  const compute = async (): Promise<ElementDetail['taxonomy']> => {
    const ui = await read.view.uiConfig();
    if (ui.status.source !== 'file') return undefined;
    const [index, missing] = await Promise.all([read.view.referenceIndex(), missingOf(read)]);
    // An archived element is not indexed, whatever a live element of the same id holds.
    const found = index.get(match.id);
    const entry = found?.path === match.path ? found : undefined;
    return elementTaxonomy({
      frontmatter,
      category: ui.categories.value.get(match.type) ?? undefined,
      entry,
      missing: entry ? missing.categories.get(match.id) : undefined,
    });
  };
  const settled = await read.settle(compute(), '.wingfoil/');
  return settled.ok ? settled.value : undefined;
}

/** `GET /api/p/:pid/elements/:eid`: `:eid` a full id or a short id (spec-011 §3). */
async function element(read: ProjectRead, eid: string, target: Target): Promise<ElementDetail> {
  const id = await read.resolve(eid);
  const found = valueOf(await read.settle(read.view.element(id)));
  if (!found) throw notFound();
  const inputs = await read.descriptorInputs();
  const events = inputs.ok ? await read.events() : undefined;
  const { match, content, localChanges } = found;
  const sanitise = await read.toolText();
  const taxonomy = inputs.ok ? await taxonomyOf(read, match, content.frontmatter) : undefined;
  return {
    element: { ...matchBody(match), ...shortIdField(await read.shortIds(), match), localChanges },
    // Document content (class (d), spec-004 §5): as written — but the reject's reason WingFoil
    // writes into it, which is commit text (class (a), review round 1).
    frontmatter: frontmatterBody(content.frontmatter, sanitise),
    body: content.body,
    ...(inputs.ok && events
      ? {
          descriptor: descriptorBody(inputs.describe(match, localChanges, events.events), sanitise),
          required: requiredFields(inputs.memoryYaml, match.type, content.frontmatter),
          ...statesOf(inputs.memoryYaml, match.type),
          ...(events.error ? { eventsError: events.error } : {}),
        }
      : {}),
    ...(taxonomy ? { taxonomy } : {}),
    ...(target.copy ? { copy: target.copy, readOnly: true as const } : {}),
    ...branchOf(target, match.path),
  };
}

/**
 * `GET /api/p/:pid/directives`: one entry per directive id, the one in force (task-047 D47-1,
 * bug-025), and the overridden built-ins (task-114 D114-2), in the CLI's order; `mine` on the
 * entries in force only.
 */
async function directives(read: ProjectRead): Promise<DirectiveList> {
  const { view, entry } = read;
  const [list, dna] = await Promise.all([view.directives(), read.settle(view.dna())]);
  const { roleView } = identityView(identityOf(view, membersOf(dna)), entry.roleView);
  const inForce = directivesInForce(list.data);
  const mine = new Set(directivesForRoleView(inForce, roleView));
  const kept = new Set(inForce);
  const overridden = new Set(overriddenBuiltIns(list.data));
  return {
    // `mine` on the raw entries; their name and title written as class (b) (task-072 D72-5).
    entries: list.data.entries
      .filter((e) => kept.has(e) || overridden.has(e))
      .map((e) => ({ ...directiveBody(e), kind: directiveKind(e), overridden: overridden.has(e), mine: mine.has(e) })),
    warnings: list.data.warnings,
  };
}

/** `GET /api/p/:pid/directives/:did[?overridden=true]`. */
async function directive(read: ProjectRead, id: string, overridden: boolean): Promise<DirectiveDetail> {
  const found = valueOf(await read.settle(read.view.directive(id, overridden), '.wingfoil/'));
  if (!found) throw notFound();
  // The name and title (the page's heading) as class (b); the rest as written (task-072 D72-5).
  return {
    entry: { ...directiveBody(found.entry), kind: directiveKind(found.entry), overridden },
    frontmatter: directiveFrontmatterBody(found.content.frontmatter),
    body: found.content.body,
  };
}

/** `GET /api/p/:pid/docs`. */
async function docs(read: ProjectRead): Promise<DocumentationIndex> {
  // Walked per request, not kept for the state: a git-ignored document does not move the state.
  const scope = await read.documentationScope();
  const paths = await read.view.paths();
  // A document's path is the address the page links to; what it shows is its label (task-072 D72-6).
  const documents = await documentationIndex(read.root, scope);
  return {
    roots: paths.data.docs ?? [],
    documents: documents.map(({ path }) => ({ path, label: repositoryText(path) })),
  };
}

const invalidRequest = (): Refused =>
  new Refused({ status: 400, error: { code: 'invalid-request', message: 'Invalid request' } });

/**
 * A failed Memory event read as spec-004 §5 `internal` (D31-3): logged by kind only, never a
 * partial answer; an unreadable `memory.yaml` stays its own `read-error`.
 */
async function eventsOrRefuse<T>(read: Promise<T>, log: FastifyBaseLogger): Promise<T> {
  try {
    return await read;
  } catch (error) {
    if (error instanceof DirectReadError) throw error;
    log.warn({ kind: (error as Error).name }, 'memory events unavailable');
    throw new Refused({ status: 500, error: { code: 'internal', message: 'Internal error' } });
  }
}

/**
 * The rows `/today` places, once per state: every role view, the summary and the palette's actions
 * place the same rows, described on the texts as read (the email match, D56-4).
 */
function todayRowsOf(
  view: SnapshotView,
  inputs: Extract<DescriptorInputs, { ok: true }>,
  events: ElementEvents,
): Promise<TodayRow[]> {
  const shortIds = shortIdsOf(inputs.memoryYaml);
  return view.derived('today rows', async () =>
    (await view.elements()).matches.map(({ match, localChanges }): TodayRow => ({
      element: {
        id: match.id,
        ...shortIdField(shortIds, match),
        type: match.type,
        title: match.title,
        status: match.status,
        localChanges,
      },
      descriptor: inputs.describe(match, localChanges, events),
    })),
  );
}

/**
 * `GET /api/p/:pid/today?view=` (spec-003 §5, spec-004 §3). `view` must be one of the member's
 * role views (an unidentified user has none), else 400 `invalid-request`, checked after the DNA
 * read and before the other reads; absent → the remembered role view. No partial Today (D31-3):
 * a failed `dna show` or `memory search` answers the CLI's refusal, an unreadable `memory.yaml`
 * `read-error`, a failed Memory event read `internal`.
 */
async function todayOf(read: ProjectRead, query: Record<string, unknown>): Promise<Today> {
  const { view, entry } = read;
  const requested = query['view'];
  if (requested !== undefined && typeof requested !== 'string') throw invalidRequest();
  const dna = valueOf(await read.settle(view.dna()));
  const ids = identityView(identityOf(view, dna.data.team.members), entry.roleView);
  if (requested !== undefined && !ids.roleViews.includes(requested)) throw invalidRequest();
  const inputs = await read.descriptorInputs();
  if (!inputs.ok) throw new Refused(inputs.refusal);
  const events = await eventsOrRefuse(view.events(), read.log);
  // Once per state: every role view and the summary place the same rows, described on the texts as
  // read (the email match, D56-4).
  const described = await todayRowsOf(view, inputs, events);
  // The texts written per request, with this request's roots (review round 1: a memo built while the
  // CLI did not resolve would keep roots without its folder until the state changes).
  const sanitise = await read.toolText();
  const rows = described.map(({ element, descriptor }) => ({
    element: { ...element, title: repositoryText(element.title) },
    descriptor: descriptorBody(descriptor, sanitise),
  }));
  return today(rows, ids.identity, requested ?? ids.roleView);
}

/**
 * `GET /api/p/:pid/progress` (spec-012 §3, task-059): no query parameter (any → 400
 * `invalid-request`, after the project lookup); an unreadable `memory.yaml` → 502 `read-error`, a
 * failed `memory search` → its CLI envelope, never partial figures. Neither the DNA nor the Memory
 * events are read: their failure does not fail it. The body once per content key (D59-9).
 */
async function progressOf(read: ProjectRead, query: Record<string, unknown>): Promise<Progress> {
  if (Object.keys(query).length > 0) throw invalidRequest();
  const { view } = read;
  // The refusals in spec-012 §10's order: `memory.yaml` (502), then `memory search` (its envelope).
  valueOf(await read.settle(view.memoryTypes(), '.wingfoil/'));
  valueOf(await read.settle(view.uiConfig(), '.wingfoil/'));
  valueOf(await read.settle(view.elements()));
  return valueOf(
    await read.settle(
      view.contentDerived('progress body', async () => {
        const [index, memoryYaml, ui, list, holds, detected, shortIds] = await Promise.all([
          view.referenceIndex(),
          view.memoryTypes(),
          view.uiConfig(),
          view.elements(),
          read.holds(),
          view.detected(),
          read.shortIds(),
        ]);
        const matches = new Map(list.matches.map((m) => [m.match.id, m.match]));
        return progressBody({
          index,
          ui,
          current: currentElement(index, memoryYaml, ui),
          held: (e) => heldOf(e.id, e.type, e.status, e.kind, holds) !== undefined,
          match: (id) => matches.get(id)!,
          shortIds,
          phaseReason: phaseReasonOf(detected),
        });
      }),
      '.wingfoil/',
    ),
  );
}

/** The bounds of the palette's index (spec-016 §2). */
const PALETTE_TITLE_POINTS = 200;
const PALETTE_FIELD_UNITS = 256;
const PALETTE_ELEMENTS = 5_000;
const PALETTE_ACTIONS = 500;
const PALETTE_BYTES = 4 * 1024 * 1024;
/** The body's own keys and braces, kept out of the rows' budget. */
const PALETTE_ENVELOPE_BYTES = 256;

/** A title cut to 200 code points (`…` after a cut), then written as a repository text (spec-016 §2). */
function paletteTitle(title: string): string {
  if (title.length <= PALETTE_TITLE_POINTS) return repositoryText(title);
  const points = Array.from(title);
  return repositoryText(
    points.length > PALETTE_TITLE_POINTS ? `${points.slice(0, PALETTE_TITLE_POINTS).join('')}…` : title,
  );
}

/** Whether a row's id, short id, type or state exceeds the field bound (spec-016 §2). */
function paletteFieldTooLong(row: PaletteEntry): boolean {
  return [row.id, row.shortId ?? '', row.type, row.status].some((f) => f.length > PALETTE_FIELD_UNITS);
}

/** The rows of `all` that fit `cap` rows and the shared byte budget, and how many did not. */
function paletteTake<T extends PaletteEntry>(
  all: readonly T[],
  cap: number,
  budget: { bytes: number },
): { out: T[]; more: number } {
  const out: T[] = [];
  let more = 0;
  for (const row of all) {
    const size = Buffer.byteLength(JSON.stringify(row)) + 1;
    if (out.length >= cap || size > budget.bytes) {
      // The first row past the byte cap ends the list.
      if (out.length < cap) budget.bytes = 0;
      more += 1;
    } else {
      budget.bytes -= size;
      out.push(row);
    }
  }
  return { out, more };
}

/**
 * `GET /api/p/:pid/palette` (spec-016, task-134): no query parameter (any → 400 `invalid-request`,
 * after the project lookup); a refusal of the elements answers as `/elements` does. The actions are
 * the rows of Requires you in the remembered role view; where they cannot be read they are empty
 * and `actionsState` says why, never an error. The body once per state and role view.
 */
async function paletteOf(read: ProjectRead, query: Record<string, unknown>): Promise<PaletteResponse> {
  if (Object.keys(query).length > 0) throw invalidRequest();
  const { view, entry } = read;
  const list = valueOf(await read.settle(view.elements()));
  const shortIds = await read.shortIds();
  let actionsState: PaletteResponse['actionsState'] = 'unavailable';
  let rows: PaletteAction[] = [];
  let key = '';
  try {
    const dna = await read.settle(view.dna());
    const inputs = dna.ok ? await read.descriptorInputs() : undefined;
    if (dna.ok && inputs?.ok) {
      const ids = identityView(identityOf(view, dna.value.data.team.members), entry.roleView);
      const events = await view.events();
      const placed = today(await todayRowsOf(view, inputs, events), ids.identity, ids.roleView);
      actionsState = placed.requiresYou === null ? 'not-in-team' : 'shown';
      rows = (placed.requiresYou ?? []).map(({ element: { localChanges: _local, ...element }, action }) => ({
        ...element,
        action,
      }));
      key = `${actionsState}\0${ids.identity.kind === 'member' ? ids.identity.email : ''}\0${ids.roleView ?? ''}`;
    }
  } catch (error) {
    read.log.warn({ kind: (error as Error).name }, 'palette actions unavailable');
    actionsState = 'unavailable';
    rows = [];
  }
  const build = (): PaletteResponse => {
    const fits = (r: PaletteEntry): boolean => !paletteFieldTooLong(r);
    const entries: PaletteEntry[] = list.matches.map(({ match }) => ({
      id: match.id,
      ...shortIdField(shortIds, match),
      title: match.title,
      type: match.type,
      status: match.status,
    }));
    const keptActions = rows.filter(fits);
    const keptEntries = entries.filter(fits);
    const budget = { bytes: PALETTE_BYTES - PALETTE_ENVELOPE_BYTES };
    const a = paletteTake(
      keptActions.map((r) => ({ ...r, title: paletteTitle(r.title) })),
      PALETTE_ACTIONS,
      budget,
    );
    const e = paletteTake(
      keptEntries.map((r) => ({ ...r, title: paletteTitle(r.title) })),
      PALETTE_ELEMENTS,
      budget,
    );
    return {
      elements: e.out,
      elementsMore: entries.length - keptEntries.length + e.more,
      actions: a.out,
      actionsState,
      actionsMore: rows.length - keptActions.length + a.more,
    };
  };
  // Once per state and what the actions depend on; an unreadable actions part is not memoised.
  return actionsState === 'unavailable' ? build() : view.derived(`palette body\0${key}`, async () => build());
}

/** The capability whose reason the phase figures carry (spec-012 §3, `contracts/capabilities.json`). */
const WORKFLOW_POSITION = 'workflow-position';

/** The reason of the capability `workflow-position`, as the project header gives it (spec-012 §3, §4). */
function phaseReasonOf(detected: DetectedVersion): ApiCapabilityReason {
  const capability = evaluateCapabilities(detected, supportedRange()).capabilities.find(
    (c) => c.id === WORKFLOW_POSITION,
  );
  // `via: null` in v0.3: the capability is always read-only, with a reason (spec-001 §6).
  return capability?.reason ?? { code: 'not-in-release' };
}

/** The structural part of a `/traceability` answer (task-074 D74-5), with the raw descriptors of its elements. */
interface TraceabilityBuilt {
  parts: TraceabilityParts;
  rows: ReadonlyMap<string, { match: MemoryMatch; localChanges: boolean; descriptor: ActionDescriptor }>;
}

/**
 * `GET /api/p/:pid/traceability?scope=` (spec-012 §4, task-074): `scope` `current` (default) or
 * `project`, any other value or parameter → 400 `invalid-request`, checked here after the project
 * lookup (a Fastify query schema would answer before the 404, D74-3); then the refusals of
 * `/progress` in spec-012 §10's order, never a partial body. The structural part — rows, figures,
 * missing, the named elements and their raw descriptors — once per full key and scope (the
 * descriptors read the copy, rule 4), and only when the Memory events were read: with
 * `eventsError` it is computed for this request alone (D74-5). The descriptor texts and the titles
 * are written per request.
 */
async function traceabilityOf(read: ProjectRead, query: Record<string, unknown>): Promise<Traceability> {
  const scope = query['scope'];
  const scopes: readonly unknown[] = TRACEABILITY_SCOPES;
  if (Object.keys(query).some((k) => k !== 'scope') || (scope !== undefined && !scopes.includes(scope)))
    throw invalidRequest();
  const asked = (scope ?? TRACEABILITY_SCOPES[0]) as TraceabilityScope;
  const { view } = read;
  valueOf(await read.settle(view.memoryTypes(), '.wingfoil/'));
  valueOf(await read.settle(view.uiConfig(), '.wingfoil/'));
  valueOf(await read.settle(view.elements()));
  const inputs = await read.descriptorInputs();
  if (!inputs.ok) throw new Refused(inputs.refusal);
  const events = await read.events();
  const compute = async (): Promise<TraceabilityBuilt> => {
    const [index, memoryYaml, ui, list, detected, shortIds, missing] = await Promise.all([
      view.referenceIndex(),
      view.memoryTypes(),
      view.uiConfig(),
      view.elements(),
      view.detected(),
      read.shortIds(),
      missingOf(read),
    ]);
    const matches = new Map(list.matches.map((m) => [m.match.id, m]));
    const parts = traceabilityParts({
      index,
      ui,
      current: currentElement(index, memoryYaml, ui),
      asked,
      missing: missing.categories,
      match: (id) => matches.get(id)!.match,
      shortIds,
      phaseReason: phaseReasonOf(detected),
    });
    const rows = new Map(
      parts.elements.map(({ id }) => {
        const { match, localChanges } = matches.get(id)!;
        return [id, { match, localChanges, descriptor: inputs.describe(match, localChanges, events.events) }];
      }),
    );
    return { parts, rows };
  };
  const built = valueOf(
    await read.settle(events.error ? compute() : view.derived(`traceability\0${asked}`, compute), '.wingfoil/'),
  );
  const [shortIds, sanitise] = await Promise.all([read.shortIds(), read.toolText()]);
  return {
    ...built.parts.body,
    elements: built.parts.elements.map(({ id, finished, inScope, [BUG_FIELD]: defect }) => {
      const { match, localChanges, descriptor } = built.rows.get(id)!;
      const row = listedRow(match, localChanges, shortIds, descriptor, sanitise);
      return { ...row, [DONE_FIELD]: finished, inScope, [BUG_FIELD]: defect };
    }),
    ...(events.error ? { eventsError: events.error } : {}),
  };
}

/** A `limit` of spec-004 §3: an integer from 1 to {@link MEMORY_EVENTS_MAX_LIMIT} (D31-2). */
const LIMIT = /^[1-9][0-9]*$/;

/**
 * `GET /api/p/:pid/events/memory?before=&limit=` (spec-004 §3, D31-1, D31-2): the events of the
 * cached project-wide parse (spec-002 §3), newest first; an invalid `limit` or a `before` that is
 * not an event's sha → 400 `invalid-request`.
 */
async function memoryEventsOf(read: ProjectRead, query: Record<string, unknown>): Promise<MemoryEventsPage> {
  const { before, limit } = query;
  if (before !== undefined && typeof before !== 'string') throw invalidRequest();
  if (
    limit !== undefined &&
    (typeof limit !== 'string' || !LIMIT.test(limit) || Number(limit) > MEMORY_EVENTS_MAX_LIMIT)
  ) {
    throw invalidRequest();
  }
  // An unreadable `memory.yaml` is its `read-error` (the Memory directories come from it).
  valueOf(await read.settle(read.view.memoryTypes(), '.wingfoil/'));
  const log = await eventsOrRefuse(read.view.eventLog(), read.log);
  const page = memoryEventsPage(log, {
    ...(before !== undefined ? { before } : {}),
    ...(limit !== undefined ? { limit: Number(limit) } : {}),
  });
  if (!page) throw invalidRequest();
  const sanitise = await read.toolText();
  return { ...page, events: page.events.map((e) => memoryEventBody(e, sanitise)) };
}

/** The parameters of `GET /timeline/days` (spec-015 §2); any other one is refused. */
const TIMELINE_PARAMETERS = Object.keys({ from: 0, to: 0, offset: 0 });

/**
 * `GET /api/p/:pid/timeline/days?from=&to=&offset=` (spec-015 §2, task-138): the Memory events of
 * the cached parse per local day of the server's zone; no git process after the parse. A malformed
 * query → 400 `invalid-request`; an unreadable `memory.yaml` or a failed parse answer as
 * `/events/memory` does.
 */
async function timelineDaysOf(read: ProjectRead, query: Record<string, unknown>): Promise<TimelineDays> {
  if (Object.keys(query).some((key) => !TIMELINE_PARAMETERS.includes(key))) throw invalidRequest();
  const { from, to, offset } = query;
  for (const value of [from, to, offset]) if (value !== undefined && typeof value !== 'string') throw invalidRequest();
  if (offset !== undefined && !/^(?:0|[1-9][0-9]{0,8})$/.test(offset as string)) throw invalidRequest();
  valueOf(await read.settle(read.view.memoryTypes(), '.wingfoil/'));
  const log = await eventsOrRefuse(read.view.memoryLog(), read.log);
  const sanitise = await read.toolText();
  try {
    const days = timelineDays(
      log,
      {
        ...(from !== undefined ? { from: from as string } : {}),
        ...(to !== undefined ? { to: to as string } : {}),
        ...(offset !== undefined ? { offset: Number(offset) } : {}),
      },
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    return {
      ...days,
      days: days.days.map((d) => ({ ...d, events: d.events.map((e) => memoryEventBody(e, sanitise)) })),
    };
  } catch (error) {
    if (error instanceof TimelineRequestError) throw invalidRequest();
    throw error;
  }
}

/** The parameters of `GET /git/commits` (spec-015 §4.4); any other one is refused. */
const GIT_COMMITS_PARAMETERS = Object.keys({ branch: 0, author: 0, memory: 0, offset: 0, limit: 0 });

/** A ref or path name as one line of display text: unsafe characters, newlines and tabs escaped visibly. */
const nameLabel = (name: string): string => repositoryText(name).replace(/\n/g, '\\n').replace(/\t/g, '\\t');

/** The Memory marks of the parse by commit, as a body: the states are shown text (class (b)). */
function memoryMarksBody(marks: readonly MemoryMark[] | undefined): { memory?: MemoryMark[] } {
  if (marks === undefined || marks.length === 0) return {};
  return {
    memory: marks.map((m) => ({
      ...m,
      from: m.from === null ? null : repositoryText(m.from),
      to: m.to === null ? null : repositoryText(m.to),
    })),
  };
}

/** The Memory marks of the default copy's parse; none (logged by kind) when it cannot be read. */
async function marksOfRead(read: ProjectRead): Promise<Map<string, MemoryMark[]>> {
  try {
    return marksOf(await read.view.memoryLog());
  } catch (error) {
    read.log.warn({ kind: (error as Error).name }, 'git tree: Memory commits unavailable');
    return new Map();
  }
}

/** A failed git read of the git tree as 500 `internal`, logged by kind only. */
async function treeOrRefuse<T>(read: Promise<T>, log: FastifyBaseLogger): Promise<T> {
  try {
    return await read;
  } catch (error) {
    if (error instanceof Refused) throw error;
    log.warn({ kind: (error as Error).name }, 'git tree unavailable');
    throw new Refused({ status: 500, error: { code: 'internal', message: 'Internal error' } });
  }
}

/**
 * `GET /api/p/:pid/git/commits?branch=&author=&memory=&offset=&limit=` (spec-015 §4, task-140): the
 * walk with its lanes, filtered and paged; `branch` only ever an entry of the ref listing.
 */
async function gitCommitsOf(read: ProjectRead, query: Record<string, unknown>): Promise<GitCommits> {
  if (Object.keys(query).some((key) => !GIT_COMMITS_PARAMETERS.includes(key))) throw invalidRequest();
  const { branch, author, memory, offset, limit } = query;
  for (const value of [branch, author, memory, offset, limit]) {
    if (value !== undefined && typeof value !== 'string') throw invalidRequest();
  }
  if (memory !== undefined && memory !== 'true') throw invalidRequest();
  if (offset !== undefined && !/^(?:0|[1-9][0-9]{0,3})$/.test(offset as string)) throw invalidRequest();
  if (limit !== undefined && !/^[1-9][0-9]{0,2}$/.test(limit as string)) throw invalidRequest();
  const from = offset === undefined ? 0 : Number(offset);
  const size = limit === undefined ? 200 : Number(limit);
  if (from > 4999 || size > 500) throw invalidRequest();

  const git = read.snapshot.git;
  const listing = await treeOrRefuse(listRefs(git), read.log);
  let picked: RefEntry | undefined;
  if (branch !== undefined) {
    picked = listing.refs.find((r) => r.name === branch);
    if (picked === undefined) throw refuse(404, 'not-found', 'Not found', { kind: 'unknown-ref' });
  }
  const sanitise = await read.toolText();
  const walk = await treeOrRefuse(walkOf(read.snapshot, git, listing, picked), read.log);
  const marks = listing.head === null ? new Map<string, MemoryMark[]>() : await marksOfRead(read);
  const email = typeof author === 'string' ? author.toLowerCase() : undefined;
  const filtered = email !== undefined || memory === 'true';
  const shown = walk.rows.filter((r) => {
    if (memory === 'true' && !marks.has(r.sha)) return false;
    if (email !== undefined) {
      const m = /<([^<>]*)>$/.exec(r.author);
      if ((m?.[1] ?? '').toLowerCase() !== email) return false;
    }
    return true;
  });
  const names = new Map<string, string[]>();
  for (const r of listing.refs) names.set(r.sha, [...(names.get(r.sha) ?? []), r.name]);
  const page = shown.slice(from, from + size);
  return {
    head: listing.head,
    refs: listing.refs.map((r) => ({
      name: r.name,
      label: nameLabel(r.name.replace(/^refs\/(?:heads|remotes)\//, '')),
      kind: r.kind,
      sha: r.sha,
    })),
    refsMore: listing.refsMore,
    refsState: listing.state === 'unavailable' ? 'unavailable' : 'listed',
    commits: page.map((r) => ({
      sha: r.sha,
      parents: r.parentLines,
      lane: r.lane,
      timestamp: r.timestamp,
      author: sanitise(r.author),
      subject: sanitise(r.subject),
      refs: names.get(r.sha) ?? [],
      ...memoryMarksBody(marks.get(r.sha)),
    })),
    more: from + size < shown.length,
    width: walk.width,
    filtered,
    truncated: walk.truncated,
    skipped: walk.skipped,
  };
}

/** `GET /api/p/:pid/git/commits/:sha` (spec-015 §5, task-140): one commit, its files against its first parent. */
async function gitCommitOf(read: ProjectRead, sha: string, query: Record<string, unknown>): Promise<GitCommit> {
  if (Object.keys(query).length > 0 || !isSha(sha)) throw invalidRequest();
  const git = read.snapshot.git;
  const record = await treeOrRefuse(readCommit(git, sha), read.log);
  if (record === undefined) throw refuse(404, 'not-found', 'Not found', { kind: 'unknown-commit' });
  const { files, more } = await treeOrRefuse(readCommitFiles(git, sha, record.parents[0]), read.log);
  const sanitise = await read.toolText();
  // Only a `wf(…)` subject can be a Memory event (spec-002 §3 rule 1): no parse is read for any other.
  const marks = record.message.startsWith('wf(') ? (await marksOfRead(read)).get(sha) : undefined;
  return {
    sha,
    parents: record.parents,
    timestamp: record.timestamp,
    author: sanitise(record.author),
    committedAt: record.committedAt,
    committer: sanitise(record.committer),
    message: sanitise(record.message),
    messageTruncated: record.messageTruncated,
    files: files.map((f) => ({ path: f.path, label: nameLabel(f.path), status: f.status })),
    filesMore: more,
    ...memoryMarksBody(marks),
  };
}

/** Path of the projects summary (task-105 D105-1). */
export const PROJECTS_SUMMARY_PATH = '/api/projects/summary';

/** A summary figure whose route would refuse (task-105 D105-2). */
const READ_FAILED = { state: 'unavailable', reason: { code: 'read-failed' } } as const;

/**
 * A figure of the summary from its route's function (task-105 D105-3): what `/today` or
 * `/progress` gives, or `read-failed` where that route would refuse — logged by kind only, its
 * detail not echoed (D105-2; the project's own pages show it).
 */
async function summaryFigure<T, F>(
  figure: string,
  read: ProjectRead,
  compute: (read: ProjectRead) => Promise<T>,
  body: (value: T) => F,
): Promise<F | typeof READ_FAILED> {
  try {
    return body(await compute(read));
  } catch (error) {
    const kind = error instanceof Refused ? error.refusal.error.code : (error as Error).name;
    read.log.warn({ kind, figure }, 'projects summary: figure unavailable');
    return READ_FAILED;
  }
}

/** The completion of the summary: `/progress`'s `figures.completion` (spec-012 §3). */
function summaryCompletion(read: ProjectRead): Promise<SummaryCompletion> {
  return summaryFigure(
    'completion',
    read,
    (r) => progressOf(r, {}),
    ({ figures: { completion } }): SummaryCompletion =>
      completion.state === 'shown'
        ? { state: 'shown', percent: completion.percent }
        : { state: 'unavailable', reason: { code: completion.reason.code } },
  );
}

/** The Requires you count of the summary: `/today` in the remembered role view (spec-003 §5). */
function summaryRequiresYou(read: ProjectRead): Promise<SummaryRequiresYou> {
  return summaryFigure(
    'requiresYou',
    read,
    (r) => todayOf(r, {}),
    (today): SummaryRequiresYou =>
      today.view === null
        ? { state: 'unavailable', reason: { code: 'not-in-team' } }
        : { state: 'shown', view: today.view, count: today.requiresYou?.length ?? 0 },
  );
}

/**
 * What a read of one copy knows for the rows it serves (spec-013 §4, §5): the copy named by the
 * request (`undefined` for the default), and the branch label rule's outcome.
 */
interface Target {
  copy?: CopyRef;
  /** The label shown on a changed element (class (b)). */
  label: string;
  /** The project folder's prefix in the repository. */
  prefix: string;
  /** Paths changed on the branch after the merge-base (top-level relative); none: no label. */
  changed?: ReadonlySet<string>;
}

/** `{ branch }` of an element of the target whose file changed on the branch, else nothing. */
function branchOf(target: Target, file: string): { branch?: BranchLabel } {
  return target.changed?.has(`${target.prefix}${file}`) ? { branch: { branch: target.label } } : {};
}

/** The base branch of the project, once per state (spec-013 §3): `ui.yaml`'s key needs a readable `memory.yaml`. */
function baseOf(read: ProjectRead): Promise<BaseResult> {
  return read.view.derived('base branch', async () => {
    let key: string | null = null;
    try {
      key = (await read.view.uiConfig()).baseBranch ?? null;
    } catch {
      // An unreadable memory.yaml: the file's key cannot be used, the remote's HEAD still can.
    }
    return resolveBase(read.snapshot.git, key);
  });
}

/** The base branch's name read from `ui.yaml` or the `origin/HEAD` file, no process (`undefined`: unknown here). */
async function baseNameOf(read: ProjectRead): Promise<string | undefined> {
  try {
    const key = (await read.view.uiConfig()).baseBranch;
    if (key !== undefined && key !== null) return key;
  } catch {
    // memory.yaml unreadable: the file's key is not available.
  }
  const prefix = 'ref: refs/remotes/origin/';
  const text = await readFile(path.join(read.snapshot.commonDir, 'refs', 'remotes', 'origin', 'HEAD'), 'utf8').catch(
    () => '',
  );
  return text.startsWith(prefix) ? text.slice(prefix.length).trim() : undefined;
}

/** The default copy's target (once per state: the base and the changed paths). */
async function defaultTarget(read: ProjectRead): Promise<Target> {
  const { view } = read;
  const current = view.state;
  const label = current.branch ?? `detached at ${current.head.slice(0, 7)}`;
  // The usual case without a process (REQ-PERF-05): the copy is on the base branch, named by the
  // `ui.yaml` key or by the symbolic `origin/HEAD` file.
  // No base named by either (§3 case 5): no label either, and no process.
  const named = await baseNameOf(read);
  if (named === undefined || (current.branch !== null && named === current.branch)) {
    return { label: repositoryText(label), prefix: read.snapshot.prefix };
  }
  const changed = await view.derived(
    'branch labels',
    async () =>
      (await branchLabels(read.snapshot.git, await baseOf(read), { branch: current.branch, head: current.head })).paths,
  );
  return { label: repositoryText(label), prefix: read.snapshot.prefix, ...(changed ? { changed } : {}) };
}

const refuse = (status: number, code: ApiFixedError['code'], message: string, detail?: unknown): Refused =>
  new Refused({ status, error: { code, message, ...(detail !== undefined ? { detail } : {}) } });

/** An other copy's read: refused as spec-013 §5 states when it is gone or unreadable. */
async function copyTarget(read: ProjectRead, key: string): Promise<{ read: ProjectRead; target: Target }> {
  const { copies } = await listCopies({ snapshots: read.snapshots, snapshot: read.snapshot, only: key });
  const copy = copies.find((c) => c.key === key);
  if (!copy) throw refuse(404, 'unknown-copy', 'Unknown copy');
  if (!copy.readable) throw refuse(409, 'copy-unreadable', 'Copy unreadable', { reason: copy.reason });
  return readOfCopy(read, copy);
}

async function readOfCopy(read: ProjectRead, copy: Copy): Promise<{ read: ProjectRead; target: Target }> {
  const snapshot = await read.snapshots.openCopy(copy.key, copy.root);
  await snapshot.check();
  const other = read.onCopy(snapshot, await snapshot.view());
  const labels = await branchLabels(read.snapshot.git, await baseOf(read), { branch: copy.branch, head: copy.head });
  const target: Target = {
    copy: { key: copy.key, label: copy.label },
    label: copy.label,
    prefix: read.snapshot.prefix,
    ...(labels.paths ? { changed: labels.paths } : {}),
  };
  return { read: other, target };
}

/** The copy a request names (`copy` query): none or `default` → the default copy; spec-013 §5 order. */
async function targetOf(
  read: ProjectRead,
  query: Record<string, unknown>,
): Promise<{ read: ProjectRead; target: Target }> {
  const key = copyParam(query);
  if (key === undefined || key === 'default') return { read, target: await defaultTarget(read) };
  return copyTarget(read, key);
}

/** The `copy` query value, validated once for every route (spec-013 §5): `undefined` when absent, else a key. */
function copyParam(query: Record<string, unknown>): string | undefined {
  const key = query['copy'];
  if (key === undefined) return undefined;
  if (typeof key !== 'string' || !COPY_KEY.test(key)) throw invalidRequest();
  return key;
}

const isPlainNotFound = (error: unknown): boolean =>
  error instanceof Refused &&
  error.refusal.status === 404 &&
  error.refusal.error.code === 'not-found' &&
  error.refusal.error.detail === undefined;

/** A copy and whether it holds the element, with its read, element id and file (spec-013 §7). */
interface Holder {
  copy: Copy;
  state: 'present' | 'absent' | 'unreadable';
  read?: ProjectRead;
  file?: string;
}

/**
 * The copies that hold the full id `id` among their non-archived elements (spec-013 §7), in the copy
 * list's order. `firstOther` stops at the first other copy that holds it (the fallback), reading no
 * further copy. A short id never matches here, and recent markers play no part.
 */
async function holdersOf(read: ProjectRead, id: string, firstOther = false): Promise<Holder[]> {
  const { copies } = await listCopies({ snapshots: read.snapshots, snapshot: read.snapshot });
  const holders: Holder[] = [];
  for (const copy of copies) {
    if (firstOther && copy.default) continue;
    if (!copy.readable) {
      holders.push({ copy, state: 'unreadable' });
      continue;
    }
    const target = copy.default ? read : (await readOfCopy(read, copy)).read;
    const found = await target.liveMatch(id);
    holders.push(found ? { copy, state: 'present', read: target, file: found.match.path } : { copy, state: 'absent' });
    if (firstOther && found) break;
  }
  return holders;
}

/**
 * The most recent copy among those holding the element (spec-013 §7, dl-030 B.2): the one copy with
 * an uncommitted change to the file; else the newest commit touching it, unless the file is the same
 * blob everywhere or two copies tie; fewer than two copies: none.
 */
async function mostRecent(holders: readonly Holder[]): Promise<string | undefined> {
  const present = holders.filter((h) => h.state === 'present');
  if (present.length < 2) return undefined;
  const dirty: string[] = [];
  for (const h of present) if (await h.read!.snapshot.git.hasUncommitted(h.file!)) dirty.push(h.copy.key);
  if (dirty.length > 0) return dirty.length === 1 ? dirty[0] : undefined;
  const blobs = await Promise.all(present.map((h) => h.read!.snapshot.git.blobOf(h.file!)));
  if (blobs.every((b) => b === blobs[0])) return undefined;
  const times = await Promise.all(present.map((h) => h.read!.snapshot.git.lastCommitTime(h.file!)));
  const newest = Math.max(...times.map((t) => t ?? -1));
  const best = present.filter((_, i) => (times[i] ?? -1) === newest);
  if (best.length !== 1) return undefined;
  // Equal blobs are never ranked: when another present copy holds the newest content, no copy is newer.
  const newestBlob = blobs[present.indexOf(best[0]!)];
  if (blobs.filter((b) => b === newestBlob).length > 1) return undefined;
  return best[0]!.copy.key;
}

/** `GET /api/p/:pid/copies` (spec-013 §5). */
async function copiesOf(read: ProjectRead): Promise<unknown> {
  const base = await baseOf(read);
  const { copies, more } = await listCopies({ snapshots: read.snapshots, snapshot: read.snapshot });
  return {
    base: base.base ? { branch: repositoryText(base.base.branch), origin: base.base.origin } : null,
    ...(base.base ? {} : { baseReason: base.reason }),
    copies: await Promise.all(
      copies.map(async (c) => {
        // spec-013 §4: the copy's branch shares no history with the base, so no element is labelled.
        const labels = c.readable
          ? await branchLabels(read.snapshot.git, base, { branch: c.branch, head: c.head })
          : {};
        return {
          key: c.key,
          label: c.label,
          default: c.default,
          readable: c.readable,
          ...(c.reason ? { reason: c.reason } : {}),
          ...(c.head ? { head: c.head } : {}),
          ...(labels.reason ? { labelReason: labels.reason } : {}),
        };
      }),
    ),
    more,
  };
}

/** `GET /api/p/:pid/elements/:eid/copies` (spec-013 §7). */
async function elementCopiesOf(read: ProjectRead, eid: string): Promise<unknown> {
  const holders = await holdersOf(read, eid);
  if (!holders.some((h) => h.state === 'present')) throw notFound();
  const recent = await mostRecent(holders);
  return {
    copies: holders.map((h) => ({
      key: h.copy.key,
      label: h.copy.label,
      state: h.state,
      recent: h.copy.key === recent,
    })),
  };
}

/** `GET /api/p/:pid/elements/:eid`, the copy of the request (spec-013 §5, §7). */
async function elementOfCopies(read: ProjectRead, eid: string, query: Record<string, unknown>): Promise<ElementDetail> {
  // An explicit copy, `default` included, never falls back (§7); only an absent parameter does.
  const explicit = copyParam(query) !== undefined;
  const picked = await targetOf(read, query);
  try {
    return await element(picked.read, eid, picked.target);
  } catch (error) {
    if (!isPlainNotFound(error)) throw error;
    if (explicit) {
      throw refuse(404, 'not-found', 'Not found', {
        copy: picked.target.copy ?? { key: 'default', label: picked.target.label },
      });
    }
    // The fallback (§7): the full id only, the first readable other copy that holds it, in §2's order.
    const holder = (await holdersOf(read, eid, true)).find((h) => h.state === 'present');
    if (holder === undefined) throw error;
    const other = await readOfCopy(read, holder.copy);
    return element(other.read, eid, other.target);
  }
}

type Handler<P, Q> = (read: ProjectRead, params: P, query: Q) => Promise<unknown>;

/** Register the routes of this module. */
export function registerProjectRoutes(app: FastifyInstance, options: ProjectRoutesOptions): void {
  const { store, snapshots } = options;

  /**
   * The reads of one request on `entry`: its snapshot opened and its view of the current state. A
   * {@link GitReadError} propagates when git cannot read the repository (task-101).
   */
  const openRead = async (entry: ProjectEntry, log: FastifyBaseLogger): Promise<ProjectRead> => {
    const snapshot = await snapshots.open(entry.id, entry.path);
    const view = await snapshot.view();
    return new ProjectRead(entry, snapshot.root, view, log, store, snapshots.sync, snapshot, snapshots);
  };

  /**
   * A read route. `unavailable`, when given, answers instead of the 500 `internal` when git cannot
   * read the repository (the snapshot cannot be opened or its state read; task-101): only the header.
   */
  const route = <P extends object = object, Q extends object = object>(
    url: string,
    handler: Handler<P, Q>,
    querystring?: object,
    unavailable?: (entry: ProjectEntry, log: FastifyBaseLogger) => Promise<unknown>,
  ): void => {
    app.get(url, {
      ...(querystring ? { schema: { querystring } } : {}),
      handler: async (request, reply): Promise<FastifyReply> => {
        const params = request.params as P & { pid: string };
        const entry = store.get(params.pid);
        if (entry === undefined) return reply.code(404).send(envelope('not-found', 'Not found'));
        try {
          let read: ProjectRead;
          try {
            read = await openRead(entry, request.log);
          } catch (error) {
            if (!unavailable || !(error instanceof GitReadError)) throw error;
            request.log.warn(gitReadLog(error), 'repository unavailable: read-only header');
            const body = await unavailable(entry, request.log);
            return reply.header(REPO_STATE_HEADER, UNAVAILABLE_STATE).send(body);
          }
          reply.header(REPO_STATE_HEADER, repoStateHeader(read.view.state));
          const body = await handler(read, params, request.query as Q);
          return reply.send(body);
        } catch (error) {
          const refusal = error instanceof Refused ? error.refusal : refusalOf(error, '', request.log);
          if (!refusal) throw error;
          return reply.code(refusal.status).send({ error: refusal.error });
        }
      },
    });
  };

  const pathQuery = (required: boolean) => ({
    type: 'object',
    properties: { path: { type: 'string' } },
    ...(required ? { required: ['path'] } : {}),
  });

  route(PROJECT_PATH, header, undefined, async (entry, log) =>
    unavailableHeader(entry, await snapshots.cliWithoutRepository(entry.id, entry.path), snapshots.versions, log),
  );
  route(`${PROJECT_PATH}/config`, config);
  route<object, Record<string, string | undefined>>(
    `${PROJECT_PATH}/elements`,
    async (read, _p, query) => {
      const picked = await targetOf(read, query);
      return elements(picked.read, query[ARCHIVED_QUERY] === 'true', picked.target);
    },
    { type: 'object', properties: { [ARCHIVED_QUERY]: { enum: ['true', 'false'] } } },
  );
  route<{ eid: string }, Record<string, unknown>>(`${PROJECT_PATH}/elements/:eid`, (read, params, query) =>
    elementOfCopies(read, params.eid, query),
  );
  route<{ eid: string }>(`${PROJECT_PATH}/elements/:eid/copies`, (read, params) => elementCopiesOf(read, params.eid));
  route(`${PROJECT_PATH}/copies`, copiesOf);
  route<{ eid: string }, Record<string, unknown>>(
    `${PROJECT_PATH}/elements/:eid/history`,
    async (read, params, query) => {
      // The same copy selection as the list and the element (spec-013 §5): `memory history` runs in it.
      const { read: chosen } = await targetOf(read, query);
      if (!(await chosen.findMatch(params.eid))) throw notFound();
      // Commit texts (class (a), bug-027); the contract's fields only (task-048 D48-8).
      return historyBody((await chosen.view.history(params.eid)).data, await chosen.toolText());
    },
  );
  route(`${PROJECT_PATH}/directives`, directives);
  route<{ did: string }, Record<string, string | undefined>>(
    `${PROJECT_PATH}/directives/:did`,
    (read, params, query) => directive(read, params.did, query['overridden'] === 'true'),
    { type: 'object', properties: { overridden: { enum: ['true', 'false'] } } },
  );
  route(`${PROJECT_PATH}/docs`, docs);
  // task-136 (spec-014): the git status rows under a directory, or none when git cannot say.
  const rowsOf =
    (read: ProjectRead): StatusRows =>
    async (dir) => {
      try {
        return parseTreeStatus(await read.snapshot.git.treeStatus(dir), read.snapshot.prefix);
      } catch (error) {
        if (!(error instanceof GitReadError)) throw error;
        read.log.warn(gitReadLog(error), 'files: git status unavailable');
        return undefined;
      }
    };
  const filesFs = options.treeFs ?? nodeTreeFs;
  /** What a Files route reads: the folder, the governed-folder scope and the git status rows. */
  interface FilesContext {
    root: string;
    scope: DocumentationScope;
    rows: StatusRows;
  }
  /**
   * A Files route (spec-014 §3), answered whether or not git can open the project's snapshot. Without
   * one (not a repository, a submodule, git failing) the folder is read directly with no status
   * (`git: "unavailable"`), confined as ever; `.wingfoil/` stays governed and, the Memory directories
   * being unknown, `unknownMemory` says which folders the route treats as Memory (REQ-ARC-04).
   */
  const filesRoute = <Q extends object>(
    url: string,
    querystring: object,
    unknownMemory: string[],
    run: (context: FilesContext, query: Q) => Promise<unknown>,
  ): void => {
    app.get(url, {
      schema: { querystring },
      handler: async (request, reply): Promise<FastifyReply> => {
        const params = request.params as { pid: string };
        const entry = store.get(params.pid);
        if (entry === undefined) return reply.code(404).send(envelope('not-found', 'Not found'));
        try {
          let context: FilesContext;
          try {
            const read = await openRead(entry, request.log);
            reply.header(REPO_STATE_HEADER, repoStateHeader(read.view.state));
            context = { root: read.root, scope: await read.documentationScope(), rows: rowsOf(read) };
          } catch (error) {
            if (!(error instanceof GitReadError)) throw error;
            request.log.warn(gitReadLog(error), 'files: repository unavailable, the folder read without git');
            reply.header(REPO_STATE_HEADER, UNAVAILABLE_STATE);
            context = {
              root: entry.path,
              scope: { roots: [], memory: unknownMemory, governance: ['.wingfoil'] },
              rows: async () => undefined,
            };
          }
          return reply.send(await run(context, request.query as Q));
        } catch (error) {
          const refusal = error instanceof Refused ? error.refusal : refusalOf(error, '', request.log);
          if (!refusal) throw error;
          return reply.code(refusal.status).send({ error: refusal.error });
        }
      },
    });
  };
  filesRoute<{ path?: string }>(
    `${PROJECT_PATH}/files/tree`,
    { ...pathQuery(false), properties: { path: { type: 'string' }, meta: { not: {} } } },
    [],
    async (c, query) => {
      const tree = await listFiles(c.root, query.path ?? '', c.scope, filesFs, c.rows);
      // `name` and `path` are keys, `label` is what the page shows (spec-014 §5).
      return { ...tree, entries: tree.entries.map((e) => ({ ...e, label: repositoryText(e.name) })) };
    },
  );
  filesRoute<{ path: string; meta?: string }>(
    `${PROJECT_PATH}/files/content`,
    { ...pathQuery(true), properties: { path: { type: 'string' }, meta: { enum: ['true'] } } },
    ['.'],
    async (c, query) => {
      const file = await readFileView(c.root, query.path, c.scope, filesFs, c.rows, query.meta === 'true');
      // The path is the address; the label is what the page shows (task-072 D72-6).
      return { ...file, label: repositoryText(file.path) };
    },
  );
  // task-031 (v0.2): query parameters checked in the handlers, after the project lookup (404 first).
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/today`, (read, _p, query) => todayOf(read, query));
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/events/memory`, (read, _p, query) =>
    memoryEventsOf(read, query),
  );
  // task-138 (v0.3.3): `from`, `to`, `offset` checked in the handler after the project lookup.
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/timeline/days`, (read, _p, query) =>
    timelineDaysOf(read, query),
  );
  // task-140 (v0.3.3): the git tree; its query is checked in the handler after the project lookup.
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/git/commits`, (read, _p, query) => gitCommitsOf(read, query));
  route<{ sha: string }, Record<string, unknown>>(`${PROJECT_PATH}/git/commits/:sha`, (read, params, query) =>
    gitCommitOf(read, params.sha, query),
  );
  // task-059 (v0.3): no query parameter, checked in the handler after the project lookup.
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/progress`, (read, _p, query) => progressOf(read, query));
  // task-134 (v0.3.3): no query parameter, checked in the handler after the project lookup.
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/palette`, (read, _p, query) => paletteOf(read, query));
  // task-074 (v0.3): `scope` checked in the handler after the project lookup (D74-3).
  route<object, Record<string, unknown>>(`${PROJECT_PATH}/traceability`, (read, _p, query) =>
    traceabilityOf(read, query),
  );

  const { projects } = options;
  if (projects === undefined) return;

  /**
   * One item of the summary (task-105 D105-2 … D105-4): an unavailable project with the list's
   * availability and no read; otherwise its view opened as {@link route} opens it, and its two
   * figures from `/progress`'s and `/today`'s functions, each settled on its own (US-S-27).
   */
  const summaryItem = async (
    item: ProjectListItem,
    log: FastifyBaseLogger,
  ): Promise<ProjectSummaryItem | undefined> => {
    const { id, availability } = item;
    if (availability !== 'ok') return { id, state: 'unavailable', reason: { code: availability } };
    // Removed by another console since the list was read: no longer listed.
    const entry = store.get(id);
    if (entry === undefined) return undefined;
    let read: ProjectRead;
    try {
      read = await openRead(entry, log);
    } catch (error) {
      if (error instanceof GitReadError) {
        log.warn(gitReadLog(error), 'projects summary: repository unavailable');
        return { id, state: 'unavailable', reason: { code: 'repository-unavailable' } };
      }
      // Any other failure stays this project's (US-S-27): both figures unread.
      log.warn({ kind: (error as Error).name }, 'projects summary: project not read');
      return { id, state: 'shown', completion: READ_FAILED, requiresYou: READ_FAILED };
    }
    const [completion, requiresYou] = await Promise.all([summaryCompletion(read), summaryRequiresYou(read)]);
    return { id, state: 'shown', completion, requiresYou };
  };

  // task-105: no query parameter (any → 400 `invalid-request`); 200 whenever the list reads.
  app.get(PROJECTS_SUMMARY_PATH, async (request, reply): Promise<FastifyReply> => {
    if (Object.keys(request.query as object).length > 0) {
      return reply.code(400).send(envelope('invalid-request', 'Invalid request'));
    }
    const list = await projects.list();
    const items = await Promise.all(list.map((item) => summaryItem(item, request.log)));
    const body: ProjectsSummaryResponse = {
      projects: items.filter((i): i is ProjectSummaryItem => i !== undefined),
    };
    return reply.send(body);
  });
}
