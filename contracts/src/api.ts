/**
 * Types of the HTTP API bodies (spec-004 §3), matching the schemas of `contracts/api/` (checked by
 * `test/contracts/api-identity-schema.test.ts` and `test/server/http/project-routes.test.ts`).
 */
import type { DirectiveEntry, DirectiveFrontmatter, DnaPaths, DnaShow, MemoryMatch, WorkflowList } from './cli.js';
import type { ActionDescriptor } from './descriptor.js';
import type { ElementFrontmatter, MemoryYaml, StateMachine } from './files.js';
import type { GitRefusalCode, ProjectCondition, RepositoryStatus } from './git.js';
import type { ProjectRefusalCode } from './projects.js';
import type { SafeToolMessage } from './tool-message.js';
import type { UiConfigPresetRefusalCode, WriteRefusalCode } from './writes.js';
import type { MissingReferences } from './progress.js';
import type { UiCategory, UiConfig } from './ui-config.js';

/** Where the git email of an identity is read from (task-129, `identity.schema.json`). */
export type IdentitySource = 'environment' | 'repository' | 'global' | 'system';

/**
 * Who the user is in a project (REQ-STATE-05): the effective `git config user.email` matched,
 * case-insensitively, against `dna.team.members[].email`. Every kind but `member` is read-only.
 */
export type Identity =
  | {
      /** The email matches exactly one member. */
      kind: 'member';
      /** The effective `user.email`, trimmed, as git gives it. */
      email: string;
      /** The member's `name`. */
      name: string;
      /** The member's roles, in DNA order, without duplicates. */
      roles: string[];
      /** Where the email comes from (task-129); absent when git's scope is unknown. */
      source?: IdentitySource;
    }
  | {
      /** The email matches no member (S-13.1, S-13.3). */
      kind: 'not-in-team';
      /** The effective `user.email`, trimmed, as git gives it. */
      email: string;
      /** Where the email comes from (task-129); absent when git's scope is unknown. */
      source?: IdentitySource;
    }
  | {
      /** Neither the repository nor the global git configuration sets `user.email` (S-14.1). */
      kind: 'no-identity';
    }
  | {
      /** The email matches several members (S-15.1). */
      kind: 'ambiguous';
      /** The effective `user.email`, trimmed, as git gives it. */
      email: string;
      /** The names of the matching members, in DNA order (at least two). */
      members: string[];
      /** Where the email comes from (task-129); absent when git's scope is unknown. */
      source?: IdentitySource;
    };

/** The identity part of `GET /api/p/:pid` (`contracts/api/identity.schema.json`). */
export interface IdentityView {
  identity: Identity;
  /**
   * The role views offered (REQ-STATE-06): the member's roles, in DNA order; `[]` without a member.
   * The selector is shown only when there are several.
   */
  roleViews: string[];
  /**
   * The current role view: the remembered one (spec-006 `roleView`) when the member still holds
   * it, else the first role; `null` without a member or roles.
   */
  roleView: string | null;
}

/** Body of `PUT /api/p/:pid/role-view` (`contracts/api/role-view.request.schema.json`). */
export interface RoleViewRequest {
  /** One of the member's roles. */
  role: string;
}

// --- The v0.1 read routes (spec-004 §3; task-012) -------------------------------------------------

/** The `error` of the spec-004 §5 envelope `{ error: { code, message, detail? } }`. */
export type ApiError = ApiToolError | ApiFixedError | ApiLocalChangesError;

/**
 * The codes whose `message` is git's or the CLI's own text, sanitised (task-127). `cli-output` and
 * `cli-timeout` carry the adapter's fixed texts and are in {@link FixedRefusalCode}.
 */
export type ToolRefusalCode = 'git-refused' | 'cli-refused';

/** A refusal that carries a tool's text: only the sanitiser's {@link SafeToolMessage} is accepted. */
export type ApiToolError = ApiCliRefusedError | ApiGitRefusedError;

/** `cli-refused`: the CLI's message and, from WingFoil 0.3.x, its reasons: tool text too, so branded. */
export interface ApiCliRefusedError {
  code: 'cli-refused';
  message: SafeToolMessage;
  detail?: { reasons: SafeToolMessage[] };
}

/** `git-refused`: git's message; no `detail`. */
export interface ApiGitRefusedError {
  code: 'git-refused';
  message: SafeToolMessage;
  detail?: undefined;
}

/**
 * `local-changes-in-the-way` (spec-010 §5): `detail.files` are repository paths, so tool text: only
 * {@link SafeToolMessage} is accepted, and no variant with an open `detail` shares the code.
 */
export interface ApiLocalChangesError {
  code: 'local-changes-in-the-way';
  message: string;
  detail?: { files: SafeToolMessage[] };
}

