// task-144 AC-2 and AC-3 — characterization of the element top line (`.drawer-topline`, shared by the
// element page and the side panel; ux-reference §4.2): at 1360 px the page's top line is one row with
// and without the branch chip; the side panel's (no chip) is one row at 400 and 1360 px; the DOM order
// of the line is the same at both widths (so is the keyboard order); and 0 serious or critical axe
// violations on the page and the panel at both widths in both themes. These pass before and after the
// change; the red scenario of AC-1 is in `worktrees.spec.ts`. The approver's inspection of both widths,
// light and dark, is made at the review (AC-3).
import type { Locator, Page } from '@playwright/test';
import { addWorktree, gitHasWorktrees, setRemoteHead, type Fixture } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad, expectLoaded } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { elementView, sidePanel } from './support/element.js';
import { expect, test } from './support/fixtures.js';

test.use({ prebuild: ['kanban'] });

const LOGIN = 'task-001-login-form';
const WIDTHS = [400, 1360] as const;

test.beforeAll(async ({ fixtures }) => {
  const kanban = await fixtures.get('kanban');
  test.skip(!(await gitHasWorktrees(kanban.env)), 'worktrees need git 2.36 or later (spec-013 §2)');
});

async function withWorktree(fixtures: { copy(kind: 'kanban'): Promise<Fixture> }): Promise<Fixture> {
  const fx = await fixtures.copy('kanban');
  await setRemoteHead(fx);
  await addWorktree(fx, 'a', 'feature-a', [{ id: LOGIN, action: 'change' }]);
  return fx;
}

/** The copy key of `feature-a`, read from the Memory list's copy filter. */
async function copyKey(page: Page, c: RunningConsole): Promise<string> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/memory` });
  const filter = page.getByRole('list', { name: 'Copies', exact: true });
  await expect(filter.getByRole('link')).toHaveCount(2, { timeout: COLD_READ_MS });
  await filter.getByRole('link', { name: 'feature-a' }).click();
  await expect(page).toHaveURL(/[?&]copy=w[0-9a-f]{16}/);
  return new URL(page.url()).searchParams.get('copy')!;
}

async function openPage(page: Page, c: RunningConsole, query = ''): Promise<Locator> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/e/${LOGIN}${query}` });
  const view = elementView(page);
  await expectFirstLoad(page.getByRole('heading', { level: 1 }));
  await expectLoaded(view);
  return view;
}

async function openPanel(page: Page, c: RunningConsole): Promise<Locator> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/memory?panel=${LOGIN}` });
  const view = sidePanel(page);
  await expect(view.locator('.type-tag')).toBeVisible({ timeout: COLD_READ_MS });
  await expectLoaded(view);
  return view;
}

interface Line {
  /** The class of each child of the top line, in DOM order (the button is `button`). */
  order: string[];
  /** Vertical centre of each child, in DOM order. */
  centres: number[];
  /** Vertical extent of each child, in DOM order. */
  tops: number[];
  bottoms: number[];
}

async function measure(view: Locator): Promise<Line> {
  return view.locator('.drawer-topline').evaluate((line) => {
    const kids = Array.from(line.children) as HTMLElement[];
    const rects = kids.map((k) => k.getBoundingClientRect());
    return {
      order: kids.map((k) => (k.tagName === 'BUTTON' ? 'button' : k.classList[0]!)),
      centres: rects.map((r) => r.top + r.height / 2),
      tops: rects.map((r) => r.top),
      bottoms: rects.map((r) => r.bottom),
    };
  });
}

/** Every item of the line shares one row: it overlaps the vertical centre of the first item. */
function expectOneRow(m: Line, what: string): void {
  const c = m.centres[0]!;
  for (let i = 0; i < m.order.length; i++) {
    expect(m.tops[i]! <= c + 1 && m.bottoms[i]! >= c - 1, `${what}: ${m.order[i]} is on the row of ${m.order[0]}`).toBe(
      true,
    );
  }
}

test.describe('Element top line — what the narrow-width fix leaves unchanged (task-144 AC-2, AC-3)', () => {
  test('AC-2: at 1360 px the page top line is one row, with and without the branch chip', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await withWorktree(fixtures)] });
    await page.setViewportSize({ width: 1360, height: 900 });
    const key = await copyKey(page, c);

    const without = await openPage(page, c);
    await expect(without.locator('.drawer-topline .branch-chip')).toHaveCount(0);
    const a = await measure(without);
    expect(a.order).toContain('element-id');
    expect(a.order).not.toContain('branch-chip');
    expectOneRow(a, 'without chip');

    const withChip = await openPage(page, c, `?copy=${key}`);
    await expect(withChip.locator('.drawer-topline .branch-chip')).toBeVisible({ timeout: COLD_READ_MS });
    const b = await measure(withChip);
    expect(b.order).toContain('branch-chip');
    expectOneRow(b, 'with chip');
    // The id is whole on one line beside the chip.
    const id = await withChip.locator('.drawer-topline .element-id').boundingBox();
    const chip = await withChip.locator('.drawer-topline .branch-chip').boundingBox();
    expect(id!.x + id!.width).toBeLessThanOrEqual(chip!.x + 0.5);
  });

  test('AC-2: the side panel top line (no chip) is one row at 400 and 1360 px', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await withWorktree(fixtures)] });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      const view = await openPanel(page, c);
      await expect(view.locator('.drawer-topline .branch-chip')).toHaveCount(0);
      expectOneRow(await measure(view), `side panel at ${width}`);
    }
  });

  test('AC-3: the DOM order of the top line is the same at 400 and 1360 px (page and side panel)', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await withWorktree(fixtures)] });
    const key = await copyKey(page, c);
    const orders: Record<string, string[]> = {};
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      orders[`page ${width}`] = (await measure(await openPage(page, c, `?copy=${key}`))).order;
      orders[`panel ${width}`] = (await measure(await openPanel(page, c))).order;
    }
    expect(orders['page 400']).toEqual(orders['page 1360']);
    expect(orders['panel 400']).toEqual(orders['panel 1360']);
    // Tags, then the id, then the chip, then Close.
    const p = orders['page 400']!;
    expect(p.indexOf('type-tag')).toBeLessThan(p.indexOf('element-id'));
    expect(p.indexOf('element-id')).toBeLessThan(p.indexOf('branch-chip'));
    expect(p.indexOf('branch-chip')).toBeLessThan(p.indexOf('button'));
  });

  test('AC-3: 0 serious or critical axe violations on the page (with and without the chip) and the side panel, at 400 and 1360 px, in both themes', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await withWorktree(fixtures)] });
    const key = await copyKey(page, c);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await openPage(page, c);
      expect(await scanThemes(page), `page, no chip, ${width}`).toEqual([]);
      const view = await openPage(page, c, `?copy=${key}`);
      await expect(view.locator('.drawer-topline .branch-chip')).toBeVisible({ timeout: COLD_READ_MS });
      expect(await scanThemes(page), `page, chip, ${width}`).toEqual([]);
      await openPanel(page, c);
      expect(await scanThemes(page), `side panel, ${width}`).toEqual([]);
    }
  });
});
