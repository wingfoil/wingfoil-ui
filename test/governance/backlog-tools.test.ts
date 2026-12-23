// task-093 AC-1 … AC-3: the backlog tools of `docs/03_backlog/X_tools/` know the patch releases
// (`v0.3.1` ranks right after `v0.3`, `build_backlog.py` writes its empty partition), and the
// generated backlog committed in the repository is the output of a fresh build. The tools find
// their inputs from their own location and `build_backlog.py` / `check_backlog.py` write, so they
// are driven on a copy of the inputs in a temporary folder, never on the repository.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../harness/cli.js';
import { run } from '../harness/run.js';

const TOOLS = path.join('docs', '03_backlog', 'X_tools');
const roots: string[] = [];

afterAll(() => {
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
});

/** A copy of the inputs of the tools, as committed. */
function copy(): string {
  const root = mkdtempSync(path.join(tmpdir(), 'task-093-backlog-'));
  roots.push(root);
  for (const d of ['docs/02_requirements', 'docs/03_backlog', '.wingfoil/dna.yaml']) {
    cpSync(path.join(REPO_ROOT, d), path.join(root, d), { recursive: true });
  }
  return root;
}

const py = (root: string, script: string, args: string[] = []) =>
  run('python3', [path.join(root, TOOLS, script), ...args], { allowFailure: true });

describe('backlog tools and patch releases', () => {
  it('build_backlog.py writes the v0.3.1 partition, empty, and the checks accept it', async () => {
    const root = copy();
    const build = await py(root, 'build_backlog.py');
    expect(build.code, build.stderr).toBe(0);
    const partition = JSON.parse(
      readFileSync(path.join(root, 'docs/03_backlog/04_backlog/by-release/v0.3.1.json'), 'utf8'),
    ) as { release: string; items: unknown[] };
    expect(partition.release).toBe('v0.3.1');
    expect(partition.items).toEqual([]);

    const backlog = await py(root, 'check_backlog.py');
    expect(backlog.stdout).toContain('v0.3.1: 0 stories, 0 technical tasks');
    expect(backlog.code, backlog.stdout).toBe(0);

    // no docs/04_memory in the copy: no task, but the partition is found and the rank known
    const tasks = await py(root, 'check_tasks.py', ['v0.3.1']);
    expect(tasks.stdout).toContain('0 tasks · 0 backlog items');
    expect(tasks.code, tasks.stdout + tasks.stderr).toBe(0);
  });

  it('check_tasks.py reads the partitions of v0.1 … v0.4 as before', async () => {
    const root = copy();
    await py(root, 'build_backlog.py');
    for (const rel of ['v0.1', 'v0.2', 'v0.3', 'v0.4']) {
      const r = await py(root, 'check_tasks.py', [rel]);
      expect(r.stderr, rel).toBe('');
      expect(r.stdout, rel).toMatch(/\d+ tasks · [1-9]\d* backlog items/);
    }
  });

  it('the committed generated backlog is up to date with a fresh build', async () => {
    const root = copy();
    const r = await py(root, 'check_backlog.py');
    expect(r.stdout).toContain('all checks passed');
    expect(r.code, r.stdout).toBe(0);
  });
});

// task-116 AC-3, AC-4, AC-6: any patch ranks after its minor with no list entry of its own, the
// v0.3.2 partition is written, and `check_bdd.py` reads `@vX.Y.Z` release tags.
describe('backlog and requirement tools and the patches after v0.3.1', () => {
  const BY_RELEASE = 'docs/03_backlog/04_backlog/by-release';
  const checkBdd = (root: string) =>
    run('python3', [path.join(root, 'docs/02_requirements/X_checks/check_bdd.py')], { allowFailure: true });

  it('build_backlog.py writes the v0.3.2 partition, empty', async () => {
    const root = copy();
    const build = await py(root, 'build_backlog.py');
    expect(build.code, build.stderr).toBe(0);
    const partition = JSON.parse(readFileSync(path.join(root, BY_RELEASE, 'v0.3.2.json'), 'utf8')) as {
      release: string;
      items: unknown[];
    };
    expect(partition.release).toBe('v0.3.2');
    expect(partition.items).toEqual([]);
  });

  it('check_tasks.py ranks the stories of the minors before v0.3.2', async () => {
    const root = copy();
    await py(root, 'build_backlog.py');
    // no docs/04_memory in the copy: each earlier story with @v0.3.2 scenarios is listed by no task
    const r = await py(root, 'check_tasks.py', ['v0.3.2']);
    expect(r.stderr).toBe('');
    expect(r.stdout).toContain('US-T-02 (v0.2): earlier story with @v0.3.2 scenarios listed by 0 tasks');
    expect(r.stdout).toContain('US-R-01 (v0.3): earlier story with @v0.3.2 scenarios listed by 0 tasks');
    expect(r.code).toBe(1);
  });

  it('a patch no list names ranks between its minor and the next one', async () => {
    const root = copy();
    await py(root, 'build_backlog.py');
    const source = readFileSync(path.join(root, BY_RELEASE, 'v0.3.1.json'), 'utf8');
    writeFileSync(path.join(root, BY_RELEASE, 'v0.3.9.json'), source.replace('"v0.3.1"', '"v0.3.9"'));

    const tasks = await py(root, 'check_tasks.py', ['v0.3.9']);
    expect(tasks.stdout).toContain('0 tasks · 0 backlog items');
    expect(tasks.code, tasks.stdout + tasks.stderr).toBe(0);

    const backlog = await py(root, 'check_backlog.py');
    expect(backlog.code, backlog.stdout + backlog.stderr).toBe(0);
    const order = [...backlog.stdout.matchAll(/^(v[\d.]+):/gm)].map((m) => m[1]);
    expect(order).toEqual(['v0.1', 'v0.2', 'v0.3', 'v0.3.1', 'v0.3.2', 'v0.3.3', 'v0.3.9', 'v0.4', 'v1.0']);
  });

  it('check_tasks.py runs to its verdict on the v0.3.2 tasks of this repository', async () => {
    const r = await py(REPO_ROOT, 'check_tasks.py', ['v0.3.2']);
    expect(r.stderr).toBe('');
    expect(r.stdout).toMatch(/^\d+ tasks · 0 backlog items/);
    expect(r.stdout.trimEnd()).toMatch(/\n(OK|\d+ failure\(s\))$/);
  });

  it('check_bdd.py accepts the patch release tags of the committed scenarios', async () => {
    const r = await checkBdd(copy());
    expect(r.stdout).toContain('all checks passed');
    expect(r.code, r.stdout + r.stderr).toBe(0);
  });

  it('check_bdd.py refuses a patch tag earlier than the release of its story', async () => {
    const root = copy();
    const feature = path.join(root, 'docs/02_requirements/02_bdd/features/r/traceability.feature');
    writeFileSync(feature, readFileSync(feature, 'utf8').replace('@US-R-01 @v0.3.2 ', '@US-R-01 @v0.2.9 '));
    const r = await checkBdd(root);
    expect(r.code).toBe(1);
    expect(r.stdout).toContain('release v0.2.9 earlier than story release v0.3');
  });
});
