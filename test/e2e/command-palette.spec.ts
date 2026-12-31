// task-135 — the ⌘K command palette on the real bin (US-S-20: S-20.1 … S-20.5), on the built kanban
// and custom fixtures; spec-016 §4–§6. Red first: the palette does not exist yet.
// S-20.3 names Timeline, whose route is task-139's: until it exists the scenario is run against a
// view that does, Traceability (spec-016 §9); the Timeline run is the Wave 2 gate task-143's.
import type { Page } from '@playwright/test';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { elementView, openElementPage, sidePanel } from './support/element.js';
import { expect, test } from './support/fixtures.js';

test.use({ prebuild: ['kanban', 'custom'] });

const palette = (page: Page) => page.getByRole('dialog', { name: 'Command palette' });
const input = (page: Page) => palette(page).getByRole('combobox');

test.describe('US-S-20 — command palette', () => {
  test('S-20.1 — Open an element by its id', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();
    await input(page).fill('task-003');
    await page.keyboard.press('Enter');
    await expect(palette(page)).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`/p/${c.pids[0]!}/e/task-003-logout`), { timeout: COLD_READ_MS });
    await expect(elementView(page).getByRole('heading', { level: 1 })).toBeVisible({ timeout: COLD_READ_MS });
  });

  test('S-20.2 — Switch project from the palette', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/directives` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Directives' }));
    await page.keyboard.press('Control+K');
    await input(page).fill('custom');
    const option = palette(page).getByRole('option', { name: 'Switch to custom' });
    await expect(option).toBeVisible({ timeout: COLD_READ_MS });
    // Select it with the arrow keys: it is the highlight when the keys have moved onto it.
    for (let i = 0; i < 5; i++) {
      if ((await input(page).getAttribute('aria-activedescendant')) === (await option.getAttribute('id'))) break;
      await page.keyboard.press('ArrowDown');
    }
    await expect(input(page)).toHaveAttribute('aria-activedescendant', (await option.getAttribute('id'))!);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/p/${c.pids[1]!}/directives`), { timeout: COLD_READ_MS });
    await expect(page.getByRole('button', { name: 'Projects: custom' })).toBeVisible({ timeout: COLD_READ_MS });
  });

  test('S-20.3 — Navigate to a screen', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await input(page).fill('traceability');
    await expect(palette(page).getByRole('option').first()).toHaveAccessibleName(/Traceability/);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Traceability' })).toBeVisible({ timeout: COLD_READ_MS });
    await expect(page).toHaveURL(new RegExp(`/p/${c.pids[0]!}/traceability`));
  });

  test('S-20.4 — Say when nothing matches', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await input(page).fill('zzz-no-such-thing');
    await expect(palette(page).getByText('No match')).toBeVisible({ timeout: COLD_READ_MS });
    await expect(palette(page).getByRole('option')).toHaveCount(0);
  });

  test('S-20.5 — Close the palette with Escape', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    const opener = page.getByRole('banner').getByRole('button', { name: /^Search/ });
    await opener.focus();
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(palette(page)).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
});

test.describe('US-S-20 — the palette as a dialog (AC-2, AC-3)', () => {
  test('a click outside does not close it; Close does, and the focus returns to the opener', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    const opener = page.getByRole('banner').getByRole('button', { name: /^Search/ });
    await expect(opener).toHaveAttribute('aria-keyshortcuts', /^(Control|Meta)\+K$/);
    await opener.click();
    await expect(palette(page)).toBeVisible();
    await page.mouse.click(2, 2);
    await expect(palette(page)).toBeVisible();
    await palette(page).getByRole('button', { name: 'Close' }).click();
    await expect(palette(page)).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('the shortcut closes it from its own input; Tab stays inside the dialog', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await expect(input(page)).toBeFocused();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
    }
    await input(page).focus();
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toHaveCount(0);
  });

  test('Escape closes the palette over an open element panel and leaves the panel', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/today?panel=task-001-login-form` });
    await expect(sidePanel(page)).toBeVisible({ timeout: COLD_READ_MS });
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(palette(page)).toHaveCount(0);
    await expect(sidePanel(page)).toBeVisible();
  });

  test('the shortcut is not offered on the home page', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openConsole(page, c);
    await expect(page.getByRole('button', { name: 'Projects', exact: true })).toBeVisible({ timeout: COLD_READ_MS });
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toHaveCount(0);
    await expect(page.getByRole('banner').getByRole('button', { name: /^Search/ })).toHaveCount(0);
  });

  test('the disabled ingestion entry does nothing on Enter', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await input(page).fill('ingestion');
    const entry = palette(page).getByRole('option', { name: /Start an ingestion/ });
    await expect(entry).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await expect(palette(page)).toBeVisible();
  });

  test('0 serious or critical axe violations with the palette open, in both themes', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban'), await fixtures.get('custom')] });
    await openElementPage(page, c, 'task-003-logout');
    await page.keyboard.press('Control+K');
    await input(page).fill('task');
    await expect(palette(page).getByRole('option').first()).toBeVisible({ timeout: COLD_READ_MS });
    expect(await scanThemes(page)).toEqual([]);
  });
});