/**
 * The closed set of the other codes: each has a fixed catalogue message (no tool text). A tool code
 * is not in it, so a raw `string` message under `git-refused` or `cli-refused` does not compile.
 */
export type FixedRefusalCode =
  | Exclude<ProjectRefusalCode | WriteRefusalCode | GitRefusalCode | UiConfigPresetRefusalCode, ToolRefusalCode>
  | 'ambiguous-id'
  | 'forbidden'
  | 'precondition-failed'
  | 'range-not-satisfiable'
  | 'client-error'
  | 'fetch-timeout'
  | 'config-in-worktree'
  | 'merge-not-fast-forward'
  | 'unknown-copy'
  | 'copy-unreadable'
  | 'internal';

/** A refusal with a fixed catalogue message. */
export interface ApiFixedError {
  code: Exclude<FixedRefusalCode, 'local-changes-in-the-way'>;
  message: string;
  detail?: unknown;
}

/** The supported WingFoil range as the API sends it (adr-001 D3): lowest version and release line. */
export interface ApiRange {
  /** E.g. `0.2.2`. */
  min: string;
  /** E.g. `0.2.x`. */
  max: string;
}

/** One entry of the capability table (`contracts/capabilities.json`). */
export interface ApiCapability {
  id: string;
  name: string;
  /** `null`: in no released WingFoil version (always read-only). */
  minVersion: string | null;
  /** The source of the capability (a CLI verb, a direct read…), `null` when none. */
  via: string | null;
  replacedBy?: string;
  conditions: string[];
}

/** `GET /api/server` (`contracts/api/server.schema.json`). */
export interface ServerInfo {
  /** The WingFoil UI package version. */
  version: string;
  range: ApiRange;
  capabilities: ApiCapability[];
  /** Shell warnings about the local state (spec-006 §4): web-catalogue keys and arguments. */
  warnings: { key: string; args: Record<string, string> }[];
}

/** The project's WingFoil version against the range (task-006 `DetectedVersion`). */
export interface ApiWingfoilVersion {
  /** What `--version` answered, or `null` when it gave no usable line. */
  text: string | null;
  /** The semantic version, or `null` when unrecognised. */
  version: string | null;
  state: 'in-range' | 'below' | 'above' | 'pre-release' | 'unrecognised';
  inRange: boolean;
  /** `path` → "(from PATH)" (S-08.2). */
  source: 'project' | 'path';
}

/** Why a capability is read-only for the project: a catalogue code and its arguments. */
export type ApiCapabilityReason =
  | { code: 'unsupported-version'; range: ApiRange }
  | { code: 'not-released' }
  | { code: 'needs-version'; minVersion: string }
  /** No source in this release (`via: null`), the project's version reaching its minimum (task-046 D46-2). */
  | { code: 'not-in-release' };

/** The capabilities of a project (task-006 `evaluateCapabilities`). */
export interface ApiCapabilities {
  capabilities: { id: string; state: 'enabled' | 'read-only' | 'hidden'; reason?: ApiCapabilityReason }[];
  /** The version notice: empty → every capability of this release is available. */
  missing: { id: string; minVersion: string }[];
}

/**
 * Why the whole project is read-only (codes of spec-003 §6 `DisabledReason`); `repository-unavailable`
 * when git cannot read the repository (task-101, spec-004 erratum of 2026-12-10).
 */
export type ReadOnlyReason =
  { code: 'not-in-team' } | { code: 'version-unsupported'; range: string } | { code: 'repository-unavailable' };

/** `GET /api/p/:pid` — the project header (`contracts/api/project.schema.json`). */
export interface ProjectHeader extends IdentityView {
  id: string;
  /** `dna.project.name`, else the name in the project list. */
  name: string;
  wingfoil: ApiWingfoilVersion;
  capabilities: ApiCapabilities;
  /** Empty when the user may act; otherwise every reason, identity first. */
  readOnly: ReadOnlyReason[];
  /** The repository status (spec-010 §3); see {@link UnavailableProjectHeader} for none. */
  repository: RepositoryStatus;
  /** The project conditions that hold (spec-001 §6, spec-010 §7). */
  conditions: ProjectCondition[];
  /** Present when `dna show` failed: the identity is then matched against no member (S-27.1). */
  dnaError?: ApiError;
}

/**
 * `GET /api/p/:pid` when git cannot read the repository (task-101, spec-004 erratum of 2026-12-10):
 * no identity, read-only with `repository-unavailable`, no repository status and no condition.
 */
export interface UnavailableProjectHeader extends Omit<ProjectHeader, 'repository' | 'conditions'> {
  repository: null;
  conditions: [];
}

