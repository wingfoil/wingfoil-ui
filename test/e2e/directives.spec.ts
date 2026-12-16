// task-019 — the Directives view on the real bin (US-R-06: R-06.1…R-06.4), on copies of the built
// custom fixture with the scenario's user set by `git config user.email` (Jordan: developer; Riley:
// not in the team). The expected lists come from the pinned CLI on the same copy, one entry per
// directive id: the one in force (task-047, bug-025 — a custom directive overriding a built-in one).
// task-114 (R-06.5, R-06.6, R-06.2 amended): the kind badge; "all" lists the overridden built-ins too.
//
// task-088 (R7-1), closure table — the render budget (128 KiB / 2 000 lines, the approver's ruling after
// review round 7) and the e2e:
//   rendered directive: table, keyboard, link, axe  → R-06.3 on a controlled body within the budget
//                                                      (`support/directive-bodies.ts`; the repository's own
//                                                      `wingfoil-cli` is within it today, but grows)
//   above the budget: Source, reason, notice, axe   → the task-088 scenario below (an oversize directive)
//   shared screens (axe, catalogue strings, CSP,    → `SCREENS` 'directive page' (controlled body) and
//   no-write session)                                  'directive page — above the render budget (source)',
//                                                      both prepared by `prepareDirectiveScreens`
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Page } from '@playwright/test';
import type { DirectiveEntry } from '@wingfoil-ui/contracts';
import type { Fixture } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import {
  commitControlledCliDirective,
  commitOversizeDirective,
  OVERSIZE_DIRECTIVE,
} from './support/directive-bodies.js';
import { cli, commitFile } from './support/events.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { expectFocusVisible } from './support/keyboard.js';

test.use({ prebuild: ['custom'] });

/** `directives list` of the fixture, optionally for one role, as the CLI answers it. */
async function listedByCli(fx: Fixture, role?: string): Promise<{ entries: DirectiveEntry[]; warnings: string[] }> {
  const args = ['--format', 'json', 'directives', 'list', ...(role ? ['--role', role] : [])];
  return JSON.parse(await cli(fx, args)) as { entries: DirectiveEntry[]; warnings: string[] };
}

/**
 * The directives in force of `directives list`, in its order (W-23): for an id several files
 * declare, the file the warning names (`… defined in <a>, <b>; using <path>`); without a warning
 * (cut), WingFoil's precedence — the smallest path (code units) among the files under
 * `directives/custom/`, else among all (not the first listed: the CLI sorts names per folder).
 */
async function directives(fx: Fixture, role?: string): Promise<DirectiveEntry[]> {
  const { entries, warnings } = await listedByCli(fx, role);
  const using = new Map<string, string>();
  for (const w of warnings) {
    const m = /^directive '(.*)' defined in .*; using (.+)$/.exec(w);
    if (m?.[1] !== undefined && m[2] !== undefined) using.set(m[1], m[2]);
  }
  const winner = new Map<string, DirectiveEntry>();
  for (const e of entries) {
    const id = e.frontmatter.id;
    const same = entries.filter((d) => d.frontmatter.id === id);
    const custom = same.filter((d) => d.path.startsWith('directives/custom/'));
    const smallest = (custom.length > 0 ? custom : same).reduce((a, b) => (b.path < a.path ? b : a));
    winner.set(id, same.find((d) => d.path === using.get(id)) ?? smallest);
  }
  return entries.filter((e) => winner.get(e.frontmatter.id) === e);
}

/** A row the view lists under "all" (task-114). */
interface ViewRow {
  entry: DirectiveEntry;
  overridden: boolean;
  badge: 'Built-in' | 'Custom';
}

/**
 * The rows of "all" (R-06.2 as amended, R-06.6): the directives in force and the built-in files a
 * custom one of the same id overrides, in the CLI's order; the badge from the folder (R-06.5).
 */
async function viewRows(fx: Fixture): Promise<ViewRow[]> {
  const inForce = await directives(fx);
  const { entries } = await listedByCli(fx);
  const winner = new Map(inForce.map((e) => [e.frontmatter.id, e.path]));
  return entries.flatMap((entry): ViewRow[] => {
    const win = winner.get(entry.frontmatter.id);
    const builtIn = entry.path.startsWith('directives/built-in/');
    const overridden = builtIn && win !== undefined && win.startsWith('directives/custom/');
    if (!overridden && win !== entry.path) return [];
    return [{ entry, overridden, badge: builtIn ? 'Built-in' : 'Custom' }];
  });
}

const OVERRIDDEN_LABEL = 'Overridden by the custom directive';

