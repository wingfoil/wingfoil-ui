/**
 * The e2e fixture builder (`02_bdd/00_conventions.md` *Fixtures*, e2e-smoke `fixture-project`):
 * throwaway git repositories built with a WingFoil CLI build (the pinned one by default), each with
 * a bare remote next to it.
 */
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pinnedCli, pinnedVersion, REPO_ROOT, type CliBuild } from '../cli.js';
import { git } from '../run.js';
import { presetCommitSubject, renderPreset, type UiPresetName } from '../../../server/src/presets/ui-config.js';
import { FixtureProject } from './project.js';
import { STANDARD_AGENT, STANDARD_TEAM } from './team.js';
import { UNKNOWN_MEMORY_YAML, UNKNOWN_TEMPLATES, UNKNOWN_WORKFLOW, UNKNOWN_WORKFLOWS_YAML } from './unknown-schema.js';

/** The three fixtures of the BDD conventions (`@fx-kanban`, `@fx-custom`, `@fx-unknown`). */
export type BddFixtureKind = 'kanban' | 'custom' | 'unknown';

/**
 * Every fixture kind: the BDD ones and `scrum` — the pinned CLI's `Scrum` template, opened by the
 * e2e-smoke `fixture-project` step (task-025 AC-4, ES-14). `scrum` is not a BDD fixture: the
 * contract samples and the descriptor oracle cover {@link FIXTURE_KINDS} only.
 */
export type FixtureKind = BddFixtureKind | 'scrum';

/** The BDD fixture kinds (contract samples, descriptor oracle, S-28.1). */
export const FIXTURE_KINDS: readonly BddFixtureKind[] = ['kanban', 'custom', 'unknown'];

/** Options of {@link buildFixture}. */
export interface BuildOptions {
  /** Directory that receives `<kind>/` and `remotes/<kind>.git` (created). */
  root: string;
  /** CLI build to use (default: the pinned one). */
  cli?: CliBuild;
  /** Version of `cli` (default: the pinned version). */
  cliVersion?: string;
  /** Test clock (default: now). */
  now?: Date;
  /** Replaces the kind's own Memory builder (the dated variants, e.g. task-139's timeline variant). */
  populate?: (project: FixtureProject) => Promise<void>;
}

/** A built fixture. */
export interface Fixture {
  kind: FixtureKind;
  /** `dna.project.name`, equal to the kind. */
  name: string;
  /** Working directory of the fixture repository. */
  dir: string;
  /** Bare remote the fixture tracks as `origin`. */
  remoteDir: string;
  /** `file://` URL of the remote. */
  remoteUrl: string;
  /** Test clock the fixture was built with. */
  now: Date;
  /** Environment of every process run on the fixture: isolated git configuration and home. */
  env: NodeJS.ProcessEnv;
  /** Home directory of `env` (`HOME`, `USERPROFILE`; XDG directories under it). */
  home: string;
}

/**
 * Author name of every commit a test makes without its own `user.name` (task-044, bug-020): set in
 * the harness configuration so that no commit depends on the OS account's full name. No team member
 * bears it, so a commit without an explicit identity is recognisable in a log.
 */
export const HARNESS_GIT_NAME = 'Test Harness';

/** Environment of the processes run under `root`, and its home directory. */
export interface HarnessEnv {
  env: NodeJS.ProcessEnv;
  home: string;
}

/**
 * The script runner's variables (`scripts/runner/lib.mjs` `checkEnv`, `withAliases`): a check the
 * runner starts gives them to `npm test`, and a script a test runs on a throwaway repository would
 * read the line's, e.g. `WINGFOIL_RUNNER_LINE_BRANCH` (bug-055).
 */
export const RUNNER_VARIABLE = /^(WINGFOIL_RUNNER_|DFD_|WINGFOIL_ELEMENT$)/;

