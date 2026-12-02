// @vitest-environment jsdom
// task-088, approver rulings N-052 and the one after review round 7: the budget is 128 KiB and
// 2 000 lines (N-052's 64 KiB / 1 000 lines, raised), and `renderBound` returns the limit the body
// crossed (`lines` or `size`). Each reason has its own notice and skipped-summary string (a catalogue
// key and a test, below). The decision reads bytes and lines only (N-050).
import { cleanup, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, describe, expect, it } from 'vitest';
import { BoundedSource } from '../../../web/src/docs/BoundedSource.js';
import { RENDER_BYTE_LIMIT, RENDER_LINE_LIMIT, renderBound } from '../../../web/src/docs/render.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };

afterEach(() => cleanup());

describe('renderBound: the budget and its reasons (task-088)', () => {
  it('is 128 KiB of UTF-8 and 2 000 lines', () => {
    expect(RENDER_BYTE_LIMIT).toBe(128 * 1024);
    expect(RENDER_LINE_LIMIT).toBe(2000);
  });

  it('keeps a body of exactly 2 000 lines, with or without the final line break', () => {
    expect(renderBound('x\n'.repeat(2000))).toEqual({ within: true });
    expect(renderBound('x\n'.repeat(1999) + 'x')).toEqual({ within: true });
    expect(renderBound('> # h\nlazy\n'.repeat(1000))).toEqual({ within: true });
  });

  it('refuses 2 001 lines with the reason "lines"', () => {
    expect(renderBound('x\n'.repeat(2001))).toEqual({ within: false, reason: 'lines' });
    expect(renderBound('x\n'.repeat(2000) + 'x')).toEqual({ within: false, reason: 'lines' });
  });

  it.each([
    ['CR', '\r'],
    ['CRLF', '\r\n'],
    ['LF', '\n'],
  ])('counts lines as markdown-it splits them (%s)', (_name, eol) => {
    expect(renderBound(`x${eol}`.repeat(2000)).within).toBe(true);
    expect(renderBound(`x${eol}`.repeat(2001))).toEqual({ within: false, reason: 'lines' });
  });

  it('keeps 128 KiB of UTF-8 and refuses one byte more with the reason "size"', () => {
    expect(renderBound('a'.repeat(RENDER_BYTE_LIMIT))).toEqual({ within: true });
    expect(renderBound('a'.repeat(RENDER_BYTE_LIMIT + 1))).toEqual({ within: false, reason: 'size' });
  });

  it('counts bytes, not UTF-16 units', () => {
    expect(renderBound('é'.repeat(RENDER_BYTE_LIMIT / 2))).toEqual({ within: true });
    expect(renderBound('é'.repeat(RENDER_BYTE_LIMIT / 2 + 1))).toEqual({ within: false, reason: 'size' });
    expect(renderBound('€'.repeat(Math.floor(RENDER_BYTE_LIMIT / 3) + 1))).toEqual({ within: false, reason: 'size' });
    expect(renderBound('😀'.repeat(RENDER_BYTE_LIMIT / 4 + 1))).toEqual({ within: false, reason: 'size' });
  });

  it('reads no syntax: a body and its literal twin get the same decision and reason', () => {
    const body = `> # h\n${'-'.repeat(120)}y\n`.repeat(1999);
    expect(renderBound(body).within).toBe(false);
    expect(renderBound(body.replaceAll('>', 'x'))).toEqual(renderBound(body));
    expect(renderBound('a\n'.repeat(5000))).toEqual({ within: false, reason: 'lines' });
    expect(renderBound(`> # h\n${'-'.repeat(140_000)}y`)).toEqual({ within: false, reason: 'size' });
  });

  it('keeps the round-6 shapes rescaled to the budget (999 pairs, a 123-character failed terminator)', () => {
    for (const marker of ['-', '*', '_']) {
      expect(renderBound(`> # h\n${marker.repeat(123)}y\n`.repeat(999))).toEqual({ within: true });
    }
  });
});

describe('the notice names the limit the body crossed (task-088)', () => {
  function notice(reason: 'lines' | 'size'): string {
    render(
      <IntlProvider locale="en" messages={en}>
        <BoundedSource source="body" label="doc" reason={reason} />
      </IntlProvider>,
    );
    return screen.getByRole('status').textContent ?? '';
  }

  it('lines: too many lines and the limit', () => {
    const text = notice('lines');
    expect(text).toContain('shown as source');
    expect(text).toContain('more than 2,000 lines');
    expect(text).not.toContain('KiB');
  });

  it('size: too many bytes and the limit', () => {
    const text = notice('size');
    expect(text).toContain('shown as source');
    expect(text).toContain('larger than 128 KiB');
    expect(text).not.toContain('lines');
  });

  it('has one catalogue string for each reason, for the notice and the skipped summary', () => {
    for (const reason of ['lines', 'size']) {
      expect(en).toHaveProperty([`docs.bound.notice.${reason}`]);
      expect(en).toHaveProperty([`element.summary.skipped.${reason}`]);
    }
  });
});
