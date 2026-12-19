// @vitest-environment jsdom
// task-111 AC-1, AC-3 (D111-4, D111-5) — the element read's `taxonomy` on the element page and the
// side panel: the UI category tag of the element and of each reference, the missing required
// reference warning and the `capped` line, on the whole application with a stubbed API; the cost of
// `referenceLookup` for N and 2N references. A project with no `ui.yaml`: `taxonomy-absent`.
import type { ElementDetail, MemoryHistory, Today } from '@wingfoil-ui/contracts';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keyCatalogue } from '../../../web/scripts/catalogue.mjs';
import { stopEventStream } from '../../../web/src/api/events.js';
import { referenceLookup } from '../../../web/src/element/model.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_a';
const EID = 'el-002-reset';
const BASE = `/api/p/${PID}/elements/${EID}`;

type Taxonomy = NonNullable<ElementDetail['taxonomy']>;

const TAXONOMY: Taxonomy = {
  category: 'work',
  references: [
    { field: 'ref', value: 'US-1', category: 'requirement' },
    { field: 'links', value: 'adr-001-b', category: 'decision' },
  ],
  capped: false,
};

const FRONTMATTER = {
  id: EID,
  type: 'kind-a',
  title: 'Password reset',
  status: 's1',
  ref: 'US-1',
  links: ['adr-001-b', 'free text'],
};

function detail(taxonomy: Taxonomy, frontmatter: ElementDetail['frontmatter'] = FRONTMATTER): ElementDetail {
  return {
    element: {
      path: 'docs/el.md',
      id: EID,
      title: 'Password reset',
      type: 'kind-a',
      status: 's1',
      tags: [],
      localChanges: false,
    },
    frontmatter,
    body: 'A body.\n',
    states: { sequence: ['s1', 's2'], gates: {} },
    taxonomy,
  };
}

const HISTORY: MemoryHistory = { id: EID, path: 'docs/el.md', entries: [] };

const TODAY: Today = { view: 'approver', requiresYou: [], waitingOnOthers: [] };

