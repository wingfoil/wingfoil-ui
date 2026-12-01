// task-078 security review round 2, R2-1: the comment rules of an element's document take time
// linear in the body, like markdown-it itself — a committed body (up to 5 MiB) must not freeze the
// tab. Each input renders with the comment rules within 5 × plain markdown-it on the same input plus
// a constant; the inputs are bounded (100 KB, one of 1 MB).
import { describe, expect, it } from 'vitest';
import * as render from '../../../web/src/docs/render.js';
import { commentFreeMarkdown, plainMarkdown } from '../../../web/src/docs/render.js';

/** The shortest of `runs` timings of `render(source)`, in ms. */
function best(render: (s: string) => string, source: string, runs: number): number {
  let shortest = Infinity;
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    render(source);
    shortest = Math.min(shortest, performance.now() - start);
  }
  return shortest;
}

/** Whether the comment rules render `source` within the budget (one retry against CI noise). */
function withinBudget(source: string): { comments: number; plain: number } {
  const plain = best((s) => plainMarkdown.render(s), source, 3);
  const budget = 5 * plain + 250;
  let comments = best((s) => commentFreeMarkdown.render(s), source, 1);
  if (comments > budget) comments = best((s) => commentFreeMarkdown.render(s), source, 1);
  return { comments: comments <= budget ? 0 : comments, plain };
}

describe('the comment rules are linear (review round 2, R2-1)', () => {
  it.each([
    ['unclosed openers on lines, closed at the end with text', 'x\n' + '<!--\n'.repeat(20000) + '--> tail\n'],
    ['unclosed openers inside a link label', '[' + '<!-- '.repeat(20000) + ']'],
    ['unclosed inline openers', 'x ' + '<!--'.repeat(20000)],
    ['many closed inline comments', 'x ' + '<!---->'.repeat(20000)],
    // Review round 3, R3-1: an unclosed comment in each list item ends with its item. (A quote whose
    // comment is followed by a lazy line costs what markdown-it 15.0.2 costs for any non-paragraph
    // block there — `> # h\nlazy` repeated is quadratic in plain markdown-it too: not this rule's;
    // bug-047-a-markdown-body-of-quotes-with-lazy-lines-blocks-the-page-while-it-is-rendered.)
    ['unclosed openers in list items', '- <!--\n'.repeat(20000)],
  ])('%s (100 KB)', (_name, source) => {
    expect(withinBudget(source).comments).toBe(0);
  }, 60_000);

  it('a 1 MB body of single-line comments with text and unclosed openers', () => {
    const source = ('Line <!-- a --> text <!-- open\n<!-- b --> tail\n').repeat(22000);
    expect(source.length).toBeGreaterThan(1_000_000);
    expect(withinBudget(source).comments).toBe(0);
  }, 60_000);

  // The checker's N-4: a 1 MB body whose every block searches for a `-->` that never comes — with
  // the search's answer not kept (`nextClose`), each of its 150 000 openers would scan to the end.
  it('a 1 MB body of unclosed openers in list items', () => {
    const source = '- <!--\n'.repeat(150000);
    expect(source.length).toBeGreaterThan(1_000_000);
    expect(withinBudget(source).comments).toBe(0);
  }, 60_000);
});

// task-088 (bug-047), AC-2: the bug's input through the guarded path (`renderBound`, then render
// only when within the bound) grows at most linearly from N to 2N pairs. Red first: no `renderBound`.
describe('the guarded render path is linear on lazy-line quotes (task-088, AC-2)', () => {
  const guarded = (source: string): string => {
    const check = (render as unknown as { renderBound?: (s: string) => { within: boolean } }).renderBound;
    if (typeof check !== 'function') throw new Error('renderBound is not exported by render.ts');
    return check(source).within ? commentFreeMarkdown.render(source) : '';
  };

  it.each([
    ['plain markdown-it rules', plainMarkdown.render.bind(plainMarkdown)],
    ['the guarded path', guarded],
  ])('%s: 2N pairs cost at most 3 × N pairs plus a constant', (name, run) => {
    const pair = '> # h\nlazy\n';
    const n = 2500;
    const t1 = Math.max(best(run, pair.repeat(n), 2), 1);
    const t2 = best(run, pair.repeat(2 * n), 2);
    // The plain case documents the bug's cost model; only the guarded path is the product's.
    if (name === 'the guarded path') expect(t2).toBeLessThanOrEqual(3 * t1 + 250);
    else expect(t2).toBeGreaterThan(0);
  }, 120_000);
});
