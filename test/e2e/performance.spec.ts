// task-021 — TT-PERF-04 (REQ-PERF-04 "Other views": p95 ≤ 1.0 s with a warm cache; scenarios M-01.1,
// G-01.1, R-05.1, R-06.1, R-07.1, R-08.1, whose functional assertions close in tasks 017–020). On the
// large fixture of the SARD reference environment (custom + 500 elements + 2 000 commits, W5-7),
// Morgan's view; each view reached by in-app navigation in a fresh page (W5-6). Tag `@perf`: the
// budget is asserted under `npm run test:timing` only (W3-47, W5-9).
import { cp, mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Browser, Locator, Page } from '@playwright/test';
import type { ElementList, Progress, Traceability } from '@wingfoil-ui/contracts';
import { setFrontmatterValue, usePresetUiConfig } from '../harness/fixtures/index.js';
import { buildLargeFixture, LARGE_ELEMENTS, type LargeFixture } from '../harness/fixtures/large.js';
import { git } from '../harness/run.js';
import { COLD_READ_MS, REFRESH_BUDGET_MS } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { expect, test as base } from './support/fixtures.js';
import { actAs } from './support/identity.js';
import { setupNavigation } from './support/navigation-retry.js';
import {
  PERF_BUDGET_MS,
  PERF_RUNS,
  PERF_TAG,
  percentile,
  reportRuns,
  STRICT_PERF,
  timeNavigation,
  TODAY_AFTER_COMMIT_REOPEN_MS,
  TODAY_BUDGET_MS,
  TODAY_FIRST_OPEN_BUDGET_MS,
} from './support/perf.js';
import { expectSettled } from './support/screens.js';
import { openSwitcher, rows } from './support/switcher.js';

/**
 * The setup navigations of this suite, the only ones: each retries once on
 * `net::ERR_NETWORK_CHANGED` (task-124, bug-067). Timed reads and writes stay outside.
 */
const openSetupConsole = setupNavigation(openConsole);
const gotoSetup = setupNavigation((page: Page, url: string, timeout: number) => page.goto(url, { timeout }));

/** The large fixture, built once per worker (perf only, not a fixture kind). */
const test = base.extend<object, { large: LargeFixture }>({
  large: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires the destructuring
    async ({}, use) => {
      const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-e2e-large-')));
      // Removed even when the build or the worker fails (task-026); the global teardown removes the
      // run's temporary root after a killed worker.
      try {
        const fx = await buildLargeFixture({ root });
        await actAs(fx, 'Morgan');
        await use(fx);
      } finally {
        await rm(root, { recursive: true, force: true, maxRetries: 5 });
      }
    },
    { scope: 'worker', timeout: 600_000 },
  ],
});

/** The views of REQ-PERF-04: where a run starts, what the user activates, when the view is shown. */
interface View {
  scenario: string;
  name: string;
  /**
   * The page a run starts on: another view of the project that reads none of the target's data
   * (the Documentation index, or the DNA for Documentation), so the target's reads all happen
   * after the key press; the project header and list are shared by every view. Today (TT-PERF-01)
   * starts on the start page `/` instead: every project view reads Today for the notification bell
   * (task-042, D42-9).
   */
  from: (pid: string) => string;
  /** The element the keyboard activates (Enter). */
  target: (page: Page) => ReturnType<Page['locator']>;
  /** The view's content (CSS), visible once it is rendered. */
  ready: string;
  /**
   * The path of the view's own read (W5-6 guard): never sent by the view a run starts on, sent
   * after the key press — the target's data is not in the page's cache.
   */
  reads: (pid: string) => string;
  /** What to do on `from` before the run is timed (task-042, D42-9: open the project switcher). */
  prepare?: (page: Page) => Promise<void>;
}

const nav = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Project views' }).getByRole('link', { name, exact: true });