/** The override of the built-in `testing` directive committed on `fx` (bug-025). */
const OVERRIDE_TITLE = 'Testing (project override)';
async function overrideTesting(fx: Fixture): Promise<void> {
  const builtIn = await readFile(path.join(fx.dir, '.wingfoil/directives/built-in/testing.md'), 'utf8');
  await commitFile(
    fx,
    '.wingfoil/directives/custom/testing.md',
    builtIn
      .replace('kind: built-in', 'kind: custom')
      .replace('title: "Testing"', `title: "${OVERRIDE_TITLE}"`)
      .replace(
        '# Directive — Testing',
        '# Directive — Testing, as this project runs it\n\nIt replaces [the built-in testing directive](../built-in/testing.md).',
      ),
    'chore(wingfoil): override the built-in testing directive',
  );
}

/** The rows of the list. */
const rows = (page: Page) => page.getByRole('list', { name: 'Directives', exact: true }).locator('.directive-row');

/** The row of the directive `id` in force, or of its overridden built-in. */
const rowOf = (page: Page, id: string, overridden = false) =>
  rows(page).and(
    page.locator(
      overridden
        ? `[data-directive="${id}"][data-overridden="true"]`
        : `[data-directive="${id}"]:not([data-overridden="true"])`,
    ),
  );

/** The ids of the listed directives, in order. */
async function listed(page: Page): Promise<string[]> {
  return rows(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset['directive'] ?? ''));
}

