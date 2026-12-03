// @vitest-environment jsdom
// task-088, review round 2 (R2-1), aligned with the approver ruling N-050: the decision does not read
// container syntax, so whatever precedes a literal `>` on a line — decoy prefixes included — the body's
// decision is the one of the same bytes and lines with the `>` replaced by a letter, and a body above the
// budget reaches neither parser configuration.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commentFreeMarkdown, markdownToSafeHtml, plainMarkdown, renderBound } from '../../../web/src/docs/render.js';

const CHARS = [' ', '\t', '.', ')', '-', '*', '+', '1', '9', '#', '`', '|', ':', '=', '_', '!', '\\', '[', '<', '~'];
const prefixes: string[] = [''];
for (const a of CHARS) {
  prefixes.push(a);
  for (const b of CHARS) prefixes.push(a + b);
}
prefixes.push('1. ', '- ', '* ', '+ ', '1) ', '  - ', '- - ', '   ', '    ', '12345. ', '-  ', '1.     ');

const heads = ['> # h', '> > # h', '> para', '- > para'];
const tails = ['> lazy', '> > lazy'];

/** The prefixes whose body of `n` pairs, or its literal twin, gets the decision `within`'s negation. */
function wrongDecisions(head: string, n: number, within: boolean): string[] {
  const wrong: string[] = [];
  for (const prefix of prefixes) {
    for (const tail of tails) {
      const body = `${head}\n${prefix}${tail}\n`.repeat(n);
      const twin = body.replaceAll('>', 'x');
      if (renderBound(body).within !== within || renderBound(twin).within !== within) wrong.push(JSON.stringify(prefix + tail));
    }
  }
  return wrong;
}

afterEach(() => vi.restoreAllMocks());

describe('render bound over decoy prefixes (task-088, review round 2, N-050)', () => {
  for (const head of heads) {
    it(`${JSON.stringify(head)}: 5000 pairs are out of the bound for every prefix, and so is the literal twin`, () => {
      expect(wrongDecisions(head, 5000, false)).toEqual([]);
    });

    it(`${JSON.stringify(head)}: 200 pairs are within the bound for every prefix, and so is the literal twin`, () => {
      expect(wrongDecisions(head, 200, true)).toEqual([]);
    });
  }

  it.each([
    ['keep', plainMarkdown],
    ['drop', commentFreeMarkdown],
  ] as const)('comments=%s: no decoy-prefixed body above the budget reaches the parser', (comments, parser) => {
    const parse = vi.spyOn(parser, 'parse');
    const render = vi.spyOn(parser, 'render');
    for (const prefix of ['', '.', '123', '-', '*', '+', ')', '1. ', '- ']) {
      markdownToSafeHtml(`> # h\n${prefix}> lazy\n`.repeat(5000), { comments });
      markdownToSafeHtml(`> > # h\n> ${prefix}> lazy\n`.repeat(5000), { comments });
    }
    expect(parse.mock.calls.length + render.mock.calls.length).toBe(0);
  });

  it('refuses long quotes and lists of quotes above the budget like any other body, and keeps small ones', () => {
    for (const pair of ['> a\n> b\n', '- > a\n- > b\n', '> > a\n> > b\n', '1. > a\n2. > b\n']) {
      expect(renderBound(pair.repeat(3000)).within).toBe(false);
      expect(renderBound(pair.repeat(300)).within).toBe(true);
    }
  });
});
