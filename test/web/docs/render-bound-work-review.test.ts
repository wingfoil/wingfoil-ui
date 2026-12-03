// @vitest-environment jsdom
// task-088 review round 6: separate line and byte caps still admit seconds of synchronous work.
// Repeated lazy-line termination checks rescan characters too, not only line metadata. Refusal
// must use an independent body-level work budget (N-050), including the literal twins below.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  commentFreeMarkdown,
  markdownToSafeHtml,
  plainMarkdown,
  renderBound,
} from '../../../web/src/docs/render.js';
import { summaryHtml } from '../../../web/src/element/summary.js';

const CASES = [
  ...['-', '*', '_'].map((marker) => [
    `failed horizontal rule ${marker}`,
    `> # h\n${marker.repeat(120)}y\n`.repeat(1999),
  ] as const),
  ['failed backtick fence', `> # h\n${'`'.repeat(115)}y\`y\n`.repeat(1999)],
  ['one long final lazy line', '> # h\nlazy\n'.repeat(1998) + '> # h\n' + '-'.repeat(240_000) + 'y'],
] as const;

afterEach(() => vi.restoreAllMocks());

describe('the body budget covers simultaneous byte and line work (task-088, AC-1, N-050)', () => {
  it.each(CASES)('refuses %s and its literal twin', (_name, source) => {
    // Both independent caps currently pass these cases. No timing assertion: the isolated cost
    // probe is recorded in the task. This test remains deterministic under machine load.
    expect(new TextEncoder().encode(source).length).toBeLessThan(256 * 1024);
    expect(source.split('\n').length).toBeLessThan(4000);
    expect(renderBound(source).within).toBe(false);
    expect(renderBound(source.replaceAll('>', 'x')).within).toBe(false);
  });

  it.each(['keep', 'drop'] as const)('does not render those bodies with comments=%s', (comments) => {
    const parser = comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
    // Avoid the costly parse in a failing regression; the invocation is the defect.
    const render = vi.spyOn(parser, 'render').mockReturnValue('');
    for (const [, source] of CASES) {
      markdownToSafeHtml(source, { comments });
      markdownToSafeHtml(source.replaceAll('>', 'x'), { comments });
    }
    expect(render.mock.calls.length).toBe(0);
  });

  it('does not parse those bodies for a summary', () => {
    const parse = vi.spyOn(commentFreeMarkdown, 'parse').mockReturnValue([]);
    for (const [, source] of CASES) {
      summaryHtml(source);
      summaryHtml(source.replaceAll('>', 'x'));
    }
    expect(parse.mock.calls.length).toBe(0);
  });
});
