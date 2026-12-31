/**
 * The command palette's search (spec-016 §5): a pure function over the entries of the palette. For a
 * non-empty query an entry is ranked by the best of its searched texts — 1 equal, 2 an id or short
 * id beginning with the query, 3 a word of a label or title beginning with it, 4 containing it —;
 * ties go by kind, then in the given order. The empty query lists the actions, then the pages.
 */

/** The kinds of entry, in tie order (spec-016 §5). */
export type PaletteKind = 'page' | 'action' | 'element' | 'project' | 'ingestion';

/** One line of the palette. */
export interface PaletteItem {
  kind: PaletteKind;
  /** What Enter acts on: a client path (empty for the disabled ingestion entry). */
  key: string;
  /** What is shown. */
  label: string;
  /** Elements and actions: the full id, short id and title (the searched texts). */
  id?: string;
  shortId?: string;
  title?: string;
  /** Shown but not actionable (the ingestion entry). */
  disabled?: boolean;
}

/** The most results shown. */
export const MAX_RESULTS = 50;

const KIND_ORDER: Readonly<Record<PaletteKind, number>> = { page: 0, action: 1, element: 2, project: 3, ingestion: 4 };
const WORD_START = ' -_./·';

const lower = (text: string): string => text.toLocaleLowerCase('en');

/** Whether `text` holds `q` at the start of a word. */
function startsAWord(text: string, q: string): boolean {
  for (let at = text.indexOf(q); at !== -1; at = text.indexOf(q, at + 1)) {
    if (at === 0 || WORD_START.includes(text.charAt(at - 1))) return true;
  }
  return false;
}

/** The rank (1 best … 4) of `item` for the lower-cased query `q`, or `undefined` for no match. */
function rankOf(item: PaletteItem, q: string): number | undefined {
  const element = item.kind === 'element' || item.kind === 'action';
  const ids = element ? [item.id, item.shortId].flatMap((t) => (t === undefined ? [] : [lower(t)])) : [];
  const words = element ? (item.title === undefined ? [] : [lower(item.title)]) : [lower(item.label)];
  const texts = [...ids, ...words];
  if (texts.includes(q)) return 1;
  if (ids.some((t) => t.startsWith(q))) return 2;
  if (words.some((t) => startsAWord(t, q))) return 3;
  if (texts.some((t) => t.includes(q))) return 4;
  return undefined;
}

/** The ranked results for `query` (at most {@link MAX_RESULTS}) and the count of every match. */
export function rank(items: readonly PaletteItem[], query: string): { results: PaletteItem[]; total: number } {
  const q = lower(query.trim());
  let found: PaletteItem[];
  if (q === '') {
    found = [...items.filter((i) => i.kind === 'action'), ...items.filter((i) => i.kind === 'page')];
  } else {
    found = items
      .flatMap((item, index) => {
        const r = rankOf(item, q);
        return r === undefined ? [] : [{ item, r, index }];
      })
      .sort((a, b) => a.r - b.r || KIND_ORDER[a.item.kind] - KIND_ORDER[b.item.kind] || a.index - b.index)
      .map((m) => m.item);
  }
  return { results: found.slice(0, MAX_RESULTS), total: found.length };
}
