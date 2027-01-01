// trunk:task-137-files-web-the-tree-and-the-read-only-viewer — the hostile-input cost probe of the
// in-repository highlighter (`web/src/files/highlight.ts`, which replaced highlight.js): for each
// hostile line the time at 2N characters stays near twice the time at N (linear), never four times
// (quadratic), and the concatenation of the tokens is the line.
import { expect, it } from 'vitest';
import { highlightLine, type Language } from '../../../web/src/files/highlight.js';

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

/** The best of several runs, in ms (the least disturbed by the machine). */
function best(run: () => void): number {
  let min = Infinity;
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    run();
    min = Math.min(min, performance.now() - start);
  }
  return min;
}

for (const probe of HOSTILE) {
  it(`cost: ${probe.name} grows linearly (N and 2N)`, () => {
    const one = probe.line(N);
    const two = probe.line(2 * N);
    expect(
      highlightLine(one, probe.language)
        .map((t) => t.text)
        .join(''),
    ).toBe(one);
    best(() => highlightLine(one, probe.language)); // warm up
    const small = Math.max(
      best(() => highlightLine(one, probe.language)),
      0.05,
    );
    const large = best(() => highlightLine(two, probe.language));
    // Linear is 2; quadratic is 4. 3.4 leaves room for timer noise at these sizes.
    expect(large / small).toBeLessThan(3.4);
    expect(large).toBeLessThan(500);
  });
}
