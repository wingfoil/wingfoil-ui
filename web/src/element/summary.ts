/**
 * The summary of an element (task-078, D78-2; RP3-7 N6; ux-reference §4.2 v0.3): the body's first
 * top-level paragraph rendered as Markdown — emphasis, code, links —, HTML comments left out (the
 * template's placeholders, as the v0.1 summary did) and with the reference definitions of the whole
 * body, so `[text][ref]` resolves. The result is step 1 of `docs/render.ts` (markdown-it with raw
 * HTML shown as text, then DOMPurify): `finishDocument` classifies its links and runs DOMPurify last.
 *
 * The views take the summary from the render Worker's parse of the body (task-102,
 * `docs/render-work.ts`, the same {@link firstParagraph}); this in-thread form is the reference
 * of its tests.
 */
import { commentFreeMarkdown, renderBound, sanitiseMarkdownHtml } from '../docs/render.js';
import { firstParagraph } from '../docs/render-work.js';

/** The sanitised HTML of the summary of `body`, or `undefined` when it has no paragraph of text. */
export function summaryHtml(body: string): string | undefined {
  // A body out of the render bound is never parsed (task-088, bug-047).
  if (!renderBound(body).within) return undefined;
  const env = {};
  const paragraph = firstParagraph(commentFreeMarkdown.parse(body, env));
  if (!paragraph) return undefined;
  return sanitiseMarkdownHtml(commentFreeMarkdown.renderer.render(paragraph, commentFreeMarkdown.options, env).trim());
}
