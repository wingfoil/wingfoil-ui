// @vitest-environment jsdom
// task-088, AC-1: non-container text must not hide a lazy transition from the render bound.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  commentFreeMarkdown,
  markdownToSafeHtml,
  plainMarkdown,
  renderBound,
} from '../../../web/src/docs/render.js';
import { summaryHtml } from '../../../web/src/element/summary.js';

afterEach(() => vi.restoreAllMocks());

describe('non-container prefixes cannot bypass the render bound (task-088, review round 2)', () => {
  it.each(['.> lazy', '123> lazy', '-> lazy', '*> lazy', '+> lazy', ')> lazy'])(
    'counts the unquoted lazy line %j',
    (lazy) => {
      const pair = `> # h\n${lazy}\n`;
      // These characters form literal paragraph text, not a quote/list container prefix.
      for (const parser of [plainMarkdown, commentFreeMarkdown]) {
        const tokens = parser.parse(pair, {});
        const paragraph = tokens.findIndex((token) => token.type === 'paragraph_open');
        expect(tokens[paragraph + 1]?.content).toBe(lazy);
        expect(tokens.filter((token) => token.type === 'blockquote_open')).toHaveLength(1);
      }
      expect(renderBound(pair.repeat(5000)).within).toBe(false);
    },
  );

  it('counts the missing inner quote prefix even when its lazy line contains a decoy marker', () => {
    const pair = '> > # h\n> .> lazy\n';
    expect(plainMarkdown.render(pair)).toContain('<p>.&gt; lazy</p>');
    expect(renderBound(pair.repeat(5000)).within).toBe(false);
  });

  it.each(['keep', 'drop'] as const)('never renders the bypass body with comments=%s', (comments) => {
    const parser = comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
    // Avoid running the costly parser in a failing regression: only its invocation matters.
    const render = vi.spyOn(parser, 'render').mockReturnValue('');
    markdownToSafeHtml('> # h\n.> lazy\n'.repeat(5000), { comments });
    expect(render.mock.calls.length).toBe(0);
  });

  it('never parses the bypass body for an element summary', () => {
    const parse = vi.spyOn(commentFreeMarkdown, 'parse').mockReturnValue([]);
    summaryHtml('> # h\n.> lazy\n'.repeat(5000));
    expect(parse.mock.calls.length).toBe(0);
  });
});
