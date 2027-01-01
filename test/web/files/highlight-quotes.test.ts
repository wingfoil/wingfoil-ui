// trunk:task-137-files-web-the-tree-and-the-read-only-viewer — a quote that is never closed is plain
// text: it does not colour the rest of the line as a string and does not hide a comment after it.
import { expect, it } from 'vitest';
import { tokenizeLine } from '../../../web/src/files/highlight.js';

const classes = (line: string, language: 'code' | 'yaml' | 'json') =>
  tokenizeLine(line, language).tokens.map((t) => [t.cls ?? '', t.text]);

it('an apostrophe in a YAML value stays plain and the comment after it is a comment', () => {
  const out = classes("note: the user's file # a comment", 'yaml');
  expect(out).toContainEqual(['hljs-comment', '# a comment']);
  expect(out.some(([cls]) => cls === 'hljs-string')).toBe(false);
});

it('an unclosed double quote in code stays plain and a later comment is a comment', () => {
  const out = classes('const a = "abc // tail', 'code');
  expect(out).toContainEqual(['hljs-comment', '// tail']);
  expect(out.some(([cls]) => cls === 'hljs-string')).toBe(false);
});

it('a closed string is still a string', () => {
  expect(classes('x = "a b" // c', 'code')).toContainEqual(['hljs-string', '"a b"']);
});

it('the tokens concatenate to the line', () => {
  const line = `it's "a \\" b' // c`;
  const joined = tokenizeLine(line, 'code')
    .tokens.map((t) => t.text)
    .join('');
  expect(joined).toBe(line);
});
