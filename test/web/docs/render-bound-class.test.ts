// @vitest-environment jsdom
// task-088, review round 2 (R2-1): the whole class — whatever precedes a literal `>` on a line, the
// bound counts every line the parser takes as a lazy continuation, under both parser configurations.
import { describe, expect, it } from 'vitest';
import { commentFreeMarkdown, plainMarkdown, renderBound } from '../../../web/src/docs/render.js';

const CHARS = [' ', '\t', '.', ')', '-', '*', '+', '1', '9', '#', '`', '|', ':', '=', '_', '!', '\\', '[', '<', '~'];
const prefixes: string[] = [''];
for (const a of CHARS) {
  prefixes.push(a);
  for (const b of CHARS) prefixes.push(a + b);
}
prefixes.push('1. ', '- ', '* ', '+ ', '1) ', '  - ', '- - ', '   ', '    ', '12345. ', '-  ', '1.     ');

const heads = ['> # h', '> > # h', '> para', '- > para'];
const tails = ['> lazy', '> > lazy'];

type Parser = typeof plainMarkdown;

/** The container stack at each inline token, as `type` strings. */
function stacks(parser: Parser, src: string): { stack: string; content: string }[] {
  const out: { stack: string; content: string }[] = [];
  const open: string[] = [];
  for (const t of parser.parse(src, {})) {
    if (t.nesting === 1 && /^(blockquote|bullet_list|ordered_list|list_item)_open$/.test(t.type)) open.push(t.type);
    else if (t.nesting === -1 && /^(blockquote|bullet_list|ordered_list|list_item)_close$/.test(t.type)) open.pop();
    else if (t.type === 'inline') out.push({ stack: open.join('/'), content: t.content });
  }
  return out;
}

/** Whether the parser reads the second line as a lazy continuation that keeps a literal `>`. */
function hidesLazy(parser: Parser, head: string, line: string): boolean {
  const alone = stacks(parser, `${head}\n`);
  const both = stacks(parser, `${head}\n${line}\n`);
  const headStack = alone[alone.length - 1]?.stack;
  const last = both[both.length - 1];
  if (!last || headStack === undefined) return false;
  const joined = both.length === alone.length; // merged into the head's paragraph
  const own = both.length === alone.length + 1 && last.stack === headStack && last.content.includes('>');
  return (joined && last.content.includes('>') && headStack !== '') || own;
}

describe('render bound against the parser, over decoy prefixes (task-088, review round 2)', () => {
  for (const [name, parser] of [
    ['plain', plainMarkdown],
    ['comment-free', commentFreeMarkdown],
  ] as const) {
    for (const head of heads) {
      it(`${name}: no lazy line hides after ${JSON.stringify(head)}`, () => {
        const missed: string[] = [];
        for (const prefix of prefixes) {
          for (const tail of tails) {
            const line = prefix + tail;
            if (hidesLazy(parser, head, line) && renderBound(`${head}\n${line}\n`.repeat(5000)).within) {
              missed.push(JSON.stringify(line));
            }
          }
        }
        expect(missed).toEqual([]);
      });
    }
  }

  it('still renders a long quote and a long list of quotes whose lines carry their markers', () => {
    expect(renderBound('> a\n> b\n'.repeat(3000)).within).toBe(true);
    expect(renderBound('- > a\n- > b\n'.repeat(3000)).within).toBe(true);
    expect(renderBound('> > a\n> > b\n'.repeat(3000)).within).toBe(true);
    expect(renderBound('1. > a\n2. > b\n'.repeat(3000)).within).toBe(true);
  });
});
