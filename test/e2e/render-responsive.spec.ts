// task-102 (bug-058), red — plan row #1, AC-1: a Markdown body within the render budget (128 KiB,
// 2 000 lines) keeps the page responsive, on the real bin, in the three screens that render one:
// the Documentation view, the element page and the side panel (each with its summary and its
// *Open document* dialog).
//
// The shapes are the design's cost probe (task-102 *design*, bug-058): one 128 KiB line of
// unmatched emphasis delimiters, one of `[`, 999 pairs of a quote heading and a 123-character lazy
// line of `*` or `_`, and 900 short pairs before one final lazy line of `*` up to the budget.
//
// The bound (design N-087, point 4): **no main-thread task over 200 ms** while the body opens and is
// shown, rendered or as Source. Source: web.dev, *Interaction to Next Paint*, "an INP of 200
// milliseconds or less" is good (<https://web.dev/articles/inp>). Measured in the page by a 10 ms
// heartbeat (the longest gap between two beats, less the interval) and, on Chromium, the `longtask`
// observer. It is asserted only by `npm run test:timing` (`WFUI_STRICT_REFRESH`, `STRICT_PERF`, dl-009
// action 6: timing alone, on a quiet machine); `npm run test:e2e` runs the same scenarios and reports
// the measure without asserting it, and asserts what is not a time: the unmatched-emphasis shape,
// whose 32 769 elements exceed `RENDER_ELEMENT_LIMIT`, is shown as Source under its notice in each
// screen, and every other shape settles (rendered or as Source, never a blank page).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';
import type { Fixture } from '../harness/fixtures/index.js';
import { report } from '../timing/load.js';
import { COLD_READ_MS, expectFirstLoad } from './support/cold-read.js';
import { openConsole } from './support/console.js';
import { documentDialog, elementView } from './support/element.js';
import { commitFile } from './support/events.js';
import { expect, test } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { PERF_TAG, STRICT_PERF } from './support/perf.js';
import { renderBound } from '../../web/src/docs/render.js';

/** AC-1's bound (web.dev, INP "good"): no main-thread task longer than this. */
const RESPONSIVE_BOUND_MS = 200;

/** The heartbeat's interval. */
const BEAT_MS = 10;

/** How long a body may take to settle: the 3 s time limit, on a cold console under load. */
const SETTLED_WITHIN = COLD_READ_MS + 10_000;

const BUDGET = 128 * 1024;

interface Shape {
  name: string;
  body: string;
  /** The unmatched-emphasis shape: shown as Source (its elements exceed the limit). */
  source: boolean;
}

/**
 * The probe's shapes up to `size` bytes (ASCII: one byte per character) and within 2 000 lines.
 * A document is its body (`size` = the budget); an element's body is what follows its frontmatter,
 * so its shapes keep a few bytes of headroom for the line break after the closing `---`.
 */
function shapes(size: number): Shape[] {
  const even = size - (size % 2);
  const head = '> # h\nx\n'.repeat(900);
  const all: Shape[] = [
    { name: 'emphasis', body: '*a'.repeat(even / 2), source: true },
    { name: 'bracket', body: '['.repeat(size), source: false },
    { name: 'distributed-star', body: `> # h\n${'*'.repeat(123)}y\n`.repeat(999), source: false },
    { name: 'distributed-underscore', body: `> # h\n${'_'.repeat(123)}y\n`.repeat(999), source: false },
    { name: 'concentrated-star', body: `${head}${'*'.repeat(size - head.length - 1)}y`, source: false },
  ];
  // Every shape is within the budget: none is Source by task-088's limits (AC-2's ground).
  for (const shape of all) {
    if (!renderBound(shape.body).within) throw new Error(`the ${shape.name} shape is above the render budget`);
  }
  return all;
}

/** The documents' shapes: at the budget. */
const SHAPES = shapes(BUDGET);

/** The elements' shapes: the budget less the headroom after the frontmatter. */
const ELEMENT_SHAPES = shapes(BUDGET - 64);

interface Watch {
  /** The longest gap between two heartbeats, less the interval. */
  gap: number;
  /** The longest `longtask` entry (0 where the engine has no such entry type). */
  long: number;
}

