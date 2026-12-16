/**
 * The count on Today's sidebar entry (task-110, US-T-02 T-02.8; D110-1 … D110-3): the length of
 * Requires you of the header's role view, read with the bell's own query (`todayQuery`, one cache
 * entry, so the badge and the bell never disagree). No badge at zero, while loading or when the read
 * is refused. The number is hidden from assistive technology; a visually hidden suffix completes the
 * link's name ("Today, 3 items require you"). The sidebar renders the badge twice: the suffix (`part`
 * "name") inside the entry's label, inline, and the number (`part` "count") after it, so that the
 * name has no space before its comma in any engine (an out-of-flow or flex child is read as a block).
 */
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { projectHeaderQuery, todayQuery } from '../api/queries.js';
import { bellCount } from './notifications.js';

/** The badge of project `pid`. */
export function TodayCountBadge({ pid, part }: { pid: string; part?: 'name' | 'count' }): ReactNode {
  const header = useQuery(projectHeaderQuery(pid));
  // Wait for the header: the bell reads Today for its role view, so one cache entry serves both.
  const today = useQuery({ ...todayQuery(pid, header.data?.roleView ?? null), enabled: header.data !== undefined });
  const count = today.error ? undefined : bellCount(today.data);
  if (!count) return null;
  const name = (
    <span className="visually-hidden-inline">
      <FormattedMessage id="shell.nav.today.count" values={{ count }} />
    </span>
  );
  const number = (
    <span className="nav-count" aria-hidden="true">
      {count}
    </span>
  );
  if (part === 'name') return name;
  if (part === 'count') return number;
  return (
    <>
      {number}
      {name}
    </>
  );
}