/** Open the list of the console's first project and wait for its first read. */
async function openList(page: Page, c: RunningConsole): Promise<void> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/directives` });
  await expectFirstLoad(rows(page).first());
}

test.describe('US-R-06 — Directives view', () => {
  /** R-06.1 on the open list of `custom` (Jordan, developer): "only mine" and the bound roles. */
  async function checkOnlyMine(page: Page, custom: Fixture): Promise<void> {
    const mine = await directives(custom, 'developer');
    const all = await directives(custom);
    const onlyMine = page.getByRole('radio', { name: 'Only mine' });
    await expect(onlyMine).toBeChecked();
    // Exactly the developer-bound directives and the global ones, in the list's order.
    const expected = all.filter((e) => e.global || e.roles.includes('developer')).map((e) => e.frontmatter.id);
    expect(new Set(expected)).toEqual(new Set(mine.map((e) => e.frontmatter.id)));
    expect(await listed(page)).toEqual(expected);
    // Each directive shows the roles it is bound to (the current view's role highlighted).
    for (const e of all.filter((d) => expected.includes(d.frontmatter.id))) {
      const row = rowOf(page, e.frontmatter.id);
      const chips = row.locator('.role-chip');
      await expect(chips).toHaveText(e.global ? ['All roles'] : e.roles);
      if (!e.global) await expect(row.locator('.role-chip[data-current="true"]')).toHaveText('developer');
    }
  }

  /** R-06.2 on the open list of `custom` (Jordan): "all" by keyboard, every directive listed. */
  async function checkAll(page: Page, c: RunningConsole, custom: Fixture): Promise<void> {
    const all = (await viewRows(custom)).map((r) => r.entry);
    // "all" by keyboard: from "Only mine", the arrow key moves the selection.
    await page.getByRole('radio', { name: 'Only mine' }).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'All', exact: true })).toBeChecked();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives?show=all`);
    // Every directive in force under `.wingfoil/directives/`, and the overridden built-ins.
    await expect.poll(() => listed(page)).toEqual(all.map((e) => e.frontmatter.id));
    expect(all.every((e) => e.path.startsWith('directives/'))).toBe(true);
  }

  test('R-06.1 — Filter the directives bound to my role', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Jordan');
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    await expect(page).toHaveTitle('custom · Directives — WingFoil UI');
    await checkOnlyMine(page, custom);
    const onlyMine = page.getByRole('radio', { name: 'Only mine' });
    await onlyMine.focus();
    await expectFocusVisible(onlyMine);
    expect(await scanThemes(page)).toEqual([]);
  });

  test('R-06.2 — Show every directive with "all"', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Jordan');
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    await checkAll(page, c, custom);
    expect(await scanThemes(page)).toEqual([]);
  });

  test('bug-025 — One row in force per id, with a custom directive overriding a built-in one', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Jordan');
    await overrideTesting(custom);
    // The CLI lists both files of `testing` and names the one in force.
    const byCli = await listedByCli(custom);
    expect(byCli.entries.filter((e) => e.frontmatter.id === 'testing').map((e) => e.path)).toEqual([
      'directives/built-in/testing.md',
      'directives/custom/testing.md',
    ]);
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    // R-06.1 and R-06.2 hold on the override: in "only mine" one `testing` row, the custom file's;
    // under "all" the overridden built-in too (R-06.6).
    await checkOnlyMine(page, custom);
    const testing = rowOf(page, 'testing');
    await expect(testing).toHaveCount(1);
    await expect(rowOf(page, 'testing', true)).toHaveCount(0);
    await expect(testing.getByRole('link')).toHaveText(OVERRIDE_TITLE);
    await checkAll(page, c, custom);
    await expect(testing).toHaveCount(1);
    await expect(testing.getByRole('link')).toHaveText(OVERRIDE_TITLE);
    await expect(rowOf(page, 'testing', true).getByRole('link')).toHaveText('Testing');
    // The shadowing warning, as WingFoil writes it.
    await expect(
      page.getByText(
        "directive 'testing' defined in directives/built-in/testing.md, directives/custom/testing.md; using directives/custom/testing.md",
        { exact: true },
      ),
    ).toBeVisible();
    expect(await scanThemes(page)).toEqual([]);
    // Its page is the custom file's (R-06.3).
    await testing.getByRole('link').click();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/testing`);
    const article = page.getByRole('article', { name: OVERRIDE_TITLE });
    await expectFirstLoad(article);
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Directive — Testing, as this project runs it');
    // A link to the overridden built-in file opens its page (task-114 D114-6).
    const link = article.getByRole('link', { name: 'the built-in testing directive' });
    await link.click({ timeout: COLD_READ_MS });
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/testing?overridden=true`);
    const overridden = page.getByRole('article', { name: 'Testing', exact: true });
    await expect(overridden.getByRole('heading', { level: 1 })).toHaveText('Directive — Testing', {
      timeout: COLD_READ_MS,
    });
    await expect(page.getByText(OVERRIDDEN_LABEL, { exact: true })).toBeVisible();
  });

  test('R-06.5 — Mark each directive built-in or custom', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Jordan');
    const expected = await viewRows(custom);
    expect(new Set(expected.map((r) => r.badge))).toEqual(new Set(['Built-in', 'Custom']));
    const c = await consoles.start({ projects: [custom] });
    await openConsole(page, c, { path: `/p/${c.pids[0]}/directives?show=all` });
    await expectFirstLoad(rows(page).first());
    await expect.poll(() => listed(page)).toEqual(expected.map((r) => r.entry.frontmatter.id));
    // Each directive carries the badge of the folder it is read from, as text.
    for (const r of expected) {
      const badge = rowOf(page, r.entry.frontmatter.id, r.overridden).getByText(/^(Built-in|Custom)$/);
      await expect(badge, r.entry.path).toHaveText(r.badge);
      await expect(badge, r.entry.path).toBeVisible();
    }
    expect(await scanThemes(page)).toEqual([]);
  });

  test('R-06.6 — Show an overridden built-in directive dimmed and labelled', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Jordan');
    // The fixture's custom `definition-of-done` overrides the built-in one.
    const dod = (await viewRows(custom)).filter((r) => r.entry.frontmatter.id === 'definition-of-done');
    expect(dod.map((r) => [r.entry.path, r.overridden])).toEqual([
      ['directives/built-in/definition-of-done.md', true],
      ['directives/custom/definition-of-done.md', false],
    ]);
    const builtIn = dod[0]!.entry;
    const file = await readFile(path.join(custom.dir, '.wingfoil', builtIn.path), 'utf8');
    const heading = /^# (.+)$/m.exec(file)![1]!;
    const mine = (await directives(custom, 'developer')).filter((e) => e.frontmatter.id === 'definition-of-done');
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    // Only the custom one counts for "only mine".
    await expect(rowOf(page, 'definition-of-done')).toHaveCount(mine.length);
    await expect(rowOf(page, 'definition-of-done', true)).toHaveCount(0);

    await page.getByRole('radio', { name: 'All', exact: true }).click();
    const inForce = rowOf(page, 'definition-of-done');
    const shadowed = rowOf(page, 'definition-of-done', true);
    await expect(inForce.getByText('Custom', { exact: true })).toBeVisible();
    await expect(inForce.getByText(OVERRIDDEN_LABEL)).toHaveCount(0);
    await expect(shadowed.getByText('Built-in', { exact: true })).toBeVisible();
    await expect(shadowed.getByText(OVERRIDDEN_LABEL, { exact: true })).toBeVisible();
    await expect(shadowed.locator('.role-chip')).toHaveCount(0);
    // Dimmed by a background of its own, not by transparency; its title link stays recognisable.
    const style = (el: HTMLElement | SVGElement) => {
      const s = getComputedStyle(el);
      return { background: s.backgroundColor, opacity: s.opacity };
    };
    const dimmed = await shadowed.evaluate(style);
    expect(dimmed.background).not.toBe((await inForce.evaluate(style)).background);
    expect(dimmed.opacity).toBe('1');
    const link = shadowed.getByRole('link');
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
    await expect(link).toHaveAccessibleDescription(OVERRIDDEN_LABEL);
    expect(await scanThemes(page)).toEqual([]);

    // Its body is still readable, by keyboard. "All" was clicked, so a scripted focus alone does not
    // match `:focus-visible`: the link is left and reached again with Tab.
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await expectFocusVisible(link);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/definition-of-done?overridden=true`);
    const article = page.getByRole('article', { name: builtIn.frontmatter.title, exact: true });
    await expectFirstLoad(article);
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.getByText('Built-in', { exact: true })).toBeVisible();
    await expect(page.getByText(OVERRIDDEN_LABEL, { exact: true })).toBeVisible();
    await expect(page.locator('.role-chip')).toHaveCount(0);
    expect(await scanThemes(page)).toEqual([]);
  });

  test('R-06.3 — Render a directive body', async ({ page, fixtures, consoles }) => {
    // A controlled body within the render budget: the repository's own `wingfoil-cli` grows with every
    // release and would be shown as Source past it (task-088), which the next scenario covers.
    const custom = await fixtures.copy('custom');
    await commitControlledCliDirective(custom);
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    await page.getByRole('link', { name: 'Using the pinned WingFoil CLI' }).click();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/wingfoil-cli`);
    const article = page.getByRole('article', { name: 'Using the pinned WingFoil CLI' });
    await expectFirstLoad(article);
    await expect(page).toHaveTitle('custom · wingfoil-cli — WingFoil UI');
    // Rendered as Markdown: headings, and the table of known behaviours as a table.
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Directive — Using the pinned WingFoil CLI');
    await expect(
      article.getByRole('heading', { level: 2, name: /^Known behaviours \(\d+\.\d+\.\d+\)$/ }),
    ).toBeVisible();
    const table = article.getByRole('table');
    await expect(table.getByRole('columnheader', { name: 'Behaviour', exact: true })).toBeVisible();
    await expect(table.getByRole('cell', { name: 'W-01', exact: true })).toBeVisible();
    await expect(article).not.toContainText('|---');
    // The table scrolls inside its focusable region (keyboard).
    const region = article.getByRole('region', { name: 'Table 1', exact: true });
    await article.focus();
    for (let i = 0; i < 30 && !(await region.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expectFocusVisible(region);
    expect(await scanThemes(page)).toEqual([]);
    await page.getByRole('link', { name: '← Directives' }).click();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives`);
  });

  test('task-088 — A directive above the render budget is shown as source under its notice', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const custom = await fixtures.copy('custom');
    await commitOversizeDirective(custom);
    const c = await consoles.start({ projects: [custom] });
    // The directive is bound to no role: it is listed under "All", not "Only mine".
    await openConsole(page, c, { path: `/p/${c.pids[0]}/directives?show=all` });
    await expectFirstLoad(rows(page).first());
    await page.getByRole('link', { name: OVERSIZE_DIRECTIVE.title }).click();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/${OVERSIZE_DIRECTIVE.id}`);
    // The reason (the body crossed the line limit) and its value, as a status; no rendered article.
    const notice = page.getByRole('status').filter({ hasText: /shown as source/ });
    await expect(notice).toBeVisible({ timeout: COLD_READ_MS });
    await expect(notice).toContainText('2,000 lines');
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(OVERSIZE_DIRECTIVE.title);
    // The body as written, in a focusable region of its own (keyboard).
    const source = page.getByRole('region', { name: OVERSIZE_DIRECTIVE.title });
    await expect(source).toContainText('A line of an oversize body.');
    await notice.focus();
    for (let i = 0; i < 30 && !(await source.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expectFocusVisible(source);
    expect(await scanThemes(page)).toEqual([]);
    // The page still answers: the way back works.
    await page.getByRole('link', { name: '← Directives' }).click();
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives`);
  });

  test('R-06.4 — Show "only mine" empty for a user who is not in the team', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Riley');
    const all = (await viewRows(custom)).map((r) => r.entry);
    const c = await consoles.start({ projects: [custom] });
    await openList(page, c);
    const onlyMine = page.getByRole('radio', { name: 'Only mine' });
    await expect(onlyMine).toBeDisabled();
    await expect(page.getByText('You hold no role in this project', { exact: true })).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: 'Directives to show' })).toHaveAccessibleDescription(
      'You hold no role in this project',
    );
    await expect(page.getByRole('radio', { name: 'All', exact: true })).toBeChecked();
    await expect.poll(() => listed(page)).toEqual(all.map((e) => e.frontmatter.id));
    expect(await scanThemes(page)).toEqual([]);
  });
});
