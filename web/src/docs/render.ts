/**
 * Rendering a document (adr-002: markdown-it + DOMPurify; decisions W3-29, W3-31, W3-32):
 *
 * 1. {@link markdownToSafeHtml}: markdown-it with `html: false` (raw HTML is shown as written text)
 *    and its own link validation (`javascript:`, `vbscript:`, `file:`, `data:` never become links),
 *    then DOMPurify with the allow-list of the tags markdown-it emits.
 * 2. {@link finishDocument}: on an inert `<template>` (nothing loads, nothing runs), only through
 *    the DOM API and `textContent`: heading ids (prefixed `doc-` against DOM clobbering), links
 *    rewritten from their classification (`docs/links.ts`), images replaced by their marked
 *    alternative text (never loaded), tables wrapped in a focusable labelled region, cell alignment
 *    as a class; then a final DOMPurify pass — nothing reaches the page that DOMPurify did not see
 *    last.
 *
 * An element's document (task-078, D78-3; the approver's Q2 (b)) leaves its HTML comments out of
 * step 1 (`comments: 'drop'`): the template's placeholders are not shown as text; code keeps them.
 *
 * The views run markdown-it in the render Worker (task-102, bug-058: `render.worker.ts`,
 * `render-work.ts`, `render-client.ts`) and step 1's DOMPurify here on its output
 * ({@link sanitiseMarkdownHtml}); {@link markdownToSafeHtml} is the same step in one call, in-thread.
 */
import DOMPurify from 'dompurify';
import type { LinkClass, RefusalMark } from './links.js';
import { commentFreeMarkdown, plainMarkdown } from './markdown.js';

// The markdown-it configurations live in `markdown.ts`, which the render Worker loads (task-102).
export { commentFreeMarkdown, plainMarkdown };

/** Tags markdown-it emits (`default` preset, no raw HTML). */
const MARKDOWN_TAGS = [
  'a',
  'blockquote',
  'br',
  'code',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'img',
  'li',
  'ol',
  'p',
  'pre',
  's',
  'strong',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul',
];

/** The page's tags: markdown-it's minus `img`, plus the wrappers {@link finishDocument} adds. */
const PAGE_TAGS = [...MARKDOWN_TAGS.filter((t) => t !== 'img'), 'div', 'span'];

/** What {@link markdownToSafeHtml} does with HTML comments: shown as text (default) or left out. */
export interface MarkdownOptions {
  comments?: 'keep' | 'drop';
}

/** The output of markdown-it sanitised by DOMPurify with the allow-list of step 1. */
export function sanitiseMarkdownHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: MARKDOWN_TAGS,
    // `style` only for the cell alignment markdown-it writes; turned into a class in step 2.
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'start', 'style'],
    ALLOW_DATA_ATTR: false,
  });
}

/** The most lines a body may hold and still be rendered (task-088, bug-047, N-050, N-052). */
export const RENDER_LINE_LIMIT = 2000;

/** The most UTF-8 bytes a body may hold and still be rendered (task-088, bug-047, N-050, N-052). */
export const RENDER_BYTE_LIMIT = 128 * 1024;

/** Whether markdown-it may render a body ({@link renderBound}), else the limit the body crossed. */
export type RenderBound = { within: true } | { within: false; reason: 'lines' | 'size' };

/**
 * Whether `source` is rendered by markdown-it (task-088, bug-047; approver rulings N-050 and N-052, the
 * budget raised to 128 KiB and 2 000 lines by the approver after review round 7): a
 * body-level budget of {@link RENDER_LINE_LIMIT} lines and {@link RENDER_BYTE_LIMIT} UTF-8 bytes, and
 * the reason (`lines` or `size`, the limit crossed first) of a refusal. The decision never recognises
 * Markdown container syntax (a quote, a list or a fence is a character like any other), so no spelling
 * can hide a costly shape, and it applies to ordinary documents too: a body above the budget is shown
 * as Source with the notice, the accepted cost of the ruling.
 *
 * Why these numbers: no cost model of markdown-it is claimed, because the interaction of the two caps
 * is not covered by one (review round 6: under 4 000 lines and 256 KiB, the termination checks of a
 * quote rescan long failed terminators — runs of `-`, `*`, `_`, backticks — and bodies of 255 872
 * bytes took 1.5–3.6 s). The budget is not a time guarantee; it is the approver's choice, so that the
 * repository's own documents (`wingfoil-cli`, `docs/user-guide.md`) render. Observations under machine
 * load (load average 9–13), the round-6 shapes rescaled to this boundary, through both parser
 * configurations and the summary: distributed shapes (999 pairs of a quote heading and a 123-character
 * lazy line of `-`, `*`, `_`, backticks, digits or letters) 0.07–0.82 s; concentrated shapes (one long
 * final lazy line of `-`, `*`, `_` after 900 short pairs) 0.9–2.4 s; one line of unmatched emphasis
 * delimiters 1.3–2.6 s. The approver accepted this worst case, which is larger than the 64 KiB budget's
 * (N-053: up to 0.76 s, unmatched emphasis 2–3 s), as the residual of v0.3.1, tracked by bug-058; no
 * byte or line budget bounds it (task-088's Execution Notes). From v0.3.2 the parse runs in the render
 * Worker with a time and an element limit (task-102, `render-client.ts`), and this budget stays first:
 * a body above it is never sent. Lines are counted as markdown-it's
 * `normalize` splits them (CR, CRLF, LF); a final line break ends the last line and starts none. One
 * pass that stops at the first limit crossed: linear, and constant above the budget.
 */
