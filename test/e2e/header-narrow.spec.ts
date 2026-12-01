// task-086 (bug-044) — the header's current user at a narrow width: at 400 px the page must not
// scroll sideways, the long name is truncated with its full text as `title`, and the header has no
// serious or critical axe violation, in both themes. The user is not in the team, so the header
// shows the git email (long here) and the badge — the widest variant of the block.
import type { Page } from '@playwright/test';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { git } from '../harness/run.js';

test.use({ prebuild: ['kanban', 'custom'] });

const LONG_EMAIL = `${'a-very-long-user-name-'.repeat(4)}@example.org`;

/** The page's horizontal overflow, in px (0 when it does not scroll sideways). */
const overflow = (page: Page): Promise<number> =>
  page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));

test.describe('bug-044 — header user name at 400 px', () => {
  test('H-086.1 — No sideways scroll, name truncated with its full text as title, no axe violation', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const kanban = await fixtures.copy('kanban');
    await git(kanban.dir, ['config', 'user.email', LONG_EMAIL], kanban.env);
    const c = await consoles.start({ projects: [kanban] });
    const pid = c.pids[0]!;
    await page.setViewportSize({ width: 400, height: 800 });
    const paths = [
      `/p/${pid}/today`,
      `/p/${pid}/memory`,
      `/p/${pid}/e/task-001`,
      `/p/${pid}/configuration/ui-settings`,
    ];
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      for (const path of paths) {
        await openConsole(page, c, { path });
        const name = page.getByRole('banner').locator('.current-user-name');
        await expect(name).toBeAttached({ timeout: COLD_READ_MS });
        expect.soft(await overflow(page), `${theme} ${path}: sideways scroll`).toBe(0);
        expect
          .soft(await name.evaluate((el) => el.scrollWidth > el.clientWidth), `${theme} ${path}: the name is truncated`)
          .toBe(true);
        await expect.soft(name, `${theme} ${path}`).toHaveAttribute('title', LONG_EMAIL, { timeout: 2_000 });
      }
    }
    expect(await scanThemes(page)).toEqual([]);
  });

  test('H-086.2 — A team member with a role does not make the page scroll sideways', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const kanban = await fixtures.copy('kanban');
    await actAs(kanban, 'Morgan');
    const c = await consoles.start({ projects: [kanban] });
    const pid = c.pids[0]!;
    await page.setViewportSize({ width: 400, height: 800 });
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      for (const path of [`/p/${pid}/today`, `/p/${pid}/memory`, `/p/${pid}/e/task-001`]) {
        await openConsole(page, c, { path });
        await expect(page.getByRole('banner').locator('.current-user-name')).toBeAttached({ timeout: COLD_READ_MS });
        expect.soft(await overflow(page), `${theme} ${path}: sideways scroll`).toBe(0);
      }
    }
  });
});
