// task-018 — the element on the real bin (US-G-01: G-01.1…G-01.4), on the built kanban and custom
// fixtures; since task-062 the address opens the element page in the main region (spec-011 §2).
// Short ids, candidates and long ids: `element-page.spec.ts`. The panel is read-only: the identity of a scenario ("I am Morgan")
// changes nothing it shows, so the fixtures' own identity (Alex) is used.
import type { Locator, Page } from '@playwright/test';
import type { DirectiveEntry, MemoryHistory } from '@wingfoil-ui/contracts';
import { usePresetUiConfig, type Fixture } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad } from './support/cold-read.js';
import { openElementPage } from './support/element.js';
import type { RunningConsole } from './support/console.js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cli, commitFile } from './support/events.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { expectFocusVisible } from './support/keyboard.js';

// The fixtures of this spec, built before its first test (shared support, bug-004).
test.use({ prebuild: ['kanban', 'custom'] });

/** Open the element page of `eid` by its URL. */
function openPanel(page: Page, c: RunningConsole, eid: string) {
  return openElementPage(page, c, eid);
}

/** The chip of `state` in the panel's state machine (found by the name it shows). */
function chip(page: Page, state: string) {
  return page
    .getByRole('list', { name: 'State machine' })
    .getByRole('listitem')
    .filter({ has: page.locator('[aria-hidden="true"]', { hasText: new RegExp(`^${state}$`) }) });
}

/** Assert the chip of `state`: its position (data), what it shows, what assistive technology reads. */
async function expectChip(page: Page, state: string, position: 'past' | 'current' | 'future'): Promise<void> {
  const c = chip(page, state);
  await expect(c).toHaveAttribute('data-position', position);
  await expect(c.locator('.visually-hidden')).toHaveText(`${state}, ${position} state`);
  if (position === 'current') await expect(c).toHaveAttribute('aria-current', 'step');
  else await expect(c).not.toHaveAttribute('aria-current');
}

