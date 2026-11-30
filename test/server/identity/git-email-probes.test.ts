// task-094 design probes (definition-of-done › design, the git read): the read of a broken
// configuration runs one `git config` process, executes nothing from the configuration (a
// `core.fsmonitor` command in it included) and leaves `.git` as it was.
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolveGit } from '../../../server/src/git/git.js';
import { readGitEmail } from '../../../server/src/identity/git-email.js';
import { LocalProcessRunner } from '../../../server/src/process/runner.js';
import { harnessEnv } from '../../harness/fixtures/index.js';
import { git } from '../../harness/run.js';

let root: string;
let env: NodeJS.ProcessEnv;
let gitFile: string;

beforeAll(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'wfui-git-email-probes-'));
  ({ env } = await harnessEnv(root));
  gitFile = await resolveGit(env);
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** Every path under `dir` with its size (`dir` for a directory), sorted. */
async function listing(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const rows = await Promise.all(
    entries.map(async (e) => {
      const full = path.join(e.parentPath, e.name);
      return `${path.relative(dir, full)}:${e.isFile() ? (await stat(full)).size : 'dir'}`;
    }),
  );
  return rows.sort();
}

async function brokenRepo(name: string): Promise<{ dir: string; strict: NodeJS.ProcessEnv }> {
  const dir = path.join(root, name);
  await mkdir(dir);
  await git(dir, ['init', '-q'], env);
  // A command in the configuration (it must never run) and a line git cannot parse.
  await writeFile(path.join(dir, '.git', 'config'), '[core]\n\tfsmonitor = touch EXECUTED\n[core\n\tbad line secret\n');
  const strict = { ...env };
  for (const k of Object.keys(strict)) if (/^GIT_(AUTHOR|COMMITTER)_/i.test(k)) delete strict[k];
  return { dir, strict };
}

describe('readGitEmail — security probes on a broken configuration (task-094)', () => {
  it('leaves the configuration bytes and the `.git` listing unchanged and executes nothing', async () => {
    const { dir, strict } = await brokenRepo('probe-listing');
    const gitDir = path.join(dir, '.git');
    const config = await readFile(path.join(gitDir, 'config'));
    const files = await listing(gitDir);
    const answer = await readGitEmail(dir, { runner: new LocalProcessRunner(), git: gitFile, env: strict });
    expect(answer).toBeUndefined();
    expect(await readFile(path.join(gitDir, 'config'))).toEqual(config);
    expect(await listing(gitDir)).toEqual(files);
    await expect(stat(path.join(dir, 'EXECUTED'))).rejects.toThrow();
  });

  it('GIT_TRACE of the same argv: status 128 and `git config` the only command run', async () => {
    const { dir, strict } = await brokenRepo('probe-trace');
    const traceFile = path.join(root, 'probe-trace.log');
    const argv = [
      '-c',
      'core.fsmonitor=false',
      '-c',
      'protocol.allow=never',
      '--no-optional-locks',
      'config',
      '-z',
      '--get-regexp',
      '^(author|user)\\.email$',
    ];
    let status: number | null = 0;
    let stderr = '';
    try {
      execFileSync(gitFile, argv, { cwd: dir, env: { ...strict, GIT_TRACE: '1' }, stdio: 'pipe' });
    } catch (error) {
      ({ status } = error as { status: number | null });
      stderr = String((error as { stderr: Buffer }).stderr);
    }
    expect(status).toBe(128);
    // The trace goes to stderr (a trace file is not created before git stops on the bad line).
    const lines = stderr.split('\n').filter((l) => l !== '');
    expect(lines.length).toBeGreaterThan(0);
    await writeFile(traceFile, lines.join('\n'));
    // Git stops on the bad line before it traces a command: `fatal:` only, and no spawned child
    // (hook, fsmonitor, alias, external command) in any trace line.
    expect(lines.some((l) => l.startsWith('fatal:'))).toBe(true);
    expect(lines.filter((l) => /trace: (run_command|exec):/.test(l))).toEqual([]);
    await expect(stat(path.join(dir, 'EXECUTED'))).rejects.toThrow();
  });
});
