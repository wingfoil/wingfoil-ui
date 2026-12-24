/**
 * Types of the project-list bodies (spec-004 §3, spec-006 §2–§3), matching the schemas of
 * `contracts/api/` (`projects.item.schema.json`, `projects.*.schema.json`; checked by
 * `test/contracts/api-projects-schema.test.ts`).
 */
import type { SafeToolMessage } from './tool-message.js';

/**
 * Whether a listed project can be opened, computed on every read of the list (spec-006 §2):
 * `folder-not-found` (S-19.1), `not-wingfoil` (`.wingfoil/` removed since the add) or
 * `cli-not-found` (S-10.2).
 */
export type Availability = 'ok' | 'folder-not-found' | 'not-wingfoil' | 'cli-not-found';

/** One entry of `GET /api/projects`; also the answer of a successful add or clone (201). */
export interface ProjectListItem {
  /** Opaque project id (REQ-SEC-04). */
  id: string;
  /** `dna.project.name` read at add time, else the folder's base name. */
  name: string;
  /** Realpath of the working directory at add time. */
  path: string;
  /** URL of `origin` without userinfo, or `""`. */
  remote: string;
  availability: Availability;
  /** The install command, with `cli-not-found` only. */
  command?: string;
}

/**
 * The `code` of a refused add or clone (422, spec-006 §3; `contracts/api/projects.refusal.schema.json`).
 * `directory-inside-project` and `inside-state-dir` refuse a clone target inside a listed project or
 * the local state directory (decided by the user 2026-10-06). `credentials-in-url` refuses a clone URL
 * with userinfo in an http(s)/ftp(s) URL (bug-006, decided by the user 2026-10-10).
 * `remote-not-owned` refuses a local repository another user owns (bug-010, task-033 D33-1).
 */
export type ProjectRefusalCode =
  | 'folder-not-found'
  | 'not-wingfoil'
  | 'already-listed'
  | 'directory-not-empty'
  | 'directory-inside-project'
  | 'inside-state-dir'
  | 'cli-not-found'
  | 'state-dir-inside-project'
  | 'git-refused'
  | 'credentials-in-url'
  /** A local repository to clone that another user owns (bug-010, task-033 D33-1). */
  | 'remote-not-owned'
  /** A local repository to clone that git cannot read (review round 2 F9). */
  | 'remote-unreadable';

/** The envelope of a refused add or clone (spec-004 §5); `detail` holds the catalogue arguments. */
export type ProjectRefusalBody =
  | {
      /** git's message, sanitised (task-127). */
      error: { code: 'git-refused'; message: SafeToolMessage; detail?: Record<string, unknown> };
    }
  | {
      error: { code: Exclude<ProjectRefusalCode, 'git-refused'>; message: string; detail?: Record<string, unknown> };
    };

/** Body of `GET /api/projects`. */
export interface ProjectListResponse {
  /** In insertion order (S-17.1). */
  projects: ProjectListItem[];
}

/** A figure of the projects summary the card shows, or why not (task-105 D105-2). */
export type SummaryFigure<T extends object, C extends string> =
  ({ state: 'shown' } & T) | { state: 'unavailable'; reason: { code: C } };

/**
 * The project completion of a summary item: `GET /api/p/:pid/progress`'s `figures.completion`
 * percent or its code; `read-failed` where that route would refuse.
 */
export type SummaryCompletion = SummaryFigure<
  { percent: number },
  'no-reference-categories' | 'no-linked-elements' | 'read-failed'
>;

/**
 * The Requires you count of a summary item: `GET /api/p/:pid/today`'s remembered role view and the
 * length of its Requires you; `not-in-team` where it answers no role view, `read-failed` where it
 * would refuse.
 */
export type SummaryRequiresYou = SummaryFigure<{ view: string; count: number }, 'not-in-team' | 'read-failed'>;

/**
 * Why a summary item has no figure: the list's availability, or `repository-unavailable` when git
 * cannot read the repository (task-101).
 */
export type SummaryUnavailableCode = Exclude<Availability, 'ok'> | 'repository-unavailable';

/** One item of `GET /api/projects/summary`. */
export type ProjectSummaryItem =
  | { id: string; state: 'shown'; completion: SummaryCompletion; requiresYou: SummaryRequiresYou }
  | { id: string; state: 'unavailable'; reason: { code: SummaryUnavailableCode } };

/**
 * Body of `GET /api/projects/summary` (`contracts/api/projects.summary.response.schema.json`;
 * task-105): one item per listed project, in the order of `GET /api/projects`.
 */
export interface ProjectsSummaryResponse {
  projects: ProjectSummaryItem[];
}

/** Body of `POST /api/projects`. */
export interface ProjectAddRequest {
  /** Absolute path of the folder holding `.wingfoil/`, or one starting with `~`. */
  path: string;
}

/** Body of `POST /api/projects/clone`. */
export interface CloneRequest {
  /** The remote, as git accepts it (must not start with `-`). */
  url: string;
  /** New or empty working directory (absolute, or starting with `~`); default `~/projects/<repo>`. */
  directory?: string;
}
