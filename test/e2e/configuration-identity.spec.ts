// task-129 — Configuration › Identity on the real bin (US-S-12 S-12.4, US-S-13 S-13.4; AC-1,
// AC-3). The scenarios are written in `s/identity.feature` by task-132 (N-155); until then the
// tests carry their ids (design Finding 2). Each test has its own console and a kanban copy where
// the user is Morgan (approver, tech-lead) or Riley (not in the team).
import type { Page } from '@playwright/test';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';

test.use({ prebuild: ['kanban'] });

async function openIdentity(page: Page, c: RunningConsole): Promise<void> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/configuration/identity` });
  await expect(page.getByRole('heading', { level: 2, name: 'Identity' })).toBeVisible({ timeout: COLD_READ_MS });
}

test('S-12.4 — Show the git email, its source, the member and the roles', async ({ page, fixtures, consoles }) => {
  const kanban = await fixtures.copy('kanban');
  await actAs(kanban, 'Morgan');
  const c = await consoles.start({ projects: [kanban] });
  await openIdentity(page, c);
  const main = page.locator('#main');
  await expect(main.getByText('morgan@example.test', { exact: true })).toBeVisible({ timeout: COLD_READ_MS });
  await expect(main.getByText('Repository git configuration', { exact: true })).toBeVisible();
  await expect(main.getByText('Morgan', { exact: true })).toBeVisible();
  const roles = page.getByRole('list', { name: 'Roles' });
  await expect(roles.getByRole('listitem')).toHaveText(['approver', 'tech-lead']);
  expect(await scanThemes(page)).toEqual([]);
});

test('S-13.4 — Show the effect of an email not in the team and link to How to join', async ({
  page,
  fixtures,
  consoles,
}) => {
  const kanban = await fixtures.copy('kanban');
  await actAs(kanban, 'Riley');
  const c = await consoles.start({ projects: [kanban] });
  await openIdentity(page, c);
  const main = page.locator('#main');
  await expect(main.getByText('riley@example.test', { exact: true })).toBeVisible({ timeout: COLD_READ_MS });
  await expect(main.getByText('Not in the team', { exact: true })).toBeVisible();
  await expect(main.getByText(/read-only/i).first()).toBeVisible();
  await page.getByRole('button', { name: 'How to join this project' }).click();
  await expect(page.getByRole('dialog', { name: 'How to join this project' })).toBeVisible();
  expect(await scanThemes(page)).toEqual([]);
});
