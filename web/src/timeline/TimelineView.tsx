/**
 * The Timeline page's time axis (US-R-02, US-R-03; spec-015 §2; ux-reference §4.12; task-139): per
 * day one column — creations above, state changes below, as text and bars — and the events of the
 * open day. The range, the type filter and the open day live in the URL. The columns are a real
 * list, readable without colour, by keyboard and screen reader.
 */
import type { InfiniteData, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { QueryError } from '../docs/QueryError.js';
import { memberName } from '../element/model.js';
import { keyText } from '../text/key-text.js';
import {
  barHeight,
  barScale,
  dateInstant,
  fallbackRange,
  fillDays,
  listedCount,
  rangeSearch,
  recount,
  shiftRange,
  type TimelineAnswer,
  type TimelineDay,
  type TimelineEvent,
  type TimelineSearch,
} from './model.js';
import './timeline.css';

/** The space between inline parts (not text: the catalogue rule does not apply). */
const SPACE = ' ';

/** Props of {@link TimelineView}. */
export interface TimelineViewProps {
  pid: string;
  search: TimelineSearch;
  answer: UseQueryResult<TimelineAnswer>;
  /** The open day's events, read page after page (`from` = `to` = the day, `offset`). */
  dayEvents: UseInfiniteQueryResult<InfiniteData<TimelineAnswer>>;
}

/** A calendar date of the API in the user's locale, never moved by the browser's zone. */
function useDateLabel(): (date: string) => string {
  const intl = useIntl();
  return (date) => intl.formatDate(dateInstant(date), { timeZone: 'UTC', dateStyle: 'medium' });
}

function EventItem({
  pid,
  event,
  timeZone,
}: {
  pid: string;
  event: TimelineEvent;
  timeZone: string | undefined;
}): ReactNode {
  const intl = useIntl();
  const link = (chunks: ReactNode): ReactNode => (
    <Link to="/p/$pid/e/$eid" params={{ pid, eid: event.id }}>
      {chunks}
    </Link>
  );
  const values = { link, id: keyText(event.id), from: keyText(event.from ?? ''), to: keyText(event.to ?? '') };
  return (
    <li className="timeline-event">
      <time dateTime={event.timestamp}>
        {intl.formatTime(event.timestamp, { hour: '2-digit', minute: '2-digit', ...(timeZone ? { timeZone } : {}) })}
      </time>
      {SPACE}
      <span>
        {event.operation === 'add' ? (
          <FormattedMessage id="timeline.event.created" values={values} />
        ) : event.from !== null && event.to !== null ? (
          <FormattedMessage id="timeline.event.change" values={values} />
        ) : (
          <FormattedMessage id="timeline.event.other" values={{ ...values, operation: keyText(event.operation) }} />
        )}
      </span>
      {SPACE}
      <span className="muted">{keyText(memberName(event.author))}</span>
    </li>
  );
}

function withoutType(search: TimelineSearch): TimelineSearch {
  const { type: _drop, ...rest } = search;
  return rest;
}

/** The page. */
export function TimelineView({ pid, search, answer, dayEvents }: TimelineViewProps): ReactNode {
  const intl = useIntl();
  const dateLabel = useDateLabel();
  const navigate = useNavigate();
  const data = answer.data;
  const types = useMemo(() => search.type ?? [], [search.type]);

  const go = (next: TimelineSearch, replace = false): void => {
    void navigate({ to: '/p/$pid/timeline', params: { pid }, search: next, replace });
  };

  // The first open of a repository whose history is older than the default range: start at `first`.
  const noRange = search.from === undefined && search.to === undefined;
  const fallback = data && noRange && data.days.length === 0 && data.first !== null ? fallbackRange(data.first) : null;
  useEffect(() => {
    if (fallback) {
      void navigate({ to: '/p/$pid/timeline', params: { pid }, search: rangeSearch(search, fallback), replace: true });
    }
  }, [fallback, navigate, pid, search]);

  const days = useMemo(() => (data ? fillDays(data.from, data.to, data.days) : []), [data]);
  // The types of the range and the selected ones (a type the range lacks stays removable).
  const allTypes = useMemo(
    () => [...new Set([...(data?.days ?? []).flatMap((d) => d.byType.map((t) => t.type)), ...types])].sort(),
    [data, types],
  );
  const scale = useMemo(() => barScale(days, types), [days, types]);
  const open = days.find((d) => d.date === search.day);

  // On opening a range the open day (or else the newest day) is brought into view, after layout.
  const list = useRef<HTMLOListElement>(null);
  const scrolledTo = useRef<string | null>(null);
  const rangeKey = data ? `${data.from}..${data.to}` : null;
  useLayoutEffect(() => {
    const el = list.current;
    if (!el || rangeKey === null || scrolledTo.current === rangeKey) return;
    const target =
      el.querySelector<HTMLElement>('[aria-pressed="true"]') ?? el.querySelector<HTMLElement>('li:last-child button');
    if (!target) return;
    scrolledTo.current = rangeKey;
    const left = target.offsetLeft + target.offsetWidth / 2 - el.clientWidth / 2;
    el.scrollLeft = Math.max(0, left);
  });
  const empty = data !== undefined && data.days.length === 0;

  const toggleType = (type: string): void => {
    const next = types.includes(type) ? types.filter((t) => t !== type) : [...types, type];
    const { type: _drop, ...rest } = search;
    go(next.length > 0 ? { ...rest, type: next } : rest, true);
  };

  let body: ReactNode;
  if (answer.error && !data) {
    body = <QueryError error={answer.error} />;
  } else if (!data) {
    body = (
      <p className="muted" role="status">
        <FormattedMessage id="timeline.loading" />
      </p>
    );
  } else {
    const range = { from: data.from, to: data.to };
    const loaded = dayEvents.data?.pages ?? [];
    const dayList = loaded.flatMap((page) => page.days.flatMap((d) => d.events));
    const shown = dayList.filter((e) => types.length === 0 || types.includes(e.type));
    body = (
      <div role="tabpanel" aria-labelledby="timeline-tab-axis" className="timeline-panel">
        <div className="timeline-range">
          <Link to="/p/$pid/timeline" params={{ pid }} search={rangeSearch(search, shiftRange(range, 'earlier'))}>
            <FormattedMessage id="timeline.earlier" />
          </Link>
          <span>
            <FormattedMessage id="timeline.range" values={{ from: dateLabel(range.from), to: dateLabel(range.to) }} />
          </span>
          <Link to="/p/$pid/timeline" params={{ pid }} search={rangeSearch(search, shiftRange(range, 'later'))}>
            <FormattedMessage id="timeline.later" />
          </Link>
        </div>
        {allTypes.length > 0 && (
          <div className="timeline-types" role="group" aria-label={intl.formatMessage({ id: 'timeline.types.label' })}>
            {allTypes.map((t) => (
              <button
                key={t}
                type="button"
                className="timeline-type"
                aria-pressed={types.includes(t)}
                onClick={() => toggleType(t)}
              >
                {keyText(t)}
              </button>
            ))}
            {types.length > 0 && (
              <button type="button" className="timeline-type" onClick={() => go(withoutType(search), true)}>
                <FormattedMessage id="timeline.types.clear" />
              </button>
            )}
          </div>
        )}
        {empty && (
          <p className="muted">
            <FormattedMessage id="timeline.empty" />
            {SPACE}
            {data.first !== null && (
              <Link to="/p/$pid/timeline" params={{ pid }} search={rangeSearch(search, fallbackRange(data.first))}>
                <FormattedMessage id="timeline.empty.first" />
              </Link>
            )}
          </p>
        )}
        {data.truncated && (
          <p className="muted" role="status">
            <FormattedMessage id="timeline.truncated" />
          </p>
        )}
        <ol ref={list} className="timeline-days" aria-label={intl.formatMessage({ id: 'timeline.days.label' })}>
          {days.map((d) => (
            <DayColumn
              key={d.date}
              day={d}
              types={types}
              scale={scale}
              selected={d.date === search.day}
              onOpen={() => go({ ...search, day: d.date }, true)}
            />
          ))}
        </ol>
        {open && (
          <section className="timeline-open" aria-busy={dayEvents.isFetching}>
            {dayEvents.error && (
              <>
                <QueryError error={dayEvents.error} />
                <button type="button" onClick={() => void dayEvents.refetch()}>
                  <FormattedMessage id="timeline.events.retry" />
                </button>
              </>
            )}
            {dayEvents.isPending && !dayEvents.error && (
              <p className="muted" role="status">
                <FormattedMessage id="timeline.events.loading" />
              </p>
            )}
            {loaded.length > 0 && (
              <>
                <ol aria-label={intl.formatMessage({ id: 'timeline.events.label' }, { date: dateLabel(open.date) })}>
                  {shown.map((e) => (
                    <EventItem key={`${e.sha}-${e.id}-${e.operation}`} pid={pid} event={e} timeZone={data.timeZone} />
                  ))}
                </ol>
                {shown.length === 0 && !dayEvents.hasNextPage && (
                  <p className="muted">
                    <FormattedMessage id="timeline.events.none" />
                  </p>
                )}
                <p className="muted" role="status">
                  <FormattedMessage id="timeline.events.shown" values={{ count: listedCount(loaded) }} />
                </p>
              </>
            )}
            {dayEvents.hasNextPage && !dayEvents.error && (
              <button
                type="button"
                disabled={dayEvents.isFetchingNextPage}
                onClick={() => void dayEvents.fetchNextPage()}
              >
                {dayEvents.isFetchingNextPage ? (
                  <FormattedMessage id="timeline.events.more.loading" />
                ) : (
                  <FormattedMessage id="timeline.events.more" />
                )}
              </button>
            )}
            {dayEvents.hasNextPage && dayEvents.error && (
              <button type="button" onClick={() => void dayEvents.fetchNextPage()}>
                <FormattedMessage id="timeline.events.retry" />
              </button>
            )}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="page timeline">
      <h1 className="page-title">
        <FormattedMessage id="timeline.title" />
      </h1>
      <div role="tablist" aria-label={intl.formatMessage({ id: 'timeline.views.label' })}>
        <button type="button" role="tab" id="timeline-tab-axis" aria-selected="true" className="timeline-tab">
          <FormattedMessage id="timeline.tab.axis" />
        </button>
      </div>
      {body}
    </div>
  );
}

function DayColumn({
  day,
  types,
  scale,
  selected,
  onOpen,
}: {
  day: TimelineDay;
  types: readonly string[];
  scale: number;
  selected: boolean;
  onOpen: () => void;
}): ReactNode {
  const dateLabel = useDateLabel();
  const counts = recount(day, types);
  const none = counts.creations === 0 && counts.changes === 0;
  return (
    <li className="timeline-day">
      <button type="button" className="timeline-day-button" aria-pressed={selected} onClick={onOpen}>
        <span className="timeline-bar timeline-bar-up" style={{ height: `${barHeight(counts.creations, scale)}px` }} />
        <span className="timeline-date">{dateLabel(day.date)}</span>
        <span className="timeline-bar timeline-bar-down" style={{ height: `${barHeight(counts.changes, scale)}px` }} />
        <span className="timeline-counts">
          {none ? (
            <span className="muted">
              <FormattedMessage id="timeline.day.none" />
            </span>
          ) : (
            <>
              {counts.creations > 0 && (
                <span>
                  <FormattedMessage id="timeline.day.creations" values={{ count: counts.creations }} />
                </span>
              )}
              {counts.changes > 0 && (
                <span>
                  <FormattedMessage id="timeline.day.changes" values={{ count: counts.changes }} />
                </span>
              )}
            </>
          )}
        </span>
      </button>
    </li>
  );
}
