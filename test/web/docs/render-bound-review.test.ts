// task-088 review R1: the bound must use markdown-it's line and blank-line semantics.
import { describe, expect, it } from 'vitest';
import { plainMarkdown, renderBound } from '../../../web/src/docs/render.js';

describe('the render bound agrees with the parser (task-088, AC-1, review R1)', () => {
  it.each([
    ['LF', '\n', '\n'],
    ['CRLF', '\r\n', '\r\n'],
    ['CR', '\r', '\r'],
    ['CR followed by LF', '\r', '\n'],
    ['LF followed by CR', '\n', '\r'],
  ])('refuses the same hostile body with %s line endings', (_name, first, second) => {
    const pair = `> # h${first}lazy${second}`;
    expect(plainMarkdown.render(pair)).toBe(plainMarkdown.render('> # h\nlazy\n'));
    expect(renderBound(pair.repeat(5000)).within).toBe(false);
  });

  it.each([
    ['NBSP', '\u00a0'],
    ['vertical tab', '\u000b'],
    ['form feed', '\u000c'],
    ['em space', '\u2003'],
    ['BOM', '\ufeff'],
  ])('counts a %s-only lazy line as content, as markdown-it does', (_name, lazy) => {
    const pair = `> # h\n${lazy}\n`;
    expect(plainMarkdown.render(pair)).toContain('<p>');
    expect(renderBound(pair.repeat(5000)).within).toBe(false);
  });
});

describe('the bound covers total parsing work (task-088, AC-1, review R2)', () => {
  it.each([50, 100])('refuses 1000 quote transitions with %i lazy lines each', (lines) => {
    // Exactly 1000 candidates pass the original counter, but markdown-it scans the long lazy runs
    // repeatedly. The review's isolated cost probe took 2–5 seconds for these 106/206 KB bodies.
    const source = (`> # h\n${'x\n'.repeat(lines)}`).repeat(1000);
    expect(renderBound(source).within).toBe(false);
  });
});
