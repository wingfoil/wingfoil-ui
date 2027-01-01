// spec-015 §1, §2, §9 — task-138 AC-1, AC-2, AC-3: the time axis computed from the cached spec-002
// parse. `parseMemoryLog` gains a `skipped` list (a damaged `wf` record, a `wf(<type>): <verb>` subject
// naming no id or more than 256) apart from `warnings`; `timelineDays` groups the events per local day:
// creations above the axis, state changes below, `byType` as an array, at most 200 events per day cut
// at a commit boundary, 2 000 per response from the newest day, `offset` for the rest of one day.
// Written red first (qa); the module `server/src/git/timeline.ts` does not exist yet.
import { describe, expect, it } from 'vitest';
import {
  MAX_SUBJECT_IDS,
  parseMemoryLog,
  type MemoryEvent,
  type MemoryLog,
} from '../../../server/src/git/memory-log.js';
import {
  DAY_EVENTS_CAP,
  MAX_RANGE_DATES,
  RESPONSE_EVENTS_CAP,
  TimelineRequestError,
  timelineDays,
} from '../../../server/src/git/timeline.js';

const sha = (n: number): string => n.toString(16).padStart(40, '0');

function event(n: number, over: Partial<MemoryEvent> = {}): MemoryEvent {
  return {
    sha: sha(n),
    timestamp: '2026-09-28T10:00:00+00:00',
    author: 'Jordan <jordan@example.test>',
    operation: 'submit',
    type: 'task',
    id: `task-${String(n)}`,
    from: 'draft',
    to: 'pending',
    approver: null,
    reason: null,
    ...over,
  };
}

const log = (events: MemoryEvent[], skipped: string[] = []): MemoryLog => ({ events, warnings: [], skipped });
const ONE_DAY = { from: '2026-09-28', to: '2026-09-28' };

describe('timelineDays — the days (AC-1, R-02.1, R-03.1)', () => {
  it('counts creations and state changes per local day, oldest day first, empty days absent', () => {
    const events = [
      event(3, { timestamp: '2026-09-30T09:00:00+00:00', operation: 'approve' }),
      event(2, { timestamp: '2026-09-28T12:00:00+00:00', operation: 'submit' }),
      event(1, { timestamp: '2026-09-28T08:00:00+00:00', operation: 'add', from: null, to: 'draft' }),
    ];
    const res = timelineDays(log(events), { from: '2026-09-27', to: '2026-10-01' }, 'UTC');
    expect(res).toMatchObject({ from: '2026-09-27', to: '2026-10-01', timeZone: 'UTC', skipped: 0, truncated: false });
    expect(res.first).toBe('2026-09-28');
    expect(res.days.map((d) => [d.date, d.creations, d.changes, d.more])).toEqual([
      ['2026-09-28', 1, 1, false],
      ['2026-09-30', 0, 1, false],
    ]);
    // Listed events in git's order (newest commit first), the body of /events/memory.
    expect(res.days[0]!.events.map((e) => e.sha)).toEqual([sha(2), sha(1)]);
  });

  it('a change whose from and to are equal is still a state change', () => {
    const res = timelineDays(log([event(1, { operation: 'amend', from: 'draft', to: 'draft' })]), ONE_DAY, 'UTC');
    expect(res.days[0]).toMatchObject({ creations: 0, changes: 1 });
  });

  it('byType is an array, one row per type; wf(__proto__) is one more row, not a prototype change', () => {
    const res = timelineDays(
      log([
        event(3, { type: '__proto__', operation: 'add', from: null, to: 'draft' }),
        event(2, { type: 'bug' }),
        event(1, { type: 'task', operation: 'add', from: null, to: 'draft' }),
      ]),
      ONE_DAY,
      'UTC',
    );
    const rows = res.days[0]!.byType;
    expect(Array.isArray(rows)).toBe(true);
    expect([...rows].sort((a, b) => a.type.localeCompare(b.type))).toEqual([
      { type: '__proto__', creations: 1, changes: 0 },
      { type: 'bug', creations: 0, changes: 1 },
      { type: 'task', creations: 1, changes: 0 },
    ]);
    expect(({} as Record<string, unknown>)['creations']).toBeUndefined();
  });

  it('the day is the local date of the author date in the named zone (23:30 local)', () => {
    const e = event(1, { timestamp: '2026-09-29T03:30:00+00:00' });
    const ny = timelineDays(log([e]), { from: '2026-09-28', to: '2026-09-29' }, 'America/New_York');
    expect(ny.days.map((d) => d.date)).toEqual(['2026-09-28']);
    expect(ny.timeZone).toBe('America/New_York');
    const utc = timelineDays(log([e]), { from: '2026-09-28', to: '2026-09-29' }, 'UTC');
    expect(utc.days.map((d) => d.date)).toEqual(['2026-09-29']);
  });

  it('first is the oldest event of the whole parse, null when there is none; skipped is the count', () => {
    const none = timelineDays(log([], [sha(9), sha(8)]), ONE_DAY, 'UTC');
    expect(none).toMatchObject({ days: [], first: null, skipped: 2 });
    const res = timelineDays(log([event(2), event(1, { timestamp: '2026-01-05T00:00:00+00:00' })]), ONE_DAY, 'UTC');
    expect(res.first).toBe('2026-01-05');
  });
});

