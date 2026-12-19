// task-108 review F-2: ux-reference §4.8, D108-2 requires an ellipsis when linked chips
// overflow their single line. The narrow-width test in traceability.spec.ts covers the
// height and keyboard access, but does not check the visible continuation cue.
import { setFrontmatterValue, usePresetUiConfig } from '../harness/fixtures/index.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';

test.use({ prebuild: ['custom'] });

test('D108-2 — overflowing linked chips show an ellipsis', async ({ page, fixtures, consoles }, testInfo) => {
  const fx = await fixtures.copy('custom');
  await actAs(fx, 'Casey');
  await usePresetUiConfig(fx);
  for (const id of ['task-004-themes', 'adr-001-local-server', 'dl-001-initialise-wingfoil-before-inception']) {
    await setFrontmatterValue(fx, id, 'ref', 'US-M-01');
  }
  const c = await consoles.start({ projects: [fx] });
  await page.setViewportSize({ width: 400, height: 800 });
  await openConsole(page, c, { path: `/p/${c.pids[0]}/traceability?scope=project` });
  const row = page.getByRole('table', { name: 'References' }).locator('tr[data-ref="US-M-01"]');
  await expect(row).toBeVisible({ timeout: COLD_READ_MS });
  const cell = row.locator('td').nth(1);
  await expect(cell.getByRole('link')).toHaveCount(5);
  // Bring the linked column into the narrow viewport before capturing its visible content.
  await cell.scrollIntoViewIfNeeded();
  const cue = await cell.evaluate((td) => {
    const line = td.querySelector('.trace-chips')!;
    const ellipsis = /\u2026|\.{3}/;
    // Accept a text marker, a generated-content marker, or CSS ellipsis in a block line.
    // text-overflow on a flex/grid container does not mark its overflowing flex/grid items.
    const marked = [td, ...td.querySelectorAll('*')].some((el) => {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const text = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && ellipsis.test(n.textContent ?? ''));
      const generated = ['::before', '::after'].some((pseudo) => ellipsis.test(getComputedStyle(el, pseudo).content));
      const blockEllipsis =
        style.textOverflow === 'ellipsis' &&
        !['flex', 'inline-flex', 'grid', 'inline-grid'].includes(style.display) &&
        el.scrollWidth > el.clientWidth;
      return text || generated || blockEllipsis;
    });
    return { overflow: line.scrollWidth - line.clientWidth, marked };
  });
  expect(cue.overflow, 'the fixture must overflow the linked-elements cell').toBeGreaterThan(0);
  await testInfo.attach('linked-chip-overflow', { body: await cell.screenshot(), contentType: 'image/png' });
  expect(cue.marked, 'clipped linked chips need the ellipsis specified by D108-2').toBe(true);
});
