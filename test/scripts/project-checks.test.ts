// dl-028 (governance-evolution-13-plan step 4) — this repository's bound checks of `backlog-item`:
// `scripts/project-checks/flow-tdd.mjs` (the pre check that skips the optional red for `flow:
// direct`) and `scripts/project-checks/task-tests.mjs` (tests-red, tests-green on red's own files),
// on a throwaway repository whose `npm test` and `test:e2e:chromium` are a fake that fails on a file
// holding the word FAIL, and fails a full run while a `full-fails` file exists.
// dl-038 (governance-evolution-21-plan): `scripts/project-checks/phase-merged.mjs`, the post check that
// holds refactor (green on the `direct` path) to the merge of the phase branch, on a repository of its own.
// bug-055: these tests pass when the runner itself runs them (tests-green runs `npm test` with the
// runner's variables, the line's branch among them).
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../harness/cli.js';
import { harnessEnv, RUNNER_VARIABLE } from '../harness/fixtures/index.js';
import { git } from '../harness/run.js';
import { TempWorkspace } from '../harness/temp-workspace.js';

const FLOW = path.join(REPO_ROOT, 'scripts', 'project-checks', 'flow-tdd.mjs');
const TESTS = path.join(REPO_ROOT, 'scripts', 'project-checks', 'task-tests.mjs');
const MERGED = path.join(REPO_ROOT, 'scripts', 'project-checks', 'phase-merged.mjs');
const TASK = 'task-901-a-scratch-task';
const FAKE = `import { appendFileSync, existsSync, readFileSync } from 'node:fs';
const [tool, ...files] = process.argv.slice(2);
appendFileSync('calls.log', JSON.stringify({ tool, files }) + '\\n');
if (!files.length) process.exit(existsSync('full-fails') ? 1 : 0);
process.exit(files.some((f) => readFileSync(f, 'utf8').includes('FAIL')) ? 1 : 0);
`;

let ws: TempWorkspace;
let repo: string;
let env: NodeJS.ProcessEnv;

async function commitFile(file: string, text: string, subject: string): Promise<string> {
  await mkdir(path.dirname(path.join(repo, file)), { recursive: true });
  await writeFile(path.join(repo, file), text);
  await git(repo, ['add', file], env);
  await git(repo, ['commit', '--quiet', '-m', subject], env);
  return (await git(repo, ['rev-parse', 'HEAD'], env)).stdout.trim();
}

async function head(): Promise<string> {
  return (await git(repo, ['rev-parse', 'HEAD'], env)).stdout.trim();
}

function check(script: string, args: string[], extra: NodeJS.ProcessEnv = {}) {
  return ws.run(process.execPath, [script, ...args], {
    cwd: repo,
    env: { ...env, WINGFOIL_ELEMENT: TASK, WINGFOIL_RUNNER_CHECKOUT: repo, ...extra },
    allowFailure: true,
  });
}

async function calls(): Promise<{ tool: string; files: string[] }[]> {
  const text = await readFile(path.join(repo, 'calls.log'), 'utf8').catch(() => '');
  await rm(path.join(repo, 'calls.log'), { force: true });
  return text
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as { tool: string; files: string[] });
}

async function task(flow: string | null): Promise<void> {
  const file = path.join(repo, 'docs', '04_memory', 'v9.9', `${TASK}.md`);
  await mkdir(path.dirname(file), { recursive: true });
  const field = flow === null ? '' : `flow: ${JSON.stringify(flow)}\n`;
  await writeFile(file, `---\nid: ${TASK}\ntype: task\nstatus: in-progress\n${field}---\n\n## Description\n`);
}