test.describe('US-G-01 — element panel', () => {
  test('G-01.1 — Show an element with its state machine and history', async ({ page, fixtures, consoles }) => {
    const kanban = await fixtures.get('kanban');
    const c = await consoles.start({ projects: [kanban] });
    const panel = await openPanel(page, c, 'task-001-login-form');
    await expect(panel).toHaveAccessibleName('Login form');
    await expect(panel.getByText('task', { exact: true })).toBeVisible();
    await expect(panel.getByText('task-001-login-form', { exact: true })).toBeVisible();
    await expect(panel.getByRole('heading', { level: 1, name: 'Login form' })).toBeVisible();
    await expectChip(page, 'draft', 'past');
    await expectChip(page, 'pending', 'current');
    await expectChip(page, 'approved', 'future');
    // The current chip takes the descriptor's tone (data): kanban `pending` is a gate → human.
    await expect(chip(page, 'pending')).toHaveClass(/\btone-human\b/);
    // The history line of the submit: who, its commit hash and its date as the CLI reports them.
    const history = JSON.parse(
      await cli(kanban, ['--format', 'json', 'memory', 'history', 'task-001-login-form']),
    ) as MemoryHistory;
    const submit = history.entries.find((e) => e.operation === 'submit')!;
    const date = await page.evaluate(
      (ts) => new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts)),
      submit.timestamp,
    );
    const line = panel.getByRole('listitem').filter({ hasText: 'submitted by Jordan' });
    await expect(line).toBeVisible();
    await expect(line).toContainText(submit.sha.slice(0, 7));
    await expect(line).toContainText(date);
    await expect(line.getByTitle(submit.sha)).toBeVisible();
    // Keyboard: the heading has the focus; Close, before it in the page's header, is reachable with a
    // visible focus (Shift+Tab); Escape closes.
    const close = panel.getByRole('button', { name: 'Close' });
    await expect(panel.getByRole('heading', { level: 1 })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expectFocusVisible(close);
    expect(await scanThemes(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    // Opened from its URL: Close goes to the project's Memory list (spec-011 §2; was Today, W3-22).
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/memory`);
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('G-01.2 — Show the rejection banner after a reject', async ({ page, fixtures, consoles }) => {
    // The built kanban fixture has `task-002-password-reset` rejected by Morgan with this reason.
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    const panel = await openPanel(page, c, 'task-002-password-reset');
    await expect(panel.getByText('Rejected by Morgan: Missing acceptance criteria', { exact: true })).toBeVisible();
    await expectChip(page, 'draft', 'current');
    await expectChip(page, 'pending', 'future');
    await expect(panel.getByRole('listitem').filter({ hasText: 'rejected by Morgan' })).toContainText(
      '“Missing acceptance criteria”',
    );
    expect(await scanThemes(page)).toEqual([]);
  });

  test('G-01.3 — Flag a missing required field', async ({ page, fixtures, consoles }) => {
    // The built custom fixture has `adr-001-local-server` committed as a draft with an empty `sard_ref`.
    const c = await consoles.start({ projects: [await fixtures.get('custom')] });
    const panel = await openPanel(page, c, 'adr-001-local-server');
    const summary = panel.getByRole('region', { name: 'Summary' });
    await expect(summary.getByText('sard_ref — required field, missing', { exact: true })).toBeVisible();
    await expectChip(page, 'draft', 'current');
    expect(await scanThemes(page)).toEqual([]);
  });

  test('G-01.4 — Open an element page from its URL', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openPanel(page, c, 'task-001-login-form');
    const copied = page.url();
    expect(copied).toBe(`${c.origin}/p/${c.pids[0]}/e/task-001-login-form`);
    // A new tab of the same browser session: the session cookie, no token in the URL.
    const tab = await page.context().newPage();
    try {
      await tab.goto(copied);
      const panel = tab.getByRole('region', { name: 'Login form', exact: true });
      await expectFirstLoad(panel.locator('.type-tag'));
      await expect(panel.getByText('task-001-login-form', { exact: true })).toBeVisible();
      await expect(tab).toHaveTitle(/· task-001-login-form — WingFoil UI$/);
    } finally {
      await tab.close();
    }
  });
});

// task-111 — the UI categories and the missing required reference of the element shown (US-G-01
// G-01.9, G-01.10; D111-4, D111-5): copies of the custom fixture with the sw-life-cycle preset.
test.describe('US-G-01 — UI categories in the element panel', () => {
  /** A copy of the custom fixture as Casey with the sw-life-cycle preset. */
  async function presetCopy(fixtures: { copy(kind: 'custom'): Promise<Fixture> }): Promise<Fixture> {
    const fx = await fixtures.copy('custom');
    await actAs(fx, 'Casey');
    await usePresetUiConfig(fx);
    return fx;
  }

  /** The category tag of `scope`: the element holding the hidden prefix "UI category:" and the code. */
  const categoryTags = (scope: Locator) => scope.getByText('UI category:', { exact: true }).locator('..');

  const references = (panel: Locator) => panel.getByRole('region', { name: 'References', exact: true });

  test('G-01.9 — Show the UI category of the element and of each reference', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await presetCopy(fixtures)] });
    const panel = await openPanel(page, c, 'task-002');
    // The header: the category of the type "task", after the type tag.
    const header = panel.locator('.drawer-topline');
    await expect(categoryTags(header)).toHaveText(/^UI category:\s*work$/);
    await expect(header.locator('.type-tag').first()).toHaveText('task');
    // The reference of the element, with its category beside the value (not inside it).
    const row = references(panel)
      .locator('.field-row')
      .filter({ has: page.locator('.field-value', { hasText: /^US-M-01$/ }) });
    await expect(row).toHaveCount(1);
    await expect(row.locator('.field-value')).toHaveText('US-M-01');
    await expect(categoryTags(row)).toHaveText(/^UI category:\s*requirement$/);
    // Only a reference has a category: `release: v0.1` and `sprint` have none.
    await expect(categoryTags(references(panel))).toHaveCount(1);
    expect(await scanThemes(page)).toEqual([]);
    // As on Traceability.
    await page.goto(`${c.origin}/p/${c.pids[0]}/traceability`);
    await expect(
      page.getByRole('table', { name: 'References' }).locator('tr[data-ref="US-M-01"] .type-tag'),
    ).toHaveText('requirement', { timeout: COLD_READ_MS });
  });

  test('G-01.10 — Warn of a missing required reference in the panel', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await presetCopy(fixtures)] });
    const panel = await openPanel(page, c, 'task-004-themes');
    const warning = references(panel).locator('p').filter({ hasText: 'Missing required references: requirement' });
    await expect(warning).toBeVisible();
    // Text with a decorative icon, in reading order, not an alert (AC-3).
    await expect(warning.locator('[aria-hidden="true"]')).toHaveCount(1);
    await expect(panel.getByRole('alert')).toHaveCount(0);
    expect(await scanThemes(page)).toEqual([]);
    // "task-002" references a requirement: no warning, once its categories are shown.
    await page.goto(`${c.origin}/p/${c.pids[0]}/e/task-002-memory-list`);
    await expect(panel.getByText('task-002-memory-list', { exact: true })).toBeVisible({ timeout: COLD_READ_MS });
    await expect(categoryTags(references(panel))).toHaveText(/requirement/);
    await expect(panel.getByText(/Missing required references/)).toHaveCount(0);
  });
});

test.describe('element page layout', () => {
  test('a long unbroken value wraps inside the page: no horizontal scroll', async ({ page, fixtures, consoles }) => {
    const kanban = await fixtures.copy('kanban');
    const file = 'docs/memory/task/task-004-session-timeout.md';
    const long = 'X'.repeat(300);
    const text = await readFile(path.join(kanban.dir, file), 'utf8');
    await commitFile(kanban, file, text.replace('\n---\n', `\nref: "${long}"\n---\n\n${long}\n`), 'docs: long values');
    const c = await consoles.start({ projects: [kanban] });
    const panel = await openPanel(page, c, 'task-004-session-timeout');
    await expect(panel.getByText(long).first()).toBeVisible();
    // Neither the page nor its body scrolls sideways.
    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(overflow.scroll).toBeLessThanOrEqual(overflow.client);
    const body = await page
      .locator('.element-page-body')
      .evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(body.scroll).toBeLessThanOrEqual(body.client);
  });
});

// task-019 — the panel's Directives section (US-G-02): the directives of the user's role view
// (W3-38), each opening the Directives view.
test.describe('US-G-02 — directives in the element panel', () => {
  /** The ids listed by the Directives section of the open panel. */
  const directiveIds = (page: Page) =>
    page
      .locator('[data-element-view]')
      .getByRole('region', { name: 'Directives', exact: true })
      .locator('.directive-link-item .field-value');

  test("G-02.1 — Show the directives that apply to the element's roles", async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await actAs(custom, 'Sam');
    const reviewer = (
      JSON.parse(await cli(custom, ['--format', 'json', 'directives', 'list', '--role', 'reviewer'])) as {
        entries: DirectiveEntry[];
      }
    ).entries.map((e) => e.frontmatter.id);
    const c = await consoles.start({ projects: [custom] });
    const panel = await openPanel(page, c, 'task-001-cli-adapter');
    const section = panel.getByRole('region', { name: 'Directives', exact: true });
    await expect(directiveIds(page).first()).toBeVisible();
    const ids = await directiveIds(page).allTextContents();
    // The directives bound to "reviewer" (and the global ones): exactly `directives list --role reviewer`.
    expect(new Set(ids)).toEqual(new Set(reviewer));
    for (const id of ['accessibility', 'ux-consistency', 'claim-evidence', 'wingfoil-cli']) expect(ids).toContain(id);
    // Each one links to its page in the Directives view.
    const first = section.getByRole('link').first();
    await expect(first).toHaveAttribute('href', `/p/${c.pids[0]}/directives/${ids[0]}`);
    expect(await scanThemes(page)).toEqual([]);
  });

  test('G-02.2 — Open a directive from the panel', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    const panel = await openPanel(page, c, 'task-001-login-form');
    const link = panel.getByRole('region', { name: 'Directives', exact: true }).getByRole('link').first();
    await expect(link).toBeVisible();
    const title = (await link.textContent()) ?? '';
    const id = (await directiveIds(page).first().textContent()) ?? '';
    await link.focus();
    await expectFocusVisible(link);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${c.origin}/p/${c.pids[0]}/directives/${id}`);
    await expect(page.locator('[data-element-view]')).toHaveCount(0);
    // The Directives view on that directive, with its body rendered.
    const article = page.getByRole('article', { name: title });
    await expectFirstLoad(article);
    await expect(article.getByRole('heading').first()).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Project views' }).getByRole('link', { name: 'Directives' }),
    ).toHaveAttribute('aria-current', 'page');
  });
});
