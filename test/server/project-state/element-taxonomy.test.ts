// task-111 AC-2 (D111-2; spec-012 Process Note 2026-12-16) — `elementTaxonomy`, the pure part of
// the element read's `taxonomy`: from the frontmatter, the category of the element's type, the
// element's entry of the reference index and its missing categories. The cost probe of the design
// (dl-020 action 2): N and 2N values grow linearly.
import { describe, expect, it } from 'vitest';
import { elementTaxonomy } from '../../../server/src/project-state/element-taxonomy.js';
import type { IndexedElement, Reference } from '../../../server/src/references/index.js';

/** An index entry with `references`. */
function entry(references: readonly Reference[], patch: Partial<IndexedElement> = {}): IndexedElement {
  return {
    id: 'task-001-a',
    type: 'task',
    status: 'backlog',
    path: 'docs/task-001-a.md',
    kind: 'first',
    finished: false,
    values: references.map((r) => r.value),
    references,
    capped: false,
    ...patch,
  };
}

const pattern = (value: string): Reference => ({ value, kind: 'pattern', category: 'requirement' });

describe('elementTaxonomy', () => {
  it('gives one reference per place holding a referenced value, in field then item order', () => {
    const got = elementTaxonomy({
      frontmatter: {
        id: 'task-001-a',
        tags: ['US-1'],
        ref: 'US-1',
        nested: { at: 'US-1' },
        links: ['adr-001-b', 'free text', ['US-1'], 7, 'US-1'],
      },
      category: 'work',
      entry: entry([pattern('US-1'), { value: 'adr-001-b', kind: 'element', id: 'adr-001-b', category: 'decision' }]),
      missing: undefined,
    });
    expect(got).toEqual({
      category: 'work',
      references: [
        { field: 'ref', value: 'US-1', category: 'requirement' },
        { field: 'links', value: 'adr-001-b', category: 'decision' },
        { field: 'links', value: 'US-1', category: 'requirement' },
      ],
      capped: false,
    });
  });

  it('leaves out a reference with no category and the category of a type with none', () => {
    const got = elementTaxonomy({
      frontmatter: { ref: 'note-001-x' },
      category: undefined,
      entry: entry([{ value: 'note-001-x', kind: 'element', id: 'note-001-x', category: null }]),
      missing: ['requirement', 'feature'],
    });
    expect(got).toEqual({ references: [], missingCategories: ['requirement', 'feature'], capped: false });
  });

  it('says an element indexed incompletely is capped', () => {
    const got = elementTaxonomy({
      frontmatter: { ref: 'US-1' },
      category: 'work',
      entry: entry([pattern('US-1')], { capped: true }),
      missing: undefined,
    });
    expect(got.capped).toBe(true);
  });

  it.each([
    ['outside the index (archived)', undefined],
    ['unreadable', entry([], { unreadable: 'shape' })],
  ])('an element %s has no reference and no warning', (_name, found) => {
    const got = elementTaxonomy({ frontmatter: { ref: 'US-1' }, category: 'work', entry: found, missing: undefined });
    expect(got).toEqual({ category: 'work', references: [], capped: false });
  });

  it('costs linear time: 2N values at most 3 × N values plus a constant', () => {
    const run = (n: number): number => {
      const distinct = Array.from({ length: n / 2 }, (_, i) => `US-D-${i}`);
      const values = [...distinct, ...Array.from({ length: n / 2 }, () => 'US-R')];
      const inputs = {
        frontmatter: { ref: values },
        category: 'work' as const,
        entry: entry([...distinct, 'US-R'].map(pattern)),
        missing: undefined,
      };
      let shortest = Infinity;
      for (let i = 0; i < 2; i++) {
        const from = performance.now();
        const got = elementTaxonomy(inputs);
        shortest = Math.min(shortest, performance.now() - from);
        expect(got.references).toHaveLength(n);
      }
      return Math.max(shortest, 1);
    };
    const n = 40_000;
    const t1 = run(n);
    expect(run(2 * n)).toBeLessThanOrEqual(3 * t1 + 250);
  }, 120_000);
});
