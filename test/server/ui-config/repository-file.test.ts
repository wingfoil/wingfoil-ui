// task-095 AC-2 — this repository's `.wingfoil/ui.yaml` is valid against its schema, the types
// `memory.yaml` declares and the patterns' safe subset (spec-005 §1), and the edit of the `feature`
// pattern left the `requirement` and `release` entries as they were. The committed files are read as
// they are.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMemoryYaml } from '../../../server/src/reads/memory-yaml.js';
import { checkUiYaml } from '../../../server/src/ui-config/check.js';
import { parseUiYaml } from '../../../server/src/ui-config/parse.js';
import { REPO_ROOT } from '../../harness/cli.js';

function read(relative: string): string {
  return readFileSync(path.join(REPO_ROOT, relative), 'utf8');
}

/** The committed `ui.yaml`, checked against the committed `memory.yaml`. */
function checkedFile() {
  const parsed = parseUiYaml(read('.wingfoil/ui.yaml'));
  if (!parsed.ok) throw new Error(parsed.failure);
  return checkUiYaml(parsed.data, parseMemoryYaml(read('.wingfoil/memory.yaml')));
}

describe('the committed .wingfoil/ui.yaml (task-095 AC-2)', () => {
  it('is valid against its schema, the declared types and the safe subset', () => {
    expect(checkedFile()).toMatchObject({ ok: true });
  });

  it('keeps the requirement and release patterns', () => {
    const checked = checkedFile();
    const patterns = checked.ok ? checked.value.taxonomy?.patterns : undefined;
    expect(patterns?.filter((entry) => entry.category !== 'feature')).toEqual([
      { match: '^(REQ|US)-', category: 'requirement' },
      { match: '^(minor|patch)-v|^rl-', category: 'release' },
    ]);
  });
});