const VIEWS: View[] = [
  {
    scenario: 'M-01.1',
    name: 'Memory list',
    from: (pid) => `/p/${pid}/docs`,
    target: (page) => nav(page, 'Memory'),
    ready: '.memory-row',
    reads: (pid) => `/api/p/${pid}/elements`,
  },
  {
    scenario: 'G-01.1',
    name: 'element panel',
    from: (pid) => `/p/${pid}/memory?type=task`,
    target: (page) => page.locator('.memory-row[data-eid="task-250-generated-task-151"]'),
    ready: '[data-element-view] .history-sha',
    reads: (pid) => `/api/p/${pid}/elements/task-250-generated-task-151/history`,
  },
  {
    scenario: 'R-05.1',
    name: 'DNA',
    from: (pid) => `/p/${pid}/docs`,
    target: (p) => nav(p, 'DNA'),
    ready: '.rules-name',
    reads: (pid) => `/api/p/${pid}/config`,
  },
  {
    scenario: 'R-06.1',
    name: 'Directives',
    from: (pid) => `/p/${pid}/docs`,
    target: (p) => nav(p, 'Directives'),
    ready: '.directive-row',
    reads: (pid) => `/api/p/${pid}/directives`,
  },
  {
    scenario: 'R-07.1',
    name: 'Team',
    from: (pid) => `/p/${pid}/docs`,
    target: (p) => nav(p, 'Team'),
    ready: '.member-card',
    reads: (pid) => `/api/p/${pid}/config`,
  },
  {
    scenario: 'R-08.1',
    name: 'Documentation',
    from: (pid) => `/p/${pid}/dna`,
    target: (p) => nav(p, 'Documentation'),
    ready: '.docs-index .docs-path',
    reads: (pid) => `/api/p/${pid}/docs`,
  },
];

/**
 * One run in a fresh page: open `from`, wait until settled, then time the navigation. The view's
 * own read must not have been sent before the key press, and must be sent after it (W5-6) and
 * answered from the server — a finished request with a 2xx status, no cached or failed answer
 * (task-026, AC-2).
 */
async function run(page: Page, c: RunningConsole, view: View): Promise<number> {
  const pid = c.pids[0]!;
  const own = (url: string) => new URL(url).pathname === view.reads(pid);
  let reads = 0;
  let answered = 0;
  page.on('request', (r) => {
    if (own(r.url())) reads += 1;
  });
  page.on('requestfinished', (r) => {
    if (!own(r.url())) return;
    void r
      .response()
      .then((res) => {
        if (res?.ok()) answered += 1;
      })
      .catch(() => {
        // the page closed meanwhile: not an answer
      });
  });
  await openSetupConsole(page, c, { path: view.from(pid) });
  if (view.prepare) await view.prepare(page);
  await expect(view.target(page)).toBeVisible({ timeout: COLD_READ_MS });
  await expectSettled(page);
  expect(reads, `${view.reads(pid)} read before the key press`).toBe(0);
  const ms = await timeNavigation(page, view.target(page), view.ready);
  expect(reads, `${view.reads(pid)} not read after the key press`).toBeGreaterThan(0);
  await expect
    .poll(() => answered, { message: `${view.reads(pid)} not answered (2xx) after the key press` })
    .toBeGreaterThan(0);
  return ms;
}

test.describe(`TT-PERF-04 — other views ${PERF_TAG}`, () => {
  test('the large fixture holds 500 generated elements and 2 000 commits', async ({ large }) => {
    expect(large.elements).toHaveLength(LARGE_ELEMENTS);
    expect((await git(large.dir, ['rev-list', '--count', 'HEAD'], large.env)).stdout.trim()).toBe('2000');
    expect((await git(large.dir, ['status', '--porcelain'], large.env)).stdout).toBe('');
  });

  for (const view of VIEWS) {
    test(`${view.scenario} — the ${view.name} renders within 1.0 s (p95, warm cache)`, async ({
      browser,
      large,
      consoles,
    }) => {
      test.setTimeout(STRICT_PERF ? 600_000 : 240_000);
      const c = await consoles.start({ projects: [large] });
      const times: number[] = [];
      let warmUp = 0;
      for (let i = 0; i <= PERF_RUNS; i++) {
        // A fresh page each run: the page's query cache is cold, the server's is warm.
        const context = await browser.newContext();
        const page = await context.newPage();
        try {
          const ms = await run(page, c, view);
          if (i === 0) warmUp = ms;
          else times.push(ms);
        } finally {
          await context.close();
        }
      }
      reportRuns(view.name, warmUp, times);
      expect(times).toHaveLength(PERF_RUNS);
      if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(PERF_BUDGET_MS);
    });
  }
});

