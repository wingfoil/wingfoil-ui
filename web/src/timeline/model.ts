/**
 * The Timeline page's model (task-139; spec-015 §2): the search held in the URL, the empty dates of
 * a range filled in, the type filter recounted from `byType`, the fallback range and the shift of a
 * range by its own length. Dates are `YYYY-MM-DD` strings; arithmetic is in UTC days.
 */

/** One event of a day (`timeline-days.schema.json`). */
export interface TimelineEvent {
  sha: string;
  timestamp: string;
  author: string;
  operation: string;
  type: string;
  id: string;
  from: string | null;
  to: string | null;
  approver: string | null;
  reason: string | null;
}

/** The per-type counts of a day. */
export interface TimelineTypeCount {
  type: string;
  creations: number;
  changes: number;
}

/** One day of the answer. */
export interface TimelineDay {
  date: string;
  creations: number;
  changes: number;
  byType: TimelineTypeCount[];
  events: TimelineEvent[];
  more: boolean;
}

/** `GET /timeline/days`. */
export interface TimelineAnswer {
  from: string;
  to: string;
  timeZone: string;
  days: TimelineDay[];
  skipped: number;
  truncated: boolean;
  first: string | null;
}

/** The keys of the page held in the URL. */
export interface TimelineSearch {
  from?: string;
  to?: string;
  type?: string[];
  day?: string;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
/** The default range: 30 dates (spec-015 §2). */
const DEFAULT_DATES = 30;

function isDate(value: unknown): value is string {
  return typeof value === 'string' && DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** The page's own keys from a raw search; anything else is dropped. */
export function timelineSearch(search: Record<string, unknown>): TimelineSearch {
  const out: TimelineSearch = {};
  if (isDate(search.from)) out.from = search.from;
  if (isDate(search.to)) out.to = search.to;
  const raw = search.type;
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  const types = list.filter((t): t is string => typeof t === 'string' && t.length > 0);
  if (types.length > 0) out.type = types;
  if (isDate(search.day)) out.day = search.day;
  return out;
}

function toMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function fromMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** `date` moved by `days` days. */
export function addDays(date: string, days: number): string {
  return fromMs(toMs(date) + days * DAY_MS);
}

/** Every date of `from`..`to`, the days the answer lacks as empty ones. */
export function fillDays(from: string, to: string, days: readonly TimelineDay[]): TimelineDay[] {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const out: TimelineDay[] = [];
  for (let ms = toMs(from); ms <= toMs(to); ms += DAY_MS) {
    const date = fromMs(ms);
    out.push(byDate.get(date) ?? { date, creations: 0, changes: 0, byType: [], events: [], more: false });
  }
  return out;
}

/** The day's counts for the chosen types (all of them when `types` is empty). */
export function recount(day: TimelineDay, types: readonly string[]): { creations: number; changes: number } {
  if (types.length === 0) return { creations: day.creations, changes: day.changes };
  let creations = 0;
  let changes = 0;
  for (const t of day.byType) {
    if (!types.includes(t.type)) continue;
    creations += t.creations;
    changes += t.changes;
  }
  return { creations, changes };
}

/** The height of the longest bar, and of the shortest bar of a day that has events (px). */
export const BAR_MAX_PX = 96;
export const BAR_MIN_PX = 6;

/** The largest count, creations or state changes, of any day of the range (one scale for both sides). */
export function barScale(days: readonly TimelineDay[], types: readonly string[]): number {
  let max = 0;
  for (const d of days) {
    const { creations, changes } = recount(d, types);
    max = Math.max(max, creations, changes);
  }
  return max;
}

/** A bar's height for `count` on a scale of `max`: 0 for nothing, never under the minimum otherwise. */
export function barHeight(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  return Math.max(BAR_MIN_PX, Math.round((count / max) * BAR_MAX_PX));
}

/** The range that starts at the first event: 30 dates. */
export function fallbackRange(first: string): { from: string; to: string } {
  return { from: first, to: addDays(first, DEFAULT_DATES - 1) };
}

/** The page's search for another range: the type filter kept, the open day deliberately reset. */
export function rangeSearch(search: TimelineSearch, range: { from: string; to: string }): TimelineSearch {
  return { ...(search.type ? { type: search.type } : {}), from: range.from, to: range.to };
}

/** The instant a calendar date is formatted from: noon UTC, shown in UTC, so the API's date never moves. */
export function dateInstant(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

/** The events the pages of a day list so far: the `offset` of the next page (unfiltered, as the server counts). */
export function listedCount(pages: readonly TimelineAnswer[]): number {
  return pages.reduce((sum, page) => sum + page.days.reduce((n, d) => n + d.events.length, 0), 0);
}

/** The range moved by its own length (at most 366 dates, as the server). */
export function shiftRange(
  range: { from: string; to: string },
  direction: 'earlier' | 'later',
): { from: string; to: string } {
  const length = Math.round((toMs(range.to) - toMs(range.from)) / DAY_MS) + 1;
  const step = direction === 'earlier' ? -length : length;
  return { from: addDays(range.from, step), to: addDays(range.to, step) };
}
