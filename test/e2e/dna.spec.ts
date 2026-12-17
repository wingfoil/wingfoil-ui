// task-019 — the DNA view on the real bin (US-R-05: R-05.1, R-05.2, R-05.3) and a failed CLI read confined
// to it (US-S-27: S-27.1, S-27.2; deferred from task-004, task-005 and task-010), on the built
// custom and kanban fixtures (copies when a test mutates one or sets the user).
import type { Page } from '@playwright/test';
import type { DnaShow } from '@wingfoil-ui/contracts';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { pinnedCli } from '../harness/cli.js';
import { run } from '../harness/run.js';
import { scanThemes } from './support/axe.js';
import { expectFirstLoad, LIVE_REFRESH_TAG, refreshClock } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { cli, commitFile, mutateAndWait, recordServerEvents } from './support/events.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { expectFocusVisible } from './support/keyboard.js';

test.use({ prebuild: ['custom', 'kanban'] });

const DNA_FILE = '.wingfoil/dna.yaml';
/** YAML the CLI cannot parse (an unclosed flow sequence). */
const INVALID_DNA = 'version: 1\nmodules: [\n  - name: broken\n';

/** The labelled section `name` of the DNA view. */
const section = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

/** Open the DNA view of the console's first project. */
async function openDna(page: Page, c: RunningConsole): Promise<void> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/dna` });
}

/** The CLI's own message for the project's `dna show` (stderr `{"error": …}`, else its text). */
async function cliMessage(dir: string, env: NodeJS.ProcessEnv): Promise<string> {
  const { stderr } = await run(process.execPath, [pinnedCli().script, '--format', 'json', 'dna', 'show'], {
    cwd: dir,
    env,
    allowFailure: true,
  });
  try {
    return String((JSON.parse(stderr) as { error: unknown }).error);
  } catch {
    return stderr.trim();
  }
}

test.describe('US-R-05 — DNA view', () => {
  test("R-05.1 — Show the project's DNA", async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Riley');
    const dna = JSON.parse(await cli(custom, ['--format', 'json', 'dna', 'show'])) as DnaShow;
    const c = await consoles.start({ projects: [custom] });
    await openConsole(page, c, { path: `/p/${c.pids[0]}/memory` });
    // "When I open the DNA view": the sidebar entry, by keyboard.
    const entry = page.getByRole('navigation', { name: 'Project views' }).getByRole('link', { name: 'DNA' });
    await entry.focus();
    await expectFocusVisible(entry);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/dna`);
    const modules = section(page, 'Modules');
    await expectFirstLoad(modules);
    await expect(page).toHaveTitle('custom · DNA — WingFoil UI');
    // The modules "server", "web", "contracts" with their descriptions and paths.
    expect(dna.modules.map((m) => m.name)).toEqual(['server', 'web', 'contracts']);
    for (const m of dna.modules) {
      const item = modules.getByRole('listitem').filter({ hasText: m.name });
      await expect(item.locator('.rules-name')).toHaveText(m.name);
      await expect(item.getByText(m.description!, { exact: true })).toBeVisible();
      await expect(item.getByText(m.path!, { exact: true })).toBeVisible();
    }
    // The technologies, the methodologies with their phase.
    const stack = section(page, 'Stack');
    for (const t of dna.stacks.technologies ?? []) {
      await expect(stack.locator('.rules-name', { hasText: t.name }).first()).toBeVisible();
    }
    for (const m of dna.stacks.methodologies ?? []) {
      const item = stack.getByRole('listitem').filter({ has: page.locator('.rules-name', { hasText: m.name }) });
      await expect(item.locator('.rules-meta')).toHaveText(m.phase!);
    }
    // The team with each member's roles.
    const team = section(page, 'Team and roles');
    for (const member of dna.team.members) {
      const item = team.getByRole('listitem', { name: member.name, exact: true });
      await expect(item.locator('.role-chip')).toHaveText(member.roles);
    }
    // The paths.
    const paths = section(page, 'Paths');
    for (const [category, values] of Object.entries(dna.paths)) {
      const item = paths.locator('.rules-item').filter({ has: page.locator('dt', { hasText: category }) });
      await expect(item.locator('dd')).toHaveText(values);
    }
    expect(await scanThemes(page)).toEqual([]);
  });

  test('R-05.2 — Show an empty DNA section as empty', async ({ page, fixtures, consoles }) => {
    const kanban = await fixtures.get('kanban');
    expect((JSON.parse(await cli(kanban, ['--format', 'json', 'dna', 'show'])) as DnaShow).modules).toEqual([]);
    const c = await consoles.start({ projects: [kanban] });
    await openDna(page, c);
    const modules = section(page, 'Modules');
    await expectFirstLoad(modules);
    await expect(modules.getByText('No module declared', { exact: true })).toBeVisible();
    expect(await scanThemes(page)).toEqual([]);
  });

  test('R-05.3 — Show an icon beside each card title', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    const c = await consoles.start({ projects: [custom] });
    await openDna(page, c);
    await expectFirstLoad(section(page, 'Modules'));
    const titles: Array<[string, number]> = [
      ['Modules', 2],
      ['Stack', 2],
      ['Technologies', 3],
      ['Methodologies', 3],
      ['Team and roles', 2],
      ['Paths', 2],
    ];
    // The theme's `--space-4`, resolved to pixels by the browser.
    const size = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.width = 'var(--space-4)';
      document.body.appendChild(probe);
      const w = getComputedStyle(probe).width;
      probe.remove();
      return w;
    });
    const drawings: string[] = [];
    for (const [name, level] of titles) {
      const heading = page.getByRole('heading', { name, exact: true, level });
      await expect(heading).toHaveCount(1);
      const icons = heading.locator('svg');
      await expect(icons).toHaveCount(1);
      await expect(icons).toBeVisible();
      await expect(icons).toHaveAttribute('aria-hidden', 'true');
      const look = await icons.evaluate((el) => ({
        width: getComputedStyle(el).width,
        height: getComputedStyle(el).height,
        color: getComputedStyle(el).color,
        parent: getComputedStyle(el.parentElement as Element).color,
        markup: el.innerHTML,
      }));
      expect(look.width).toBe(size);
      expect(look.height).toBe(size);
      expect(look.color).toBe(look.parent);
      drawings.push(look.markup);
    }
    expect(new Set(drawings).size).toBe(titles.length);
    expect(await scanThemes(page)).toEqual([]);
  });
});

