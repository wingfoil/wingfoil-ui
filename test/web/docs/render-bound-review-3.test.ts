// @vitest-environment jsdom
// task-088, approver ruling N-050: the body-level budget must not depend on container syntax.
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  commentFreeMarkdown,
  markdownToSafeHtml,
  plainMarkdown,
  renderBound,
} from '../../../web/src/docs/render.js';
import { summaryHtml } from '../../../web/src/element/summary.js';

const HOSTILE = '> # h\nlazy\n'.repeat(5000);
// Replacing one ASCII character per pair preserves both UTF-8 bytes and parser line count.
const ORDINARY = 'x # h\nlazy\n'.repeat(5000);

afterEach(() => vi.restoreAllMocks());

describe('the syntax-independent body budget (task-088, N-050)', () => {
  it('uses the same budget for an ordinary body with the hostile body’s bytes and lines', () => {
    expect(ORDINARY.length).toBe(HOSTILE.length);
    expect(ORDINARY.split('\n').length).toBe(HOSTILE.split('\n').length);
    expect(renderBound(HOSTILE).within).toBe(false);
    expect(renderBound(ORDINARY).within).toBe(false);
  });

  it.each(['keep', 'drop'] as const)('does not render that ordinary body with comments=%s', (comments) => {
    const parser = comments === 'drop' ? commentFreeMarkdown : plainMarkdown;
    const render = vi.spyOn(parser, 'render').mockReturnValue('');
    markdownToSafeHtml(ORDINARY, { comments });
    expect(render.mock.calls.length).toBe(0);
  });

  it('does not parse that ordinary body for a summary', () => {
    const parse = vi.spyOn(commentFreeMarkdown, 'parse').mockReturnValue([]);
    summaryHtml(ORDINARY);
    expect(parse.mock.calls.length).toBe(0);
  });
});
