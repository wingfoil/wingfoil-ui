/**
 * The viewer of the Files page (ux-reference §4.13; task-137): the file's label, size and status, a
 * line-numbered code view (line numbers are generated content, not copied), the Markdown file's
 * Preview | Source toggle, and the states of a file that is not shown. Text is always React text;
 * the Markdown preview goes through the console's bounded, sanitised render (`docs/`).
 * *New*, *Edit* and *Delete* are disabled: the page reads only.
 */
import type { UseQueryResult } from '@tanstack/react-query';
import type { FileContent } from '@wingfoil-ui/contracts';
import { Link } from '@tanstack/react-router';
import { useCallback, useMemo, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ApiError } from '../api/client.js';
import { BoundedSource, RenderLoading } from '../docs/BoundedSource.js';
import { useDocumentRender } from '../docs/DocumentView.js';
import { useLinkLookup } from '../docs/link-lookup.js';
import { QueryError, refusedKind } from '../docs/QueryError.js';
import { documentHref, finishDocument, type FinishOptions } from '../docs/render.js';
import { classifyLink, resolveLink } from '../docs/links.js';
import { RenderedArticle, useRenderTexts } from '../docs/RenderedArticle.js';
import { RENDER_BYTE_LIMIT, RENDER_LINE_LIMIT } from '../docs/render.js';
import { highlightLine, languageOf, splitLines } from './highlight.js';

/** Props of {@link FileViewer}. */
export interface FileViewerProps {
  pid: string;
  path: string;
  content: Pick<UseQueryResult<FileContent>, 'data' | 'error'>;
  /** The chosen path is a symlink (from its directory's listing). */
  isLink: boolean;
  view: 'source' | undefined;
  onView(view: 'preview' | 'source'): void;
  onNavigate(href: string): void;
}

const isMarkdown = (path: string) => /\.(md|markdown)$/i.test(path);

/** The refusal of a content query, by its kind. */
function refusal(error: unknown): string | undefined {
  if (error instanceof ApiError && error.code === 'not-allowed') return 'not-allowed';
  return refusedKind(error);
}

/** Where a governed file is shown instead. */
function GovernedLinks({ pid, path }: { pid: string; path: string }): ReactNode {
  if (path.startsWith('.wingfoil/directives/')) {
    return (
      <Link to="/p/$pid/directives" params={{ pid }}>
        <FormattedMessage id="files.governed.open.directives" />
      </Link>
    );
  }
  if (path.startsWith('.wingfoil/')) {
    return (
      <Link to="/p/$pid/configuration" params={{ pid }}>
        <FormattedMessage id="files.governed.open.settings" />
      </Link>
    );
  }
  return (
    <Link to="/p/$pid/memory" params={{ pid }}>
      <FormattedMessage id="files.governed.open.element" />
    </Link>
  );
}

/** The line-numbered, highlighted text. */
function CodeView({ text, path, label }: { text: string; path: string; label: string }): ReactNode {
  const language = languageOf(path);
  const lines = useMemo(() => splitLines(text).map((line) => highlightLine(line, language)), [text, language]);
  return (
    <pre className="files-code" tabIndex={0} aria-label={label}>
      {lines.map((tokens, i) => (
        <span className="files-line" data-line={i + 1} key={i}>
          {tokens.map((t, j) =>
            t.cls ? (
              <span className={t.cls} key={j}>
                {t.text}
              </span>
            ) : (
              t.text
            ),
          )}
        </span>
      ))}
    </pre>
  );
}

/** The Markdown preview, through the bounded, sanitised render of the Documentation view. */
function Preview({
  pid,
  path,
  file,
  onNavigate,
}: {
  pid: string;
  path: string;
  file: FileContent;
  onNavigate(href: string): void;
}): ReactNode {
  const { rendered, safeHtml } = useDocumentRender(file.content, pid, path);
  const lookup = useLinkLookup(pid, path, safeHtml);
  const texts = useRenderTexts();
  const options = useMemo<FinishOptions>(
    () => ({
      pid,
      documentPath: path,
      classify: (href) =>
        classifyLink(
          resolveLink(href, path),
          lookup ?? { documents: new Set(), elements: undefined, probes: new Map() },
        ),
      ...texts,
    }),
    [texts, lookup, path, pid],
  );
  const html = useMemo(() => (safeHtml === '' ? '' : finishDocument(safeHtml, options)), [safeHtml, options]);
  const hrefOf = useCallback((fragment: string) => documentHref(pid, path, fragment), [pid, path]);
  if (rendered?.status === 'loading') return <RenderLoading />;
  if (rendered?.status === 'source')
    return <BoundedSource source={file.content} reason={rendered.reason} label={file.label} />;
  return (
    <RenderedArticle
      html={html}
      label={file.label}
      focusOnShow={false}
      pageKey={path}
      hash=""
      hrefOf={hrefOf}
      onNavigate={onNavigate}
    />
  );
}

