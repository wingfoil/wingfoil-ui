/**
 * The kanban fixture's *timeline variant* of `02_bdd/00_conventions.md` (task-139, features/r/
 * timeline.feature header): after `wingfoil init` and the standard team, exactly four commits —
 * 2026-09-28 "wf(task): add task-001-login-form", 2026-09-28 "wf(task): submit task-001-login-form",
 * 2026-09-29 "docs: fix a typo in README", 2026-09-30 "wf(task): approve task-001-login-form
 * [pending → approved]". The dates are fixed (noon UTC), so the time axis does not move with the
 * clock; the setup commits keep the harness's own dates (no `wf` head, so no event).
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { run, git } from '../run.js';
import { buildFixture, type BuildOptions, type Fixture } from './builder.js';
import type { FixtureProject } from './project.js';

/** The commits' days, in order of the feature header. */
export const TIMELINE_VARIANT_DAYS = { add: '2026-09-28', typo: '2026-09-29', approve: '2026-09-30' } as const;

/** Id of the task the variant adds. */
export const TIMELINE_VARIANT_TASK = 'task-001-login-form';

async function populate(p: FixtureProject): Promise<void> {
  const at = (day: string, second = 0): NodeJS.ProcessEnv => {
    const date = `${day}T12:00:0${second}Z`;
    return { ...p.options.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
  };
  const cli = async (member: 'Jordan' | 'Morgan', args: string[], env: NodeJS.ProcessEnv): Promise<void> => {
    await p.as(member);
    await run(process.execPath, [p.options.cli.script, ...args, '--format', 'json', '--no-interactive'], {
      cwd: p.dir,
      env,
    });
  };
  await cli('Jordan', ['memory', 'add', '--type', 'task', '--title', 'Login form'], at(TIMELINE_VARIANT_DAYS.add, 0));
  await cli('Jordan', ['memory', 'submit', TIMELINE_VARIANT_TASK], at(TIMELINE_VARIANT_DAYS.add, 1));
  await p.as('Jordan');
  await writeFile(path.join(p.dir, 'README.md'), '# Kanban\n\nA typo fixed.\n');
  await git(p.dir, ['add', '-A'], p.options.env);
  await git(p.dir, ['commit', '-q', '-m', 'docs: fix a typo in README'], at(TIMELINE_VARIANT_DAYS.typo));
  await cli(
    'Morgan',
    ['memory', 'approve', TIMELINE_VARIANT_TASK, '--reason', 'Approved'],
    at(TIMELINE_VARIANT_DAYS.approve),
  );
}

/** Build the timeline variant under `options.root` (a kanban fixture with the four dated commits). */
export function buildTimelineVariant(
  options: Pick<BuildOptions, 'root' | 'cli' | 'cliVersion' | 'now'>,
): Promise<Fixture> {
  return buildFixture('kanban', { ...options, populate });
}
