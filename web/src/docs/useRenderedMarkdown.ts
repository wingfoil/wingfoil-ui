/**
 * A body rendered through the render Worker (task-102, bug-058; design N-087), for the views that
 * show one: the Documentation view, a directive's page and an element's summary and document.
 * `loading` until the worker answers (the views show a `role="status"` line), then the outcome of
 * `render-client.ts`. A body above the render budget is Source at once (task-088, nothing is sent);
 * a body no longer shown has its parse dropped. A new body of the same page (a refetch after a
 * commit) keeps the previous outcome until its own arrives, so the article is updated in place and
 * the focus kept (task-078 F-3), never replaced by the loading line. A page is its project and its
 * item together ({@link RenderPage}): the same path or id in another project is another page, and
 * never shows this one's outcome.
 */
import { useEffect, useMemo, useState } from 'react';
import { renderBound } from './render.js';
import { renderMarkdown, type RenderOutcome } from './render-client.js';

/** A body being rendered, or its outcome. */
export type RenderState = { status: 'loading' } | RenderOutcome;

/**
 * The page a body belongs to: the project and the item (a repository path, a directive or an
 * element id) together. Required, so no view retains an outcome across projects.
 */
export interface RenderPage {
  pid: string;
  id: string;
}

/** How a view renders its body. */
export interface UseRenderedOptions {
  /** HTML comments shown as text (`keep`) or left out (`drop`, an element's document). */
  comments: 'keep' | 'drop';
  /** Whether to give the summary (the first paragraph) too. */
  summary?: boolean;
  /** The page the body belongs to: a new body of the same page keeps the last outcome. */
  page: RenderPage;
}

const LOADING: RenderState = { status: 'loading' };

/** The sanitised HTML of a rendered body; `''` while loading, absent or shown as Source. */
export function renderedHtml(state: RenderState | undefined): string {
  return state?.status === 'rendered' ? state.html : '';
}

interface Answer {
  key: string;
  outcome: RenderOutcome;
}

/** The state of `source` rendered as `options` say; `undefined` while there is no body. */
export function useRenderedMarkdown(
  source: string | undefined,
  { comments, summary = false, page }: UseRenderedOptions,
): RenderState | undefined {
  const bound = useMemo<RenderState | 'within' | undefined>(() => {
    if (source === undefined) return undefined;
    const b = renderBound(source);
    return b.within ? 'within' : { status: 'source', reason: b.reason };
  }, [source]);
  const within = bound === 'within';
  // The page and options an answer belongs to: an answer of another page or options is never shown.
  const key = [page.pid, page.id, comments, String(summary)].join('\u0000');
  const [answer, setAnswer] = useState<Answer>();
  useEffect(() => {
    if (source === undefined || !within) return;
    const abort = new AbortController();
    void renderMarkdown(source, { comments, summary, signal: abort.signal }).then((outcome) => {
      if (!abort.signal.aborted) setAnswer({ key, outcome });
    });
    return () => abort.abort();
  }, [source, within, comments, summary, key]);
  if (source === undefined || bound === undefined) return undefined;
  if (bound !== 'within') return bound;
  return answer && answer.key === key ? answer.outcome : LOADING;
}