// task-036 — TT-PERF-01 (REQ-PERF-01 "Today first render": p95 ≤ 2.0 s with a warm cache, ≤ 5.0 s for
// the first open after the server starts; scenarios T-01.1, T-02.1; D36-9): the same measurement as
// TT-PERF-04 — a fresh page, Enter on the way to Today (task-042: the switcher's row), until a
// Requires you row shows with no loading status. The warm-up run is the first open after the start
// (one sample, its own budget); the RP-9 "after one commit" runs make an empty commit before each run
// (a new HEAD: the Memory events are parsed again in full, spec-002 §4) on a copy of the large
// fixture, printed with the load, not asserted (above ~1 s spec-002 §4 is reopened with the approver).
// task-042 (D42-9, decided by the approver): the notification bell reads Today on every project view,
// so a run starting on a project view would find Today in the page's cache. A run now starts on the
// start page `/` (no project, no bell), opens the project switcher and presses Enter on the project's
// row: the project opens on Today (T-01.1) and its read is sent after the key press. The measured path
// includes opening the project (the header read): not directly comparable with task-036's numbers.
// task-065 (AC-3, D65-15): Today also reads `/progress` for its progress card; a run ends only once
// no loading status is left (`timeNavigation`'s rule), so the card's own "Reading the progress…"
// keeps the timing running until its figures (or its error) are shown: the card is measured too.
const TODAY: View = {
  scenario: 'T-01.1, T-02.1',
  name: 'Today',
  from: () => '/',
  prepare: async (page) => {
    await openSwitcher(page);
  },
  target: (p) => rows(p).first(),
  // task-080 (D80-10): Today's rows and Recent activity's, both rendered.
  ready: '.today:has(.today-row) .today-activity-row',
  reads: (pid) => `/api/p/${pid}/today`,
};

test.describe(`TT-PERF-01 — Today ${PERF_TAG}`, () => {
  test('T-01.1, T-02.1 — Today renders within 2.0 s (p95, warm cache), the first open within 5.0 s', async ({
    browser,
    large,
    consoles,
  }) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 240_000);
    const c = await consoles.start({ projects: [large] });
    const times: number[] = [];
    let firstOpen = 0;
    for (let i = 0; i <= PERF_RUNS; i++) {
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        const ms = await run(page, c, TODAY);
        if (i === 0) firstOpen = ms;
        else times.push(ms);
      } finally {
        await context.close();
      }
    }
    reportRuns(TODAY.name, firstOpen, times, `TT-PERF-01 Today (${times.length} runs, warm cache)`);
    expect(times).toHaveLength(PERF_RUNS);
    if (STRICT_PERF) {
      expect(firstOpen).toBeLessThanOrEqual(TODAY_FIRST_OPEN_BUDGET_MS);
      expect(percentile(times, 95)).toBeLessThanOrEqual(TODAY_BUDGET_MS);
    }
  });

  test('RP-9 — Today after one commit (printed, not asserted)', async ({ browser, large, consoles }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 900_000 : 300_000);
    // A copy: the commits must not change the worker's large fixture for the other tests.
    const dir = testInfo.outputPath('large-after-commit');
    await cp(large.dir, dir, { recursive: true });
    const copy = { ...large, dir };
    const c = await consoles.start({ projects: [copy] });
    const times: number[] = [];
    let firstOpen = 0;
    for (let i = 0; i <= PERF_RUNS; i++) {
      // Run 0 is the first open after the start; every later run follows a new commit.
      if (i > 0) await git(dir, ['commit', '--quiet', '--allow-empty', '-m', `perf: commit ${i}`], large.env);
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        const ms = await run(page, c, TODAY);
        if (i === 0) firstOpen = ms;
        else times.push(ms);
      } finally {
        await context.close();
      }
    }
    reportRuns(
      TODAY.name,
      firstOpen,
      times,
      `TT-PERF-01 Today after one commit (${times.length} runs; spec-002 §4 reopened above ${TODAY_AFTER_COMMIT_REOPEN_MS} ms)`,
    );
    expect(times).toHaveLength(PERF_RUNS);
  });
});

