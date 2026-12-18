/**
 * The `taxonomy` of the element read (spec-012 Process Note 2026-12-16; task-111 D111-1, D111-2):
 * the category of the element's type, each frontmatter place holding a value its entry of the
 * reference index gives a category, and the required categories it misses. Pure; one pass over the
 * frontmatter.
 */
import type { ElementDetail } from '@wingfoil-ui/contracts';
import { NON_REFERENCE_FIELDS } from '../presets/wingfoil.js';
import type { IndexedElement } from '../references/index.js';
import type { UiCategory } from '../ui-config/types.js';

/** What the element's taxonomy reads. */
export interface ElementTaxonomyInputs {
  /** The parsed frontmatter, as written. */
  frontmatter: Readonly<Record<string, unknown>>;
  /** The category of the element's type, `undefined` for none. */
  category: UiCategory | undefined;
  /** The element's entry of the reference index, `undefined` when the index does not hold it. */
  entry: IndexedElement | undefined;
  /** The element's missing required categories, `undefined` for none. */
  missing: readonly UiCategory[] | undefined;
}

/** The categories of the element and of its references, in field then item order. */
export function elementTaxonomy({
  frontmatter,
  category,
  entry,
  missing,
}: ElementTaxonomyInputs): NonNullable<ElementDetail['taxonomy']> {
  const categories = new Map<string, UiCategory>();
  for (const reference of entry?.references ?? []) {
    if (reference.category !== null) categories.set(reference.value, reference.category);
  }
  const references: NonNullable<ElementDetail['taxonomy']>['references'] = [];
  for (const [field, value] of Object.entries(frontmatter)) {
    if (NON_REFERENCE_FIELDS.has(field)) continue;
    for (const item of Array.isArray(value) ? (value as unknown[]) : [value]) {
      if (typeof item !== 'string') continue;
      const found = categories.get(item);
      if (found !== undefined) references.push({ field, value: item, category: found });
    }
  }
  return {
    ...(category !== undefined ? { category } : {}),
    references,
    ...(missing && missing.length > 0 ? { missingCategories: [...missing] } : {}),
    capped: entry?.capped ?? false,
  };
}