/**
 * Environment for every process of a fixture under `root`: git reads only the repository's own
 * configuration plus `root/.gitconfig` (no user or system settings such as commit signing; the
 * author name {@link HARNESS_GIT_NAME}, no email, `user.useConfigOnly`), no
 * inherited `GIT_*` variable (e.g. `GIT_INDEX_FILE` from a hook), no variable of the script runner
 * (`WINGFOIL_RUNNER_*`, its older `DFD_*` names, `WINGFOIL_ELEMENT`: a bound check that runs
 * `npm test` passes them on, bug-055), and the home and XDG directories point into `root/home`
 * (default clone folder `~/projects`, OS state directory).
 */
export async function harnessEnv(root: string): Promise<HarnessEnv> {
  await mkdir(root, { recursive: true });
  const home = path.join(root, 'home');
  await mkdir(home, { recursive: true });
  const gitconfig = path.join(root, '.gitconfig');
  // The author name comes from here, never from the OS account (bug-020); no email: tests of
  // unidentified users rely on none being set. `useConfigOnly` turns git's account fallback off
  // for the name and the email, so a commit without a configured identity fails on every machine,
  // as on a runner whose account has no full name.
  await writeFile(
    gitconfig,
    '[init]\n\tdefaultBranch = main\n[commit]\n\tgpgsign = false\n[tag]\n\tgpgsign = false\n' +
      `[user]\n\tname = ${HARNESS_GIT_NAME}\n\tuseConfigOnly = true\n`,
  );
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith('GIT_') || key.startsWith('XDG_')) delete env[key];
    if (RUNNER_VARIABLE.test(key)) delete env[key];
  }
  // bug-030: the run-wide state directory of the temporary root is not inherited: a console started
  // with this environment resolves its own, under this home (spec-006 §1), as before.
  delete env['WINGFOIL_UI_STATE_DIR'];
  Object.assign(env, {
    GIT_CONFIG_GLOBAL: gitconfig,
    GIT_CONFIG_NOSYSTEM: '1',
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: path.join(home, '.config'),
    XDG_DATA_HOME: path.join(home, '.local', 'share'),
    XDG_CACHE_HOME: path.join(home, '.cache'),
    APPDATA: path.join(home, 'AppData', 'Roaming'),
  });
  return { env, home };
}

/** Build the `kind` fixture under `options.root`. */
export async function buildFixture(kind: FixtureKind, options: BuildOptions): Promise<Fixture> {
  const now = options.now ?? new Date();
  const { env, home } = await harnessEnv(options.root);
  const dir = path.join(options.root, kind);
  const remoteDir = path.join(options.root, 'remotes', `${kind}.git`);
  const project = new FixtureProject({
    dir,
    cli: options.cli ?? pinnedCli(),
    cliVersion: options.cliVersion ?? pinnedVersion(),
    now,
    env,
  });
  await project.init(kind);
  if (kind === 'custom') await importGovernance(project);
  else await project.wingfoil(['init', '--template', kind === 'scrum' ? 'Scrum' : 'Kanban'], 'setup');
  if (kind === 'unknown') await writeUnknownSchema(project);
  await setUpDna(project, kind);
  await (options.populate ?? BUILDERS[kind])(project);
  await project.as('Alex');
  const remoteUrl = await project.publish(remoteDir);
  return { kind, name: kind, dir, remoteDir, remoteUrl, now, env, home };
}

/**
 * Which `.wingfoil/` the custom fixture imports for a CLI version: `packs` — this repository's live
 * one, composed from the wingfoil-templates packs, whose range is `>=0.3.0`; `pre-packs` — the copy
 * frozen before the adoption (`custom-governance-0.2/`), for an older CLI: WingFoil 0.2.2 refuses
 * the packs' workflows (governance-alignment-rel-v0.3-plan step 3, decision 16).
 */
export function customGovernance(cliVersion: string): 'packs' | 'pre-packs' {
  const [major = 0, minor = 0] = cliVersion.split('.').map(Number);
  return major > 0 || minor >= 3 ? 'packs' : 'pre-packs';
}

