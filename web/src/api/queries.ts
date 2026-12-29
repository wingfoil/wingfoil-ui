/**
 * The query client and the shell's queries. Data stays fresh until the event stream says otherwise
 * (`staleTime: Infinity`, no refetch on focus or reconnect of the window): pages never poll
 * (REQ-INT-09); `repo`, `projects` and a stream reconnect invalidate (`api/events.ts`).
 */
import type {
  CopyList,
  DirectiveList,
  ElementList,
  MemoryEventsPage,
  PaletteResponse,
  ProjectConfig,
  ProjectHeaderResponse,
  ProjectListResponse,
  Progress,
  ProjectsSummaryResponse,
  ServerInfo,
  Today,
  UiSettings,
} from '@wingfoil-ui/contracts';
import { QueryClient, queryOptions } from '@tanstack/react-query';
import { ApiError, apiGet } from './client.js';
import { queryKeys } from './query-keys.js';

/** The application's query client. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        // A refusal is an answer, not a glitch: only a transport failure is retried, once.
        retry: (count, error) => !(error instanceof ApiError) && count < 1,
      },
    },
  });
}

/** `GET /api/server`: UI version, range, capabilities, shell warnings. */
export function serverQuery() {
  return queryOptions({
    queryKey: queryKeys.server(),
    queryFn: ({ signal }) => apiGet<ServerInfo>('/api/server', signal),
  });
}

/** `GET /api/projects`: the project list (task-015 renders it). */
export function projectsQuery() {
  return queryOptions({
    queryKey: queryKeys.projects(),
    queryFn: ({ signal }) => apiGet<ProjectListResponse>('/api/projects', signal),
  });
}

/** `GET /api/projects/summary`: the figures of the home page's cards (task-105, task-107). */
export function projectsSummaryQuery(enabled = true) {
  return queryOptions({
    queryKey: queryKeys.projectsSummary(),
    queryFn: ({ signal }) => apiGet<ProjectsSummaryResponse>('/api/projects/summary', signal),
    enabled,
  });
}

/** The API path of project `pid`. */
function projectPath(pid: string): string {
  return `/api/p/${encodeURIComponent(pid)}`;
}

/** `GET /api/p/:pid/config`: DNA, paths, workflows and resolved types (Memory list, DNA view). */
export function projectConfigQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'config'),
    queryFn: ({ signal }) => apiGet<ProjectConfig>(`${projectPath(pid)}/config`, signal),
  });
}

/**
 * `GET /api/p/:pid/elements[?archived=true]`: the elements with their descriptor and marker. Shared
 * by the Memory list and the documentation index (same key, one read per repository state); the
 * archived read costs two more CLI processes, so it is made only when a view needs it (spec-001).
 */
export function elementsQuery(pid: string, archived: boolean, copy?: string) {
  const params = [archived ? 'archived=true' : '', copy !== undefined ? `copy=${encodeURIComponent(copy)}` : '']
    .filter(Boolean)
    .join('&');
  return queryOptions({
    queryKey:
      copy === undefined
        ? queryKeys.project(pid, 'elements', { archived })
        : queryKeys.project(pid, 'elements', { archived, copy }),
    queryFn: ({ signal }) => apiGet<ElementList>(`${projectPath(pid)}/elements${params ? `?${params}` : ''}`, signal),
  });
}

/**
 * `GET /api/p/:pid/copies`: the copies of the repository and the base branch (spec-013 §5). A git
 * read, no CLI call; the Memory list reads it after its elements settled.
 */
export function copiesQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'copies'),
    queryFn: ({ signal }) => apiGet<CopyList>(`${projectPath(pid)}/copies`, signal),
  });
}

/**
 * `GET /api/p/:pid`: the project header — identity, role views, version (W3-40). Read by the views
 * that depend on who the user is (Directives, Team, the element panel); task-016's header shares it.
 */
export function projectHeaderQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'header'),
    queryFn: ({ signal }) => apiGet<ProjectHeaderResponse>(projectPath(pid), signal),
  });
}

/**
 * `GET /api/p/:pid/directives`: every directive with `mine` for the current role view. Shared by
 * the Directives view and the element panel: one read per repository state, never per element.
 */
export function directivesQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'directives'),
    queryFn: ({ signal }) => apiGet<DirectiveList>(`${projectPath(pid)}/directives`, signal),
  });
}

/**
 * `GET /api/p/:pid/today[?view=<role>]`: Requires you, Waiting on others and the all-roles summary
 * (spec-003 §5; task-036). `view` is the header's `roleView`, `null` sending none (an unidentified
 * user may send no `?view=`, D31-5), so Today and the notification bell share one entry per role
 * view (D31-6). A refusal is an error, never an empty Today (D31-3).
 */
export function todayQuery(pid: string, view: string | null) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'today', { view }),
    queryFn: ({ signal }) =>
      apiGet<Today>(`${projectPath(pid)}/today${view === null ? '' : `?view=${encodeURIComponent(view)}`}`, signal),
  });
}

/**
 * `GET /api/p/:pid/events/memory?limit=<n>`: the last `limit` Memory events, newest first (spec-004
 * §3) — the notification bell's *Updates* (task-042, `limit` 10, TT-PERF-11), read only while its
 * panel is open (D42-2) — and Today's *Recent activity* (task-080, `limit` 5, REQ-PERF-11), always
 * read on Today. One entry per `limit`; key fixed by D31-6.
 */
export function memoryEventsQuery(pid: string, limit: number) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'events', 'memory', { limit }),
    queryFn: ({ signal }) => apiGet<MemoryEventsPage>(`${projectPath(pid)}/events/memory?limit=${limit}`, signal),
  });
}

/**
 * `GET /api/settings`: the UI settings (spec-006 §2) — global to every project, kept in the local
 * state, the 7 keys with their effective values. Read by the settings page and the theme
 * (`settings/`, task-041); the `settings` event invalidates it (another tab saved). Key fixed by
 * task-041 (D41-7): `['settings']`, not under a project.
 */
export function settingsQuery() {
  return queryOptions({
    queryKey: queryKeys.settings(),
    queryFn: ({ signal }) => apiGet<UiSettings>('/api/settings', signal),
  });
}

/**
 * `GET /api/p/:pid/progress`: the progress figures (spec-012 §3). Shared by the Memory list's figure
 * filter (task-066 D66-8, read only while `?figure=` names a known code) and Today's progress card
 * (task-065): one entry per repository state, refreshed by `repo` like every `['p', pid]` key.
 */
export function progressQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'progress'),
    queryFn: ({ signal }) => apiGet<Progress>(`${projectPath(pid)}/progress`, signal),
  });
}

/**
 * `GET /api/p/:pid/palette`: the command palette's index, the live elements and the pending actions
 * (spec-016 §2). Read when the palette first opens; a `repo` event refetches it like the other reads.
 */
export function paletteQuery(pid: string) {
  return queryOptions({
    queryKey: queryKeys.project(pid, 'palette'),
    queryFn: ({ signal }) => apiGet<PaletteResponse>(`${projectPath(pid)}/palette`, signal),
  });
}