export function renderBound(source: string): RenderBound {
  // A UTF-16 unit is at least one byte: a longer string is above the byte budget without a pass.
  if (source.length > RENDER_BYTE_LIMIT) return { within: false, reason: 'size' };
  let bytes = 0;
  let lines = 0;
  let open = false; // the last line has no line break yet
  for (let i = 0; i < source.length; i++) {
    const c = source.charCodeAt(i);
    if (c < 0x80) {
      bytes += 1;
      if (c === 10 || (c === 13 && source.charCodeAt(i + 1) !== 10)) {
        open = false;
        lines++;
        if (lines > RENDER_LINE_LIMIT) return { within: false, reason: 'lines' };
      } else open = true;
    } else {
      open = true;
      if (c < 0x800) bytes += 2;
      else if (c >= 0xd800 && c <= 0xdbff) {
        bytes += 4; // a surrogate pair: four bytes for two units
        i++;
      } else bytes += 3;
    }
    if (bytes > RENDER_BYTE_LIMIT) return { within: false, reason: 'size' };
  }
  if (open && lines + 1 > RENDER_LINE_LIMIT) return { within: false, reason: 'lines' };
  return { within: true };
}

/** Markdown → sanitised HTML (step 1). A body out of the bound ({@link renderBound}) gives `''`. */
export function markdownToSafeHtml(source: string, options: MarkdownOptions = {}): string {
  if (!renderBound(source).within) return '';
  const md = options.comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
  return sanitiseMarkdownHtml(md.render(source));
}

/** An inert copy of `html` to work on. */
function inert(html: string): HTMLTemplateElement {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template;
}

/** The hrefs of the links of `safeHtml`, in document order (what the page must classify). */
export function documentLinks(safeHtml: string): string[] {
  return [...inert(safeHtml).content.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? '');
}

/** What {@link finishDocument} needs: the project, the classification and the catalogue texts. */
export interface FinishOptions {
  pid: string;
  /** The document's repository path (the target of its in-page links). */
  documentPath: string;
  /** The classification of a raw href of the document. */
  classify: (href: string) => LinkClass;
  /** The visible mark of each refusal. */
  marks: Record<RefusalMark, string>;
  /** Text for assistive technology after an external link. */
  newTab: string;
  imageNotShown: (alt: string) => string;
  tableLabel: (n: number) => string;
  /**
   * The in-UI URL of a repository path with a fragment (anchors and `document` links); default the
   * Documentation view's ({@link documentHref}). The Directives view gives its own (task-019).
   */
  hrefOf?: (path: string, fragment: string) => string;
  /**
   * The prefix of the heading ids (default `doc-`); an element's document uses `eldoc-`, so a dialog
   * over the Documentation view repeats no id (task-078, D78-5).
   */
  headingPrefix?: string;
}

/** The default prefix of the heading ids. */
export const HEADING_PREFIX = 'doc-';

/** The in-UI URL of a document of project `pid` (each path segment encoded). */
export function documentHref(pid: string, path: string, fragment = ''): string {
  const encoded = path.split('/').map(encodeURIComponent).join('/');
  return `/p/${encodeURIComponent(pid)}/docs/${encoded}${fragment ? `#${encodeURIComponent(fragment)}` : ''}`;
}

/** The id of the heading `fragment` points at. */
export function headingId(fragment: string, prefix = HEADING_PREFIX): string {
  return `${prefix}${slug(fragment)}`;
}

