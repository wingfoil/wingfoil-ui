// task-139 — the Timeline page's time axis (US-R-02 R-02.1, R-02.2; US-R-03 R-03.1; features/r/
// timeline.feature `@v0.3.3`; spec-015 §2; ux-reference §4.12). The kanban fixture's timeline
// variant (four commits on fixed days, `buildTimelineVariant`), the user is Casey. The first open
// has no range in the URL: the fixture's days are older than today's 30, so the page falls back to
// the range that starts at `first` (task-139 design). One console per test (bug-023).
import type { Locator, Page } from '@playwright/test';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildTimelineVariant, TIMELINE_VARIANT_TASK } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';

/** Build the variant as Casey, start a console on it, open Timeline, wait for the axis. */
async function openTimeline(
  page: Page,
  consoles: { start(o: { projects: Awaited<ReturnType<typeof buildTimelineVariant>>[] }): Promise<RunningConsole> },
  query = '',
): Promise<{ c: RunningConsole; cleanup: () => Promise<void> }> {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-timeline-')));
  const fx = await buildTimelineVariant({ root });
  await actAs(fx, 'Casey');
  const c = await consoles.start({ projects: [fx] });
  await openConsole(page, c, { path: `/p/${c.pids[0]}/timeline${query}` });
  await expect(page.getByRole('heading', { level: 1, name: 'Timeline' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Time axis' })).toBeVisible({ timeout: COLD_READ_MS });
  return { c, cleanup: () => rm(root, { recursive: true, force: true }) };
}

/** An API date as the page shows it: the user's locale (the browser's, en-US here), never moved by a zone. */
function shown(date: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );
}

/** The column of `date`: the list item of the axis whose button is named by its date, as shown. */
function column(page: Page, date: string): Locator {
  return page
    .getByRole('list', { name: 'Days' })
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: shown(date) }) });
}

test.describe('US-R-02 — time axis', () => {
  test('R-02.1 — Show creations above and state changes below the axis', async ({ page, consoles }) => {
    const { cleanup } = await openTimeline(page, consoles);
    try {
      await expect(page.getByRole('tab', { name: 'Time axis' })).toHaveAttribute('aria-selected', 'true');
      await expect(column(page, '2026-09-28')).toContainText('1 creation');
      await expect(column(page, '2026-09-28')).toContainText('1 state change');
      await expect(column(page, '2026-09-30')).toContainText('1 state change');
      await expect(column(page, '2026-09-30')).not.toContainText('creation');
      expect(await scanThemes(page)).toEqual([]);
    } finally {
      await cleanup();
    }
  });

  test('R-02.2 — List the events of a day', async ({ page, consoles }) => {
    const { c, cleanup } = await openTimeline(page, consoles);
    try {
      await column(page, '2026-09-28').getByRole('button').click();
      const events = page.getByRole('list', { name: `Events of ${shown('2026-09-28')}` });
      const created = events.getByRole('listitem').filter({ hasText: `${TIMELINE_VARIANT_TASK} · created` });
      const submitted = events.getByRole('listitem').filter({ hasText: `${TIMELINE_VARIANT_TASK} · draft → pending` });
      await expect(created).toHaveCount(1);
      await expect(submitted).toHaveCount(1);
      // each with the time and the author
      await expect(created).toContainText('Jordan');
      await expect(created.locator('time')).toHaveCount(1);
      await expect(submitted).toContainText('Jordan');
      // each id links to the element page (dl-012's URL form)
      await expect(created.getByRole('link', { name: TIMELINE_VARIANT_TASK })).toHaveAttribute(
        'href',
        new RegExp(`/p/${c.pids[0]}/e/${TIMELINE_VARIANT_TASK}`),
      );
      // the open day is kept in the URL
      await expect(page).toHaveURL(/day=2026-09-28/);
    } finally {
      await cleanup();
    }
  });
});

test.describe('US-R-03 — non-governed commits', () => {
  test('R-03.1 — Leave non-wf commits out of the time axis', async ({ page, consoles }) => {
    const { cleanup } = await openTimeline(page, consoles);
    try {
      // the column of the README commit's day exists (the range is continuous) and shows no event
      await expect(column(page, '2026-09-29')).toContainText('No event');
      await expect(column(page, '2026-09-29')).not.toContainText('creation');
      await expect(column(page, '2026-09-29')).not.toContainText('state change');
    } finally {
      await cleanup();
    }
  });
});

test.describe('AC-2 — empty state', () => {
  test('a range with no event has its text, and offers the first day', async ({ page, consoles }) => {
    const { cleanup } = await openTimeline(page, consoles, '?from=2026-01-01&to=2026-01-10');
    try {
      await expect(page.getByText('No Memory event in this range.')).toBeVisible();
      await page.getByRole('link', { name: 'Go to the first event' }).click();
      await expect(page).toHaveURL(/from=2026-09-28/);
      await expect(column(page, '2026-09-28')).toContainText('1 creation');
    } finally {
      await cleanup();
    }
  });
});
