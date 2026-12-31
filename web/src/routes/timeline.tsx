/**
 * Timeline `/p/$pid/timeline` (US-R-02, US-R-03; ux-reference §4.12; task-139): the sidebar's *Work*
 * entry after Traceability. The range (`from`, `to`), the type filter and the open day live in the
 * URL. Reads `GET /timeline/days` (spec-015 §2) under `['p', pid]`, so the `repo` event refreshes it.
 */
import { queryOptions, useQuery } from '@tanstack/react-query';
import { createRoute } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { apiGet } from '../api/client.js';
import { queryKeys } from '../api/query-keys.js';
import { useProjectTitle } from '../shell/page-title.js';
import { timelineSearch, type TimelineAnswer } from '../timeline/model.js';
import { TimelineView } from '../timeline/TimelineView.js';
import { NAV_ORDER } from './nav.js';
import { projectRoute } from './project.js';

const LABELS = defineMessages({ timeline: { id: 'shell.nav.timeline' } });

/** `GET /api/p/:pid/timeline/days?from=&to=` (spec-015 §2). */
export function timelineQuery(pid: string, range: { from?: string; to?: string }) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'timeline', range),
    queryFn: ({ signal }) => {
      const params = new URLSearchParams();
      if (range.from) params.set('from', range.from);
      if (range.to) params.set('to', range.to);
      const query = params.size > 0 ? `?${params.toString()}` : '';
      return apiGet<TimelineAnswer>(`/api/p/${encodeURIComponent(pid)}/timeline/days${query}`, signal);
    },
  });
}

function TimelinePage(): ReactNode {
  const { pid } = timelineRoute.useParams();
  const search = timelineSearch(timelineRoute.useSearch());
  const intl = useIntl();
  useProjectTitle(pid, intl.formatMessage(LABELS.timeline));
  const answer = useQuery({
    ...timelineQuery(pid, {
      ...(search.from ? { from: search.from } : {}),
      ...(search.to ? { to: search.to } : {}),
    }),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === pid ? previous : undefined),
  });
  return <TimelineView pid={pid} search={search} answer={answer} />;
}

/** `/p/$pid/timeline`: the Timeline page. */
export const timelineRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: 'timeline',
  validateSearch: timelineSearch,
  component: TimelinePage,
  staticData: { nav: { group: 'work', order: NAV_ORDER.timeline, label: LABELS.timeline } },
});
