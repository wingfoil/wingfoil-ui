// task-101 review F-1 — the recovery guidance for a repository git cannot read must be true for a
// cold open as well as a warm one. A cold failure opens no snapshot and no watcher (spec-004
// Process Note 2026-12-10, item 4) and the browser keeps a successful header fresh with no polling
// (`web/src/api/queries.ts`; `test/server/http/cold-repository-recovery-review.test.ts`): nothing
// reloads the project by itself, so every user-facing text of the case tells the user to reload
// the page after the repair. The class covers the catalogue notice and every user-guide passage
// that names the notice or bug-057's fix.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../web/src/i18n/en.json' with { type: 'json' };
import { REPO_ROOT } from '../harness/cli.js';

const KEY = 'shell.header.notice.repositoryUnavailable';
/** An unconditional promise that the project comes back without the user's action. */
const AUTOMATIC = /\b(re)?loads? by itself|\brecovers? by itself|\bby itself\b|\bautomatically\b/i;
/** The instruction that holds for both a cold and a warm open. */
const RELOAD = /\breload (this|the) page\b/i;

async function guidePassages(): Promise<string[]> {
  const text = await readFile(path.join(REPO_ROOT, 'docs', 'user-guide.md'), 'utf8');
  // A table row is one line; a list item runs until the next item, heading or blank line.
  const blocks = text.split(/\n(?=\| |- |#|\n)/);
  return blocks.filter(
    (block) => block.includes("git cannot read this repository's configuration") || block.includes('(bug-057)'),
  );
}

describe('recovery guidance for a repository git cannot read (task-101, F-1)', () => {
  it('the header notice tells the user to reload the page and promises no automatic reload', () => {
    const text = (en as Record<string, string>)[KEY]!;
    expect(text).toMatch(RELOAD);
    expect(text).not.toMatch(AUTOMATIC);
  });

  it('every user-guide passage of the case tells the user to reload and promises no automatic reload', async () => {
    const passages = await guidePassages();
    // The troubleshooting row and the bug-057 known limitation.
    expect(passages.length).toBeGreaterThanOrEqual(2);
    for (const passage of passages) {
      expect(passage).toMatch(RELOAD);
      expect(passage).not.toMatch(AUTOMATIC);
    }
  });
});
