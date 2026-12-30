// task-131 AC-4 — the worktree surface on the real bin (spec-013 §4, §5, §7, §10; dl-013, dl-030;
// ux-reference §4.2, §4.4): the branch label on the Memory list and the element page, the copy
// filter kept in the address, the copy selector with the most recent copy marked, *Not on
// `<branch>`* as a state of the page (not a redirect), the read-only other copies, and axe in both
// themes. Item 10 has no story (N-155), so the scenarios carry no `@v0.3.3` tag. The Given is the
// exit scenario of spec-013 §10: `main` and two worktrees whose branches each change one element
// after the merge-base — `feature-a` changes the login form and removes the session timeout,
// `feature-b` changes the session timeout — with the remote's default branch set.
import type { Locator, Page } from '@playwright/test';
import { addWorktree, gitHasWorktrees, setRemoteHead, type Fixture } from '../harness/fixtures/index.js';
import { scanThemes } from './support/axe.js';
import { COLD_READ_MS, expectFirstLoad, expectLoaded } from './support/cold-read.js';
import { openConsole, type RunningConsole } from './support/console.js';
import { elementView } from './support/element.js';
import { expect, test } from './support/fixtures.js';

test.use({ prebuild: ['kanban'] });

const LOGIN = 'task-001-login-form';
const TIMEOUT = 'task-004-session-timeout';

test.beforeAll(async ({ fixtures }) => {
  const kanban = await fixtures.get('kanban');
  test.skip(!(await gitHasWorktrees(kanban.env)), 'worktrees need git 2.36 or later (spec-013 §2)');
});

/** A copy of the kanban fixture with the two worktrees of the exit scenario. */
async function twoWorktrees(fixtures: { copy(kind: 'kanban'): Promise<Fixture> }): Promise<Fixture> {
  const fx = await fixtures.copy('kanban');
  await setRemoteHead(fx);
  await addWorktree(fx, 'a', 'feature-a', [
    { id: LOGIN, action: 'change' },
    { id: TIMEOUT, action: 'remove' },
  ]);
  await addWorktree(fx, 'b', 'feature-b', [{ id: TIMEOUT, action: 'change' }]);
  return fx;
}

function row(page: Page, eid: string): Locator {
  return page.locator(`.memory-row[data-eid="${eid}"]`);
}

function copyFilter(page: Page): Locator {
  return page.getByRole('list', { name: 'Copies', exact: true });
}