/** The frozen pre-adoption `.wingfoil/` of {@link customGovernance}. */
export const PRE_PACKS_GOVERNANCE = path.join(
  REPO_ROOT,
  'test',
  'harness',
  'fixtures',
  'custom-governance-0.2',
  '.wingfoil',
);

/**
 * The variant *the custom fixture with the pre-packs states* (`02_bdd/00_conventions.md`): the
 * fixture's `memory.yaml` replaced by the frozen pre-adoption one ({@link PRE_PACKS_GOVERNANCE}),
 * committed (WingFoil reads it at HEAD, W-24) by the fixture's current git identity. Its `release`
 * `planning` and `task` `backlog`/`approved` are engine-waiting states, `bug` `triaged` a gate and
 * a waiting state — kinds the packs' machines no longer have, which S-24.2, S-24.4, T-04.2 and
 * T-11.2 exercise (the packs adoption, decision 1-A of its open items). WingFoil 0.3.1 accepts it;
 * the elements are unchanged.
 */
export async function usePrePacksStates(fixture: Pick<Fixture, 'kind' | 'dir' | 'env'>): Promise<void> {
  if (fixture.kind !== 'custom')
    throw new Error(`the pre-packs states are a custom fixture variant, not ${fixture.kind}`);
  await cp(path.join(PRE_PACKS_GOVERNANCE, 'memory.yaml'), path.join(fixture.dir, '.wingfoil', 'memory.yaml'));
  await git(fixture.dir, ['add', '.wingfoil/memory.yaml'], fixture.env);
  await git(fixture.dir, ['commit', '-q', '-m', 'chore(wingfoil): the pre-packs states (test variant)'], fixture.env);
}

/**
 * The variant *the custom fixture with the sw-life-cycle preset* (`02_bdd/00_conventions.md`
 * *Preset variant*; task-054 AC-7, D54-10): the shipped preset rendered by the server
 * (`server/src/presets/ui-config.ts`) written to `.wingfoil/ui.yaml` and committed alone as
 * `chore(ui): apply the <label> preset` by the fixture's current git identity — the commit the
 * console's preset write makes (task-060). Composable with {@link usePrePacksStates} in either
 * order; the custom fixture only for the default `sw-life-cycle` (other presets on their template).
 */
export async function usePresetUiConfig(
  fixture: Pick<Fixture, 'kind' | 'dir' | 'env'>,
  preset: UiPresetName = 'sw-life-cycle',
): Promise<void> {
  if (preset === 'sw-life-cycle' && fixture.kind !== 'custom')
    throw new Error(`the sw-life-cycle preset is a custom fixture variant, not ${fixture.kind}`);
  await writeFile(path.join(fixture.dir, '.wingfoil', 'ui.yaml'), renderPreset(preset));
  await git(fixture.dir, ['add', '--', '.wingfoil/ui.yaml'], fixture.env);
  await git(fixture.dir, ['commit', '-q', '-m', presetCommitSubject(preset), '--', '.wingfoil/ui.yaml'], fixture.env);
}

/**
 * Copy a `.wingfoil/` folder into a fixture without the `ui.yaml` at its root (task-082, bug-049):
 * the custom fixture starts with no UI configuration whatever this repository's `.wingfoil/` holds
 * — the variant *the custom fixture with the sw-life-cycle preset* ({@link usePresetUiConfig}) adds
 * one. Nested files of the same name are copied.
 */
export async function copyGovernance(source: string, target: string): Promise<void> {
  const rootUiYaml = path.resolve(source, 'ui.yaml');
  await cp(source, target, { recursive: true, filter: (from) => path.resolve(from) !== rootUiYaml });
}

/**
 * Custom fixture: this repository's `.wingfoil/` ({@link customGovernance}) without its `ui.yaml`
 * ({@link copyGovernance}) and `docs/01_vision/`.
 */
