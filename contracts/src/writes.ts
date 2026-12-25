/**
 * The governed writes on an element (spec-004 §3, §5; v0.2): the request bodies
 * (`contracts/api/element.submit.request.schema.json`, `element.decision.request.schema.json`) and
 * the success body (`contracts/api/write.response.schema.json`).
 */
import type { SafeToolMessage } from './tool-message.js';

/** `POST /api/p/:pid/elements/:eid/submit`. */
export interface ElementSubmitRequest {
  /** The status the page showed (spec-004 §4 row 9). */
  expectedStatus: string;
}

/** `POST /api/p/:pid/elements/:eid/approve` and `/reject`. */
export interface ElementDecisionRequest extends ElementSubmitRequest {
  /** At least one non-whitespace character, no NUL, at most 10 000 characters. */
  reason: string;
}

/** A commit made by the write: a `wf(…)` commit of the CLI (REQ-ARC-03). */
export interface WriteCommit {
  sha: string;
  subject: string;
}

/** The auto-push outcome (spec-010 §6). */
export type WritePushStatus = 'pushed' | 'off' | 'failed';

/** The `push` part of a write response. */
export interface WritePush {
  status: WritePushStatus;
  /**
   * On `failed`: a spec-010 §5 code, `push-timeout` or `internal` (an unexpected error, task-034
   * W4-4), rendered from the catalogue.
   */
  code?: string;
  /** On `failed`: git's message, verbatim. */
  message?: SafeToolMessage;
}

/** 200 of a governed write. */
export interface WriteResponse {
  /** The CLI's output. */
  result: Record<string, unknown>;
  commits: WriteCommit[];
  push: WritePush;
}

/** The codes a governed write refuses with (`contracts/api/write.refusal.schema.json`). */
export type WriteRefusalCode =
  | 'forbidden-origin'
  | 'unauthenticated'
  | 'not-found'
  | 'invalid-request'
  | 'not-in-team'
  | 'unsupported-version'
  | 'local-changes'
  /** Row 8: the copy is behind, diverged or on a detached HEAD (task-033). */
  | 'stale-copy'
  | 'element-changed'
  | 'cli-refused'
  | 'cli-output'
  | 'cli-timeout'
  | 'cli-not-found'
  | 'internal'
  | 'read-error'
  /** The CLI failed and left the element file changed without the write's commit (W2-1); `detail.file`. */
  | 'write-incomplete'
  /** A body too large or of a content type without a parser, before the handler (task-063 D63-10). */
  | 'payload-too-large'
  | 'unsupported-media-type';

/** The shipped UI presets (spec-005 §5; `contracts/api/ui-config.preset.request.schema.json`). */
export type UiPresetId = 'kanban' | 'scrum' | 'sw-life-cycle';

/** `POST /api/p/:pid/ui-config/preset` (v0.3, task-060). */
export interface UiConfigPresetRequest {
  preset: UiPresetId;
}

/** The `result` of the preset write's {@link WriteResponse}. */
export interface UiConfigPresetResult {
  /** Always `.wingfoil/ui.yaml`. */
  file: string;
  preset: UiPresetId;
}

/** The codes the preset write refuses with (`contracts/api/ui-config.preset.refusal.schema.json`). */
export type UiConfigPresetRefusalCode =
  | 'forbidden-origin'
  | 'unauthenticated'
  | 'not-found'
  | 'invalid-request'
  | 'not-in-team'
  | 'unsupported-version'
  /** `.wingfoil/ui.yaml` exists in the working tree, the index or at HEAD (spec-005 §5). */
  | 'ui-config-exists'
  | 'stale-copy'
  /** The rendered preset fails the schema or a semantic check; `detail.failure`. */
  | 'ui-config-invalid'
  | 'read-error'
  /** `git add` failed: git's message, local folders redacted. */
  | 'git-refused'
  /** The commit failed or is not the preset's single commit; `detail.file`, `detail.commit?`. */
  | 'write-incomplete'
  | 'cli-refused'
  | 'cli-output'
  | 'cli-timeout'
  | 'cli-not-found'
  | 'internal';
