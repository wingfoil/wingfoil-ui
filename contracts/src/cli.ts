/**
 * Types of the consumed WingFoil CLI output (spec-001 §3), matching `contracts/cli/*.schema.json`
 * (captured from wingfoil 0.2.2). Only the fields the UI reads are declared; a newer CLI may add
 * others.
 */
import type { SafeToolMessage } from './tool-message.js';

/** A member of `dna.team.members`. */
export interface DnaMember {
  name: string;
  /** Optional in WingFoil 0.2.2. */
  email?: string;
  roles: string[];
}

/** A role of `dna.team.roles`. */
export interface DnaRole {
  name: string;
  description?: string;
}

/** An agent of `dna.team.agents`. */
export interface DnaAgent {
  name: string;
  executes_as: string[];
  /** Optional in WingFoil 0.2.2. */
  approval_authority?: boolean;
}

/** A module of `dna.modules`. */
export interface DnaModule {
  name: string;
  description?: string;
  /** Folder of the module, e.g. `server/`. */
  path?: string;
}

/** A technology of `dna.stacks.technologies`. */
export interface DnaTechnology {
  name: string;
  category?: string;
  version?: string;
  notes?: string;
}

/** A methodology of `dna.stacks.methodologies`. */
export interface DnaMethodology {
  name: string;
  /** Life-cycle phase it applies to, e.g. `delivery`. */
  phase?: string;
}

/** Path categories: `{<category>: string[]}` (`wingfoil paths`, `dna.paths`). */
export type DnaPaths = Record<string, string[]>;

/**
 * `wingfoil dna show`: the whole `dna.yaml`. As in WingFoil 0.2.2's `dist/dna/schema.js`, the
 * project, each of its fields and both stack lists are optional: a consumer shows their absence.
 */
export interface DnaShow {
  version: number;
  project?: { name?: string; description?: string; methodology?: string };
  modules: DnaModule[];
  stacks: { technologies?: DnaTechnology[]; methodologies?: DnaMethodology[] };
  team: { members: DnaMember[]; roles: DnaRole[]; agents?: DnaAgent[] };
  paths: DnaPaths;
}

/** Frontmatter of a directive (`directives list`, and the directive file, spec-001 §4.3). */
export interface DirectiveFrontmatter {
  id: string;
  name: string;
  type: string;
  kind: string;
  title: string;
  /** Absent when the file declares none. */
  tags?: string[];
  ref?: string[];
}

/** One entry of `wingfoil directives list`. */
export interface DirectiveEntry {
  /** Path relative to `.wingfoil/`, e.g. `directives/custom/determinism.md`. */
  path: string;
  frontmatter: DirectiveFrontmatter;
  /** Roles the directive is bound to in `roles.yaml`. */
  roles: string[];
  global: boolean;
  /** Human-readable binding, e.g. `developer, qa` or `global (all roles)`. */
  assignment: string;
}

/** `wingfoil directives list`. */
export interface DirectivesList<W extends string = SafeToolMessage> {
  entries: DirectiveEntry[];
  /**
   * E.g. a directive id defined by two files, and which one is in force. The adapter's result
   * carries the sanitised form (the default); the CLI's own JSON is `DirectivesList<string>`.
   */
  warnings: W[];
}

/** One phase of a workflow (`workflow list`). */
export interface WorkflowPhase {
  name: string;
  description?: string;
  role?: string;
  optional: boolean;
  actions?: string[];
  produces?: string[];
  checks?: { pre?: unknown[]; post?: unknown[] };
  approval?: { by_role: string };
  fallback?: { step?: string; set_state?: string };
  include?: string;
  iterate_over?: string;
  where?: Record<string, unknown>;
}

/** One workflow (`workflow list`, WingFoil 0.2.x). */
export interface Workflow {
  name: string;
  /** `main` or `sub`. */
  kind: string;
  /** Optional in WingFoil 0.2.2. */
  description?: string;
  /** A number (`1`, `1.4`); absent in the Kanban and Scrum template workflows. */
  version?: number;
  /** Element type the workflow iterates over. */
  element?: string;
  phases: WorkflowPhase[];
}