async function importGovernance(project: FixtureProject): Promise<void> {
  const source =
    customGovernance(project.options.cliVersion) === 'packs' ? path.join(REPO_ROOT, '.wingfoil') : PRE_PACKS_GOVERNANCE;
  await copyGovernance(source, path.join(project.dir, '.wingfoil'));
  await cp(path.join(REPO_ROOT, 'docs', '01_vision'), path.join(project.dir, 'docs', '01_vision'), { recursive: true });
  await project.commitAll('chore(wingfoil): import the WingFoil UI governance (.wingfoil/, docs/01_vision/)', 'setup');
}

/**
 * Unknown fixture: hand-written `memory.yaml` with the types `story` and `note`, and one workflow of
 * its own in place of `init`'s (task-046 a4).
 */
async function writeUnknownSchema(project: FixtureProject): Promise<void> {
  await writeFile(path.join(project.dir, '.wingfoil', 'memory.yaml'), UNKNOWN_MEMORY_YAML);
  const workflows = path.join(project.dir, '.wingfoil', 'workflows', 'custom');
  for (const name of await readdir(workflows)) await rm(path.join(workflows, name));
  await writeFile(path.join(workflows, 'notes-review.yaml'), UNKNOWN_WORKFLOW);
  await writeFile(path.join(project.dir, '.wingfoil', 'workflows.yaml'), UNKNOWN_WORKFLOWS_YAML);
  for (const [name, body] of Object.entries(UNKNOWN_TEMPLATES)) {
    await writeFile(path.join(project.dir, '.wingfoil', 'memory', 'templates', name), body);
  }
  await project.commitAll('chore(wingfoil): hand-written memory.yaml (story, note) and its own workflow', 'setup');
}

interface DnaTeam {
  members: { name: string }[];
  agents?: { name: string }[];
}

/** `dna.project.name` = the kind; the team replaced by the standard team. */
async function setUpDna(project: FixtureProject, kind: FixtureKind): Promise<void> {
  await project.wingfoilAs('Alex', ['dna', 'set', 'project.name', '--value', kind], 'setup');
  const team = (await project.wingfoil(['dna', 'show', 'team'], 'setup')) as DnaTeam;
  for (const member of team.members) {
    await project.wingfoil(['dna', 'remove', 'team.members', '--value', member.name], 'setup');
  }
  for (const agent of team.agents ?? []) {
    await project.wingfoil(['dna', 'remove', 'team.agents', '--value', agent.name], 'setup');
  }
  for (const member of STANDARD_TEAM) {
    await project.wingfoil(
      [
        'dna',
        'add',
        'team.members',
        '--value',
        member.name,
        '--entry-email',
        member.email,
        '--entry-roles',
        member.roles.join(','),
      ],
      'setup',
    );
  }
  await project.wingfoil(
    [
      'dna',
      'add',
      'team.agents',
      '--value',
      STANDARD_AGENT.name,
      '--entry-executes_as',
      STANDARD_AGENT.executesAs.join(','),
      '--entry-approval_authority',
      String(STANDARD_AGENT.approvalAuthority),
    ],
    'setup',
  );
}

