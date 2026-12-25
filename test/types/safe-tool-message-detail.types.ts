/**
 * Type test of task-127's second rework (review R1): the nested `detail` of the public API errors.
 * `local-changes-in-the-way` `detail.files` and `cli-refused` `detail.reasons` carry tool text, so
 * a raw `string` array does not compile, whether assigned to the error or passed through the
 * transport's `envelope`. Checked by `npm run typecheck` and by `safe-tool-message-detail.test.ts`;
 * nothing runs. A `@ts-expect-error` left unused (TS2578) means the raw assignment compiled.
 */
import type { ApiError, GitResponse, SafeToolMessage, UpdateSyncError } from '../../contracts/src/index.js';
import type { GitOutcome, Refusal } from '../../server/src/writes/transport.js';
import { envelope } from '../../server/src/http/app.js';
import { redactLocalPaths } from '../../server/src/git/redact.js';

const ESC = String.fromCharCode(0x1b);
const rawFiles: string[] = [`dir/${ESC}[31m\u202ex.txt`];
const rawReasons: string[] = [`reason ${ESC}[0m`];

// @ts-expect-error the files in the way are SafeToolMessages
export const files: ApiError = {
  code: 'local-changes-in-the-way',
  message: 'Local changes are in the way',
  detail: { files: rawFiles },
};

// @ts-expect-error the reasons of a CLI refusal are SafeToolMessages
export const reasons: ApiError = {
  code: 'cli-refused',
  message: 'x' as SafeToolMessage,
  detail: { reasons: rawReasons },
};

// @ts-expect-error no open `detail` under `local-changes-in-the-way`: the fixed branch does not take the code
export const open: ApiError = { code: 'local-changes-in-the-way', message: 'm', detail: 'raw' };

// @ts-expect-error `envelope` takes the files as SafeToolMessages
export const envFiles = envelope('local-changes-in-the-way', 'm', { files: rawFiles });

// @ts-expect-error `envelope` takes the reasons as SafeToolMessages
export const envReasons = envelope('cli-refused', 'x' as SafeToolMessage, { reasons: rawReasons });

// @ts-expect-error a transport refusal's files are SafeToolMessages
export const refusal: Refusal = { code: 'local-changes-in-the-way', detail: { files: rawFiles } };

const rawError = { code: 'local-changes-in-the-way', message: 'm', detail: { files: rawFiles } } as const;
// @ts-expect-error a git outcome's error cannot carry raw files
export const outcome: GitOutcome = { status: 409, body: { error: rawError } };

// @ts-expect-error the last update error's files are SafeToolMessages
export const syncError: UpdateSyncError = { code: 'local-changes-in-the-way', detail: { files: rawFiles }, at: 'now' };

// --- The positive lines: the sanitiser's result fits ------------------------------------------------

const safe = rawFiles.map((f) => redactLocalPaths(f, {}, 'file-name'));
export const okFiles: ApiError = { code: 'local-changes-in-the-way', message: 'm', detail: { files: safe } };
export const okEnvFiles = envelope('local-changes-in-the-way', 'm', { files: safe });
export const okEnvReasons = envelope('cli-refused', redactLocalPaths('x', {}), {
  reasons: [redactLocalPaths('r', {}, 'line')],
});
export const okRefusal: Refusal = { code: 'local-changes-in-the-way', detail: { files: safe } };
export type Unused = GitResponse;
