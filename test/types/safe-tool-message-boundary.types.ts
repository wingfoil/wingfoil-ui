/**
 * Type test of task-127's rework (review R1, R2): the rest of the type boundary. Every contract field
 * and transport function that carries git's or the CLI's text refuses a raw `string`; the brand has
 * one constructor, `redactLocalPaths`. Checked by `npm run typecheck` and by
 * `safe-tool-message-boundary.test.ts`; nothing runs. A `@ts-expect-error` left unused (TS2578)
 * means the raw assignment compiled.
 */
import type {
  ApiError,
  ConfigSection,
  DirectiveList,
  DirectivesList,
  DnaShow,
  ElementList,
  MemorySearch,
  ProjectRefusalBody,
  SafeToolMessage,
} from '../../contracts/src/index.js';
import { envelope } from '../../server/src/http/app.js';
import * as redact from '../../server/src/git/redact.js';
import { redactLocalPaths } from '../../server/src/git/redact.js';

const raw: string = 'raw tool text';

// --- R1: every tool-text sink -----------------------------------------------------------------------

// @ts-expect-error a `cli-refused` message is a SafeToolMessage
export const cliRefused: ApiError = { code: 'cli-refused', message: raw };

// @ts-expect-error a `git-refused` message is a SafeToolMessage
export const gitRefused: ApiError = { code: 'git-refused', message: raw };

// @ts-expect-error a tool code cannot hide in the fixed-message branch
export const unknownCode: ApiError = { code: 'whatever', message: raw };

// @ts-expect-error the project list's `git-refused` message is a SafeToolMessage
export const projectRefusal: ProjectRefusalBody = { error: { code: 'git-refused', message: raw } };

// @ts-expect-error the warnings of a config section are SafeToolMessages
export const sectionWarnings: ConfigSection<DnaShow> = { data: {} as DnaShow, warnings: [raw] };

// @ts-expect-error the warnings of the element list are SafeToolMessages
export const elementWarnings: Pick<ElementList, 'warnings'> = { warnings: [raw] };

// @ts-expect-error the element list's message is a SafeToolMessage
export const elementMessage: NonNullable<ElementList['message']> = raw;

// @ts-expect-error the warnings of the directive list are SafeToolMessages
export const directiveWarnings: Pick<DirectiveList, 'warnings'> = { warnings: [raw] };

// @ts-expect-error the warnings of `directives list` as the adapter returns it are SafeToolMessages
export const cliDirectiveWarnings: Pick<DirectivesList, 'warnings'> = { warnings: [raw] };

// @ts-expect-error the message of `memory search` as the adapter returns it is a SafeToolMessage
export const searchMessage: NonNullable<MemorySearch['message']> = raw;

// @ts-expect-error the transport's envelope takes a sanitised message under a tool code
export const rawEnvelope = envelope('git-refused', raw);

// @ts-expect-error the same for `cli-refused`
export const rawCliEnvelope = envelope('cli-refused', raw);

// --- R2: the one constructor ------------------------------------------------------------------------

// @ts-expect-error `neutraliseFileName` is gone: no second source of the brand
export const second = redact.neutraliseFileName;

// @ts-expect-error a plain string is not a SafeToolMessage
export const notBranded: SafeToolMessage = raw;

// --- The positive lines: the sanitiser's result fits every sink --------------------------------------

const safe = redactLocalPaths(raw, {});
export const okCli: ApiError = { code: 'cli-refused', message: safe };
export const okGit: ProjectRefusalBody = { error: { code: 'git-refused', message: safe } };
export const okFixed: ApiError = { code: 'not-found', message: 'Not found' };
export const okEnvelope = envelope('git-refused', safe);
export const okFile = redactLocalPaths('a/b.txt', {}, 'file-name');