test.describe('US-S-27 — a failed read confined to its view', () => {
  test('S-27.1 — Confine a failed DNA read to the DNA view', async ({ page, fixtures, consoles }) => {
    const kanban = await fixtures.copy('kanban');
    await commitFile(kanban, DNA_FILE, INVALID_DNA, 'chore: break the DNA');
    const message = await cliMessage(kanban.dir, kanban.env);
    expect(message).not.toBe('');
    const c = await consoles.start({ projects: [kanban] });
    await openDna(page, c);
    const alert = page.getByRole('main').getByRole('alert');
    await expectFirstLoad(alert);
    await expect(alert).toContainText('The DNA could not be read.');
    // The CLI's wording, with the project's folder shown as <project> (bug-012, task-033 D33-5).
    // WingFoil 0.3.1 names the file relative to the project (0.2.2 quoted the absolute path): the
    // redaction of a quoted root is checked on the adapter (`test/server/cli/adapter.test.ts`).
    const root = await realpath(kanban.dir);
    expect(message).toMatch(/^E_YAML_PARSE_ERROR \(.*dna\.yaml\): invalid DNA: YAML parse error/);
    await expect(alert.locator('.verbatim')).toHaveText(message.split(root).join('<project>'));
    await expect(alert).not.toContainText(root);
    await expect(section(page, 'Modules')).toHaveCount(0);
    expect(await scanThemes(page)).toEqual([]);
    // The Memory list opens and lists the fixture's elements.
    await page.getByRole('navigation', { name: 'Project views' }).getByRole('link', { name: 'Memory' }).click();
    const rows = page.locator('[data-eid]');
    await expectFirstLoad(rows.first());
    const ids = await rows.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['eid']));
    expect(ids.sort()).toEqual([
      'bug-001-crash-on-save',
      'task-001-login-form',
      'task-002-password-reset',
      'task-003-logout',
      'task-004-session-timeout',
    ]);
  });

  test('S-27.2 — Recover when the file is fixed', { tag: LIVE_REFRESH_TAG }, async ({ page, fixtures, consoles }) => {
    const kanban = await fixtures.copy('kanban');
    const original = await readFile(path.join(kanban.dir, DNA_FILE), 'utf8');
    await commitFile(kanban, DNA_FILE, INVALID_DNA, 'chore: break the DNA');
    const c = await consoles.start({ projects: [kanban] });
    await recordServerEvents(page);
    await openDna(page, c);
    await expectFirstLoad(page.getByRole('main').getByRole('alert'));
    const modules = section(page, 'Modules');
    // The new state is not on screen before the change (task-026, AC-2).
    await expect(modules).toHaveCount(0);
    await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
    // The file restored to valid YAML and committed (W3-46).
    // By itself, without a reload; within 5 s of the file write under `npm run test:timing` (W3-47).
    const clock = refreshClock();
    await mutateAndWait(
      page,
      () => {
        clock.start();
        return commitFile(kanban, DNA_FILE, original, 'chore: restore the DNA');
      },
      { event: 'repo', pid: c.pids[0]! },
    );
    await expect(modules).toBeVisible({ timeout: clock.timeout() });
    clock.done('S-27.2 DNA view recovered');
    await expect(modules.getByText('No module declared', { exact: true })).toBeVisible();
    await expect(section(page, 'Stack').getByText('Kanban', { exact: true })).toBeVisible();
    await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
    // No reload.
    expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);
  });
});
