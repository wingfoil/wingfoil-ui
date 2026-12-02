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
 */
import DOMPurify from 'dompurify';
import MarkdownIt, { type StateBlock, type StateInline } from 'markdown-it';
import type { LinkClass, RefusalMark } from './links.js';

const OPTIONS = { html: false, linkify: true, typographer: false } as const;
const markdown = new MarkdownIt('default', OPTIONS);

/** markdown-it as the Documentation view renders (comments shown as text): the tests' reference. */
export const plainMarkdown = markdown;

const COMMENT_OPEN = '<!--';
const COMMENT_CLOSE = '-->';

/**
 * The first `-->` of `src` at or after `from`, or -1 (task-078 review round 2, R2-1). The answer of
 * the last search of each parse state is kept: a later search from a position between that search's
 * start and its answer has the same answer, so the forward scans of a parse stay linear in the source
 * (the rules ask again for every line, every opener and every link label they are tried on).
 */
const closeScans = new WeakMap<object, { from: number; found: number }>();
function nextClose(owner: object, src: string, from: number): number {
  const last = closeScans.get(owner);
  if (last && from >= last.from && (last.found < 0 || from <= last.found)) return last.found;
  const found = src.indexOf(COMMENT_CLOSE, from);
  closeScans.set(owner, { from, found });
  return found;
}

/**
 * `text` as a browser shows it with its HTML comments removed, by the HTML tokenizer's rules —
 * `<!-->` and `<!--->` are empty comments, `--!>` also closes one, an unclosed one hides the rest
 * (review round 4, R4-2): the text after a comment block's `-->`, which CommonMark keeps in the raw
 * HTML block. Linear: each search goes on from where the previous one stopped.
 */
function visibleHtmlText(text: string): string {
  let out = '';
  let i = 0;
  let close = -2;
  let bang = -2;
  while (i < text.length) {
    const open = text.indexOf(COMMENT_OPEN, i);
    if (open < 0) return out + text.slice(i);
    out += text.slice(i, open);
    const j = open + COMMENT_OPEN.length;
    if (text.startsWith('>', j)) {
      i = j + 1;
      continue;
    }
    if (text.startsWith('->', j)) {
      i = j + 2;
      continue;
    }
    if (close !== -1 && close < j) close = text.indexOf(COMMENT_CLOSE, j);
    if (bang !== -1 && bang < j) bang = text.indexOf('--!>', j);
    if (close < 0 && bang < 0) return out;
    i = close >= 0 && (bang < 0 || close < bang) ? close + COMMENT_CLOSE.length : bang + 4;
  }
  return out;
}

/** A line break between blocks: where a dropped comment's raw text was, so nothing glues (R4-2). */
function pushBreak(state: StateBlock): void {
  const token = state.push('inline', '', 0);
  token.content = '';
  token.children = [new state.Token('softbreak', 'br', 0)];
}

/**
 * A comment block (task-078, D78-3; review rounds 1–4): a line that starts with `<!--` (up to three
 * spaces in) is a block as CommonMark's HTML block type 2 is, single-line comments included, and it
 * interrupts a paragraph (silent mode answers yes; R4-2). It runs through the line holding the first
 * `-->`, or — unclosed — to the end of its container: the first non-blank line indented less than
 * the container's content (a list item's next item or outdented text, a quote's lazy line: `sCount`
 * -1; R3-1, R4-1) or the end of the parse range. Its lines are dropped and leave a line break, so
 * the blocks around it never glue in a tight list (R4-3). What a browser shows of the raw block
 * CommonMark keeps — its text outside the comments ({@link visibleHtmlText}): the text after the
 * `-->` on the closing line, or after a `--!>` — becomes a paragraph of its own (R2-2, R4-2), parsed
 * inline like any text: the comment is never turned into markup. Each call scans forward once through {@link nextClose}.
 */
function commentBlock(state: StateBlock, startLine: number, endLine: number, silent: boolean): boolean {
  if (state.sCount[startLine]! - state.blkIndent >= 4) return false;
  const start = state.bMarks[startLine]! + state.tShift[startLine]!;
  if (!state.src.startsWith(COMMENT_OPEN, start)) return false;
  if (silent) return true;
  const close = nextClose(state, state.src, start + 2);
  let line = startLine;
  let closed = false;
  for (; line < endLine; line++) {
    if (line > startLine && state.sCount[line]! < state.blkIndent && !state.isEmpty(line)) break;
    if (close >= 0 && close + COMMENT_CLOSE.length <= state.eMarks[line]!) {
      closed = close >= state.bMarks[line]!;
      break;
    }
  }
  // The block's lines as markdown-it's HTML block takes them (container indent removed), and what a
  // browser shows of them: text after a `--!>` or a closed comment (R4-2).
  const end = closed ? line + 1 : line;
  const visible = visibleHtmlText(state.getLines(startLine, end, state.blkIndent, true)).trim();
  pushBreak(state);
  if (visible !== '') {
    const open = state.push('paragraph_open', 'p', 1);
    open.map = [startLine, end];
    const inline = state.push('inline', '', 0);
    inline.content = visible;
    inline.map = [startLine, end];
    inline.children = [];
    state.push('paragraph_close', 'p', -1);
    pushBreak(state);
  }
  state.line = end;
  return true;
}

/**
 * An inline comment `<!--` … `-->` in a run of text (code spans are consumed before, D78-3): only
 * the comment is dropped, as CommonMark's inline HTML is (R4-2: a comment that starts a line is the
 * block rule's). An opener with no `-->` in the run is text, as CommonMark reads it (F-1). The
 * search is bounded and kept per run ({@link nextClose}; R2-1).
 */
function commentInline(state: StateInline, silent: boolean): boolean {
  if (!state.src.startsWith(COMMENT_OPEN, state.pos)) return false;
  const close = nextClose(state, state.src, state.pos + 2);
  // The `posMax` bound is defensive (review round 3, R3-2): markdown-it lowers `posMax` only to
  // tokenize a link's text, whose label `skipToken` has already scanned with this rule, so a comment
  // there never reaches past the label's end; no input found reaches it. It keeps the rule inside its
  // run whatever a later markdown-it does.
  if (close < 0 || close + COMMENT_CLOSE.length > state.posMax) return false;
  // An empty text token where the comment was: the text before it is flushed, so blanks before it
  // stay text and never make a hard line break with the next line, as CommonMark's inline HTML
  // (review round 4, R4-2).
  if (!silent) state.push('text', '', 0);
  state.pos = close + COMMENT_CLOSE.length;
  return true;
}

/** markdown-it as {@link markdown}, with the HTML comments left out (an element's document). */
export const commentFreeMarkdown = new MarkdownIt('default', OPTIONS);
// Before `lheading`: a comment line followed by `===` is no setext heading's text (R2-4).
commentFreeMarkdown.block.ruler.before('lheading', 'comment_drop', commentBlock, {
  alt: ['paragraph', 'reference', 'blockquote'],
});
commentFreeMarkdown.inline.ruler.before('text', 'comment_drop', commentInline);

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
 * (N-053: up to 0.76 s, unmatched emphasis 2–3 s), as the residual of v0.3.1, tracked by bug-058 for
 * v0.3.2 (parse in a Worker with a timeout); no byte or line budget bounds it (task-088's Execution
 * Notes). Lines are counted as markdown-it's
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
  const md = options.comments === 'drop' ? commentFreeMarkdown : markdown;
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