/** `wingfoil workflow list` on WingFoil 0.2.x: the manifest and every workflow with its phases. */
export interface WorkflowList02 {
  /** `version` is optional in WingFoil 0.2.2. */
  manifest: { version?: number; include: string[] };
  workflows: Workflow[];
}

/** One entry of `workflow list` on WingFoil 0.3.x. */
export interface WorkflowEntry03 {
  name: string;
  startable: boolean;
  includable: boolean;
  /** `null` when the workflow declares none. */
  description?: string | null;
  executableNow: boolean;
}

/** One diagnostic of the configuration (WingFoil 0.3.x), sanitised by the server (task-046). */
export interface WorkflowDiagnostic {
  /** `E_*` or `W_*`. */
  code: string;
  severity: string;
  /** The configuration file, relative to `.wingfoil/`. */
  file: string;
  /** Where in the file, e.g. `phases[3].include`; `''` for the whole file. */
  path: string;
  message: string;
}

/**
 * `wingfoil workflow list` on WingFoil 0.3.x: the workflows executable now, as committed at HEAD,
 * without their phases.
 */
export interface WorkflowList03 {
  baseline: { rev: 'HEAD'; commit: string };
  workflows: WorkflowEntry03[];
  /** Only when HEAD holds no workflow manifest (`no workflows defined`). */
  message?: string;
  diagnostics: WorkflowDiagnostic[];
  /** Added by the server, never by the CLI: diagnostics beyond the first 200, not passed on. */
  diagnosticsOmitted?: number;
}

/** `wingfoil workflow list`, in the shape of the CLI's version line (spec-001 §3, §5). */
export type WorkflowList = WorkflowList02 | WorkflowList03;

/** One element of `memory search`. */
export interface MemoryMatch {
  /** Path relative to the project root. */
  path: string;
  id: string;
  title: string;
  type: string;
  status: string;
  tags: string[];
}

/** `wingfoil memory search` (archived elements only with `--status`, W-19). */
export interface MemorySearch<M extends string = SafeToolMessage> {
  query: string;
  matches: MemoryMatch[];
  /** Present when `matches` is empty: the CLI's text, sanitised by the adapter (the default type). */
  message?: M;
}

/**
 * A Memory operation a `wf(<type>): <verb> …` commit records (WingFoil 0.3.x's `MEMORY_OPERATIONS`,
 * in its order): the five CLI verbs of 0.2.2, then `start`, `finalize`, `sync`, `amend`, `park` and
 * `assign`, which only 0.3.x reads (task-048, bug-026).
 */
export type MemoryOperation =
  'add' | 'submit' | 'approve' | 'reject' | 'deprecate' | 'start' | 'finalize' | 'sync' | 'amend' | 'park' | 'assign';

/**
 * Operation of a history entry; `null` for a commit that is not a WingFoil verb. WingFoil 0.2.2
 * reports the first five only (the other six read `null` there).
 */
export type HistoryOperation = MemoryOperation | null;

/** One entry of `memory history`. */
export interface HistoryEntry {
  sha: string;
  /** `Name <email>`. */
  author: string;
  /** ISO 8601 with offset. */
  timestamp: string;
  operation: HistoryOperation;
  from: string | null;
  to: string | null;
  /** `Name <email> (role)`. */
  approver: string | null;
  reason: string | null;
  subject: string;
}

/** `wingfoil memory history <id>`. */
export interface MemoryHistory {
  id: string;
  path: string;
  entries: HistoryEntry[];
}

/** `wingfoil memory submit <id>` and `memory approve <id>`. */
export interface MemoryTransition {
  id: string;
  path: string;
  from: string;
  to: string;
}

/** `wingfoil memory reject <id>`. */
export interface MemoryRejection extends MemoryTransition {
  reason: string;
}

/** `wingfoil memory add`. */
export interface MemoryAdded {
  id: string;
  path: string;
}