/** Start measuring the main thread's longest task in the page. */
async function startWatch(page: Page): Promise<void> {
  await page.evaluate((beat) => {
    const w = window as unknown as { wfuiWatch: { gap: number; long: number; stop(): void } };
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      w.wfuiWatch.gap = Math.max(w.wfuiWatch.gap, now - last - beat);
      last = now;
    }, beat);
    let observer: PerformanceObserver | undefined;
    w.wfuiWatch = {
      gap: 0,
      long: 0,
      stop: () => {
        clearInterval(timer);
        observer?.disconnect();
      },
    };
    if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
      observer = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.wfuiWatch.long = Math.max(w.wfuiWatch.long, e.duration);
      });
      observer.observe({ type: 'longtask' });
    }
  }, BEAT_MS);
}

/** How long the page may take to answer the end of a measure before it is called unresponsive. */
const ANSWER_WITHIN_MS = 30_000;

/** Stop measuring after two more frames (a last task is closed) and return the longest task. */
async function stopWatch(page: Page): Promise<Watch> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unresponsive = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`the page did not answer within ${ANSWER_WITHIN_MS} ms (main thread blocked)`)),
      ANSWER_WITHIN_MS,
    );
  });
  try {
    return await Promise.race([
      page.evaluate(
        (beat) =>
          new Promise<Watch>((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() =>
                setTimeout(() => {
                  const w = window as unknown as { wfuiWatch: { gap: number; long: number; stop(): void } };
                  w.wfuiWatch.stop();
                  resolve({ gap: w.wfuiWatch.gap, long: w.wfuiWatch.long });
                }, 2 * beat),
              ),
            ),
          ),
        BEAT_MS,
      ),
      unresponsive,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** Report the measure of `label` and, in the timing run, assert AC-1's bound. */
function judge(label: string, watch: Watch): void {
  const longest = Math.max(watch.gap, watch.long);
  report(
    `task-102 AC-1 ${label}`,
    `longest main-thread task ${Math.round(longest)} ms (heartbeat ${Math.round(watch.gap)}, longtask ${Math.round(watch.long)})`,
  );
  if (STRICT_PERF)
    expect(longest, `${label}: no main-thread task over ${RESPONSIVE_BOUND_MS} ms`).toBeLessThanOrEqual(
      RESPONSIVE_BOUND_MS,
    );
}

/** The notice of a body shown as Source. */
const notice = (scope: Locator | Page): Locator => scope.locator('.docs-bound-notice');

test.use({ prebuild: ['custom', 'kanban'] });

test.describe(`task-102 AC-1 — a body at the budget keeps the page responsive ${PERF_TAG}`, () => {
  test.describe.configure({ timeout: 300_000 });

  test('the Documentation view', async ({ page, fixtures, consoles }) => {
    const custom = await fixtures.copy('custom');
    for (const shape of SHAPES) {
      await commitFile(custom, `docs/01_vision/shape-${shape.name}.md`, shape.body, `docs: the ${shape.name} shape`);
    }
    const c = await consoles.start({ projects: [custom] });
    await openConsole(page, c, { path: `/p/${c.pids[0]}/docs` });
    const index = page.locator('.docs-index');
    await expectFirstLoad(index.locator('.docs-path').first());
    for (const shape of SHAPES) {
      const file = `docs/01_vision/shape-${shape.name}.md`;
      const link = index.getByRole('link', { name: new RegExp(`^shape-${shape.name}\\.md `) });
      await expect(link).toBeVisible();
      await startWatch(page);
      await link.click();
      const article = page.getByRole('article', { name: file });
      await expect(article.or(notice(page))).toBeVisible({ timeout: SETTLED_WITHIN });
      judge(`Documentation, ${shape.name}`, await stopWatch(page));
      if (shape.source) {
        await expect(notice(page)).toHaveAttribute('role', 'status');
        await expect(notice(page)).toContainText('shown as source');
        await expect(notice(page)).not.toContainText(/KiB|lines/);
        await expect(page.getByRole('region', { name: file })).toBeVisible();
        await expect(article).toHaveCount(0);
      }
      await page.getByRole('link', { name: '← Index' }).click();
      await expect(index).toBeVisible();
    }
  });

  /** A kanban copy where the user is Morgan, with one in-review task per shape (a copy of task-001). */
  async function shapedKanban(fixtures: { copy(kind: 'kanban'): Promise<Fixture> }): Promise<Fixture> {
    const kanban = await fixtures.copy('kanban');
    await actAs(kanban, 'Morgan');
    const file = 'docs/memory/task/task-001-login-form.md';
    const original = await readFile(path.join(kanban.dir, file), 'utf8');
    const end = original.indexOf('\n---\n', 4) + '\n---\n'.length;
    for (const shape of ELEMENT_SHAPES) {
      const id = `task-001-login-form-${shape.name}`;
      const frontmatter = original
        .slice(0, end)
        .replace('id: task-001-login-form', `id: ${id}`)
        .replace(/^title: .*$/m, `title: "Shape ${shape.name}"`);
      await commitFile(
        kanban,
        `docs/memory/task/${id}.md`,
        `${frontmatter}\n${shape.body}`,
        `docs: the ${shape.name} shape`,
      );
    }
    return kanban;
  }

  /** The element shown: wait for its summary, open its document, wait for the body; then judge. */
  async function summaryAndDocument(page: Page, label: string, shape: Shape): Promise<void> {
    const view = elementView(page);
    const summary = view.locator('.element-summary');
    await expect(summary).toBeVisible({ timeout: SETTLED_WITHIN });
    await expect(summary).not.toHaveText(/^Loading/, { timeout: SETTLED_WITHIN });
    await view.getByRole('button', { name: 'Open document' }).click();
    const dialog = documentDialog(page);
    await expect(dialog.locator('.element-document-body').or(notice(dialog))).toBeVisible({ timeout: SETTLED_WITHIN });
    judge(`${label}, ${shape.name}`, await stopWatch(page));
    if (shape.source) {
      // Source by the element limit, not by task-088's byte or line limit.
      await expect(summary).toContainText('The summary is not shown');
      await expect(summary).not.toContainText(/KiB|lines/);
      await expect(notice(dialog)).toHaveAttribute('role', 'status');
      await expect(notice(dialog)).toContainText('shown as source');
      await expect(notice(dialog)).not.toContainText(/KiB|lines/);
      await expect(dialog.locator('.element-document-body')).toHaveCount(0);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }

  test('the element page', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await shapedKanban(fixtures)], settings: { autoFetch: false } });
    const pid = c.pids[0]!;
    for (const shape of ELEMENT_SHAPES) {
      const id = `task-001-login-form-${shape.name}`;
      await openConsole(page, c, { path: `/p/${pid}/memory?type=task` });
      const row = page.locator(`.memory-row[data-eid="${id}"]`);
      await expect(row).toBeVisible({ timeout: COLD_READ_MS });
      await startWatch(page);
      await row.click();
      await expect(page).toHaveURL(`${c.origin}/p/${pid}/e/${id}`);
      await summaryAndDocument(page, 'element page', shape);
    }
  });

  test('the side panel', async ({ page, fixtures, consoles }) => {
    const c = await consoles.start({ projects: [await shapedKanban(fixtures)], settings: { autoFetch: false } });
    const pid = c.pids[0]!;
    const requiresYou = page.getByRole('region', { name: 'Requires you' });
    for (const shape of ELEMENT_SHAPES) {
      const id = `task-001-login-form-${shape.name}`;
      await openConsole(page, c, { path: `/p/${pid}/today` });
      await expectFirstLoad(requiresYou.locator('li[data-eid]').first());
      // The card shows 10 rows until "Show all" (task-061): the copies may be past them.
      const showAll = requiresYou.getByRole('button', { name: /^Show all/ });
      if (await showAll.isVisible()) await showAll.click();
      const item = requiresYou.locator(`li[data-eid="${id}"]`).getByRole('link');
      await expect(item).toBeVisible();
      await startWatch(page);
      await item.click();
      await expect(page).toHaveURL(`${c.origin}/p/${pid}/today?panel=${id}`);
      await summaryAndDocument(page, 'side panel', shape);
    }
  });
});
