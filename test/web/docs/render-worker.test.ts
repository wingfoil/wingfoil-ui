// task-102 (bug-058), red — plan row #3: the Worker's handler, called in-process (design N-087).
//
// `web/src/docs/render-work.ts` is the code the module Worker (`render.worker.ts`) runs on each
// message: one markdown-it parse of the body with the configuration asked (`keep`: the
// Documentation and Directives views; `drop`: an element's document, comments left out), the
// element's summary from the same parse when asked, and the count of the elements its output holds.
// Above `RENDER_ELEMENT_LIMIT` the answer is Source with the reason `elements` and no HTML, so the
// main thread does no DOM work on it. Its HTML is not trusted: the main thread sanitises it
// (`render-client.test.ts`). The handler has no DOM and makes no request.
import { describe, expect, it } from 'vitest';
import { commentFreeMarkdown, plainMarkdown } from '../../../web/src/docs/render.js';
import { RENDER_ELEMENT_LIMIT, renderInWorker } from '../../../web/src/docs/render-work.js';

/** A body of `k` times `*a`: `k / 2` emphasis elements in one paragraph (k even). */
const emphasis = (k: number) => '*a'.repeat(k);

const ORDINARY = [
  '# Title',
  '',
  'Text with *emphasis*, `code` and a [link](https://example.test/x).',
  '',
  '<!-- a template placeholder -->',
  '',
  '- one',
  '- two',
  '',
  '| A | B |',
  '|---|---|',
  '| 1 | 2 |',
  '',
].join('\n');

describe('renderInWorker: the parse (task-102)', () => {
  it('gives the Documentation view the HTML of today with comments kept, and echoes the id', () => {
    const answer = renderInWorker({ id: 7, source: ORDINARY, comments: 'keep', summary: false });
    expect(answer).toMatchObject({ id: 7, status: 'rendered', html: plainMarkdown.render(ORDINARY) });
  });

  it('gives an element the HTML of today with comments dropped', () => {
    const answer = renderInWorker({ id: 8, source: ORDINARY, comments: 'drop', summary: false });
    expect(answer).toMatchObject({ id: 8, status: 'rendered', html: commentFreeMarkdown.render(ORDINARY) });
    expect(answer.status === 'rendered' && answer.html).not.toContain('placeholder');
  });

  it('sends no summary when none is asked', () => {
    const answer = renderInWorker({ id: 1, source: 'First paragraph.', comments: 'keep', summary: false });
    expect(answer.status === 'rendered' && answer.summary).toBeFalsy();
  });
});

describe('renderInWorker: the summary from the same parse (task-102, task-078 D78-2)', () => {
  const summaryOf = (source: string) => {
    const answer = renderInWorker({ id: 1, source, comments: 'drop', summary: true });
    expect(answer.status).toBe('rendered');
    return answer.status === 'rendered' ? answer.summary : 'not rendered';
  };

  it('is the first top-level paragraph rendered as Markdown', () => {
    expect(summaryOf('Intro with *em* and `code`.\n\n# Heading\n\nMore.')).toBe(
      '<p>Intro with <em>em</em> and <code>code</code>.</p>',
    );
  });

  it('leaves the comments out and skips a paragraph with no text', () => {
    expect(summaryOf('<!-- placeholder -->\n\nThe real first.')).toBe('<p>The real first.</p>');
  });

  it('resolves a reference defined anywhere in the body', () => {
    expect(summaryOf('See [the guide][g].\n\n[g]: https://example.test/guide')).toBe(
      '<p>See <a href="https://example.test/guide">the guide</a>.</p>',
    );
  });

  it('is absent when the body has no paragraph of text', () => {
    expect(summaryOf('# Only a heading')).toBeUndefined();
  });

  it('comes with the document of the same parse', () => {
    const source = 'Intro.\n\n## Part\n\nBody.';
    const answer = renderInWorker({ id: 2, source, comments: 'drop', summary: true });
    expect(answer).toMatchObject({ status: 'rendered', html: commentFreeMarkdown.render(source), summary: '<p>Intro.</p>' });
  });
});

describe('renderInWorker: the element budget (task-102, N-087)', () => {
  it('counts the elements of the output: one per opening tag', () => {
    const answer = renderInWorker({ id: 1, source: '# T\n\nText *em*.', comments: 'keep', summary: false });
    expect(answer).toMatchObject({ status: 'rendered', elements: 3 });
  });

  it('is a positive limit below the elements of the emphasis shape at the budget', () => {
    expect(Number.isInteger(RENDER_ELEMENT_LIMIT)).toBe(true);
    expect(RENDER_ELEMENT_LIMIT).toBeGreaterThan(0);
    // The probe's shape: 32 769 elements in one line of 128 KiB (task-102 design).
    expect(RENDER_ELEMENT_LIMIT).toBeLessThan(32_769);
  });

  it('renders a body of exactly the limit', () => {
    // A paragraph and LIMIT - 1 emphasis elements.
    const answer = renderInWorker({
      id: 1,
      source: emphasis(2 * (RENDER_ELEMENT_LIMIT - 1)),
      comments: 'keep',
      summary: false,
    });
    expect(answer).toMatchObject({ status: 'rendered', elements: RENDER_ELEMENT_LIMIT });
  });

  it('answers Source with the reason "elements" and no HTML one element above it', () => {
    const answer = renderInWorker({ id: 3, source: emphasis(2 * RENDER_ELEMENT_LIMIT), comments: 'keep', summary: false });
    expect(answer).toEqual({ id: 3, status: 'source', reason: 'elements', elements: RENDER_ELEMENT_LIMIT + 1 });
  });

  it.each(['keep', 'drop'] as const)(
    'answers Source for the unmatched-emphasis shape at the budget (128 KiB, one line; %s)',
    (comments) => {
      const answer = renderInWorker({ id: 4, source: emphasis(64 * 1024), comments, summary: comments === 'drop' });
      expect(answer).toMatchObject({ id: 4, status: 'source', reason: 'elements' });
      expect(answer).not.toHaveProperty('html');
      expect(answer).not.toHaveProperty('summary');
    },
  );
});
