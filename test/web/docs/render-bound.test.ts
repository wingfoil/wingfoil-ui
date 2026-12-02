// @vitest-environment jsdom
// task-088 (bug-047), AC-1, amended under the approver ruling N-050: a body of block quotes with lazy
// continuation lines blocks the page in markdown-it (quadratic). The render-or-Source decision is a
// body-level work budget (bytes and lines) that does not recognise Markdown container syntax: a body
// above the budget, ordinary text included, is shown as Source with the notice; one under it renders.
// The budget's constants are green's choice; these tests fix only the decisions at clear distances.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commentFreeMarkdown, markdownToSafeHtml, plainMarkdown, renderBound } from '../../../web/src/docs/render.js';
import { summaryHtml } from '../../../web/src/element/summary.js';

const PAIRS = [
  ['heading in a quote, lazy line', '> # h\nlazy\n'],
  ['fence in a quote, lazy line', '> ```\nlazy\n'],
  ['nested quote heading, quoted lazy line', '> > # h\n> lazy\n'],
  ['list heading in a quote, lazy line', '> - # h\nlazy\n'],
  ['comment in a quote, lazy line', '> <!--\nlazy\n'],
  ['decoy prefix, lazy line', '> # h\n.> lazy\n'],
  ['fully prefixed quotes', '> # h\n> quoted\n\n'],
] as const;

const bytes = (s: string): number => new TextEncoder().encode(s).length;

afterEach(() => vi.restoreAllMocks());

describe('renderBound: a body-level budget (task-088, AC-1, N-050)', () => {
  it('keeps small and ordinary documents within the bound', () => {
    expect(renderBound('')).toEqual({ within: true });
    expect(renderBound('# Title\n\nOrdinary paragraph of text.\n'.repeat(20))).toEqual({ within: true });
    expect(renderBound('> # h\nlazy\n'.repeat(500))).toEqual({ within: true });
  });

  it.each(PAIRS)('puts 5000 pairs of "%s" out of the bound, with a reason', (_name, pair) => {
    const result = renderBound(pair.repeat(5000));
    expect(result.within).toBe(false);
    expect(result).toHaveProperty('reason');
  });

  it('puts ordinary text out of the bound by lines (10 000 short lines)', () => {
    const result = renderBound('x # h\nlazy\n'.repeat(5000));
    expect(result.within).toBe(false);
    expect(result).toHaveProperty('reason');
  });

  it('puts ordinary text out of the bound by lines (20 000 one-letter lines)', () => {
    expect(renderBound('a\n'.repeat(20000)).within).toBe(false);
  });

  it('puts ordinary text out of the bound by size (1 MB, no quotes)', () => {
    const source = 'Ordinary paragraph of text.\n\n'.repeat(40000);
    expect(source.length).toBeGreaterThan(1_000_000);
    expect(renderBound(source).within).toBe(false);
  });

  it('puts a few very long lines out of the bound by bytes (2 MB in 4 lines)', () => {
    const source = `${'word '.repeat(100_000)}\n`.repeat(4);
    expect(source.length).toBeGreaterThan(2_000_000);
    expect(renderBound(source).within).toBe(false);
  });

  it('counts bytes, not UTF-16 units: multi-byte text above the byte budget is out of the bound', () => {
    const source = `${'é'.repeat(500_000)}\n`; // 1 MB in UTF-8, 500 000 UTF-16 units, one line
    expect(bytes(source)).toBeGreaterThan(1_000_000);
    expect(renderBound(source).within).toBe(false);
  });

  it.each(PAIRS)('does not change the decision when ">" becomes "x" in "%s"', (_name, pair) => {
    for (const n of [500, 5000]) {
      const hostile = pair.repeat(n);
      const literal = hostile.replaceAll('>', 'x');
      expect(literal.length).toBe(hostile.length);
      expect(renderBound(literal).within).toBe(renderBound(hostile).within);
    }
  });

  it('counts the budget in linear time at 5 MiB', () => {
    const pair = '> # h\nlazy\n';
    const small = pair.repeat(Math.ceil((2.5 * 1024 * 1024) / pair.length));
    const large = small + small;
    const time = (s: string): number => {
      const start = performance.now();
      renderBound(s);
      return performance.now() - start;
    };
    time(small); // warm-up
    const t1 = Math.max(time(small), 1);
    const t2 = time(large);
    expect(t2 / t1).toBeLessThanOrEqual(3 + 250 / t1);
  }, 60_000);
});

describe('the production entry points follow the budget (task-088, N-050)', () => {
  const ORDINARY = 'x # h\nlazy\n'.repeat(5000);
  const HOSTILE = '> # h\nlazy\n'.repeat(5000);
  const SMALL = '# Title\n\nA paragraph.\n';

  it.each(['keep', 'drop'] as const)(
    'markdownToSafeHtml (comments=%s) does not parse a body above the budget',
    (comments) => {
      const parser = comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
      const parse = vi.spyOn(parser, 'parse');
      const render = vi.spyOn(parser, 'render');
      for (const body of [ORDINARY, HOSTILE, 'Ordinary paragraph of text.\n\n'.repeat(40000)]) {
        markdownToSafeHtml(body, { comments });
      }
      expect(parse.mock.calls.length + render.mock.calls.length).toBe(0);
    },
  );

  it.each(['keep', 'drop'] as const)('markdownToSafeHtml (comments=%s) still renders a body within the budget', (comments) => {
    expect(markdownToSafeHtml(SMALL, { comments })).toContain('<h1');
  });

  it('summaryHtml does not parse a body above the budget, and still reads a small one', () => {
    const parse = vi.spyOn(commentFreeMarkdown, 'parse');
    summaryHtml(ORDINARY);
    summaryHtml(HOSTILE);
    expect(parse.mock.calls.length).toBe(0);
    parse.mockRestore();
    expect(summaryHtml('First paragraph.\n\nSecond.\n')).toContain('First paragraph.');
  });
});
