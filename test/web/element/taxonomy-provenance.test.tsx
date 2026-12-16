// @vitest-environment jsdom
// task-111 review F1 (AC-2, G-01.9; spec-012 §1) — a category tag belongs to the value the server
// read the reference from: a top-level string, or a string item of a top-level list, of the named
// field. A value only shown with the same text (an item of a nested list, a number, a boolean, a
// map; another field) gets none, on the element page and the side panel.
import type { ElementDetail, MemoryHistory, Today } from '@wingfoil-ui/contracts';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_a';
const EID = 'el-002-reset';
const BASE = `/api/p/${PID}/elements/${EID}`;

type Taxonomy = NonNullable<ElementDetail['taxonomy']>;

function detail(fields: Record<string, unknown>, references: Taxonomy['references']): ElementDetail {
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
    frontmatter: { id: EID, type: 'kind-a', title: 'Password reset', status: 's1', ...fields },
    body: 'A body.\n',
    states: { sequence: ['s1', 's2'], gates: {} },
    taxonomy: { references, capped: false },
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

/** The two places an element is shown, each opened on `body`. */
const VIEWS: [string, (body: ElementDetail) => Promise<HTMLElement>][] = [
  [
    'element page',
    async (body) => {
      stubApi(api(body));
      renderApp(`/p/${PID}/e/${EID}`);
      const page = await screen.findByRole('region', { name: 'Password reset' });
      await within(page).findByText('A body.');
      return page;
    },
  ],
  [
    'side panel',
    async (body) => {
      stubApi(api(body));
      renderApp(`/p/${PID}/today?panel=${EID}`);
      const panel = await screen.findByRole('dialog', { name: 'Password reset' });
      await within(panel).findByText('A body.');
      return panel;
    },
  ],
];

/** Each value shown under `root` as `field=text`, followed by `[category]` when a tag follows it. */
function shown(root: HTMLElement): string[] {
  return [...root.querySelectorAll('.field-value')].map((value) => {
    const field = value.closest('.field-row')!.querySelector('.field-name')!.textContent;
    const next = value.nextElementSibling;
    const tag = next?.classList.contains('category-tag') ? `[${next.textContent.replace(/^UI category:\s*/, '')}]` : '';
    return `${field}=${value.textContent}${tag}`;
  });
}

const reference = (field: string, value: string): Taxonomy['references'][number] => ({
  field,
  value,
  category: 'requirement',
});

describe.each(VIEWS)('the source of a tagged value, %s', (_view, open) => {
  it('tags the list item itself, not the same text in a nested list', async () => {
    const root = await open(detail({ ref: ['US-1', ['US-1', ['US-1']]] }, [reference('ref', 'US-1')]));
    expect(shown(root)).toEqual(['ref=US-1[requirement]', 'ref=US-1', 'ref=US-1']);
  });

  it('tags no number, boolean or map shown with the text of a reference', async () => {
    const root = await open(
      detail({ ref: [7, '7', true, 'true', { a: 1 }, '{"a":1}'] }, [
        reference('ref', '7'),
        reference('ref', 'true'),
        reference('ref', '{"a":1}'),
      ]),
    );
    expect(shown(root)).toEqual([
      'ref=7',
      'ref=7[requirement]',
      'ref=true',
      'ref=true[requirement]',
      'ref={"a":1}',
      'ref={"a":1}[requirement]',
    ]);
  });

  it('tags a value only in the field the server names', async () => {
    const root = await open(
      detail({ ref: 'US-1', other: ['US-1', 'US-2'] }, [reference('ref', 'US-1'), reference('other', 'US-2')]),
    );
    expect(shown(root)).toEqual(['ref=US-1[requirement]', 'other=US-1', 'other=US-2[requirement]']);
  });
});
