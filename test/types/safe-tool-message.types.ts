/**
 * Type test of task-127 (AC-2): every contract field that carries a tool's text takes the branded
 * `SafeToolMessage`, so a raw `string` is refused. Checked by `npm run typecheck` (`tsc -p test`),
 * nothing runs. Red while the fields are `string`: the assignment compiles, the directive is unused
 * (TS2578). Reading a field as `string` stays allowed.
 */
import type { SyncError, UpdateSyncError, WritePush } from '../../contracts/src/index.js';

const raw: string = 'raw git text';

// @ts-expect-error a raw string is not a SafeToolMessage
export const syncMessage: SyncError['message'] = raw;

// @ts-expect-error a raw string is not a SafeToolMessage
export const updateMessage: NonNullable<UpdateSyncError['message']> = raw;

// @ts-expect-error a raw string is not a SafeToolMessage
export const updateFiles: NonNullable<UpdateSyncError['detail']>['files'] = [raw];

// @ts-expect-error a raw string is not a SafeToolMessage
export const pushMessage: NonNullable<WritePush['message']> = raw;

// Reading stays unchanged: the brand widens to string.
export const readBack: string = '' as unknown as SyncError['message'];