/** One completed red run record of the scratch task, from `base` to `redHead`. */
async function redRecord(base: string, redHead: string): Promise<void> {
  const record = {
    id: `${TASK}/red/1`,
    element: `task:${TASK}`,
    workflow: 'backlog-item',
    phase: 'red',
    role: 'qa',
    mode: 'fresh',
    agent: 'claude',
    adapter: 'claude-sonnet',
    agent_version: '2.1.322 (Claude Code)',
    model: 'claude-sonnet-5-5',
    session: '00000000-0000-4000-8000-000000000001',
    tokens: { input: 1, output: 1, cache_read: 0, cache_write: 0 },
    wingfoil: '0.3.2 (6de2e13c004bbf419acfa7dc4d98d5a7468cd693)',
    state_ref: base,
    duration_ms: 1,
    exit_status: 0,
    result: 'completed',
    notes: `line=trunk at=2026-11-25T10:00:00.000Z step=backlog-item.red@task:${TASK} instance=sw-life-cycle-1-plan head=${redHead}`,
  };
  await mkdir(path.join(repo, 'docs', 'runs'), { recursive: true });
  await writeFile(path.join(repo, 'docs', 'runs', `${TASK}.jsonl`), `${JSON.stringify(record)}\n`);
}

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-dl-028-checks-');
  repo = path.join(ws.dir, 'repo');
  await mkdir(repo);
  env = (await harnessEnv(ws.dir)).env;
  await git(repo, ['init', '--quiet', '--initial-branch=main'], env);
  await git(repo, ['config', 'user.email', 'alex@example.test'], env);
  await git(repo, ['config', 'user.name', 'Alex'], env);
  await writeFile(path.join(repo, 'fake.mjs'), FAKE);
  await writeFile(
    path.join(repo, 'package.json'),
    JSON.stringify({
      name: 'scratch',
      private: true,
      scripts: { test: 'node fake.mjs unit', 'test:e2e:chromium': 'node fake.mjs e2e' },
    }),
  );
  await writeFile(path.join(repo, '.gitignore'), 'calls.log\nfull-fails\ndocs/\n');
  await git(repo, ['add', '.'], env);
  await git(repo, ['commit', '--quiet', '-m', 'start'], env);
}, 120_000);

afterAll(async () => {
  await ws.dispose();
});

describe('scripts/project-checks/flow-tdd.mjs', () => {
  it('fails, so red is skipped, only for `direct` with its reason', async () => {
    await task('direct — the Wave 2 gate: no product code');
    const res = await check(FLOW, []);
    expect(res.code).toBe(1);
    expect(res.stderr).toContain('flow: direct — the Wave 2 gate: no product code');
  });

  it.each([
    ['no flow field', null],
    ['tdd', 'tdd'],
    ['a bare direct with no reason', 'direct'],
    ['an unknown value', 'fast'],
  ])('passes, so red runs, for %s', async (_name, flow) => {
    await task(flow);
    const res = await check(FLOW, []);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain('red runs');
  });

  it('passes when the task file is not found', async () => {
    const res = await check(FLOW, ['--element', 'task-999-absent']);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain('no file for task-999-absent');
  });
});