/** A GitHub-like slug: lower case, punctuation dropped, spaces as `-`. */
function slug(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** A span with `className` and the text `text`. */
function span(className: string, text: string): HTMLSpanElement {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
}

/** Unique heading ids: a repeated slug takes the first free `-1`, `-2`, … suffix. */
function rewriteHeadings(root: DocumentFragment, prefix: string): void {
  const used = new Set<string>();
  for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const base = slug(h.textContent ?? '');
    let id = base;
    for (let n = 1; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    h.id = `${prefix}${id}`;
  }
}

/** The URL builder of `options`. */
function hrefOf(options: FinishOptions): (path: string, fragment: string) => string {
  return options.hrefOf ?? ((path, fragment) => documentHref(options.pid, path, fragment));
}

function rewriteLink(a: HTMLAnchorElement, link: LinkClass, options: FinishOptions): void {
  switch (link.kind) {
    case 'external':
      a.setAttribute('href', link.href);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
      a.className = 'doc-link-external';
      a.append(document.createTextNode(' '), span('visually-hidden', options.newTab));
      return;
    case 'anchor':
      // The same document with the fragment in the URL: a copied or reloaded URL lands on the
      // heading, and Back returns to the previous position.
      a.setAttribute('href', hrefOf(options)(options.documentPath, link.fragment));
      a.dataset.docNav = '';
      return;
    case 'document':
      a.setAttribute('href', hrefOf(options)(link.path, link.fragment));
      a.dataset.docNav = '';
      return;
    case 'element':
      a.setAttribute('href', `/p/${encodeURIComponent(options.pid)}/e/${encodeURIComponent(link.eid)}`);
      a.dataset.docNav = '';
      return;
    case 'file':
      a.setAttribute(
        'href',
        `/p/${encodeURIComponent(options.pid)}/files/${link.path.split('/').map(encodeURIComponent).join('/')}`,
      );
      a.dataset.docNav = '';
      return;
    case 'refused':
    case 'unresolved': {
      const text = document.createElement('span');
      text.className = link.kind === 'refused' ? 'doc-link-refused' : 'doc-link-unresolved';
      text.dataset.docLink = a.dataset.docLink;
      text.append(...a.childNodes);
      const parts: Node[] = [text];
      if (link.kind === 'refused') {
        // The mark carries its link's key: the article finds the group by it (D78-1).
        const mark = span('doc-link-mark', options.marks[link.mark]);
        if (a.dataset.docLink !== undefined) mark.dataset.docMark = a.dataset.docLink;
        parts.push(document.createTextNode(' '), mark);
      }
      a.replaceWith(...parts);
      return;
    }
  }
}

/** Rewrite and finally sanitise the output of {@link markdownToSafeHtml} (step 2). */
export function finishDocument(safeHtml: string, options: FinishOptions): string {
  const root = inert(safeHtml).content;
  rewriteHeadings(root, options.headingPrefix ?? HEADING_PREFIX);
  [...root.querySelectorAll('a')].forEach((a, i) => {
    const href = a.getAttribute('href');
    a.removeAttribute('title');
    // A key that survives a new classification (the page keeps the focus on it).
    a.dataset.docLink = String(i);
    rewriteLink(a, options.classify(href ?? ''), options);
  });
  for (const img of root.querySelectorAll('img')) {
    img.replaceWith(span('doc-image', options.imageNotShown(img.getAttribute('alt') ?? '')));
  }
  for (const cell of root.querySelectorAll('[style]')) {
    const align = /text-align:\s*(left|center|right)/.exec(cell.getAttribute('style') ?? '')?.[1];
    cell.removeAttribute('style');
    if (align) cell.className = `align-${align}`;
  }
  [...root.querySelectorAll('table')].forEach((table, i) => {
    const region = document.createElement('div');
    region.className = 'doc-table';
    region.setAttribute('role', 'region');
    region.setAttribute('tabindex', '0');
    region.setAttribute('aria-label', options.tableLabel(i + 1));
    region.dataset.docTable = String(i);
    table.replaceWith(region);
    region.append(table);
  });
  const container = document.createElement('div');
  container.append(root);
  return DOMPurify.sanitize(container.innerHTML, {
    ALLOWED_TAGS: PAGE_TAGS,
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'id',
      'class',
      'start',
      'role',
      'tabindex',
      'aria-label',
      'data-doc-nav',
      'data-doc-link',
      'data-doc-mark',
      'data-doc-table',
    ],
    // Labels are text, not URLs: not checked against ALLOWED_URI_REGEXP.
    ADD_URI_SAFE_ATTR: ['aria-label'],
    ALLOW_DATA_ATTR: false,
    // DOMPurify checks every attribute value with it: no scheme but http(s) (W3-32).
    ALLOWED_URI_REGEXP: /^(?:https?:|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  });
}
