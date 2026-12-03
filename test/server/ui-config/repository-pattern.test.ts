// task-095 AC-1 — the `feature` pattern of this repository's `.wingfoil/ui.yaml` matches every
// feature id of `docs/01_vision/06_features.md` and no other id shape the repository holds. The
// committed files are read as they are, so a new area letter in the features table fails here until
// the pattern names it.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseUiYaml } from '../../../server/src/ui-config/parse.js';
import type { UiYaml } from '../../../server/src/ui-config/types.js';

const REPO_ROOT = path.resolve(import.meta.dirname, '../../..');

function read(relative: string): string {
  return readFileSync(path.join(REPO_ROOT, relative), 'utf8');
}

/** The committed `taxonomy.patterns` entries of category `feature`, compiled with the `u` flag. */
function featurePatterns(): RegExp[] {
  const parsed = parseUiYaml(read('.wingfoil/ui.yaml'));
  if (!parsed.ok) throw new Error(parsed.failure);
  const patterns = (parsed.data as UiYaml).taxonomy?.patterns ?? [];
  return patterns.filter((entry) => entry.category === 'feature').map((entry) => new RegExp(entry.match, 'u'));
}

/** The ids in the first column of the features tables. */
function featureIds(): string[] {
  return [...read('docs/01_vision/06_features.md').matchAll(/^\| ([A-Z]\d{1,2}) \|/gmu)].map((row) => row[1] ?? '');
}

/** The ids of the Memory elements and plans: their file names without `.md`. */
function elementIds(): string[] {
  return ['docs/04_memory', 'docs/05_plans']
    .flatMap((folder) => readdirSync(path.join(REPO_ROOT, folder), { recursive: true, encoding: 'utf8' }))
    .filter((file) => file.endsWith('.md'))
    .map((file) => path.basename(file, '.md'))
    .sort();
}

/** Id shapes of the repository that are not feature ids, and near misses. */
const OTHER_IDS = [
  ...Array.from({ length: 10 }, (_, journey) => `J${journey}`),
  'Q7',
  'REQ-UI-03',
  'US-S-01',
  'TT-ARC-01',
  'TASK-001',
  'GOV',
  'N-001',
  'S',
  'v0.1',
  'S1-x',
  'bug-007',
  'task-095',
  'spec-005',
  'dl-021',
  'sprint-002',
  'minor-v0.1',
  'patch-v0.3.1',
  'rl-v1',
];

describe('the feature pattern of .wingfoil/ui.yaml (task-095 AC-1)', () => {
  it('matches every feature id of 06_features.md', () => {
    const ids = featureIds();
    // Guard against an empty or partial read of the table.
    expect(ids).toEqual(expect.arrayContaining(['S1', 'L10']));
    expect(ids.length).toBeGreaterThanOrEqual(54);

    const patterns = featurePatterns();
    expect(patterns.length).toBeGreaterThan(0);
    expect(ids.filter((id) => !patterns.some((pattern) => pattern.test(id)))).toEqual([]);
  });

  it('matches no other id shape of the repository', () => {
    const elements = elementIds();
    expect(elements).toEqual(expect.arrayContaining(['rl-v1', 'sw-life-cycle-1-plan']));

    const patterns = featurePatterns();
    expect(patterns.length).toBeGreaterThan(0);
    const others = [...elements, ...OTHER_IDS];
    expect(others.filter((id) => patterns.some((pattern) => pattern.test(id)))).toEqual([]);
  });
});