/** The body of `GET /api/p/:pid` (`contracts/api/project.schema.json`). */
export type ProjectHeaderResponse = ProjectHeader | UnavailableProjectHeader;

/** One section of `GET /config`: the read, or its error (a failure stays in its section). */
export type ConfigSection<T> = { data: T; warnings?: SafeToolMessage[] } | { error: ApiError };

/** `GET /api/p/:pid/config` (`contracts/api/config.schema.json`). */
export interface ProjectConfig {
  dna: ConfigSection<DnaShow>;
  paths: ConfigSection<DnaPaths>;
  workflows: ConfigSection<WorkflowList>;
  /** `memory.yaml` with every type's `states` resolved (spec-001 §4.1). */
  types: ConfigSection<MemoryYaml>;
  /** The effective `ui.yaml` (spec-012 §2, v0.3); absent when `memory.yaml` cannot be read. */
  ui?: UiConfig;
}

/** One element of the list: its `memory search` match, marker and descriptor. */
export interface ListedElement extends MemoryMatch {
  /** The element file has uncommitted changes (REQ-STATE-01). */
  localChanges: boolean;
  /**
   * The short id (spec-011 §1): its type's `id_pattern` prefix before `{n}` plus the id's digits;
   * absent when the element has none. Derived by the server only (REQ-ARC-05).
   */
  shortId?: string;
  /** Absent when `memory.yaml` cannot be read (`typesError`). */
  descriptor?: ActionDescriptor;
  /** The branch label (spec-013 §4); absent when the element's file did not change on the branch. */
  branch?: BranchLabel;
  /**
   * The categories `taxonomy.requires` names for the element's type that it carries no reference
   * of, in `requires` order (spec-012 §5, v0.3); absent when none is missing or not computed.
   */
  missingCategories?: UiCategory[];
}

/** `GET /api/p/:pid/elements[?archived=true]` (`contracts/api/elements.schema.json`). */
export interface ElementList {
  elements: ListedElement[];
  /** The CLI's warnings. */
  warnings: SafeToolMessage[];
  /** The CLI's message when nothing matched. */
  message?: SafeToolMessage;
  /** Why the descriptors are missing (an unreadable `memory.yaml`, spec-004 §5). */
  typesError?: ApiError;
  /** Why the descriptors were computed without events (a failed `git log`): actors fall back. */
  eventsError?: ApiError;
  /** The missing-reference filter (spec-012 §5, v0.3); absent with `typesError`. */
  missingReferences?: MissingReferences;
  /** The other copy read (spec-013 §5); absent for the default copy. */
  copy?: CopyRef;
  /** True for an other copy: no write action. */
  readOnly?: true;
}

/** A required field of the element's type (`template.frontmatter.required`, G-01.3). */
export interface RequiredField {
  field: string;
  /** Absent, `null`, empty text or an empty list in the frontmatter. */
  missing: boolean;
}

/** `GET /api/p/:pid/elements/:eid` (`contracts/api/element.schema.json`). */
export interface ElementDetail {
  /** The match, its marker and its short id (`shortId` as {@link ListedElement.shortId}). */
  element: MemoryMatch & { localChanges: boolean; shortId?: string };
  frontmatter: ElementFrontmatter;
  /** Markdown body. */
  body: string;
  /** Absent when `memory.yaml` cannot be read. */
  descriptor?: ActionDescriptor;
  /** The other copy the element is read from (spec-013 §5, §7); absent for the default copy. */
  copy?: CopyRef;
  /** The branch label (spec-013 §4). */
  branch?: BranchLabel;
  /** True for an other copy. */
  readOnly?: true;
  /** Absent when `memory.yaml` cannot be read. */
  required?: RequiredField[];
  /**
   * The resolved states of the element's type (spec-001 §4.1), for the panel's state machine;
   * absent when `memory.yaml` cannot be read or does not declare the type.
   */
  states?: StateMachine;
  /** Why the descriptor was computed without events (a failed `git log`). */
  eventsError?: ApiError;
  /**
   * The UI categories of the element (spec-012, Process Note 2026-12-16); present only with a used
   * `ui.yaml` and a readable `memory.yaml`.
   */
  taxonomy?: {
    /** The category of the element's type; absent when it has none. */
    category?: UiCategory;
    /** One per frontmatter place holding a referenced value, in field then item order. */
    references: { field: string; value: string; category: UiCategory }[];
    /** The required categories of which it carries no reference; absent when none is missing. */
    missingCategories?: UiCategory[];
    /** The element was indexed incompletely (spec-012 §1). */
    capped: boolean;
  };
}

