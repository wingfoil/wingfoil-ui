/**
 * The time axis of spec-015 §2 (task-138): the Memory events of the cached spec-002 parse grouped per
 * local day. Pure: no git process, the parse is read from the snapshot. Counts are complete; the
 * listed events are bounded ({@link DAY_EVENTS_CAP} per day, {@link RESPONSE_EVENTS_CAP} in all,
 * both cut at a commit boundary).
 */
import type { MemoryEvent, MemoryLog } from './memory-log.js';

/** The most dates one range may span. */
export const MAX_RANGE_DATES = 366;
/** The most events one day lists (cut at a commit boundary). */
export const DAY_EVENTS_CAP = 200;
/** The most events one response lists, filled from the newest day. */
export const RESPONSE_EVENTS_CAP = 2000;
/** Default range: this many dates ending at `to`. */
const DEFAULT_RANGE_DATES = 30;

const DAY_MS = 86_400_000;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The query is not valid (400 `invalid-request`). */
export class TimelineRequestError extends Error {
  override name = 'TimelineRequestError';
}

export interface TimelineQuery {
  from?: string;
  to?: string;
  offset?: number;
}

export interface TimelineTypeRow {
  type: string;
  creations: number;
  changes: number;
}

export interface TimelineDay {
  date: string;
  creations: number;
  changes: number;
  byType: TimelineTypeRow[];
  events: MemoryEvent[];
  more: boolean;
}

export interface TimelineDays {
  from: string;
  to: string;
  timeZone: string;
  days: TimelineDay[];
  skipped: number;
  truncated: boolean;
  first: string | null;
}

/** A calendar date as a UTC day number, or `undefined` when it is no valid date. */
function dayNumber(date: string): number | undefined {
  const m = DATE.exec(date);
  if (!m) return undefined;
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const back = new Date(ms);
  if (back.toISOString().slice(0, 10) !== date) return undefined;
  return Math.floor(ms / DAY_MS);
}

const dateOfDay = (day: number): string => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** The local date `YYYY-MM-DD` of `instant` in `timeZone`. */
function localDate(format: Intl.DateTimeFormat, instant: Date): string {
  const parts = format.formatToParts(instant);
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year').padStart(4, '0')}-${get('month')}-${get('day')}`;
}

function mustDay(date: string): number {
  const day = dayNumber(date);
  if (day === undefined) throw new TimelineRequestError('invalid date');
  return day;
}

/** The days of `log` in `query`'s range, in `timeZone` (spec-015 §2). Throws {@link TimelineRequestError}. */
export function timelineDays(
  log: MemoryLog,
  query: TimelineQuery,
  timeZone: string,
  now: Date = new Date(),
): TimelineDays {
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const toDay = query.to !== undefined ? mustDay(query.to) : mustDay(localDate(format, now));
  const fromDay = query.from !== undefined ? mustDay(query.from) : toDay - (DEFAULT_RANGE_DATES - 1);
  if (fromDay > toDay || toDay - fromDay + 1 > MAX_RANGE_DATES) throw new TimelineRequestError('invalid range');
  const { offset } = query;
  if (offset !== undefined && (!Number.isInteger(offset) || offset < 0 || fromDay !== toDay)) {
    throw new TimelineRequestError('invalid offset');
  }

  const byDate = new Map<string, MemoryEvent[]>();
  let first: string | null = null;
  for (const event of log.events) {
    const instant = new Date(event.timestamp);
    if (Number.isNaN(instant.getTime())) continue;
    const date = localDate(format, instant);
    if (first === null || date < first) first = date;
    const day = dayNumber(date);
    if (day === undefined || day < fromDay || day > toDay) continue;
    const list = byDate.get(date);
    if (list) list.push(event);
    else byDate.set(date, [event]);
  }

  const dates = [...byDate.keys()].sort();
  const days: TimelineDay[] = [];
  let listed = 0;
  let truncated = false;
  // Newest day first fills the response budget; the result is oldest first.
  for (let i = dates.length - 1; i >= 0; i -= 1) {
    const date = dates[i]!;
    const events = byDate.get(date)!;
    const types = new Map<string, TimelineTypeRow>();
    let creations = 0;
    for (const e of events) {
      let row = types.get(e.type);
      if (!row) types.set(e.type, (row = { type: e.type, creations: 0, changes: 0 }));
      if (e.operation === 'add') {
        creations += 1;
        row.creations += 1;
      } else row.changes += 1;
    }
    let start = offset ?? 0;
    if (start > 0 && start < events.length && events[start]!.sha === events[start - 1]!.sha) {
      throw new TimelineRequestError('offset inside a commit');
    }
    start = Math.min(start, events.length);
    const budget = Math.min(DAY_EVENTS_CAP, RESPONSE_EVENTS_CAP - listed);
    let end = start;
    // A commit starting below the cap is listed whole.
    while (end < events.length && end - start < budget) {
      const sha = events[end]!.sha;
      while (end < events.length && events[end]!.sha === sha) end += 1;
    }
    const more = end < events.length;
    if (more && budget < DAY_EVENTS_CAP) truncated = true;
    listed += end - start;
    days.push({
      date,
      creations,
      changes: events.length - creations,
      byType: [...types.values()],
      events: events.slice(start, end),
      more,
    });
  }
  days.reverse();
  return {
    from: dateOfDay(fromDay),
    to: dateOfDay(toDay),
    timeZone,
    days,
    skipped: log.skipped.length,
    truncated,
    first,
  };
}