describe('timelineDays — bounds (AC-3, spec-015 §2)', () => {
  it('366 dates are read, 367 refused; a malformed date, to before from, a bad offset: invalid', () => {
    expect(MAX_RANGE_DATES).toBe(366);
    expect(() => timelineDays(log([]), { from: '2025-09-28', to: '2026-09-28' }, 'UTC')).not.toThrow();
    const bad: { from?: string; to?: string; offset?: number }[] = [
      { from: '2025-09-27', to: '2026-09-28' },
      { from: '2026-02-30', to: '2026-03-01' },
      { from: '2026-9-1', to: '2026-09-02' },
      { from: '2026-09-02', to: '2026-09-01' },
      { from: '2026-09-01', to: '2026-09-02', offset: 1 },
      { from: '2026-09-01', to: '2026-09-01', offset: -1 },
      { from: '2026-09-01', to: '2026-09-01', offset: 1.5 },
    ];
    for (const q of bad) {
      expect(() => timelineDays(log([]), q, 'UTC'), JSON.stringify(q)).toThrow(TimelineRequestError);
    }
  });

  it('a day lists at most 200 events, cut at a commit boundary; the rest by offset', () => {
    expect(DAY_EVENTS_CAP).toBe(200);
    const events = Array.from({ length: 201 }, (_, i) => event(1000 - i, { id: `task-${String(i)}` }));
    const first = timelineDays(log(events), ONE_DAY, 'UTC');
    expect(first.days[0]).toMatchObject({ creations: 0, changes: 201, more: true });
    expect(first.days[0]!.events).toHaveLength(200);
    const rest = timelineDays(log(events), { ...ONE_DAY, offset: 200 }, 'UTC');
    expect(rest.days[0]!.events.map((e) => e.sha)).toEqual([events[200]!.sha]);
    expect(rest.days[0]!.more).toBe(false);
  });

  it('events of one grouped commit are never split by the cap; an offset inside one is refused', () => {
    const group = [0, 1, 2].map((k) => event(10, { id: `task-g${String(k)}` }));
    const singles = Array.from({ length: 199 }, (_, i) => event(5000 - i, { id: `task-s${String(i)}` }));
    const events = [...singles, ...group, event(9)];
    const res = timelineDays(log(events), ONE_DAY, 'UTC');
    expect(res.days[0]!.events).toHaveLength(202);
    expect(res.days[0]!.more).toBe(true);
    expect(() => timelineDays(log(events), { ...ONE_DAY, offset: 200 }, 'UTC')).toThrow(TimelineRequestError);
  });

  it('a response lists at most 2 000 events from the newest day; older days keep counts only', () => {
    expect(RESPONSE_EVENTS_CAP).toBe(2000);
    const events: MemoryEvent[] = [];
    let n = 1;
    for (const day of ['30', '29', '28', '27', '26', '25', '24', '23', '22', '21', '20']) {
      for (let i = 0; i < 200; i += 1) {
        events.push(event(n, { timestamp: `2026-09-${day}T10:00:00+00:00`, id: `task-${String(n)}` }));
        n += 1;
      }
    }
    const res = timelineDays(log(events), { from: '2026-09-20', to: '2026-09-30' }, 'UTC');
    expect(res.truncated).toBe(true);
    expect(res.days.reduce((sum, d) => sum + d.events.length, 0)).toBeLessThanOrEqual(2000);
    const oldest = res.days[0]!;
    expect(oldest.date).toBe('2026-09-20');
    expect(oldest.events).toEqual([]);
    expect(oldest).toMatchObject({ changes: 200, more: true });
    expect(res.days.at(-1)!.events).toHaveLength(200);
  });
});

describe('parseMemoryLog — the skipped list (AC-2)', () => {
  const rec = (n: number, subject: string, patch = '') =>
    `${sha(n)}\0${'2026-09-29T15:20:00'}+00:00\0Jordan <jordan@example.test>\0${subject}\0\0\n\n${patch}`;
  const parse = (out: string) =>
    parseMemoryLog(
      out,
      [...out.matchAll(/(?:^|\n)([0-9a-f]{40})\0/g)].map((m) => m[1]!),
    );

  it('lists a wf subject naming no id, and one naming more than 256 ids; not a non-wf commit or assign', () => {
    const many = Array.from({ length: MAX_SUBJECT_IDS + 1 }, (_, i) => `task-${String(i)}`).join(' ');
    const out = [
      rec(5, 'wf(task): approve'),
      rec(4, `wf(task): submit ${many}`),
      rec(3, 'chore: bump'),
      rec(2, 'wf(task): assign task-001'),
      rec(1, 'wf(config): sync'),
    ].join('');
    expect(parse(out).skipped).toEqual([sha(5), sha(4)]);
  });

  it('lists a wf record with an unreadable date', () => {
    const bad = `${sha(1)}\0not-a-date\0Jordan <jordan@example.test>\0wf(task): add task-001\0\0\n\n`;
    expect(parse(bad).skipped).toEqual([sha(1)]);
  });

  it('an empty log skips nothing', () => {
    expect(parseMemoryLog('', []).skipped).toEqual([]);
  });
});