function api(body: ElementDetail): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [`/api/p/${PID}`]: {
      status: 200,
      body: header({
        identity: { kind: 'member', email: 'morgan@example.test', name: 'Morgan', roles: ['approver'] },
        roleViews: ['approver'],
        roleView: 'approver',
      }),
    },
    [`/api/p/${PID}/today?view=approver`]: { status: 200, body: TODAY },
    [`/api/p/${PID}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`/api/p/${PID}/events/memory?limit=10`]: { status: 200, body: { events: [] } },
    [BASE]: { status: 200, body },
    [`${BASE}/history`]: { status: 200, body: HISTORY },
  };
}

beforeEach(() => {
  resetSession();
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener(): void {}
      close(): void {}
    },
  );
});
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

/** The element page of `body`, once shown. */
async function openPage(body: ElementDetail, catalogue?: Record<string, string>): Promise<HTMLElement> {
  stubApi(api(body));
  renderApp(`/p/${PID}/e/${EID}`, catalogue);
  const page = await screen.findByRole('region', { name: 'Password reset' });
  await within(page).findByText('A body.');
  return page;
}

/** The References section of the element view `root`. */
function referencesOf(root: HTMLElement): HTMLElement {
  return root.querySelector<HTMLElement>('[aria-labelledby="element-fields"]')!;
}

/** The text of each category tag under `root`: the element holding the hidden prefix. */
function tags(root: HTMLElement): string[] {
  return within(root)
    .queryAllByText('UI category:')
    .map((prefix) => prefix.parentElement!.textContent.replace(/^UI category:\s*/, ''));
}

/** The warning paragraph under `root`, `undefined` for none. */
function warningOf(root: HTMLElement): HTMLElement | undefined {
  return [...root.querySelectorAll('p')].find((p) => p.textContent.includes('Missing required references'));
}

describe('UI categories of the element shown (G-01.9)', () => {
  it('tags the element after its type, and each reference beside its value', async () => {
    const page = await openPage(detail(TAXONOMY));
    const topline = page.querySelector<HTMLElement>('.drawer-topline')!;
    expect(tags(topline)).toEqual(['work']);
    const type = topline.querySelector('.type-tag')!;
    expect(type.textContent).toBe('kind-a');
    const prefix = within(topline).getByText('UI category:');
    expect(prefix.classList.contains('visually-hidden')).toBe(true);
    expect(type.compareDocumentPosition(prefix) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const references = referencesOf(page);
    expect(tags(references)).toEqual(['requirement', 'decision']);
    const values = [...references.querySelectorAll('.field-value')].map((v) => v.textContent);
    expect(values).toEqual(['US-1', 'adr-001-b', 'free text']);
    expect(warningOf(page)).toBeUndefined();
    expect(references.textContent).not.toMatch(/incomplete/i);
  });

  it('tags the element and its references in the side panel', async () => {
    stubApi(api(detail(TAXONOMY)));
    renderApp(`/p/${PID}/today?panel=${EID}`);
    const panel = await screen.findByRole('dialog', { name: 'Password reset' });
    await within(panel).findByText('A body.');
    expect(tags(panel.querySelector<HTMLElement>('.drawer-topline')!)).toEqual(['work']);
    expect(tags(referencesOf(panel))).toEqual(['requirement', 'decision']);
  });

  it('shows no tag in the header for a type with no category', async () => {
    const { category: _none, ...rest } = TAXONOMY;
    const page = await openPage(detail(rest));
    expect(tags(referencesOf(page))).toEqual(['requirement', 'decision']);
    expect(tags(page.querySelector<HTMLElement>('.drawer-topline')!)).toEqual([]);
  });
});

describe('the missing required reference warning (G-01.10)', () => {
  it('names every missing category in text, its icon hidden, before the fields, not as an alert', async () => {
    const page = await openPage(detail({ ...TAXONOMY, references: [], missingCategories: ['requirement', 'feature'] }));
    const warning = warningOf(referencesOf(page))!;
    expect(warning).toBeDefined();
    expect(warning.textContent).toMatch(/Missing required references: requirement\b.*\bfeature$/);
    expect(warning.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1);
    expect(warning.closest('[role="alert"]')).toBeNull();
    const list = referencesOf(page).querySelector('dl')!;
    expect(warning.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('warns also when the element has no other field', async () => {
    const page = await openPage(
      detail(
        { category: 'work', references: [], missingCategories: ['requirement'], capped: false },
        { id: EID, type: 'kind-a', title: 'Password reset', status: 's1' },
      ),
    );
    const references = referencesOf(page);
    expect(warningOf(references)?.textContent).toMatch(/Missing required references: requirement$/);
    expect(within(references).getByText('No other fields in the document.')).toBeTruthy();
  });

  it('says that categories and warnings may be incomplete for a capped element', async () => {
    const page = await openPage(detail({ ...TAXONOMY, capped: true }));
    expect(referencesOf(page).textContent).toMatch(/incomplete/i);
  });

  it('takes its texts from the catalogue', async () => {
    stubApi(api(detail({ ...TAXONOMY, missingCategories: ['feature'], capped: true })));
    renderApp(`/p/${PID}/e/${EID}`, keyCatalogue(en));
    const page = await screen.findByRole('region', { name: 'Password reset' });
    await within(page).findByText('A body.');
    expect(page.textContent).not.toMatch(/UI category:|Missing required references|may be incomplete/i);
    expect(referencesOf(page).textContent).toContain('feature');
  });
});

describe('referenceLookup', () => {
  it('gives the category of a value', () => {
    const lookup = referenceLookup(TAXONOMY.references);
    expect(lookup.get('US-1')).toBe('requirement');
    expect(lookup.get('adr-001-b')).toBe('decision');
    expect(lookup.get('free text')).toBeUndefined();
  });

  it('costs linear time: 2N references at most 3 × N references plus a constant', () => {
    const run = (n: number): number => {
      const distinct = Array.from({ length: n / 2 }, (_, i) => `US-D-${i}`);
      const values = [...distinct, ...Array.from({ length: n / 2 }, () => 'US-R')];
      const references: Taxonomy['references'] = values.map((value) => ({
        field: 'ref',
        value,
        category: 'requirement',
      }));
      let shortest = Infinity;
      for (let i = 0; i < 2; i++) {
        const from = performance.now();
        const lookup = referenceLookup(references);
        const found = values.filter((v) => lookup.get(v) !== undefined).length;
        shortest = Math.min(shortest, performance.now() - from);
        expect(found).toBe(n);
      }
      return Math.max(shortest, 1);
    };
    const n = 40_000;
    const t1 = run(n);
    expect(run(2 * n)).toBeLessThanOrEqual(3 * t1 + 250);
  }, 120_000);
});
