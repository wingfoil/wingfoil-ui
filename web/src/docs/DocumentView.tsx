/**
 * A document rendered inside the UI (US-R-08 R-08.2/R-08.3, US-R-09; ux-reference §4.9): "← Index",
 * the document's path and the article rendered by `docs/render.ts` (sanitised by DOMPurify last).
 * Links classified by `docs/links.ts`: a document or a Memory file opens in the UI through the
 * router (no reload), an external link in a new tab, a refused link is marked and opens nothing.
 * "Open on GitHub" is deferred (W3-34).
 */
import type { UseQueryResult } from '@tanstack/react-query';
import type { FileContent } from '@wingfoil-ui/contracts';
import { useCallback, useMemo, type ReactNode } from 'react';
import { Link } from 'react-aria-components';
import { FormattedMessage } from 'react-intl';
import { classifyLink, resolveLink, type LinkLookup } from './links.js';
import { QueryError, refusedKind } from './QueryError.js';
import { BoundedSource, RenderLoading } from './BoundedSource.js';
import { documentHref, documentLinks, finishDocument, type FinishOptions } from './render.js';
import { RenderedArticle, useRenderTexts } from './RenderedArticle.js';
import { renderedHtml, useRenderedMarkdown, type RenderState } from './useRenderedMarkdown.js';
import './docs.css';

/** While the index is loading every repository link waits. */
const WAITING: LinkLookup = { documents: new Set(), elements: undefined, probes: new Map() };

/** Props of {@link DocumentView}. */
export interface DocumentViewProps {
  pid: string;
  /** The document's repository path. */
  path: string;
  /** The URL fragment (a heading of the document), without `#`. */
  hash: string;
  content: Pick<UseQueryResult<FileContent>, 'data' | 'error'>;
  /** The content rendered through the Worker ({@link useDocumentRender}); `undefined` while absent. */
  rendered: RenderState | undefined;
  /** What the links are classified against; `undefined` while the index loads. */
  lookup: LinkLookup | undefined;
  /** Open an in-UI URL (a document or an element panel) without reloading the page. */
  onNavigate(href: string): void;
  /** The in-UI URL of the index. */
  indexHref: string;
}

/**
 * The document `markdown` rendered through the render Worker (task-102: comments shown as text) and
 * its sanitised HTML (step 1 of `docs/render.ts`), `''` until rendered. The page is the project
 * `pid` and the document `path` together: only a refetch of that document keeps the last outcome.
 */
export function useDocumentRender(
  markdown: string | undefined,
  pid: string,
  path: string,
): { rendered: RenderState | undefined; safeHtml: string } {
  const rendered = useRenderedMarkdown(markdown, { comments: 'keep', page: { pid, id: path } });
  return { rendered, safeHtml: renderedHtml(rendered) };
}

/** The links of `safeHtml` resolved against `path`. */
export function useResolvedLinks(safeHtml: string, path: string) {
  return useMemo(() => documentLinks(safeHtml).map((href) => resolveLink(href, path)), [safeHtml, path]);
}

/** The document page's content. */
export function DocumentView({
  pid,
  path,
  hash,
  content,
  rendered,
  lookup,
  onNavigate,
  indexHref,
}: DocumentViewProps): ReactNode {
  const texts = useRenderTexts();
  const options = useMemo<FinishOptions>(() => {
    const current = lookup ?? WAITING;
    return {
      pid,
      documentPath: path,
      classify: (href) => classifyLink(resolveLink(href, path), current),
      ...texts,
    };
  }, [texts, lookup, path, pid]);
  const safeHtml = renderedHtml(rendered);
  const html = useMemo(() => (safeHtml === '' ? '' : finishDocument(safeHtml, options)), [safeHtml, options]);
  const hrefOf = useCallback((fragment: string) => documentHref(pid, path, fragment), [pid, path]);

  const kind = refusedKind(content.error);
  // A 200 whose body carries no text (spec-014 §4 items 1 and 3): named before anything is rendered.
  const unreadable = content.data?.type === 'binary' ? 'binary' : content.data?.type === 'too-large' ? 'tooLarge' : undefined;
  return (
    <div className="page docs-document">
      <div className="docs-toolbar">
        <Link className="button" href={indexHref}>
          <FormattedMessage id="docs.document.back" />
        </Link>
        {/* The label the server escaped (task-072 D72-6), not the address. */}
        {content.data && <span className="docs-path">{content.data.label}</span>}
      </div>
      {kind !== undefined && (
        <p role="alert" className="docs-error">
          <FormattedMessage id="docs.document.refused" values={{ kind }} />
        </p>
      )}
      {content.error && kind === undefined && <QueryError error={content.error} />}
      {!content.data && !content.error && (
        <p role="status">
          <FormattedMessage id="docs.document.loading" />
        </p>
      )}
      {unreadable !== undefined && (
        <p role="status" className="docs-error">
          {unreadable === 'binary' ? (
            <FormattedMessage id="docs.document.binary" values={{ size: content.data?.size ?? 0 }} />
          ) : (
            <FormattedMessage id="docs.document.tooLarge" values={{ size: content.data?.size ?? 0 }} />
          )}
        </p>
      )}
      {unreadable !== undefined ? null : rendered?.status === 'loading' ? (
        <RenderLoading />
      ) : rendered?.status === 'source' && content.data ? (
        <BoundedSource source={content.data.content} reason={rendered.reason} label={content.data.label} />
      ) : (
        <RenderedArticle
          html={html}
          label={content.data?.label ?? ''}
          pageKey={path}
          hash={hash}
          hrefOf={hrefOf}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
