/**
 * The work of the render Worker (task-102, bug-058; design N-087): one markdown-it parse of a body,
 * off the main thread. `render.worker.ts` calls {@link renderInWorker} on each message; the tests call
 * it in-process. It has no DOM and makes no request.
 *
 * - The configuration asked: `keep` (HTML comments shown as text: the Documentation and Directives
 *   views) or `drop` (left out: an element's document), `markdown.ts`.
 * - An element's summary from the same parse (task-078 D78-2): the first top-level paragraph with
 *   text, with the reference definitions of the whole body.
 * - The element budget: the count of the elements the output holds, one per opening tag. Above
 *   {@link RENDER_ELEMENT_LIMIT} the answer is Source with the reason `elements` and no HTML, so the
 *   main thread does no DOM work on it (sanitising, finishing, inserting and laying out a body is
 *   main-thread work proportional to its elements; the unmatched-emphasis shape of bug-058 holds
 *   32 769 of them in 128 KiB).
 *
 * The HTML answered is **not trusted**: the main thread sanitises it with DOMPurify, both passes, as
 * before the Worker (`render-client.ts`; spec-012 §9, adr-002).
 */
import type { Token } from 'markdown-it';
import { commentFreeMarkdown, plainMarkdown } from './markdown.js';

/**
 * The most elements a rendered body may hold (task-102, N-087): above it the body is shown as Source
 * with its notice. The value is green's measurement under AC-1's bound of no main-thread task over
 * 200 ms (task-102 Execution Notes): the repository's own Markdown holds at most 2 415 elements
 * (`docs/notices.md`; `docs/user-guide.md` 1 583 at green), well within it.
 */
export const RENDER_ELEMENT_LIMIT = 5000;

/** A body to render, as the main thread posts it. */
export interface RenderRequest {
  /** The request's number: the answer carries it back. */
  id: number;
  source: string;
  /** HTML comments shown as text (`keep`) or left out (`drop`). */
  comments: 'keep' | 'drop';
  /** Whether to answer the summary (the first paragraph) too. */
  summary: boolean;
}

/** The answer of {@link renderInWorker}: unsanitised HTML, or Source above the element budget. */
export type RenderResponse =
  | { id: number; status: 'rendered'; html: string; summary?: string; elements: number }
  | { id: number; status: 'source'; reason: 'elements'; elements: number };

/**
 * The elements one token opens in the output (markdown-it's default renderer). A hidden token (the
 * paragraph of a tight list item) writes no tag.
 */
function elementsOf(token: Token): number {
  if (token.hidden) return 0;
  if (token.nesting === 1) return 1;
  switch (token.type) {
    case 'fence':
    case 'code_block':
      return 2; // <pre><code>
    case 'code_inline':
    case 'hr':
    case 'hardbreak':
    case 'image':
      return 1;
    default:
      return 0;
  }
}

/** The elements of the output of `tokens`: one linear pass over them and their inline children. */
export function countElements(tokens: readonly Token[]): number {
  let count = 0;
  for (const token of tokens) {
    count += elementsOf(token);
    if (token.children) for (const child of token.children) count += elementsOf(child);
  }
  return count;
}

/**
 * The tokens of the first top-level paragraph with text (task-078 D78-2), or `undefined`. One pass:
 * each paragraph's close is searched from its open, so a body of many blank-looking paragraphs costs
 * linear time.
 */
export function firstParagraph(tokens: readonly Token[]): Token[] | undefined {
  for (let i = 0; i < tokens.length; i++) {
    const open = tokens[i]!;
    if (open.type !== 'paragraph_open' || open.level !== 0) continue;
    let close = i + 1;
    while (close < tokens.length && !(tokens[close]!.type === 'paragraph_close' && tokens[close]!.level === 0)) close++;
    if (close === tokens.length) return undefined;
    const paragraph = tokens.slice(i, close + 1);
    if (paragraph.map((t) => t.content).join('').trim() !== '') return paragraph;
    i = close;
  }
  return undefined;
}

/** The parse of `request.source` (see the module's comment). */
export function renderInWorker(request: RenderRequest): RenderResponse {
  const md = request.comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
  const env = {};
  const tokens = md.parse(request.source, env);
  const elements = countElements(tokens);
  if (elements > RENDER_ELEMENT_LIMIT) return { id: request.id, status: 'source', reason: 'elements', elements };
  const html = md.renderer.render(tokens, md.options, env);
  const answer: RenderResponse = { id: request.id, status: 'rendered', html, elements };
  if (request.summary) {
    const paragraph = firstParagraph(tokens);
    if (paragraph) answer.summary = md.renderer.render(paragraph, md.options, env).trim();
  }
  return answer;
}
