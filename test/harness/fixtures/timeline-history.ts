/**
 * The history of task-138's integration test (spec-015 §9): on a copy of the `custom` fixture built
 * with a CLI ≥ 0.3, {@link addOperations}' commits (add, submit, approve, start, park, sync, amend,
 * assign, finalize) plus the two verbs it does not run (`reject`, `deprecate`), then the shapes of a
 * real history that are no plain event: a merge commit, a commit whose subject was rewritten (no
 * `wf` head, so no event), two commits the parse skips (a damaged `wf` record, a `wf(task): approve`
 * naming no id) and a configuration commit (read as no Memory commit, not skipped). The base
 * fixtures stay as they are.
 */
import { appendFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pinnedCli, pinnedVersion, type CliBuild } from '../cli.js';
import { git } from '../run.js';
import { customGovernance, type Fixture } from './builder.js';
import { addOperations, type OperationIds } from './operations.js';
import { FixtureProject } from './project.js';

/** Options of {@link addTimelineHistory}. */
export interface TimelineHistoryOptions {
  cli?: CliBuild;
  cliVersion?: string;
}

/** What {@link addTimelineHistory} added, by role. */
export interface TimelineHistoryIds extends OperationIds {
  /** A task added and submitted, then rejected by the approver. */
  rejected: string;
  /** A task deprecated by the approver. */
  deprecated: string;
  /** The element the merge's side branch changed. */
  merged: string;
  /** The element whose commit subject was rewritten. */
  rewritten: string;
  /** The element the damaged record touches. */
  damaged: string;
  /** The element the id-less `wf(task): approve` touches. */
  idLess: string;
  /** The `skipped` total the parse must report: the damaged record and the id-less subject. */
  skipped: 2;
}

/** Commit the shapes on `fixture` (a `custom` fixture, or a copy of one, on a CLI ≥ 0.3). */
export async function addTimelineHistory(
  fixture: Fixture,
  options: TimelineHistoryOptions = {},
): Promise<TimelineHistoryIds> {
  const cli = options.cli ?? pinnedCli();
  const cliVersion = options.cliVersion ?? pinnedVersion();
  if (fixture.kind !== 'custom')
    throw new Error(`the timeline history is added to a custom fixture, not ${fixture.kind}`);
  if (customGovernance(cliVersion) !== 'packs') throw new Error(`WingFoil ${cliVersion} has no park or amend verb`);
  const ops = await addOperations(fixture, { cli, cliVersion });
  const p = new FixtureProject({
    dir: fixture.dir,
    cli,
    cliVersion,
    now: new Date(fixture.now.getTime() + 40 * 60 * 1000),
    env: fixture.env,
  });
  const gitIn = (args: string[]) => git(fixture.dir, args, fixture.env);
  const backlog = async (title: string) => {
    const el = await p.add('Jordan', 'task', title, { release: 'v0.1' });
    await p.editFrontmatter(el.path, { sprint: '"n/a — no Sprint in the fixture"' });
    await p.submit('Jordan', el.id);
    return el;
  };

  // `reject` and `deprecate`, by the approver.
  const rejected = await backlog('Rejected work');
  await p.reject('Morgan', rejected.id, 'Out of scope');
  const deprecated = await backlog('Deprecated work');
  await p.approve('Morgan', deprecated.id);
  await p.deprecate('Morgan', deprecated.id, 'Replaced');

  // A merge: a side branch changes one element, main changes another, then `merge --no-ff`.
  const merged = await backlog('Merged work');
  await p.approve('Morgan', merged.id);
  await gitIn(['checkout', '-q', '-b', 'side']);
  await p.handCommit('Jordan', merged.path, { title: '"Merged work, edited"' }, `wf(task): amend ${merged.id}`);
  await gitIn(['checkout', '-q', 'main']);
  await p.handCommit('Alex', rejected.path, { title: '"Rejected work, edited"' }, `wf(task): amend ${rejected.id}`);
  await p.as('Alex');
  await gitIn(['merge', '-q', '--no-ff', '-m', "Merge branch 'side'", 'side']);

  // A rewritten subject: the commit of a Memory file reworded outside the `wf` format (no event).
  const rewritten = deprecated.id;
  await p.handCommit(
    'Jordan',
    deprecated.path,
    { title: '"Deprecated work, reworded"' },
    `reworded: ${rewritten} title`,
  );

  // The id-less subject: a `wf` Memory operation naming no id, touching a Memory file (skipped).
  const idLess = rejected.id;
  await p.handCommit('Jordan', rejected.path, { title: '"Rejected work, id-less"' }, 'wf(task): approve');

  // The damaged record: a `wf` subject whose patch holds a NUL byte (a text diff forced by an
  // attribute), so the record cannot be read whole (spec-002 §3).
  const damaged = merged.id;
  await p.as('Jordan');
  await writeFile(path.join(fixture.dir, '.gitattributes'), `${path.dirname(merged.path)}/** diff\n`);
  await appendFile(path.join(fixture.dir, merged.path), Buffer.from('\0damaged\n'));
  await p.commitAll(`wf(task): amend ${merged.id}`, 'elements');

  // A configuration commit: no Memory commit at all, not skipped.
  await p.handCommit('Alex', merged.path, { title: '"Merged work"' }, 'wf(config): taxonomy');
  await p.as('Alex');

  return {
    ...ops,
    rejected: rejected.id,
    deprecated: deprecated.id,
    merged: merged.id,
    rewritten,
    damaged,
    idLess,
    skipped: 2,
  };
}
