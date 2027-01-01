// task-137 (red) — the Files page on the real bin (US-R-10: R-10.1…R-10.4, US-R-11: R-11.1, R-11.2;
// spec-014), on copies of the custom fixture. R-10.1 opens `config/settings.yaml`, a file outside the
// governed folders, committed into the copy (N-235); the governed `.wingfoil/memory.yaml` has a test
// of its own: listed, not served, the page says why.
import { mkdir, symlink, appendFile } from 'node:fs/promises';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { scanThemes } from './support/axe.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { commitFile } from './support/events.js';
import { expect, test, type Consoles, type FixtureBuilds } from './support/fixtures.js';

const SETTINGS = 'config/settings.yaml';
const SETTINGS_BODY = ['name: demo', 'retries: 3', 'features:', '  - files', '  - tree', ''].join('\n');
const VISION = 'docs/01_vision/02_product-vision.md';

const filesPath = (c: RunningConsole, file = '') => `/p/${c.pids[0]}/files${file ? `/${file}` : ''}`;

/** The tree item of `name` (its accessible name starts with the file's name). */
const item = (page: Page, name: string) => page.getByRole('treeitem', { name: new RegExp(`^${name}`) });

/** A console on a custom copy with the YAML file committed. */
async function withSettings(fixtures: FixtureBuilds, consoles: Consoles) {
  const custom = await fixtures.copy('custom');
  await commitFile(custom, SETTINGS, SETTINGS_BODY, 'chore: settings of the scenarios');
  const c = await consoles.start({ projects: [custom] });
  return { custom, c };
}

test.use({ prebuild: ['custom'] });

test.describe('US-R-10 — tree and viewer', () => {
  test('R-10.1 — View a YAML file with line numbers and highlighting', async ({ page, fixtures, consoles }) => {
    const { c } = await withSettings(fixtures, consoles);
    await openConsole(page, c, { path: filesPath(c) });
    await page
      .getByRole('tree')
      .getByRole('treeitem', { name: /^config/ })
      .focus();
    await page.keyboard.press('ArrowRight');
    await item(page, 'settings.yaml').click();
    await expect(page).toHaveURL(`${c.origin}${filesPath(c, SETTINGS)}`);
    const viewer = page.getByRole('region', { name: SETTINGS });
    await expect(viewer.getByRole('heading', { name: SETTINGS })).toBeVisible();
    await expect(viewer).toContainText(`${SETTINGS_BODY.length} B`);
    await expect(viewer.locator('[data-line]')).toHaveCount(5);
    await expect(viewer.locator('.hljs-attr').first()).toHaveText('name');
    expect(await scanThemes(page)).toEqual([]);
  });

  test('a governed file is listed, its content is not served and the page says why', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await fixtures.get('custom')] });
    await openConsole(page, c, { path: filesPath(c) });
    const dir = item(page, '.wingfoil');
    await dir.focus();
    await page.keyboard.press('ArrowRight');
    await item(page, 'memory.yaml').click();
    await expect(page.getByText(/governed/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /element page|Directives|Configuration/ }).first()).toBeVisible();
    await expect(page.locator('[data-line]')).toHaveCount(0);
  });

  test('R-10.2 — Mark a file that differs from HEAD', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await commitFile(custom, 'notes.txt', 'A committed line.\n', 'chore: notes of the scenarios');
    await appendFile(path.join(custom.dir, 'notes.txt'), 'An uncommitted line.\n');
    const c = await consoles.start({ projects: [custom] });
    await openConsole(page, c, { path: filesPath(c) });
    await expect(item(page, 'notes.txt')).toContainText('modified');
    await item(page, 'notes.txt').click();
    await expect(page.getByRole('region', { name: 'notes.txt' })).toContainText('An uncommitted line.');
  });

  test('R-10.3 — Toggle a Markdown file between preview and source', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('custom')] });
    await openConsole(page, c, { path: filesPath(c, VISION) });
    const preview = page.getByRole('button', { name: 'Preview', exact: true });
    const source = page.getByRole('button', { name: 'Source', exact: true });
    await expect(preview).toHaveAttribute('aria-pressed', 'true');
    await source.click();
    await expect(source).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/view=source/);
    await expect(page.locator('[data-line]').first()).toBeVisible();
  });

  test('R-10.4 — Show the editing actions as coming', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('custom')] });
    await openConsole(page, c, { path: filesPath(c, 'README.md') });
    for (const name of ['New', 'Edit', 'Delete']) {
      const button = page.getByRole('button', { name: new RegExp(`^${name}`) });
      await expect(button).toBeDisabled();
      await expect(button).toContainText('Coming after v1.0');
    }
  });
});

test.describe('US-R-11 — confinement', () => {
  test('R-11.1 — Refuse a path that climbs out of the repository', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await fixtures.get('custom')] });
    await openConsole(page, c, { path: filesPath(c) });
    const response = await page.request.get(
      `${c.origin}/api/p/${c.pids[0]}/files/content?path=${encodeURIComponent('../../etc/hosts')}`,
    );
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain('localhost');
  });

  test('R-11.2 — Refuse a symlink that escapes the repository', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    await mkdir(path.join(custom.dir, 'notes'), { recursive: true });
    await symlink('/etc/hosts', path.join(custom.dir, 'notes', 'hosts'));
    const c = await consoles.start({ projects: [custom] });
    await openConsole(page, c, { path: filesPath(c) });
    await item(page, 'notes').focus();
    await page.keyboard.press('ArrowRight');
    await item(page, 'hosts').click();
    await expect(page.getByText('Not shown: the link points outside the repository')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('localhost');
  });
});
