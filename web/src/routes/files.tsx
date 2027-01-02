/**
 * The Files page (US-R-10, US-R-11; ux-reference §4.13; spec-014): `/p/$pid/files` and the splat
 * `/p/$pid/files/<repository path>`. The layout route holds the tree and the viewer, so that the tree
 * keeps its state while the chosen path (the URL) changes. Reads only: `GET /files/tree?path=` (one
 * directory level) and `GET /files/content?path=`, under `['p', pid]` so a `repo` event refreshes them.
 */
import { queryOptions } from '@tanstack/react-query';
import { createRoute, lazyRouteComponent } from '@tanstack/react-router';
import type { FileContent } from '@wingfoil-ui/contracts';
import { defineMessages } from 'react-intl';
import { apiGet } from '../api/client.js';
import { queryKeys } from '../api/query-keys.js';
import type { FileTreeLevel } from '../files/types.js';
import { NAV_ORDER } from './nav.js';
import { projectRoute } from './project.js';

/** The view's name (sidebar entry, page title). */
export const FILES_LABELS = defineMessages({ nav: { id: 'shell.nav.files' } });

/** Query keys of the Files page (on `queryKeys.project`, refreshed by `repo`). */
export const filesKeys = {
  tree: (pid: string, path: string) => queryKeys.project(pid, 'files', 'tree', path),
  content: (pid: string, path: string) => queryKeys.project(pid, 'files', 'content', path),
};

/** A path as a query value: each segment encoded, the slashes kept (a legal character there). */
const queryPath = (path: string) => encodeURIComponent(path).replace(/%2F/g, '/');

/** `GET /api/p/:pid/files/tree?path=`: one level of the working tree. */
export function filesTreeQuery(pid: string, path: string) {
  return queryOptions({
    queryKey: filesKeys.tree(pid, path),
    queryFn: ({ signal }) =>
      apiGet<FileTreeLevel>(`/api/p/${encodeURIComponent(pid)}/files/tree?path=${queryPath(path)}`, signal),
  });
}

/** `GET /api/p/:pid/files/content?path=`: a file, or why it is refused. */
export function filesContentQuery(pid: string, path: string) {
  return queryOptions({
    queryKey: filesKeys.content(pid, path),
    queryFn: ({ signal }) =>
      apiGet<FileContent>(`/api/p/${encodeURIComponent(pid)}/files/content?path=${queryPath(path)}`, signal),
  });
}

/** The search of the page: `view=source` keeps a Markdown file on its source. */
export function filesSearch(search: Record<string, unknown>): { view?: 'source' } {
  return search.view === 'source' ? { view: 'source' } : {};
}

/** `/p/$pid/files`: the layout, with its sidebar entry. */
const filesLayoutRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: 'files',
  validateSearch: filesSearch,
  component: lazyRouteComponent(() => import('../files/pages.js'), 'FilesPage'),
  staticData: { nav: { group: 'repository', order: NAV_ORDER.files, label: FILES_LABELS.nav } },
});

/** `/p/$pid/files/`: the tree alone. */
const filesIndexRoute = createRoute({ getParentRoute: () => filesLayoutRoute, path: '/' });

/** `/p/$pid/files/<path>`: the tree and the file. */
const filesPathRoute = createRoute({ getParentRoute: () => filesLayoutRoute, path: '$' });

/** The Files routes, for `PROJECT_ROUTES`. */
export const filesRoute = filesLayoutRoute.addChildren([filesIndexRoute, filesPathRoute]);