/** One element an ambiguous short id names (spec-011 §3). */
export interface AmbiguousCandidate {
  /** The full id: the address the page links to. */
  id: string;
  shortId: string;
  /** Through the character escape of repository texts (spec-004 §5). */
  title: string;
  type: string;
  status: string;
}

/** `detail` of the 409 `ambiguous-id` of the element read (spec-011 §3, RP3-17 E4). */
export interface AmbiguousIdDetail {
  /** At most 20, ordered by full id. */
  candidates: AmbiguousCandidate[];
  /** How many matching elements `candidates` leaves out. */
  more: number;
}

/** The 404 and 409 bodies of `GET /api/p/:pid/elements/:eid` (`contracts/api/element.refusal.schema.json`). */
export type ElementRefusalBody =
  | { error: { code: 'not-found'; message: string } }
  | { error: { code: 'ambiguous-id'; message: string; detail: AmbiguousIdDetail } };

/** A directive as the API serves it (task-114). */
export type ApiDirectiveEntry = DirectiveEntry & {
  /** From the file's folder. */
  kind: 'built-in' | 'custom';
  /** A built-in file that a custom one of the same id overrides. */
  overridden: boolean;
};

/** `GET /api/p/:pid/directives` (`contracts/api/directives.schema.json`). */
export interface DirectiveList {
  /** Each entry with `mine`: bound to the current role view or global ("only mine", S-22.1). */
  entries: (ApiDirectiveEntry & { mine: boolean })[];
  warnings: SafeToolMessage[];
}

/** `GET /api/p/:pid/directives/:did` (`contracts/api/directive.schema.json`). */
export interface DirectiveDetail {
  entry: ApiDirectiveEntry;
  frontmatter: DirectiveFrontmatter;
  /** Markdown body. */
  body: string;
}

/** `GET /api/p/:pid/docs` (`contracts/api/docs.schema.json`). */
export interface DocumentationIndex {
  /** `paths.docs`. */
  roots: string[];
  /**
   * Markdown files under the roots, without Memory and plan files, sorted by path: `path` the
   * address (as the working tree names it), `label` the text shown (the path escaped, task-072).
   */
  documents: { path: string; label: string }[];
}

/** `GET /api/p/:pid/files/tree?path=` (`contracts/api/file-tree.schema.json`). */
export interface FileTree {
  /** The directory, relative to the project root (`""` for the root). */
  path: string;
  entries: { name: string; path: string; kind: 'file' | 'directory' | 'symlink' | 'other' }[];
}

/** `GET /api/p/:pid/files/content?path=` (`contracts/api/file-content.schema.json`). */
export interface FileContent {
  /** The address, as asked. */
  path: string;
  /** The text shown: the path escaped (task-072 D72-6). */
  label: string;
  /** Bytes. */
  size: number;
  /** `text`, `binary` or `too-large`; absent with `meta=true`. */
  type?: 'text' | 'binary' | 'too-large';
  /** UTF-8 text; only for `type: 'text'`. */
  content: string;
  /** Line count; only for `type: 'text'`. */
  lines?: number;
  /** The git status of the file, when asked. */
  status?: 'unchanged' | 'modified' | 'added' | 'deleted' | 'untracked' | 'conflicted' | 'changed' | 'ignored';
}

/** A copy of the project's repository, as a body names it (`copies.schema.json`; spec-013 §1). */
export interface CopyRef {
  key: string;
  label: string;
}

/** The branch label of an element (spec-013 §4). */
export interface BranchLabel {
  branch: string;
}

/** One copy of `GET /api/p/:pid/copies` (`copies.schema.json`; spec-013 §2, §5). */
export interface CopyListItem {
  key: string;
  /** A repository text, escaped once by the server. */
  label: string;
  default: boolean;
  readable: boolean;
  /** Why an unreadable copy is not read. */
  reason?: 'not-owned' | 'gitdir-outside' | 'not-wingfoil' | 'config-in-worktree' | 'unreadable';
  head?: string;
  labelReason?: 'no-merge-base';
}

/** `GET /api/p/:pid/copies`: the copies of the repository and the base branch (spec-013 §3, §5). */
export interface CopyList {
  base: { branch: string; origin: 'ui.yaml' | 'remote-head' } | null;
  baseReason?: 'no-base-branch' | 'base-branch-missing';
  copies: CopyListItem[];
  more: number;
}

/** One copy of `GET /api/p/:pid/elements/:eid/copies` (`element-copies.schema.json`; spec-013 §7). */
export interface ElementCopy {
  key: string;
  label: string;
  state: 'present' | 'absent' | 'unreadable';
  /** The most recent copy holding the element; at most one is marked. */
  recent: boolean;
}

/** `GET /api/p/:pid/elements/:eid/copies`. */
export interface ElementCopies {
  copies: ElementCopy[];
}