/** The editing actions, shown as coming (R-10.4): disabled, no handler. */
function Actions(): ReactNode {
  const intl = useIntl();
  return (
    <div className="files-actions" role="group" aria-label={intl.formatMessage({ id: 'files.actions.label' })}>
      {[
        <FormattedMessage id="files.action.new" key="new" />,
        <FormattedMessage id="files.action.edit" key="edit" />,
        <FormattedMessage id="files.action.delete" key="delete" />,
      ].map((name) => (
        <button key={name.key} type="button" className="button" disabled>
          <span>{name}</span>
          <span className="files-coming">
            <FormattedMessage id="files.action.coming" />
          </span>
        </button>
      ))}
    </div>
  );
}

/** What stands in place of a file that is not shown. */
function NotShown({
  pid,
  path,
  file,
  error,
  isLink,
}: {
  pid: string;
  path: string;
  file?: FileContent;
  error: unknown;
  isLink: boolean;
}): ReactNode {
  if (file?.type === 'binary') return <FormattedMessage id="files.viewer.binary" values={{ size: file.size }} />;
  if (file?.type === 'too-large') return <FormattedMessage id="files.viewer.tooLarge" values={{ size: file.size }} />;
  const kind = refusal(error);
  switch (kind) {
    case 'not-allowed':
      return (
        <>
          <FormattedMessage id="files.governed.text" /> <GovernedLinks pid={pid} path={path} />
        </>
      );
    case 'outside':
      return isLink ? (
        <FormattedMessage id="files.viewer.outsideLink" />
      ) : (
        <FormattedMessage id="files.viewer.outside" />
      );
    case 'missing':
      return <FormattedMessage id="files.viewer.missing" />;
    default:
      return error ? <QueryError error={error as Error} /> : null;
  }
}

/** The viewer. */
export function FileViewer({ pid, path, content, isLink, view, onView, onNavigate }: FileViewerProps): ReactNode {
  const intl = useIntl();
  const file = content.data;
  const text = file && (file.type === undefined || file.type === 'text') ? file : undefined;
  const markdown = isMarkdown(path);
  const source = !markdown || view === 'source';
  const bounded = text !== undefined && (text.size > RENDER_BYTE_LIMIT || (text.lines ?? 0) > RENDER_LINE_LIMIT);
  const label = file?.label ?? path;
  return (
    <section className="files-viewer" aria-label={label}>
      <header className="files-viewer-header">
        <h2 className="files-viewer-title">{label}</h2>
        {file && (
          <span className="muted files-meta">
            <span>
              <FormattedMessage id="files.viewer.size" values={{ size: file.size }} />
            </span>
            {file.status && file.status !== 'unchanged' && (
              <span>
                <FormattedMessage id="files.status" values={{ status: file.status }} />
              </span>
            )}
          </span>
        )}
        <Actions />
      </header>
      {text && markdown && (
        <div className="files-toggle" role="group" aria-label={intl.formatMessage({ id: 'files.viewer.view' })}>
          <button type="button" className="button" aria-pressed={!source} onClick={() => onView('preview')}>
            <FormattedMessage id="files.viewer.preview" />
          </button>
          <button type="button" className="button" aria-pressed={source} onClick={() => onView('source')}>
            <FormattedMessage id="files.viewer.source" />
          </button>
        </div>
      )}
      {!file && !content.error && (
        <p role="status">
          <FormattedMessage id="files.loading" />
        </p>
      )}
      {!text && (file || content.error) && (
        <p role="status" className="files-notshown">
          <NotShown pid={pid} path={path} {...(file ? { file } : {})} error={content.error} isLink={isLink} />
        </p>
      )}
      {text && bounded && (
        <BoundedSource
          source={text.content}
          reason={(text.lines ?? 0) > RENDER_LINE_LIMIT ? 'lines' : 'size'}
          label={label}
        />
      )}
      {text &&
        !bounded &&
        (source ? (
          <CodeView text={text.content} path={path} label={label} />
        ) : (
          <Preview pid={pid} path={path} file={text} onNavigate={onNavigate} />
        ))}
    </section>
  );
}
