// task-088 (bug-047), AC-1: a body of block quotes with lazy continuation lines blocks the page in
// markdown-it (quadratic); the views ask `renderBound` first and show a body out of bound as Source.
// Red first: `renderBound` and `LAZY_QUOTE_LIMIT` do not exist yet.
import { describe, expect, it } from 'vitest';
import * as render from '../../../web/src/docs/render.js';

type Bound = { within: true } | { within: false; reason: string };
const api = render as unknown as {
  renderBound?: (source: string) => Bound;
  LAZY_QUOTE_LIMIT?: number;
};

function bound(source: string): Bound {
  if (typeof api.renderBound !== 'function') throw new Error('renderBound is not exported by render.ts');
  return api.renderBound(source);
}

describe('renderBound (task-088, AC-1)', () => {
  it('fixes the limit at 1000 quote-lazy pairs', () => {
    expect(api.LAZY_QUOTE_LIMIT).toBe(1000);
  });

  it('keeps a body of 500 quote + lazy-line pairs within the bound', () => {
    expect(bound('> # h\nlazy\n'.repeat(500))).toEqual({ within: true });
  });

  it.each([
    ['heading in a quote, lazy line', '> # h\nlazy\n'],
    ['fence in a quote, lazy line', '> ```\nlazy\n'],
    ['nested quote heading, quoted lazy line', '> > # h\n> lazy\n'],
    ['list heading in a quote, lazy line', '> - # h\nlazy\n'],
    ['comment in a quote, lazy line', '> <!--\nlazy\n'],
  ])('puts 5000 pairs of "%s" out of the bound, with a reason', (_name, pair) => {
    const result = bound(pair.repeat(5000));
    expect(result.within).toBe(false);
    expect(result).toHaveProperty('reason');
  });

  it('keeps ordinary text (1 MB, no quotes) within the bound', () => {
    const source = 'Ordinary paragraph of text.\n\n'.repeat(40000);
    expect(source.length).toBeGreaterThan(1_000_000);
    expect(bound(source)).toEqual({ within: true });
  });

  it('keeps 5000 well-formed quotes (every line prefixed) within the bound', () => {
    expect(bound('> # h\n> quoted\n\n'.repeat(5000))).toEqual({ within: true });
  });

  it('counts the candidates in linear time at 5 MiB', () => {
    const pair = '> # h\nlazy\n';
    const small = pair.repeat(Math.ceil((2.5 * 1024 * 1024) / pair.length));
    const large = small + small;
    const time = (s: string): number => {
      const start = performance.now();
      bound(s);
      return performance.now() - start;
    };
    time(small); // warm-up
    const t1 = Math.max(time(small), 1);
    const t2 = time(large);
    expect(t2 / t1).toBeLessThanOrEqual(3 + 250 / t1);
  }, 60_000);
});