const BUILDERS: Record<FixtureKind, (project: FixtureProject) => Promise<void>> = {
  async kanban(p) {
    const t1 = await p.add('Jordan', 'task', 'Login form');
    await p.submit('Jordan', t1.id);
    const t2 = await p.add('Jordan', 'task', 'Password reset');
    await p.submit('Jordan', t2.id);
    await p.reject('Morgan', t2.id, 'Missing acceptance criteria');
    const t3 = await p.add('Jordan', 'task', 'Logout');
    await p.submit('Jordan', t3.id);
    await p.approve('Morgan', t3.id);
    await p.add('Jordan', 'task', 'Session timeout');
    const b1 = await p.add('Sam', 'bug', 'Crash on save');
    await p.submit('Sam', b1.id);
  },

  async custom(p) {
    const packs = customGovernance(p.options.cliVersion) === 'packs';
    // Progress elements: tasks of release v0.1 at different stages.
    const tasks: { title: string; ref: string; to: 'in-review' | 'done' | 'backlog' }[] = [
      { title: 'CLI adapter', ref: 'US-S-01', to: 'in-review' },
      { title: 'Memory list', ref: 'US-M-01', to: 'done' },
      { title: 'Element panel', ref: 'US-M-01', to: 'backlog' },
      { title: 'Themes', ref: '', to: 'backlog' },
    ];
    for (const task of tasks) {
      const el = await p.add('Jordan', 'task', task.title, { release: 'v0.1' });
      if (task.ref) await p.editFrontmatter(el.path, { ref: `"${task.ref}"` });
      // methodology/scrum: a task carries its Sprint, or `n/a — <reason>` until one selects it.
      if (packs) await p.editFrontmatter(el.path, { sprint: '"n/a — no Sprint in the fixture"' });
      await p.submit('Jordan', el.id);
      await p.approve('Morgan', el.id);
      if (task.to === 'backlog') continue;
      await p.handTransition('Jordan', 'task', el.id, el.path, 'backlog', 'in-progress');
      await p.submit('Jordan', el.id);
      if (task.to === 'in-review') continue;
      await p.approve('Morgan', el.id);
      await p.handTransition('Jordan', 'task', el.id, el.path, 'approved', 'done');
    }

    const dl1 = await p.add('Alex', 'decision-log', 'Initialise WingFoil before inception');
    await p.submit('Alex', dl1.id);
    await p.approve('Morgan', dl1.id);
    const dl2 = await p.add('Casey', 'decision-log', 'Use Fastify');
    await p.submit('Casey', dl2.id);

    const bug = await p.add('Sam', 'bug', 'Toast overlap');
    await p.editFrontmatter(bug.path, { severity: '"medium"' });
    await p.submit('Sam', bug.id);

    // Required `sard_ref` left empty (`memory add` cannot set it, W-01).
    await p.add('Alex', 'adr', 'Local server');

    // No `sprint` on `minor-v0.1`: the live `memory.yaml` exempts it (released before the Sprints).
    const rel = await p.add('Alex', 'release', 'Minor v0.1', { kind: 'minor', version: 'v0.1', 'release-line': 'v1' });
    await p.editFrontmatter(rel.path, {
      pillar: '"S"',
      features: '[S1, M1]',
      requirements: '"docs/03_backlog/04_backlog/by-release/v0.1.json"',
    });
    await p.submit('Alex', rel.id);
  },

  async scrum(p) {
    // The default state machine of the template (draft → pending → approved, deprecated) with one
    // element in each state, a rejection and two types besides task.
    // The first element commit is not an element's last one: it sits on the edge of the window.
    const t1 = await p.add('Jordan', 'task', 'Search story');
    await p.submit('Jordan', t1.id);
    await p.add('Jordan', 'task', 'Login story');
    const t3 = await p.add('Jordan', 'task', 'Export story');
    await p.submit('Jordan', t3.id);
    await p.approve('Morgan', t3.id);
    const t4 = await p.add('Jordan', 'task', 'Obsolete spike');
    await p.deprecate('Morgan', t4.id, 'Superseded by the search story');
    const b1 = await p.add('Sam', 'bug', 'Burndown off by one');
    await p.submit('Sam', b1.id);
    await p.reject('Morgan', b1.id, 'Steps to reproduce missing');
    const dl1 = await p.add('Alex', 'decision-log', 'Two-week sprints');
    await p.submit('Alex', dl1.id);
    await p.approve('Morgan', dl1.id);
  },

  async unknown(p) {
    const s1 = await p.addInState('Jordan', 'story', 'Onboarding', 'idea');
    await p.submit('Jordan', s1.id);
    const s2 = await p.addInState('Jordan', 'story', 'Billing', 'idea');
    await p.submit('Jordan', s2.id);
    await p.approve('Morgan', s2.id);
    await p.addInState('Casey', 'note', 'Kickoff', 'open');
    const n2 = await p.addInState('Casey', 'note', 'Retro', 'open');
    // A state not declared for `note`, written by hand.
    await p.handTransition('Casey', 'note', n2.id, n2.path, 'open', 'on-hold');
  },
};
