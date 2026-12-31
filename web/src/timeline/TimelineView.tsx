/**
 * The Timeline page's time axis (US-R-02, US-R-03; spec-015 §2; ux-reference §4.12; task-139): per
 * day one column — creations above, state changes below, as text and bars — and the events of the
 * open day. The range, the type filter and the open day live in the URL. The columns are a real
 * list, readable without colour, by keyboard and screen reader.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { QueryError } from '../docs/QueryError.js';
import { keyText } from '../text/key-text.js';
import {
  fallbackRange,
  fillDays,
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
}

function EventItem({ pid, event }: { pid: string; event: TimelineEvent }): ReactNode {
  const intl = useIntl();
  const link = (chunks: ReactNode): ReactNode => (
    <Link to="/p/$pid/e/$eid" params={{ pid, eid: event.id }}>
      {chunks}
    </Link>
  );
  const values = { link, id: keyText(event.id), from: keyText(event.from ?? ''), to: keyText(event.to ?? '') };
  return (
    <li className="timeline-event">
      <time dateTime={event.timestamp}>{intl.formatTime(event.timestamp, { hour: '2-digit', minute: '2-digit' })}</time>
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
      <span className="muted">{keyText(event.author)}</span>
    </li>
  );
}

/** The page. */
export function TimelineView({ pid, search, answer }: TimelineViewProps): ReactNode {
  const intl = useIntl();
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
    if (fallback) void navigate({ to: '/p/$pid/timeline', params: { pid }, search: fallback, replace: true });
  }, [fallback, navigate, pid]);

  const days = useMemo(() => (data ? fillDays(data.from, data.to, data.days) : []), [data]);
  const allTypes = useMemo(
    () => [...new Set((data?.days ?? []).flatMap((d) => d.byType.map((t) => t.type)))].sort(),
    [data],
  );
  const open = days.find((d) => d.date === search.day);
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
    body = (
      <div role="tabpanel" aria-labelledby="timeline-tab-axis" className="timeline-panel">
        <div className="timeline-range">
          <Link to="/p/$pid/timeline" params={{ pid }} search={{ ...search, ...shiftRange(range, 'earlier') }}>
            <FormattedMessage id="timeline.earlier" />
          </Link>
          <span>
            <FormattedMessage id="timeline.range" values={range} />
          </span>
          <Link to="/p/$pid/timeline" params={{ pid }} search={{ ...search, ...shiftRange(range, 'later') }}>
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
          </div>
        )}
        {empty && (
          <p className="muted">
            <FormattedMessage id="timeline.empty" />
            {SPACE}
            {data.first !== null && (
              <Link to="/p/$pid/timeline" params={{ pid }} search={fallbackRange(data.first)}>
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
        <ol className="timeline-days" aria-label={intl.formatMessage({ id: 'timeline.days.label' })}>
          {days.map((d) => (
            <DayColumn
              key={d.date}
              day={d}
              types={types}
              selected={d.date === search.day}
              onOpen={() => go({ ...search, day: d.date }, true)}
            />
          ))}
        </ol>
        {open && (
          <section className="timeline-open">
            <ol aria-label={intl.formatMessage({ id: 'timeline.events.label' }, { date: open.date })}>
              {open.events
                .filter((e) => types.length === 0 || types.includes(e.type))
                .map((e) => (
                  <EventItem key={`${e.sha}-${e.id}-${e.operation}`} pid={pid} event={e} />
                ))}
            </ol>
            {open.more && (
              <p className="muted">
                <FormattedMessage id="timeline.more" />
              </p>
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
  selected,
  onOpen,
}: {
  day: TimelineDay;
  types: readonly string[];
  selected: boolean;
  onOpen: () => void;
}): ReactNode {
  const counts = recount(day, types);
  const none = counts.creations === 0 && counts.changes === 0;
  return (
    <li className="timeline-day">
      <button type="button" className="timeline-day-button" aria-pressed={selected} onClick={onOpen}>
        <span className="timeline-bar timeline-bar-up" style={{ height: `${Math.min(counts.creations, 8) * 6}px` }} />
        <span className="timeline-date">{day.date}</span>
        <span className="timeline-bar timeline-bar-down" style={{ height: `${Math.min(counts.changes, 8) * 6}px` }} />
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
      </button>
    </li>
  );
}