describe('scripts/project-checks/task-tests.mjs', () => {
  it("red: passes when red's vitest file and spec fail, each run by its own tool", async () => {
    const base = await head();
    await commitFile('test/web/a.test.ts', 'FAIL\n', 'test: red unit');
    await commitFile('test/e2e/a.spec.ts', 'FAIL\n', 'test: red spec');
    const res = await check(TESTS, ['--expect', 'red'], { WINGFOIL_RUNNER_BASE: base });
    expect(res.code).toBe(0);
    expect(await calls()).toEqual([
      { tool: 'unit', files: ['test/web/a.test.ts'] },
      { tool: 'e2e', files: ['test/e2e/a.spec.ts'] },
    ]);
  });

  it('red: rejects a red file that already passes', async () => {
    const base = await head();
    await commitFile('test/server/b.test.ts', 'ok\n', 'test: a passing test');
    const res = await check(TESTS, ['--expect', 'red'], { WINGFOIL_RUNNER_BASE: base });
    expect(res.code).toBe(1);
    expect(res.stderr).toContain("vitest passes on red's files (test/server/b.test.ts)");
    await calls();
  });

  it('red: rejects a red that wrote no test a tool runs', async () => {
    const base = await head();
    await commitFile('test/timing/c.test.ts', 'FAIL\n', 'test: timing only');
    const res = await check(TESTS, ['--expect', 'red'], { WINGFOIL_RUNNER_BASE: base });
    expect(res.code).toBe(1);
    expect(res.stderr).toContain('red wrote no test file a tool runs');
    expect(await calls()).toEqual([]);
  });

  it('red: cannot run without a base', async () => {
    const res = await check(TESTS, ['--expect', 'red']);
    expect(res.code).toBe(2);
  });

  it("green: runs npm test, then red's specs on Chromium, from the red run records", async () => {
    const base = await head();
    await commitFile('test/e2e/d.spec.ts', 'FAIL\n', 'test: red spec d');
    const redHead = await head();
    await redRecord(base, redHead);
    await commitFile('server/d.ts', 'code\n', 'feat: green');
    let res = await check(TESTS, ['--expect', 'green']);
    expect(res.code).toBe(1);
    expect(res.stderr).toContain("red's specs fail on Chromium");
    expect(await calls()).toEqual([
      { tool: 'unit', files: [] },
      { tool: 'e2e', files: ['test/e2e/d.spec.ts'] },
    ]);
    // Green may not touch red's spec: here the fake passes once the app makes it pass.
    await writeFile(path.join(repo, 'test', 'e2e', 'd.spec.ts'), 'now passing\n');
    res = await check(TESTS, ['--expect', 'green']);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain("npm test passes, and red's specs on Chromium (test/e2e/d.spec.ts)");
    await git(repo, ['checkout', '--', 'test/e2e/d.spec.ts'], env);
    await calls();
  });

  it('green: with no red run (a red skipped for flow: direct) runs npm test only', async () => {
    await rm(path.join(repo, 'docs', 'runs'), { recursive: true, force: true });
    let res = await check(TESTS, ['--expect', 'green']);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain('npm test passes (no red test file to run)');
    expect(await calls()).toEqual([{ tool: 'unit', files: [] }]);
    await writeFile(path.join(repo, 'full-fails'), '');
    res = await check(TESTS, ['--expect', 'green']);
    expect(res.code).toBe(1);
    expect(res.stderr).toContain('npm test failed (exit 1)');
    await rm(path.join(repo, 'full-fails'));
    await calls();
  });
});

describe('scripts/project-checks/phase-merged.mjs (dl-038)', () => {
  const PHASE = 'design/dev-loop_v9.9';
  const ELEMENT = `docs/04_memory/v9.9/${TASK}.md`;
  let pm: string;

  async function save(file: string, text: string, subject: string): Promise<void> {
    await mkdir(path.dirname(path.join(pm, file)), { recursive: true });
    await writeFile(path.join(pm, file), text);
    await git(pm, ['add', file], env);
    await git(pm, ['commit', '--quiet', '-m', subject], env);
  }

  function merged(args: string[], extra: NodeJS.ProcessEnv = {}) {
    return ws.run(process.execPath, [MERGED, ...args], {
      cwd: pm,
      env: {
        ...env,
        WINGFOIL_ELEMENT: TASK,
        WINGFOIL_RUNNER_CHECKOUT: pm,
        WINGFOIL_RUNNER_LINE_BRANCH: PHASE,
        ...extra,
      },
      allowFailure: true,
    });
  }

  beforeAll(async () => {
    pm = path.join(ws.dir, 'phase-merged');
    await mkdir(pm);
    await git(pm, ['init', '--quiet', `--initial-branch=${PHASE}`], env);
    await git(pm, ['config', 'user.email', 'alex@example.test'], env);
    await git(pm, ['config', 'user.name', 'Alex'], env);
    await save(ELEMENT, `---\nid: ${TASK}\ntype: task\nstatus: in-progress\nflow: "direct — a gate"\n---\n`, 'task');
    await git(pm, ['checkout', '--quiet', '-b', `task/${TASK}`], env);
    await save('server/a.ts', 'code\n', 'feat: the task');
    await git(pm, ['checkout', '--quiet', PHASE], env);
    await save('docs/04_memory/bugs/bug-901-a-bug.md', 'in-progress\n', 'wf(bug): submit bug-901');
    await git(pm, ['checkout', '--quiet', `task/${TASK}`], env);
  });

  it('rejects a head that lacks a phase-branch commit outside the allowed paths, naming the path', async () => {
    const res = await merged([]);
    expect(res.code).toBe(1);
    expect(res.stderr).toContain(`the head lacks the phase branch ${PHASE}`);
    expect(res.stderr).toContain('docs/04_memory/bugs/bug-901-a-bug.md');
  });

  it("passes after the merge, with the runner's records and the task's own element still missing", async () => {
    await git(pm, ['merge', '--quiet', '--no-ff', '--no-edit', PHASE], env);
    await git(pm, ['checkout', '--quiet', PHASE], env);
    await save('docs/runs/task-901.jsonl', '{}\n', 'agent: record');
    await save('docs/notices.md', '# notices\n', 'docs(notices)');
    await save(ELEMENT, `---\nid: ${TASK}\ntype: task\nstatus: in-review\n---\n`, 'wf(task): submit');
    await git(pm, ['checkout', '--quiet', `task/${TASK}`], env);
    const res = await merged([]);
    expect(res.code).toBe(0);
    expect(res.stdout).toContain(`the head contains the phase branch ${PHASE}`);
  });

  it('--when-direct passes for a task whose red ran, and checks when the runner skipped red', async () => {
    await git(pm, ['checkout', '--quiet', PHASE], env);
    await save('web/b.ts', 'other task\n', "merge: another task's done");
    await git(pm, ['checkout', '--quiet', `task/${TASK}`], env);
    let res = await merged(['--when-direct'], { WINGFOIL_RUNNER_SKIPPED: 'design:x' });
    expect(res.code).toBe(0);
    expect(res.stdout).toContain('runs red');
    res = await merged(['--when-direct'], { WINGFOIL_RUNNER_SKIPPED: 'red:flow-tdd' });
    expect(res.code).toBe(1);
    expect(res.stderr).toContain('web/b.ts');
  });

  it("--when-direct reads the task's flow when the runner gives no skipped steps", async () => {
    const res = await merged(['--when-direct']);
    expect(res.code).toBe(1);
  });

  it('takes --phase, and cannot run on a phase branch that is no commit', async () => {
    const res = await merged(['--phase', 'design/absent']);
    expect(res.code).toBe(2);
    expect(res.stderr).toContain('design/absent is not a commit here');
  });
});

