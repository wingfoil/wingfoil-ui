// bug-042, task-075 AC-5 — a YAML file with many aliases no longer blocks the server: the `yaml`
// library's `toJS` resolves each alias by scanning the anchors and aliases before it (its
// `Alias.resolve`), a cost that grows with the square of their number; the parse of every
// frontmatter and of `memory.yaml` (`parseYaml`, for the element read, the index and the types)
// counts that scan in the key check's one pass and refuses the file above a bound, before `toJS`.
// The worst case of a direct read (5 MiB, `MAX_DIRECT_READ_BYTES`) runs in a child process on the
// built `server/dist` (Vitest's global setup), so a regression ends at the watchdog instead of
// blocking the suite.
//
// The default suite asserts the work bound (the refusal, the key count) and that the parse
// terminates under a generous watchdog. The elapsed-time budgets (20 s for the worst case, 5 s for
// the nested shapes, the growth ratio) are measured in `test/timing/alias-bound.timing.test.ts`,
// where the load is printed (bug-068, bug-001).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAX_DIRECT_READ_BYTES } from '../../../server/src/reads/confine.js';
import { parseYaml } from '../../../server/src/reads/frontmatter.js';
import { REPO_ROOT } from '../../harness/cli.js';

/** `n` anchors, then `n` distinct alias keys, one per anchor: one alias per anchor stays under `yaml`'s own limit. */
function distinct(n: number): string {
  let text = '';
  for (let i = 0; i < n; i += 1) text += `a${i}: &a${i} v${i}\n`;
  for (let i = 0; i < n; i += 1) text += `*a${i} : ${i}\n`;
  return text;
}

/** Ends a child whose parse does not terminate: far above the worst case's time on a loaded machine. */
const WATCHDOG_MS = 180_000;

describe('AC-5 bug-042 many aliases', () => {
  it('a few aliases are read; a file whose alias resolution would scan beyond the bound is refused', () => {
    expect(Object.keys(parseYaml(distinct(100), 'f.md') as object)).toHaveLength(200);
    expect(() => parseYaml(distinct(4_000), 'f.md')).toThrow(
      /^f\.md: invalid YAML \(too many aliases to resolve \(over \d+ steps\)\)$/,
    );
  });

  it(
    `a ${MAX_DIRECT_READ_BYTES / 1024 / 1024} MiB file of alias keys is refused, and the parse terminates, in a child process`,
    () => {
      const script = `
      const { parseYaml } = require(${JSON.stringify(path.join(REPO_ROOT, 'server', 'dist', 'reads', 'frontmatter.js'))});
      let anchors = '', aliases = '', i = 0;
      while (anchors.length + aliases.length < ${MAX_DIRECT_READ_BYTES} - 64) {
        anchors += 'a' + i + ': &a' + i + ' v' + i + '\\n';
        aliases += '*a' + i + ' : ' + i + '\\n';
        i += 1;
      }
      const started = performance.now();
      let outcome = 'read';
      try { parseYaml(anchors + aliases, 'f.md'); } catch (e) { outcome = e.message.slice(0, 120); }
      process.stdout.write(JSON.stringify({ keys: i, ms: performance.now() - started, outcome }));
    `;
      const run = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: WATCHDOG_MS });
      expect(run.signal, `killed at the ${WATCHDOG_MS / 1000} s watchdog`).toBeNull();
      const result = JSON.parse(run.stdout) as { keys: number; ms: number; outcome: string };
      expect(result.keys).toBeGreaterThan(100_000);
      expect(result.outcome).toMatch(/too many aliases/);
    },
    WATCHDOG_MS + 30_000,
  );
});

describe('AC-5 bug-042 review round 3 F-11: aliases nested in an aliased collection', () => {
  // `yaml`'s `toJS`, the first time an anchored collection is aliased, counts the aliases inside it
  // (`getAliasCount`), resolving each one by a walk of the whole document: nested aliases × nodes.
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
    it(`${name}, aliased once, before a large map: refused`, () => {
      const text = `${anchors(500)}${holder(500)}c: *b\n${padding(20_000)}`;
      expect(() => parseYaml(text, 'f.md')).toThrow(/too many aliases to resolve/);
    }, 300_000);
  }

  it('an aliased collection holding a few aliases is read', () => {
    const text = `${anchors(5)}${shapes[0]![1](5)}c: *b\nd: *b\n${padding(200)}`;
    expect(parseYaml(text, 'f.md')).toMatchObject({ c: ['v0', 'v1', 'v2', 'v3', 'v4'] });
  });
});
