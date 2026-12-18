// task-118 (bug-062, US-G-03 G-03.1, AC-2, AC-3) — the document dialog opened from the side panel
// gives the focus back to its **Open document** trigger: Escape closes the dialog only (R2), the
// panel and its address (`?panel=<full id>`) remain and the focus is on the trigger; the keyboard
// paths are those of the panel and the dialog; no serious or critical axe violation with the
// document open and closed, in both themes. Runs on Chromium, Firefox and WebKit. The scenario is
// scenario-local, on a kanban copy where the user is Morgan.
import type { Page } from '@playwright/test';
import type { Fixture } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { documentDialog, sidePanel } from './support/element.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { expectFocusVisible } from './support/keyboard.js';

test.use({ prebuild: ['kanban'] });

const ID = 'task-001-login-form';

/** A kanban copy where the user is Morgan. */
async function morgan(fixtures: { copy(kind: 'kanban'): Promise<Fixture> }): Promise<Fixture> {
  const fx = await fixtures.copy('kanban');
  await actAs(fx, 'Morgan');
  return fx;
}

/** The address's search parameters, as a sorted list of `key=value`. */
function params(page: Page): string[] {
  return [...new URL(page.url()).searchParams.entries()].map(([k, v]) => `${k}=${v}`).sort();
}

test.describe('US-G-03 — the document dialog opened from the side panel (task-118, bug-062)', () => {
  test('AC-2, AC-3 — Escape closes the dialog only and the focus returns to Open document', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await morgan(fixtures)], settings: { autoFetch: false } });
    await openConsole(page, c, { path: `/p/${c.pids[0]}/today?panel=${ID}` });
    const panel = sidePanel(page);
    await expectFirstLoad(panel.locator('.type-tag'));
    const trigger = panel.getByRole('button', { name: 'Open document' });
    await expect(trigger).toBeVisible({ timeout: COLD_READ_MS });

    // The panel with the document closed: no serious or critical violation, both themes.
    expect(await scanThemes(page)).toEqual([]);

    // Keyboard: the trigger takes the focus by Tab order or focus, Enter opens the dialog.
    await trigger.focus();
    await expectFocusVisible(trigger);
    await page.keyboard.press('Enter');
    const dialog = documentDialog(page);
    await expect(dialog).toBeVisible({ timeout: COLD_READ_MS });
    await expect(dialog.locator('.element-document-body')).toBeVisible({ timeout: COLD_READ_MS });

    // The panel with the document open: the dialog's own scan, both themes.
    expect(await scanThemes(page)).toEqual([]);

    // Escape closes the dialog only (R2): the panel and the address remain, the focus is on the opener.
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(panel).toBeVisible();
    expect(params(page)).toEqual([`panel=${ID}`]);
    await expect(trigger).toBeFocused();
    await expectFocusVisible(trigger);

    // The restored focus stays: nothing takes it back a moment later (the panel's heading frame).
    await page.waitForTimeout(500);
    await expect(trigger).toBeFocused();
    expect(await scanThemes(page)).toEqual([]);

    // A second Escape closes the panel and removes its parameter.
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    expect(params(page)).toEqual([]);
  });
});
