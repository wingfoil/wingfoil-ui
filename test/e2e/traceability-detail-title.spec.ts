// task-108 review F-1: the collapsed row truncates its title, but its own inline detail must
// show the full text (R-01.10, AC-2; ux-reference §4.8, D108-1). This exercises the reference
// heading, separately from the linked-element list covered by traceability.spec.ts.
import { setFrontmatterValue, usePresetUiConfig } from '../harness/fixtures/index.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';

test.use({ prebuild: ['custom'] });

test('R-01.10 / AC-2 — the element-reference detail shows its full long title', async ({
  page,
  fixtures,
  consoles,
}) => {
  const title = 'Memory list '.padEnd(300, 'abcdefghi ');
  const fx = await fixtures.copy('custom');
  await actAs(fx, 'Casey');
  await usePresetUiConfig(fx);
  await setFrontmatterValue(fx, 'task-002-memory-list', 'title', title);
  await setFrontmatterValue(fx, 'task-001-cli-adapter', 'related', 'task-002-memory-list');
  const c = await consoles.start({ projects: [fx] });
  await openConsole(page, c, { path: `/p/${c.pids[0]}/traceability` });
  const row = page.getByRole('table', { name: 'References' }).locator('tr[data-ref="task-002-memory-list"]');
  await expect(row).toBeVisible({ timeout: COLD_READ_MS });
  await row.getByRole('button', { name: 'Details of task-002-memory-list' }).click();
  const detailTitle = page.locator('.trace-detail-head .trace-ref-title');
  await expect(detailTitle).toHaveText(title);
  // The text must fit its visible box, including when it needs multiple lines. DOM text alone
  // also passes for a title hidden behind an ellipsis, so measure the rendered overflow.
  const overflow = await detailTitle.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow, 'the full reference title must be readable in its inline detail').toBeLessThanOrEqual(0);
});
