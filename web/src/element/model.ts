/**
 * Pure helpers of the element panel (ux-reference §4.2): what the panel shows of the element read
 * (`GET /api/p/:pid/elements/:eid`) and of its history (`…/history`, spec-002 §2). Nothing here
 * knows a type or state name (REQ-ARC-05): states and fields are the project's data.
 */
import type { ElementDetail, HistoryEntry, HistoryOperation } from '@wingfoil-ui/contracts';
import { displayText, keyText } from '../text/key-text.js';

/** The references of the element read's `taxonomy`. */
type TaxonomyReferences = NonNullable<ElementDetail['taxonomy']>['references'];

/** Value → the UI category of the reference it makes (task-111 D111-5). */
export function referenceLookup(
  references: TaxonomyReferences,
): ReadonlyMap<string, TaxonomyReferences[number]['category']> {
  return new Map(references.map((r) => [r.value, r.category]));
}

/** Field → the lookup of the references read from that field: a value of another makes none. */
export function referenceLookupByField(
  references: TaxonomyReferences,
): ReadonlyMap<string, ReturnType<typeof referenceLookup>> {
  const fields = new Map<string, TaxonomyReferences>();
  for (const reference of references) {
    const own = fields.get(reference.field);
    if (own) own.push(reference);
    else fields.set(reference.field, [reference]);
  }
  return new Map([...fields].map(([field, own]) => [field, referenceLookup(own)]));
}

/** The member name of `Name <email>` or `Name <email> (role)` (the CLI's author and approver). */
export function memberName(ident: string): string {
  const at = ident.indexOf('<');
  return (at === -1 ? ident : ident.slice(0, at)).trim();
}

/** Where a state chip stands against the current state. */
export type ChipPosition = 'past' | 'current' | 'future' | 'other';

/** One chip of the state machine. */
export interface StateChip {
  name: string;
  position: ChipPosition;
}

/**
 * The state machine chips: the type's `sequence` marked past / current / future around the current
 * state; when the current state is outside the sequence (off-sequence, undeclared, archived), the
 * sequence unmarked (`other`) and the current state after it; without the type's states (an
 * unreadable `memory.yaml`), only the current state.
 */
export function stateChips(sequence: readonly string[] | undefined, current: string): StateChip[] {
  if (!sequence) return [{ name: current, position: 'current' }];
  const at = sequence.indexOf(current);
  if (at === -1) {
    return [
      ...sequence.map((name): StateChip => ({ name, position: 'other' })),
      { name: current, position: 'current' },
    ];
  }
  return sequence.map((name, i) => ({ name, position: i < at ? 'past' : i === at ? 'current' : 'future' }));
}

/** The frontmatter keys every element has (shown in the panel's header, not as fields). */
const CORE_FIELDS: ReadonlySet<string> = new Set(['id', 'type', 'title', 'status']);

/** A value of a frontmatter field as shown, with what its text no longer says of its source. */
export interface SourcedValue {
  text: string;
  /**
   * The source is a string, the field's value or an item of its list: the only values the server
   * reads a reference from (spec-012 §1). Not an item of a nested list, a number, a boolean or a map.
   */
  referable: boolean;
}

/** The values of `value` as shown; `depth` counts the lists around it. */
function valuesOf(value: unknown, depth = 0): SourcedValue[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap((item) => valuesOf(item, depth + 1));
  if (typeof value === 'string') return value.trim() === '' ? [] : [{ text: value, referable: depth <= 1 }];
  const plain = typeof value === 'number' || typeof value === 'boolean';
  return [{ text: plain ? String(value) : JSON.stringify(value), referable: false }];
}

/** The frontmatter fields beyond `id`, `type`, `title`, `status`, in file order, values sourced. */
export function sourcedFields(
  frontmatter: Readonly<Record<string, unknown>>,
): { field: string; values: SourcedValue[] }[] {
  return Object.entries(frontmatter)
    .filter(([field]) => !CORE_FIELDS.has(field))
    .map(([field, value]) => ({ field, values: valuesOf(value) }));
}

/** A frontmatter field of the element and its values as text (empty: no value). */
export interface FieldEntry {
  field: string;
  values: string[];
}

/** The fields of {@link sourcedFields}, their values as text only. */
export function fieldEntries(frontmatter: Readonly<Record<string, unknown>>): FieldEntry[] {
  return sourcedFields(frontmatter).map(({ field, values }) => ({ field, values: values.map((v) => v.text) }));
}

/** A frontmatter value as the *Fields* box shows it (task-112), its texts escaped. */
export type FieldValue =
  | { kind: 'empty' }
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: FieldValue[] }
  | { kind: 'map'; entries: NamedValue[] };

/** A field, or a key of a nested map, with its value. */
export interface NamedValue {
  name: string;
  value: FieldValue;
}

/** `value` as lists, maps and texts; `text` is how a string leaf is shown. */
export function fieldValue(value: unknown, text: (raw: string) => string = displayText): FieldValue {
  if (value === null || value === undefined) return { kind: 'empty' };
  if (typeof value === 'string') return value.trim() === '' ? { kind: 'empty' } : { kind: 'text', text: text(value) };
  if (Array.isArray(value)) {
    return value.length === 0 ? { kind: 'empty' } : { kind: 'list', items: value.map((v) => fieldValue(v, text)) };
  }
  if (typeof value !== 'object') return { kind: 'text', text: String(value) };
  const entries = Object.entries(value).map(([key, v]) => namedValue(key, v, text));
  return entries.length === 0 ? { kind: 'empty' } : { kind: 'map', entries };
}

function namedValue(key: string, value: unknown, text: (raw: string) => string): NamedValue {
  return { name: keyText(key), value: fieldValue(value, text) };
}

/** The server has already escaped `rejection_reason`'s strings (`frontmatterBody`): shown as served. */
const asServed = (raw: string): string => raw;

/** Every frontmatter field, the core ones included, in the order of the response. */
export function frontmatterFields(frontmatter: Readonly<Record<string, unknown>>): NamedValue[] {
  return Object.entries(frontmatter).map(([key, value]) =>
    namedValue(key, value, key === 'rejection_reason' ? asServed : displayText),
  );
}

/** Who made a history entry: the approver of an approve, a reject or an amend, else the commit author. */
export function actorName(entry: HistoryEntry): string {
  return memberName(entry.approver ?? entry.author);
}

/** A history operation, with `edit` for a commit that is not a WingFoil verb (spec-002 §2). */
export type HistoryLineOperation = Exclude<HistoryOperation, null> | 'edit';

/** One line of the panel's history. */
export interface HistoryLine {
  sha: string;
  /** The first 7 characters of the commit hash. */
  shortSha: string;
  operation: HistoryLineOperation;
  name: string;
  timestamp: string;
  from: string | null;
  to: string | null;
  reason: string | null;
}

/** The history lines, newest first. */
export function historyLines(entries: readonly HistoryEntry[]): HistoryLine[] {
  return [...entries].reverse().map((e) => ({
    sha: e.sha,
    shortSha: e.sha.slice(0, 7),
    operation: e.operation ?? 'edit',
    name: actorName(e),
    timestamp: e.timestamp,
    from: e.from,
    to: e.to,
    reason: e.reason,
  }));
}