describe('bug-055 — the runner variables of the run that starts the tests', () => {
  // What `scripts/runner/lib.mjs` `checkEnv` and `withAliases` give a check, with the older names.
  const RUNNER = {
    WINGFOIL_ELEMENT: 'task-084-the-line-s-task',
    WINGFOIL_RUNNER_ELEMENT: 'task:task-084-the-line-s-task',
    WINGFOIL_RUNNER_LINE: 'trunk',
    WINGFOIL_RUNNER_CHECKOUT: '/nowhere/line-checkout',
    WINGFOIL_RUNNER_LINE_BRANCH: 'design/a-line-branch',
    WINGFOIL_RUNNER_RUNS: 'docs/runs',
    DFD_LINE_BRANCH: 'design/a-line-branch',
    DFD_ELEMENT: 'task:task-084-the-line-s-task',
  };

  it('reach no process of a throwaway repository, and the checks run there as by hand', async () => {
    const saved = Object.fromEntries(Object.keys(RUNNER).map((key) => [key, process.env[key]]));
    Object.assign(process.env, RUNNER);
    let inherited: NodeJS.ProcessEnv;
    try {
      inherited = (await harnessEnv(path.join(ws.dir, 'runner-env'))).env;
    } finally {
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
    expect(Object.keys(inherited).filter((key) => RUNNER_VARIABLE.test(key))).toEqual([]);
    const base = await head();
    await commitFile('test/web/e.test.ts', 'FAIL\n', 'test: red unit e');
    const res = await ws.run(process.execPath, [TESTS, '--expect', 'red'], {
      cwd: repo,
      env: { ...inherited, WINGFOIL_ELEMENT: TASK, WINGFOIL_RUNNER_CHECKOUT: repo, WINGFOIL_RUNNER_BASE: base },
      allowFailure: true,
    });
    expect(res.stderr).not.toContain('bad revision');
    expect(res.code).toBe(0);
    expect(await calls()).toEqual([{ tool: 'unit', files: ['test/web/e.test.ts'] }]);
  });
});
