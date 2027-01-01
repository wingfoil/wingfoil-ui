// task-139 — the Timeline page's model (AC-1, AC-2; spec-015 §2; design of 2026-12-31): the search
// held in the URL, the empty dates of a range filled in, the type filter recounted from `byType`,
// the fallback range at the first event, the shift by the range's length.
import { describe, expect, it } from 'vitest';
import {
  BAR_MAX_PX,
  BAR_MIN_PX,
  barHeight,
  barScale,
  type TimelineDay,
  dateInstant,
  fallbackRange,
  fillDays,
  rangeSearch,
  recount,
  shiftRange,
  timelineSearch,
} from '../../../web/src/timeline/model.js';

describe('rangeSearch and dateInstant (review round 1, F2, F3)', () => {
  it('keeps the type filter, drops the day, replaces the range', () => {
    expect(
      rangeSearch(
        { from: '2026-01-01', to: '2026-01-02', type: ['bug'], day: '2026-01-01' },
        { from: '2026-02-01', to: '2026-02-02' },
      ),
    ).toEqual({
      type: ['bug'],
      from: '2026-02-01',
      to: '2026-02-02',
    });
    expect(rangeSearch({}, { from: '2026-02-01', to: '2026-02-02' })).toEqual({ from: '2026-02-01', to: '2026-02-02' });
  });

  it('formats the API date unmoved, in a zone west of UTC as in one east of it', () => {
    for (const zone of ['America/Los_Angeles', 'Pacific/Honolulu', 'Europe/Rome', 'Asia/Tokyo']) {
      // The same instant in a browser zone: still 28 September (noon UTC is within 12 hours of it).
      const local = new Intl.DateTimeFormat('en', { timeZone: zone, dateStyle: 'medium' }).format(
        dateInstant('2026-09-28'),
      );
      expect(local).toBe('Sep 28, 2026');
    }
    expect(
      new Intl.DateTimeFormat('it', { timeZone: 'UTC', dateStyle: 'medium' }).format(dateInstant('2026-09-28')),
    ).toBe('28 set 2026');
  });
});

const DAY = {
  date: '2026-09-28',
  creations: 1,
  changes: 2,
  byType: [
    { type: 'task', creations: 1, changes: 1 },
    { type: 'bug', creations: 0, changes: 1 },
  ],
  events: [],
  more: false,
};

describe('timelineSearch', () => {
  it('keeps from, to, type and day, and drops what is not a date or a type list', () => {
    expect(timelineSearch({ from: '2026-09-28', to: '2026-09-30', type: 'task', day: '2026-09-28' })).toEqual({
      from: '2026-09-28',
      to: '2026-09-30',
      type: ['task'],
      day: '2026-09-28',
    });
    expect(timelineSearch({ from: 'tomorrow', to: 5, type: 7, day: '28/09' })).toEqual({});
    expect(timelineSearch({})).toEqual({});
  });
});

describe('fillDays', () => {
  it('lists every date of the range, empty ones with no event', () => {
    const days = fillDays('2026-09-28', '2026-09-30', [DAY]);
    expect(days.map((d) => d.date)).toEqual(['2026-09-28', '2026-09-29', '2026-09-30']);
    expect(days[0]).toMatchObject({ creations: 1, changes: 2 });
    expect(days[1]).toMatchObject({ creations: 0, changes: 0, events: [], more: false });
  });
});

describe('recount', () => {
  it('keeps the whole day without a type filter', () => {
    expect(recount(DAY, [])).toMatchObject({ creations: 1, changes: 2 });
  });
  it('counts only the chosen types, from byType', () => {
    expect(recount(DAY, ['bug'])).toMatchObject({ creations: 0, changes: 1 });
    expect(recount(DAY, ['task', 'bug'])).toMatchObject({ creations: 1, changes: 2 });
    expect(recount(DAY, ['adr'])).toMatchObject({ creations: 0, changes: 0 });
  });
});

describe('ranges', () => {
  it('falls back to 30 dates from the first event', () => {
    expect(fallbackRange('2026-09-28')).toEqual({ from: '2026-09-28', to: '2026-10-27' });
  });
  it('shifts a range by its own length, earlier and later', () => {
    expect(shiftRange({ from: '2026-09-28', to: '2026-09-30' }, 'earlier')).toEqual({
      from: '2026-09-25',
      to: '2026-09-27',
    });
    expect(shiftRange({ from: '2026-09-28', to: '2026-09-30' }, 'later')).toEqual({
      from: '2026-10-01',
      to: '2026-10-03',
    });
  });
});

describe('the bar scale (approver inspection I3)', () => {
  const mk = (date: string, creations: number, changes: number): TimelineDay => ({
    date,
    creations,
    changes,
    byType: [{ type: 'task', creations, changes }],
    events: [],
    more: false,
  });

  it('takes the largest count of the range, both sides together', () => {
    const days = [mk('2026-09-28', 3, 12), mk('2026-09-29', 0, 52), mk('2026-09-30', 7, 0)];
    expect(barScale(days, [])).toBe(52);
    expect(barScale([], [])).toBe(0);
  });

  it('recounts the scale for the chosen types', () => {
    const bug: TimelineDay = { ...mk('2026-09-29', 0, 40), byType: [{ type: 'bug', creations: 0, changes: 40 }] };
    expect(barScale([mk('2026-09-28', 1, 2), bug], ['task'])).toBe(2);
  });

  it('makes 12 and 52 different, keeps 0 at nothing and 1 visible', () => {
    expect(barHeight(0, 52)).toBe(0);
    expect(barHeight(52, 52)).toBe(BAR_MAX_PX);
    expect(barHeight(12, 52)).toBeLessThan(barHeight(52, 52));
    expect(barHeight(12, 52)).toBeGreaterThan(BAR_MIN_PX);
    expect(barHeight(1, 52)).toBe(BAR_MIN_PX);
    expect(barHeight(1, 1)).toBe(BAR_MAX_PX);
    expect(barHeight(3, 0)).toBe(0);
  });
});
