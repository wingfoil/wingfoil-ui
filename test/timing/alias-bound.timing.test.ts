// bug-068 (from bug-042, task-075 AC-5, bug-001) — the elapsed-time budgets of the YAML alias bound,
// moved out of the default suite: the refusal of a file of many aliases takes at most 20 s for the
// 5 MiB worst case (measured inside the child, after its input is built, so process start and input
// construction are not counted), at most 5 s for the three nested shapes, and its cost grows about
// linearly (4N keys cost about four times N, not sixteen). The refusal and the termination are
// asserted in `test/server/reads/alias-bound.test.ts` at any load. Timing suite: a quiet machine;
// the load is printed with each measurement.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAX_DIRECT_READ_BYTES } from '../../server/src/reads/confine.js';
import { parseYaml } from '../../server/src/reads/frontmatter.js';
import { REPO_ROOT } from '../harness/cli.js';
import { report } from './load.js';

/** `n` anchors, then `n` distinct alias keys, one per anchor. */
function distinct(n: number): string {
  let text = '';
  for (let i = 0; i < n; i += 1) text += `a${i}: &a${i} v${i}\n`;
  for (let i = 0; i < n; i += 1) text += `*a${i} : ${i}\n`;
  return text;
}

/** The fastest of `runs` timings of `fn`, in ms. */
function fastest(fn: () => void, runs = 3): number {
  let best = Number.POSITIVE_INFINITY;
  for (let r = 0; r < runs; r += 1) {
    const started = performance.now();
    fn();
    best = Math.min(best, performance.now() - started);
  }
  return best;
}

const parse = (text: string) => () => {
  try {
    parseYaml(text, 'f.md');
  } catch {
    // refused or read: only the time counts here
  }
};

describe('bug-042 many aliases, elapsed time', () => {
  it('the parse of 4N alias keys costs about four times that of N, not sixteen', () => {
    parse(distinct(2_000))(); // warm-up
    const ratio = fastest(parse(distinct(80_000))) / fastest(parse(distinct(20_000)));
    report('alias keys, cost ratio of 4N to N', ratio.toFixed(2));
    expect(ratio).toBeLessThan(8);
  }, 300_000);

  it(`a ${MAX_DIRECT_READ_BYTES / 1024 / 1024} MiB file of alias keys is answered within 20 s, in a child process`, () => {
    const script = `
      const { parseYaml } = require(${JSON.stringify(path.join(REPO_ROOT, 'server', 'dist', 'reads', 'frontmatter.js'))});
      const built = performance.now();
      let anchors = '', aliases = '', i = 0;
      while (anchors.length + aliases.length < ${MAX_DIRECT_READ_BYTES} - 64) {
        anchors += 'a' + i + ': &a' + i + ' v' + i + '\\n';
        aliases += '*a' + i + ' : ' + i + '\\n';
        i += 1;
      }
      const buildMs = performance.now() - built;
      const started = performance.now();
      let outcome = 'read';
      try { parseYaml(anchors + aliases, 'f.md'); } catch (e) { outcome = e.message.slice(0, 120); }
      process.stdout.write(JSON.stringify({ keys: i, buildMs, ms: performance.now() - started, outcome }));
    `;
    const started = performance.now();
    const run = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 120_000 });
    const total = performance.now() - started;
    expect(run.signal, 'killed at the 120 s watchdog').toBeNull();
    const result = JSON.parse(run.stdout) as { keys: number; buildMs: number; ms: number; outcome: string };
    report(
      'alias worst case',
      `child ${total.toFixed(0)} ms, input ${result.buildMs.toFixed(0)} ms, parse ${result.ms.toFixed(0)} ms`,
    );
    expect(result.outcome).toMatch(/too many aliases/);
    expect(result.ms).toBeLessThan(20_000);
  }, 150_000);

  const anchors = (n: number) => Array.from({ length: n }, (_, i) => `a${i}: &a${i} v${i}\n`).join('');
  const padding = (p: number) => `pad:\n${Array.from({ length: p }, (_, i) => `  p${i}: ${i}\n`).join('')}`;
  const shapes: [string, (n: number) => string][] = [
    ['a sequence of aliases', (n) => `b: &b\n${Array.from({ length: n }, (_, i) => `  - *a${i}\n`).join('')}`],
    [
      'nested sequences of aliases',
      (n) =>
        `b: &b\n${Array.from({ length: n / 10 }, (_, j) => `  - [${Array.from({ length: 10 }, (_, i) => `*a${j * 10 + i}`).join(', ')}]\n`).join('')}`,
    ],
    [
      'a map whose values are aliases',
      (n) => `b: &b\n${Array.from({ length: n }, (_, i) => `  k${i}: *a${i}\n`).join('')}`,
    ],
  ];
  for (const [name, holder] of shapes) {
    it(`${name}, aliased once, before a large map: refused within 5 s`, () => {
      const text = `${anchors(500)}${holder(500)}c: *b\n${padding(20_000)}`;
      const started = performance.now();
      expect(() => parseYaml(text, 'f.md')).toThrow(/too many aliases to resolve/);
      const ms = performance.now() - started;
      report(`alias shape "${name}"`, `${ms.toFixed(0)} ms`);
      expect(ms).toBeLessThan(5_000);
    }, 120_000);
  }
});
