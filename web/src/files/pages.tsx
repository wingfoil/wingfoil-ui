/**
 * The Files page (`routes/files.tsx`), loaded on first use so the viewer and the render stay out of
 * the entry chunk: the tree beside the viewer; the chosen path is the URL (`/files/<path>`), a
 * Markdown file's source view is `?view=source`. The directories on the way to the path are open.
 */
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter, useSearch } from '@tanstack/react-router';
import { useCallback, useState, type ReactNode } from 'react';
import { useIntl } from 'react-intl';
import { filesContentQuery, filesTreeQuery, FILES_LABELS } from '../routes/files.js';
import { useProjectTitle } from '../shell/page-title.js';
import { FilesTree } from './FilesTree.js';
import { FileViewer } from './FileViewer.js';
import './files.css';

/** The ancestors of `path`, outermost first (`a/b/c` → `a`, `a/b`). */
function ancestors(path: string): string[] {
  const parts = path.split('/');
  return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('/'));
}

const hrefOf = (pid: string, path: string, view?: 'source') =>
  `/p/${encodeURIComponent(pid)}/files${path === '' ? '' : `/${path.split('/').map(encodeURIComponent).join('/')}`}${view ? `?view=${view}` : ''}`;

export function FilesPage(): ReactNode {
  const { pid, _splat } = useParams({ strict: false }) as { pid: string; _splat?: string };
  const path = _splat ?? '';
  const view = (useSearch({ strict: false }) as { view?: 'source' }).view;
  const router = useRouter();
  const intl = useIntl();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(ancestors(path)));
  const [focus, setFocus] = useState<string | null>(null);
  // The directories on the way to a newly chosen path are open (a shared or reloaded URL): set
  // while rendering, when the path changes, not in an effect.
  const [seenPath, setSeenPath] = useState(path);
  if (seenPath !== path) {
    setSeenPath(path);
    setExpanded(new Set([...expanded, ...ancestors(path)]));
  }
  const content = useQuery({ ...filesContentQuery(pid, path), enabled: path !== '' });
  const parent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
  const listing = useQuery({ ...filesTreeQuery(pid, parent), enabled: path !== '' && content.error !== null });
  const isLink = listing.data?.entries.find((e) => e.path === path)?.kind === 'symlink';
  useProjectTitle(pid, content.data?.label ?? intl.formatMessage(FILES_LABELS.nav));
  const navigate = useCallback((href: string) => void router.navigate({ href }), [router]);
  const onToggle = useCallback((p: string, open: boolean) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (open) next.add(p);
      else next.delete(p);
      return next;
    });
  }, []);
  return (
    <div className="page files-page">
      <FilesTree
        pid={pid}
        selected={path}
        expanded={expanded}
        focus={focus}
        onFocus={setFocus}
        onToggle={onToggle}
        onChoose={(p) => navigate(hrefOf(pid, p))}
      />
      <div className="files-main">
        {path === '' ? (
          <p className="muted">{intl.formatMessage({ id: 'files.select' })}</p>
        ) : (
          <FileViewer
            pid={pid}
            path={path}
            content={content}
            isLink={isLink}
            view={view}
            onView={(v) => navigate(hrefOf(pid, path, v === 'source' ? 'source' : undefined))}
            onNavigate={navigate}
          />
        )}
      </div>
    </div>
  );
}
