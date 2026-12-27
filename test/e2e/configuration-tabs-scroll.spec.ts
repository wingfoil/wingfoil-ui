// task-119 (bug-063) — the Configuration tab row has no vertical overflow, so no scrollbar shows
// beside it (AC-1), at a wide window and at 400 px, where the tabs stay reachable. The row is
// `.settings-tabs`; `scrollHeight` above `clientHeight` is the overflow that shows the scrollbar.
import { scanThemes } from './support/axe.js';
import { openConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';

test.use({ prebuild: ['kanban'] });

for (const width of [1280, 400]) {
  test(`AC-1 — the Configuration tab row has no vertical overflow at ${width} px`, async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('kanban')] });
    await page.setViewportSize({ width, height: 800 });
    await openConsole(page, c, { path: `/p/${c.pids[0]}/configuration/taxonomy` });
    const tabs = page.getByRole('navigation', { name: 'Configuration sections' });
    await expect(tabs.getByRole('link')).toHaveText(['UI settings', 'Taxonomy', 'Progress', 'Identity']);
    const overflow = await tabs.evaluate((el) => ({
      vertical: el.scrollHeight - el.clientHeight,
      overflowY: getComputedStyle(el).overflowY,
    }));
    expect(
      overflow.vertical,
      `scrollHeight - clientHeight of the tab row (overflow-y ${overflow.overflowY})`,
    ).toBeLessThanOrEqual(0);
    // The tabs stay reachable: the last one takes focus and is scrolled into view.
    const last = tabs.getByRole('link', { name: 'Progress' });
    await last.focus();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    expect(await scanThemes(page)).toEqual([]);
  });
}