// task-038 — TT-PERF-02 (REQ-PERF-02 "Gate and submit latency": p95 ≤ 3.0 s on the large fixture;
// scenarios G-04.1, G-10.1, G-13.2; D38-12): from the click on *Approve → <state>* (the default
// reason pre-filled, one click) or on *Submit → <state>* to the frame where the toast shows the
// write's commit line, auto-push off (the default). Two series on a copy of the large fixture (the
// writes must not change the worker's fixture): approvals of distinct `pending` tasks and submits of
// distinct `draft` tasks, each element opened by its URL first. The budget is asserted only under
// `npm run test:timing` (Chromium, RP-44); `npm run test:e2e` runs 2 of each.
const WRITE_BUDGET_MS = 3_000;

/** Click `button` and return the milliseconds until a toast shows a commit line naming `eid`. */
async function timeWrite(page: Page, button: Locator, eid: string): Promise<number> {
  await expect(button).toBeVisible({ timeout: COLD_READ_MS });
  await expect(button).not.toHaveAttribute('aria-disabled', 'true', { timeout: COLD_READ_MS });
  await page.evaluate((id) => {
    const w = window as unknown as { wfuiWrite?: Promise<number> };
    w.wfuiWrite = new Promise<number>((resolve) => {
      let t0: number | undefined;
      window.addEventListener('click', () => (t0 = performance.now()), { capture: true, once: true });
      const tick = () => {
        const shown = [...document.querySelectorAll('.toasts .toast-commits li')].some((li) =>
          li.textContent?.includes(` ${id}`),
        );
        if (t0 !== undefined && shown) resolve(performance.now() - t0);
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, eid);
  await button.click();
  return page.evaluate(() => (window as unknown as { wfuiWrite: Promise<number> }).wfuiWrite);
}

test.describe(`TT-PERF-02 — gate and submit latency ${PERF_TAG}`, () => {
  for (const series of [
    { scenario: 'G-04.1, G-13.2', from: 'pending', name: 'approve', button: /^Approve → / },
    { scenario: 'G-10.1', from: 'draft', name: 'submit', button: /^Submit → / },
  ] as const) {
    test(`${series.scenario} — ${series.name} shows its commit within 3.0 s (p95)`, async ({
      page,
      large,
      consoles,
    }, testInfo) => {
      test.setTimeout(STRICT_PERF ? 900_000 : 300_000);
      const dir = testInfo.outputPath(`large-${series.name}`);
      await cp(large.dir, dir, { recursive: true });
      const copy = { ...large, dir };
      const elements = large.elements
        .filter((e) => e.type === 'task' && e.status === series.from)
        .slice(0, PERF_RUNS + 1);
      expect(elements).toHaveLength(PERF_RUNS + 1);
      const c = await consoles.start({ projects: [copy] });
      const pid = c.pids[0]!;
      const times: number[] = [];
      let warmUp = 0;
      for (const [i, element] of elements.entries()) {
        if (i === 0) {
          await openSetupConsole(page, c, { path: `/p/${pid}/e/${element.id}` });
        } else {
          await gotoSetup(page, `${c.origin}/p/${pid}/e/${element.id}`, COLD_READ_MS);
        }
        const button = page.locator('[data-element-view]').getByRole('button', { name: series.button });
        const ms = await timeWrite(page, button, element.id);
        if (i === 0) warmUp = ms;
        else times.push(ms);
      }
      reportRuns(
        series.name,
        warmUp,
        times,
        `TT-PERF-02 ${series.name} → toast with the commit (${times.length} runs, large fixture)`,
      );
      expect(times).toHaveLength(PERF_RUNS);
      if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(WRITE_BUDGET_MS);
    });
  }
});

// task-059 AC-7 (REQ-PERF-03, REQ-PERF-04; spec-012 §8, §11 *Timing*; K2) — the project-state reads
// on a copy of the large fixture with the sw-life-cycle preset committed (its `requires` and its
// `when-references-done` hold build the reference index on every state). Measured at the API, with
// the page's session: the progress card, the Memory list's flags and the Traceability view (task-074)
// are later tasks' screens. `@perf`: the budgets are asserted under `npm run test:timing` only (the
// coordinator's run at the wave gate, task-059 Q7).
test.describe(`TT-PERF-03, TT-PERF-04 — progress and missing references ${PERF_TAG}`, () => {
  /** A copy of the large fixture with the preset, a console on it and a page with its session. */
  async function presetConsole(
    browser: Browser,
    large: LargeFixture,
    consoles: { start(o: { projects: LargeFixture[] }): Promise<RunningConsole> },
    dir: string,
  ) {
    await cp(large.dir, dir, { recursive: true });
    const copy = { ...large, dir };
    await usePresetUiConfig(copy);
    const c = await consoles.start({ projects: [copy] });
    const context = await browser.newContext();
    const page = await context.newPage();
    await openSetupConsole(page, c, { path: `/p/${c.pids[0]}/docs` });
    const get = async <T = ElementList & Progress>(route: string): Promise<{ ms: number; body: T }> => {
      const start = performance.now();
      const res = await page.request.get(`${c.origin}/api/p/${c.pids[0]}${route}`, { timeout: COLD_READ_MS });
      const body = (await res.json()) as T;
      expect(res.status(), route).toBe(200);
      return { ms: performance.now() - start, body };
    };
    return { copy, c, context, get };
  }

  test('AC-7 — /elements with requires and /progress answer within 1.0 s (p95, warm cache)', async ({
    browser,
    large,
    consoles,
  }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 300_000);
    const { context, get } = await presetConsole(browser, large, consoles, testInfo.outputPath('large-preset'));
    try {
      for (const route of ['/elements', '/progress']) {
        const first = await get(route);
        if (route === '/elements') expect(first.body.missingReferences?.shown).toBe(true);
        const times: number[] = [];
        for (let i = 0; i < PERF_RUNS; i++) times.push((await get(route)).ms);
        reportRuns(route, first.ms, times, `TT-PERF-04 ${route} with the preset (${times.length} runs, warm cache)`);
        if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(PERF_BUDGET_MS);
      }
    } finally {
      await context.close();
    }
  });

  // task-074 AC-5 (REQ-PERF-04 since TQ-6 (a), D74-10): the Traceability view's read, both scopes.
  test('AC-5 (task-074) — /traceability answers within 1.0 s (p95, warm cache), both scopes', async ({
    browser,
    large,
    consoles,
  }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 300_000);
    const { context, get } = await presetConsole(browser, large, consoles, testInfo.outputPath('large-trace'));
    try {
      for (const route of ['/traceability', '/traceability?scope=project']) {
        const first = await get<Traceability>(route);
        expect(first.body.figures.coverage.state).toBe('shown');
        const times: number[] = [];
        for (let i = 0; i < PERF_RUNS; i++) times.push((await get<Traceability>(route)).ms);
        reportRuns(route, first.ms, times, `TT-PERF-04 ${route} with the preset (${times.length} runs, warm cache)`);
        if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(PERF_BUDGET_MS);
      }
    } finally {
      await context.close();
    }
  });

  // task-066 AC-4 (REQ-PERF-04, TT-PERF-04 with `requires` set; D66-14): the Memory list screen on the
  // preset copy, reached from Documentation by the sidebar as M-01.1's view, its rows and the filter
  // "Missing required references" rendered.
  test('AC-4 (task-066) — the Memory list with requires renders within 1.0 s (p95, warm cache)', async ({
    browser,
    large,
    consoles,
  }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 300_000);
    const dir = testInfo.outputPath('large-memory');
    await cp(large.dir, dir, { recursive: true });
    const copy = { ...large, dir };
    await usePresetUiConfig(copy);
    const c = await consoles.start({ projects: [copy] });
    const view: View = { ...VIEWS[0]!, ready: '.filter-refs .filter-link' };
    const times: number[] = [];
    let warmUp = 0;
    for (let i = 0; i <= PERF_RUNS; i++) {
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        const ms = await run(page, c, view);
        if (i === 0) warmUp = ms;
        else times.push(ms);
      } finally {
        await context.close();
      }
    }
    reportRuns('Memory list with requires', warmUp, times);
    expect(times).toHaveLength(PERF_RUNS);
    if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(PERF_BUDGET_MS);
  });

  // task-067 AC-5 (REQ-PERF-04 since TQ-6 (a), D67-16): the Traceability page on the preset copy,
  // reached from Documentation by the sidebar, its table rendered with its chips.
  test('AC-5 (task-067) — Traceability renders within 1.0 s (p95, warm cache)', async ({
    browser,
    large,
    consoles,
  }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 300_000);
    const dir = testInfo.outputPath('large-traceability');
    await cp(large.dir, dir, { recursive: true });
    const copy = { ...large, dir };
    await usePresetUiConfig(copy);
    const c = await consoles.start({ projects: [copy] });
    const view: View = {
      scenario: 'R-01.1',
      name: 'Traceability',
      from: (pid) => `/p/${pid}/docs`,
      target: (page) => nav(page, 'Traceability'),
      ready: '.trace-table tr[data-ref] .trace-chip',
      reads: (pid) => `/api/p/${pid}/traceability`,
    };
    const times: number[] = [];
    let warmUp = 0;
    for (let i = 0; i <= PERF_RUNS; i++) {
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        const ms = await run(page, c, view);
        if (i === 0) warmUp = ms;
        else times.push(ms);
      } finally {
        await context.close();
      }
    }
    reportRuns('Traceability with the preset', warmUp, times);
    expect(times).toHaveLength(PERF_RUNS);
    if (STRICT_PERF) expect(percentile(times, 95)).toBeLessThanOrEqual(PERF_BUDGET_MS);
  });

  test('AC-7 — a commit outside the UI reaches /progress and the /elements flags within 5 s', async ({
    browser,
    large,
    consoles,
  }, testInfo) => {
    test.setTimeout(STRICT_PERF ? 600_000 : 300_000);
    const { copy, context, get } = await presetConsole(browser, large, consoles, testInfo.outputPath('large-commit'));
    try {
      const flagged = (body: ElementList) =>
        body.elements.find((e) => e.id === 'task-004-themes')?.missingCategories !== undefined;
      const count = (body: Progress) =>
        body.figures.completion.state === 'shown' ? body.figures.completion.referencesCount : 0;
      expect(flagged((await get<ElementList>('/elements')).body)).toBe(true);
      const before = count((await get<Progress>('/progress')).body);
      const start = performance.now();
      await setFrontmatterValue(copy, 'task-004-themes', 'ref', 'US-X-08');
      let elementsAt: number | undefined;
      let progressAt: number | undefined;
      while ((elementsAt === undefined || progressAt === undefined) && performance.now() - start < COLD_READ_MS) {
        if (elementsAt === undefined && !flagged((await get<ElementList>('/elements')).body))
          elementsAt = performance.now() - start;
        if (progressAt === undefined && count((await get<Progress>('/progress')).body) > before)
          progressAt = performance.now() - start;
        await new Promise((r) => setTimeout(r, 100));
      }
      console.log(
        `TT-PERF-03 /elements flag ${Math.round(elementsAt ?? -1)} ms, /progress ${Math.round(progressAt ?? -1)} ms`,
      );
      expect(elementsAt).toBeDefined();
      expect(progressAt).toBeDefined();
      if (STRICT_PERF) {
        expect(elementsAt!).toBeLessThanOrEqual(REFRESH_BUDGET_MS);
        expect(progressAt!).toBeLessThanOrEqual(REFRESH_BUDGET_MS);
      }
    } finally {
      await context.close();
    }
  });
});
