// task-135 review R135-1 — supplemental to command-palette.spec.ts (the red file stays untouched):
// in a list that overflows its viewport the highlighted option stays visible while the keys move it,
// ArrowDown through the end wraps to the first and ArrowUp from the first wraps to the last, and the
// focus stays on the input (spec-016 §6, AC-2).
import type { Locator, Page } from '@playwright/test';
import { expectFirstLoad } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';

test.use({ prebuild: ['kanban'] });

const palette = (page: Page) => page.getByRole('dialog', { name: 'Command palette' });
const input = (page: Page) => palette(page).getByRole('combobox');

/** Whether `option` lies entirely inside the listbox's visible box. */
async function isInView(page: Page, option: Locator): Promise<boolean> {
  const list = await palette(page).getByRole('listbox').boundingBox();
  const box = await option.boundingBox();
  if (list === null || box === null) return false;
  return box.y >= list.y - 1 && box.y + box.height <= list.y + list.height + 1;
}

test.describe('US-S-20 — the active option stays visible (AC-2)', () => {
  test('the arrow keys keep the highlight in view in an overflowing list, wrapping both ways', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await page.setViewportSize({ width: 900, height: 360 });
    await openConsole(page, c, { path: `/p/${c.pids[0]!}/memory` });
    await expectFirstLoad(page.getByRole('heading', { level: 1, name: 'Memory' }));
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();

    // The list is a live snapshot: pages are listed at once, the index adds the pending actions when it
    // arrives (R135-5). Capture the count, overflow and selection only once the index has loaded (the
    // loading note gone, no error alert) and the result count has been announced for that settled list.
    await expect(palette(page).getByText('Loading elements…')).toBeHidden();
    await expect(palette(page).getByRole('alert')).toHaveCount(0);
    const options = palette(page).getByRole('option');
    // The announcement trails the list by 200 ms: it is current once it names the rendered options.
    await expect
      .poll(async () => {
        const text = (await palette(page).locator('[aria-live="polite"]').textContent()) ?? '';
        const announced = /^(\d+) results?$/.exec(text.trim());
        return announced === null ? -1 : Math.min(Number(announced[1]), 50) - (await options.count());
      })
      .toBe(0);
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    const count = await options.count();
    const list = palette(page).getByRole('listbox');
    const overflows = await list.evaluate((el) => el.scrollHeight > el.clientHeight);
    expect(overflows).toBe(true);
    const active = (): Promise<string | null> => input(page).getAttribute('aria-activedescendant');

    // Down through the whole list: every step the highlighted option is in view, the input keeps the focus.
    for (let i = 1; i < count; i++) {
      await page.keyboard.press('ArrowDown');
      const option = page.locator(`[id="${(await active())!}"]`);
      await expect(option).toHaveAttribute('aria-selected', 'true');
      await expect.poll(() => isInView(page, option)).toBe(true);
      await expect(input(page)).toBeFocused();
    }
    // Past the last: back to the first, scrolled to the top.
    await page.keyboard.press('ArrowDown');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => isInView(page, options.first())).toBe(true);

    // Up from the first: the last, scrolled to the bottom.
    await page.keyboard.press('ArrowUp');
    await expect(options.last()).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => isInView(page, options.last())).toBe(true);
    await expect(input(page)).toBeFocused();
  });
});
