// task-139 — the Timeline page's geometry, from the approver's inspection (I1, I2) at 1360 and 400 px:
// one axis common to the range (the dates on one line, creations rising from it, state changes falling
// from it), and the newest day of the range — or the open day — in view when the page opens. Positions
// are not measurable in the unit tests, so they are measured here. Same fixture as `timeline.spec.ts`.
import type { Locator, Page } from '@playwright/test';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildTimelineVariant } from '../harness/fixtures/index.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';

const WIDTHS = [1360, 400] as const;

async function openTimeline(
  page: Page,
  consoles: { start(o: { projects: Awaited<ReturnType<typeof buildTimelineVariant>>[] }): Promise<RunningConsole> },
  width: number,
  query = '',
): Promise<() => Promise<void>> {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-timeline-axis-')));
  const fx = await buildTimelineVariant({ root });
  await actAs(fx, 'Casey');
  const c = await consoles.start({ projects: [fx] });
  await page.setViewportSize({ width, height: 900 });
  await openConsole(page, c, { path: `/p/${c.pids[0]}/timeline${query}` });
  await expect(page.getByRole('tab', { name: 'Time axis' })).toBeVisible({ timeout: COLD_READ_MS });
  await expect(page.getByRole('list', { name: 'Days' }).getByRole('listitem').first()).toBeVisible();
  // At a narrow width the sidebar stacks above the page and its git status, read about 1 s later,
  // pushes the whole page down: wait for it before anything is measured.
  await expect(page.getByRole('button', { name: 'Fetch', exact: true })).toBeVisible({ timeout: COLD_READ_MS });
  return () => rm(root, { recursive: true, force: true });
}

function shown(date: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );
}

function column(page: Page, date: string): Locator {
  return page
    .getByRole('list', { name: 'Days' })
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: shown(date) }) });
}

async function box(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  const b = await locator.boundingBox();
  if (!b) throw new Error('no box');
  return b;
}

for (const width of WIDTHS) {
  test.describe(`at ${width} px`, () => {
    test('I1 — one axis: the dates on one line, creations above it, state changes below it', async ({
      page,
      consoles,
    }) => {
      const cleanup = await openTimeline(page, consoles, width, '?from=2026-09-28&to=2026-09-30&day=2026-09-30');
      try {
        const d28 = await box(column(page, '2026-09-28').locator('.timeline-date'));
        const d29 = await box(column(page, '2026-09-29').locator('.timeline-date'));
        const d30 = await box(column(page, '2026-09-30').locator('.timeline-date'));
        expect(Math.abs(d28.y - d29.y)).toBeLessThan(1);
        expect(Math.abs(d28.y - d30.y)).toBeLessThan(1);
        // the axis is continuous: each date cell spans its whole column (whatever its date's width,
        // the empty day included) and adjacent cells touch, so no gap breaks the line
        for (const [date, d] of [
          ['2026-09-28', d28],
          ['2026-09-29', d29],
          ['2026-09-30', d30],
        ] as const) {
          const col = await box(column(page, date).getByRole('button'));
          expect(Math.abs(d.x - col.x)).toBeLessThan(1);
          expect(Math.abs(d.width - col.width)).toBeLessThan(1);
        }
        expect(Math.abs(d28.x + d28.width - d29.x)).toBeLessThan(1);
        expect(Math.abs(d29.x + d29.width - d30.x)).toBeLessThan(1);
        // creations rise from the axis (2026-09-28 has one), state changes fall from it (09-28 and 09-30 have one)
        const up28 = await box(column(page, '2026-09-28').locator('.timeline-bar-up'));
        expect(up28.height).toBeGreaterThan(0);
        expect(up28.y + up28.height).toBeLessThanOrEqual(d28.y + 1);
        const down28 = await box(column(page, '2026-09-28').locator('.timeline-bar-down'));
        const down30 = await box(column(page, '2026-09-30').locator('.timeline-bar-down'));
        expect(down28.y).toBeGreaterThanOrEqual(d28.y + d28.height - 1);
        expect(Math.abs(down28.y - down30.y)).toBeLessThan(1);
        // the counts are aligned across the days too (the empty day included)
        const c28 = await box(column(page, '2026-09-28').getByText('1 creation'));
        const c29 = await box(column(page, '2026-09-29').getByText('No event'));
        expect(Math.abs(c28.y - c29.y)).toBeLessThan(1);
      } finally {
        await cleanup();
      }
    });

    test('I2 — the newest day of the range is in view on opening', async ({ page, consoles }) => {
      // no range in the URL: the page falls back to the range that starts at the first event (30 dates)
      const cleanup = await openTimeline(page, consoles, width);
      try {
        await expect(page).toHaveURL(/from=2026-09-28/);
        const last = column(page, '2026-10-27');
        await expect(last).toBeVisible();
        await expect.poll(async () => inView(page, last)).toBe(true);
      } finally {
        await cleanup();
      }
    });

    test('I2 — the open day is in view when the URL names one', async ({ page, consoles }) => {
      const cleanup = await openTimeline(page, consoles, width, '?from=2026-09-28&to=2026-10-27&day=2026-09-29');
      try {
        const open = column(page, '2026-09-29');
        await expect.poll(async () => inView(page, open)).toBe(true);
      } finally {
        await cleanup();
      }
    });
  });
}

/** Whether `item` lies inside the visible part of the day list. */
async function inView(page: Page, item: Locator): Promise<boolean> {
  const list = await box(page.getByRole('list', { name: 'Days' }));
  const b = await box(item);
  const left = Math.max(list.x, 0);
  const right = Math.min(list.x + list.width, page.viewportSize()?.width ?? list.x + list.width);
  return b.x >= left - 1 && b.x + b.width <= right + 1;
}
