// trunk:task-137-files-web-the-tree-and-the-read-only-viewer — the hostile-input cost probe of the
// in-repository highlighter (`web/src/files/highlight.ts`, which replaced highlight.js): for each
// hostile line the tokenizer's steps (counted, not timed) are at most one per character and at 2N at
// most twice those at N (linear, never quadratic), and the concatenation of the tokens is the line.
import { expect, it } from 'vitest';
import { highlightLine, MAX_HIGHLIGHT_LINE, tokenizeLine, type Language } from '../../../web/src/files/highlight.js';

const N = 20_000;

const HOSTILE: Array<{ name: string; language: Language; line: (n: number) => string }> = [
  { name: 'unterminated double quotes', language: 'code', line: (n) => '"' + 'a\\'.repeat(n / 2) },
  { name: 'many opening quotes', language: 'json', line: (n) => '"x'.repeat(n / 2) },
  { name: 'backslash run', language: 'code', line: (n) => "'" + '\\'.repeat(n) },
  { name: 'long comment', language: 'yaml', line: (n) => '# ' + 'x'.repeat(n) },
  { name: 'yaml spaces then dashes', language: 'yaml', line: (n) => ' '.repeat(n / 2) + '- '.repeat(n / 4) },
  { name: 'yaml key without colon', language: 'yaml', line: (n) => 'k'.repeat(n) },
  { name: 'yaml colons without space', language: 'yaml', line: (n) => 'a:'.repeat(n / 2) },
  { name: 'numbers and dots', language: 'code', line: (n) => '1.'.repeat(n / 2) },
  { name: 'word characters', language: 'code', line: (n) => 'a-'.repeat(n / 2) },
  { name: 'one long token of symbols', language: 'code', line: (n) => '(){}[];,'.repeat(n / 8) },
];

HOSTILE.push({
  name: 'escaped double quotes never closed',
  language: 'code',
  // one opening double quote, then only escaped double quotes: no later quote can close it
  line: (n) => '"' + '\\"'.repeat(n / 2),
});

HOSTILE.push({
  name: 'escaped single quotes never closed',
  language: 'yaml',
  line: (n) => "'" + "\\'".repeat(n / 2),
});

// The fixtures of the two unclosed kinds keep their meaning: one opening quote, then escaped quotes
// only, so no string is ever closed (a fixture that closes its strings proves nothing).
it.each([
  ['"', '\\"', 'escaped double quotes never closed'],
  ["'", "\\'", 'escaped single quotes never closed'],
])('fixture: one opening %s then only escaped quotes is never a string (%s)', (quote, escaped, name) => {
  const probe = HOSTILE.find((p) => p.name === name)!;
  const line = probe.line(200);
  expect(line).toBe(quote + escaped.repeat(100));
  expect(line.split(quote).length - 1).toBe(101);
  const { tokens } = tokenizeLine(line, probe.language);
  expect(tokens.some((t) => t.cls === 'hljs-string')).toBe(false);
});

for (const probe of HOSTILE) {
  it(`cost: ${probe.name} grows linearly (N and 2N)`, () => {
    const one = probe.line(N);
    const two = probe.line(2 * N);
    const a = tokenizeLine(one, probe.language);
    const b = tokenizeLine(two, probe.language);
    expect(a.tokens.map((t) => t.text).join('')).toBe(one);
    expect(b.tokens.map((t) => t.text).join('')).toBe(two);
    // Deterministic growth: the scanner is entered at most once per character, and doubling the
    // line at most doubles the entries (no machine timing in the verdict).
    // steps = scanner entries + consumed characters + at most one failed scan per kind of quote.
    expect(a.steps).toBeLessThanOrEqual(4 * one.length);
    expect(b.steps).toBeLessThanOrEqual(2 * a.steps + 16); // + rounding of the probe lengths
    // Only a sanity budget on the wall clock (never a ratio): a quadratic scan of 2N would be far above it.
    const start = performance.now();
    tokenizeLine(two, probe.language);
    expect(performance.now() - start).toBeLessThan(2000);
  });
}

it('a line over the bound is shown as plain text, one token', () => {
  const line = '"x"'.repeat(MAX_HIGHLIGHT_LINE);
  expect(highlightLine(line, 'code')).toEqual([{ text: line }]);
});