async function openList(page: Page, c: RunningConsole, query = ''): Promise<void> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/memory${query}` });
  await expect(page.getByRole('heading', { level: 1, name: 'Memory' })).toBeVisible();
  await expect(row(page, LOGIN)).toBeVisible({ timeout: COLD_READ_MS });
}

/** Follow the copy filter's link to `label` and wait for the address to carry its key. */
async function chooseCopy(page: Page, label: string): Promise<string> {
  await copyFilter(page).getByRole('link', { name: label }).click();
  await expect(page).toHaveURL(/[?&]copy=w[0-9a-f]{16}/);
  return new URL(page.url()).searchParams.get('copy')!;
}

async function openElement(page: Page, c: RunningConsole, eid: string, query = ''): Promise<Locator> {
  await openConsole(page, c, { path: `/p/${c.pids[0]}/e/${eid}${query}` });
  const view = elementView(page);
  await expectFirstLoad(page.getByRole('heading', { level: 1 }));
  await expectLoaded(view);
  return view;
}

test.describe('Worktrees — the branch label, the copy filter and the copy selector', () => {
  test('the Memory list filters by copy, labels the changed element only, and keeps the copy in the address', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    await openList(page, c);
    // The default copy: no label on any row (an element that reached `main` has none).
    await expect(copyFilter(page).getByRole('link')).toHaveCount(3, { timeout: COLD_READ_MS });
    await expect(page.locator('.memory-row .branch-chip')).toHaveCount(0);

    const key = await chooseCopy(page, 'feature-a');
    await expect(row(page, LOGIN).locator('.branch-chip')).toHaveText('feature-a');
    await expect(row(page, LOGIN).locator('.branch-chip')).toHaveCount(1);
    // The element changed on the other branch and the one removed here carry or show nothing.
    await expect(row(page, TIMEOUT)).toHaveCount(0);
    await expect(page.locator('.memory-row .branch-chip')).toHaveCount(1);
    await expect(page.getByText(/read-only/i).first()).toBeVisible();
    await expect(copyFilter(page).getByRole('link', { name: 'feature-a' })).toHaveAttribute('aria-current', 'true');

    // The copy survives a reload and another filter (the address is the state).
    await page.reload();
    await expect(row(page, LOGIN)).toBeVisible({ timeout: COLD_READ_MS });
    await expect(page).toHaveURL(new RegExp(`copy=${key}`));
    await expect(row(page, LOGIN).locator('.branch-chip')).toHaveText('feature-a');

    // feature-b labels its own element.
    await chooseCopy(page, 'feature-b');
    await expect(row(page, TIMEOUT).locator('.branch-chip')).toHaveText('feature-b');
    await expect(row(page, LOGIN).locator('.branch-chip')).toHaveCount(0);

    // The default copy again: the parameter is gone and the list is the unlabelled one.
    await copyFilter(page).getByRole('link').first().click();
    await expect(page).not.toHaveURL(/copy=/);
    await expect(page.locator('.memory-row .branch-chip')).toHaveCount(0);
    await expect(row(page, TIMEOUT)).toBeVisible();
  });

  test('a row of another copy opens the element page of that copy, read-only, with its label', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    await openList(page, c);
    const key = await chooseCopy(page, 'feature-a');
    await row(page, LOGIN).click();
    await expect(page).toHaveURL(new RegExp(`/e/${LOGIN}\\?copy=${key}`));
    const view = elementView(page);
    await expectFirstLoad(view.locator('.type-tag'));
    await expect(view.locator('.branch-chip').first()).toHaveText('feature-a');
    // Read-only (dl-013): no submit or decision control.
    await expect(view.getByText(/cannot be changed from here/)).toBeVisible();
    await expect(page.locator('.element-footer')).toHaveCount(0);
    await expect(view.getByRole('button', { name: /^(Submit|Approve|Reject)/ })).toHaveCount(0);
  });

  test('the selector lists the copies, marks the most recent and keeps the element address', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    const requests: string[] = [];
    page.on('request', (r) => requests.push(new URL(r.url()).pathname));
    const view = await openElement(page, c, LOGIN);
    // The default page: no label, a footer (the default copy is writable), and — spec-013 §6 — no
    // read of the other copies until the selector is opened.
    await expect(view.locator('.branch-chip')).toHaveCount(0);
    await expect(page.locator('.element-footer')).toHaveCount(1);
    expect(requests.filter((p) => p.endsWith(`/elements/${LOGIN}/copies`))).toEqual([]);

    await view.getByRole('button', { name: 'Copies', exact: true }).click();
    const list = view.getByRole('list', { name: 'Copies of this element' });
    await expect(list.getByRole('listitem')).toHaveCount(3, { timeout: COLD_READ_MS });
    expect(requests.filter((p) => p.endsWith(`/elements/${LOGIN}/copies`))).toHaveLength(1);
    // feature-a holds the newest commit of the login form: it is the most recent copy, alone.
    const a = list.getByRole('listitem').filter({ hasText: 'feature-a' });
    await expect(a).toContainText('most recent');
    await expect(list.getByText('most recent')).toHaveCount(1);
    await expect(list.getByRole('listitem').filter({ hasText: 'feature-b' })).toContainText('on this copy');

    // Choosing the copy keeps the element's address form and shows the copy's label.
    await a.getByRole('link', { name: 'feature-a' }).click();
    await expect(page).toHaveURL(new RegExp(`/p/${c.pids[0]}/e/${LOGIN}\\?copy=w[0-9a-f]{16}$`));
    await expect(elementView(page).locator('.branch-chip').first()).toHaveText('feature-a', { timeout: COLD_READ_MS });

    // And back to the default copy: no parameter.
    await elementView(page)
      .getByRole('list', { name: 'Copies of this element' })
      .getByRole('listitem')
      .first()
      .getByRole('link')
      .click();
    await expect(page).toHaveURL(new RegExp(`/e/${LOGIN}$`));
  });

  test('a copy without the element shows Not on <branch> as a state of the page, not a redirect', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    // feature-a removed the session timeout: find its key from the filter, then address the element.
    await openList(page, c);
    const key = await chooseCopy(page, 'feature-a');
    await page.goto(`${c.origin}/p/${c.pids[0]}/e/${TIMEOUT}?copy=${key}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Not on feature-a' })).toBeVisible({
      timeout: COLD_READ_MS,
    });
    // The address stays; the page offers the copies that hold the element, opened at once.
    await expect(page).toHaveURL(new RegExp(`/e/${TIMEOUT}\\?copy=${key}$`));
    await expect(page.getByText('This element is not on the copy feature-a')).toBeVisible();
    const list = page.getByRole('list', { name: 'Copies of this element' });
    await expect(list.getByRole('listitem').filter({ hasText: 'feature-a' })).toContainText('not on this copy');
    await expect(list.getByRole('listitem').filter({ hasText: 'feature-b' })).toContainText('on this copy');
    await expect(page.locator('.element-footer')).toHaveCount(0);
    // A choice from the list leaves the state.
    await list.getByRole('listitem').filter({ hasText: 'feature-b' }).getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Session timeout' })).toBeVisible({
      timeout: COLD_READ_MS,
    });
    await expect(elementView(page).locator('.branch-chip').first()).toHaveText('feature-b');
  });

  test('an element only in another copy opens there, and its address names the copy', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const fx = await fixtures.copy('kanban');
    await setRemoteHead(fx);
    // A new element committed on feature-a only: the default copy answers not found and the
    // fallback (spec-013 §7) finds it there, read-only, and the address is rewritten with the copy.
    const NEW = 'task-090-only-on-a';
    await addWorktree(fx, 'a', 'feature-a', [{ id: LOGIN, action: 'add', newId: NEW }]);
    const c = await consoles.start({ projects: [fx] });
    const view = await openElement(page, c, NEW);
    await expect(page).toHaveURL(new RegExp(`/e/${NEW}\\?copy=w[0-9a-f]{16}$`), { timeout: COLD_READ_MS });
    await expect(view.locator('.branch-chip').first()).toHaveText('feature-a');
    await expect(page.locator('.element-footer')).toHaveCount(0);
    // An id no copy holds stays the plain not found: no *Not on* state.
    await openConsole(page, c, { path: `/p/${c.pids[0]}/e/task-999-nowhere` });
    await expect(page.getByRole('alert').first()).toBeVisible({ timeout: COLD_READ_MS });
    await expect(page.getByRole('heading', { level: 1, name: /^Not on / })).toHaveCount(0);
  });

  test('N-193: the current copy is visibly marked, every badge carries the worktree icon, the controls are discoverable', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    const bg = (l: Locator): Promise<string> => l.evaluate((e) => getComputedStyle(e).backgroundColor);
    await openList(page, c);
    const links = copyFilter(page).getByRole('link');
    await expect(links).toHaveCount(3, { timeout: COLD_READ_MS });
    // A visible label names the filter, and the default copy (current) is visibly different from the others.
    await expect(page.locator('.filter-copies-label')).toBeVisible();
    await expect(page.locator('.filter-copies-label')).toHaveText('Copies');
    const defaultLink = links.first();
    await expect(defaultLink).toHaveAttribute('aria-current', 'true');
    const other = links.nth(1);
    expect(await bg(defaultLink)).not.toBe(await bg(other));
    // Every filter entry carries the same decorative icon.
    for (let i = 0; i < 3; i++) {
      const icon = links.nth(i).locator('svg.worktree-icon');
      await expect(icon).toHaveCount(1);
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
    await chooseCopy(page, 'feature-a');
    const current = copyFilter(page).getByRole('link', { name: 'feature-a' });
    await expect(current).toHaveAttribute('aria-current', 'true');
    expect(await bg(current)).not.toBe(await bg(links.first()));
    await expect(row(page, LOGIN).locator('.branch-chip svg.worktree-icon')).toHaveCount(1);

    // The element page: the selector button is a disclosure (the Fields presentation) and its current
    // entry, the default copy included, is visibly marked.
    const view = await openElement(page, c, LOGIN);
    const toggle = view.getByRole('button', { name: 'Copies', exact: true });
    expect(await toggle.evaluate((e) => getComputedStyle(e, '::before').borderLeftWidth)).toBe('6px');
    await toggle.click();
    const list = view.getByRole('list', { name: 'Copies of this element' });
    await expect(list.getByRole('listitem')).toHaveCount(3, { timeout: COLD_READ_MS });
    const items = list.getByRole('link');
    const defaultItem = items.first();
    await expect(defaultItem).toHaveAttribute('aria-current', /^(true|page)$/);
    expect(await bg(defaultItem)).not.toBe(await bg(items.nth(1)));
    for (let i = 0; i < 3; i++) await expect(items.nth(i).locator('svg.worktree-icon')).toHaveCount(1);
  });

  test('N-195: a very long branch name never widens the page at 400 px, in both themes; the icon and the name stay', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const LONG = `feature-${'long-segment-'.repeat(12)}end`;
    const fx = await fixtures.copy('kanban');
    await setRemoteHead(fx);
    await addWorktree(fx, 'l', LONG, [{ id: LOGIN, action: 'change' }]);
    const c = await consoles.start({ projects: [fx] });
    await page.setViewportSize({ width: 400, height: 800 });
    const noOverflow = async (): Promise<void> => {
      const w = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        view: document.documentElement.clientWidth,
      }));
      expect(w.doc).toBeLessThanOrEqual(w.view);
    };
    const chipsOk = async (chips: Locator): Promise<void> => {
      expect(await chips.count()).toBeGreaterThan(0);
      for (let i = 0; i < (await chips.count()); i++) {
        const chip = chips.nth(i);
        await expect(chip.locator('svg.worktree-icon')).toBeVisible();
        const name = chip.locator('bdi');
        if (i > 0 || (await name.textContent()) === LONG) await expect(name).toHaveAttribute('title', /\S/);
        await expect(name).toBeVisible();
        const box = await chip.boundingBox();
        expect(box!.width).toBeLessThanOrEqual(400);
      }
    };
    await openList(page, c);
    await expect(copyFilter(page).getByRole('link')).toHaveCount(2, { timeout: COLD_READ_MS });
    const longLink = copyFilter(page).getByRole('link').nth(1);
    await expect(longLink.locator('bdi')).toHaveAttribute('title', LONG);
    await longLink.click();
    await expect(page).toHaveURL(/[?&]copy=w[0-9a-f]{16}/);
    await expect(row(page, LOGIN).locator('.branch-chip')).toBeVisible({ timeout: COLD_READ_MS });
    const key = new URL(page.url()).searchParams.get('copy')!;
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await noOverflow();
      await chipsOk(page.locator('.memory-row .branch-chip, .filter-copies .branch-chip'));
    }

    const view = await openElement(page, c, LOGIN, `?copy=${key}`);
    await view.getByRole('button', { name: 'Copies', exact: true }).click();
    await expect(view.getByRole('list', { name: 'Copies of this element' }).getByRole('listitem')).toHaveCount(2, {
      timeout: COLD_READ_MS,
    });
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await noOverflow();
      await chipsOk(view.locator('.branch-chip'));
    }
  });

  test('task-144 AC-1: the element id stays readable beside the branch chip at 400 px (feature-a, feature-b, a long branch)', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const LONG = `feature-${'long-segment-'.repeat(12)}end`;
    const fx = await twoWorktrees(fixtures);
    await addWorktree(fx, 'l', LONG, [{ id: LOGIN, action: 'change' }]);
    const c = await consoles.start({ projects: [fx] });
    await page.setViewportSize({ width: 400, height: 800 });
    await openList(page, c);
    const keys: Array<{ label: string; eid: string; key: string }> = [];
    for (const [label, eid] of [
      ['feature-a', LOGIN],
      ['feature-b', TIMEOUT],
      [LONG, LOGIN],
    ] as const) {
      await openList(page, c);
      const key = await chooseCopy(page, label);
      keys.push({ label, eid, key });
    }
    for (const { label, eid, key } of keys) {
      const view = await openElement(page, c, eid, `?copy=${key}`);
      const chip = view.locator('.drawer-topline .branch-chip');
      await expect(chip, label).toBeVisible({ timeout: COLD_READ_MS });
      const id = view.locator('.drawer-topline .element-id');
      const m = await id.evaluate((e) => {
        const el = e as HTMLElement;
        const w = el.getBoundingClientRect().width;
        const keep = el.style.whiteSpace;
        el.style.whiteSpace = 'nowrap';
        const natural = el.scrollWidth;
        el.style.whiteSpace = keep;
        return { w, natural, scroll: el.scrollWidth, client: el.clientWidth };
      });
      // The whole id is readable on one line: not clipped, as wide as its text.
      expect.soft(m.scroll, `${label}: id clipped`).toBeLessThanOrEqual(m.client);
      expect.soft(m.w, `${label}: id squeezed`).toBeGreaterThanOrEqual(m.natural - 1);
      // No overlap between the id and the chip or the tags.
      const idBox = (await id.boundingBox())!;
      const others = view.locator('.drawer-topline .branch-chip, .drawer-topline .type-tag');
      for (let i = 0; i < (await others.count()); i++) {
        const b = (await others.nth(i).boundingBox())!;
        const apart =
          idBox.x + idBox.width <= b.x + 0.5 ||
          b.x + b.width <= idBox.x + 0.5 ||
          idBox.y + idBox.height <= b.y + 0.5 ||
          b.y + b.height <= idBox.y + 0.5;
        expect(apart, `${label}: id overlaps item ${i}`).toBe(true);
      }
      const sw = await page.evaluate(() => document.scrollingElement!.scrollWidth);
      expect(sw, `${label}: sideways scroll`).toBeLessThanOrEqual(400);
    }
  });

  test('0 serious or critical axe violations on the touched screens, in both themes', async ({
    page,
    fixtures,
    consoles,
  }) => {
    const c = await consoles.start({ projects: [await twoWorktrees(fixtures)] });
    await openList(page, c);
    await expect(copyFilter(page).getByRole('link')).toHaveCount(3, { timeout: COLD_READ_MS });
    const key = await chooseCopy(page, 'feature-a');
    await expect(row(page, LOGIN).locator('.branch-chip')).toBeVisible();
    expect(await scanThemes(page)).toEqual([]);

    const view = await openElement(page, c, LOGIN, `?copy=${key}`);
    await expect(view.getByRole('list', { name: 'Copies of this element' })).toBeVisible({ timeout: COLD_READ_MS });
    await expect(view.locator('.branch-chip').first()).toBeVisible();
    expect(await scanThemes(page)).toEqual([]);

    await openConsole(page, c, { path: `/p/${c.pids[0]}/e/${TIMEOUT}?copy=${key}` });
    await expect(page.getByRole('heading', { level: 1, name: 'Not on feature-a' })).toBeVisible({
      timeout: COLD_READ_MS,
    });
    expect(await scanThemes(page)).toEqual([]);
  });
});
