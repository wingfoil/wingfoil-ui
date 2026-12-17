// @vitest-environment jsdom
// task-112 — the frontmatter "Fields" box before the rendered element document (US-G-03, G-03.5;
// ux-reference §4.2): a disclosure, collapsed by default, listing every frontmatter field with its
// value as text, on the element page, in the side panel and in the *Open document* dialog. List,
// nested and empty values, no frontmatter (no box), and the display-text escapes (AC-2, AC-3).
import type { ElementDetail, MemoryHistory } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { keyCatalogue } from '../../../web/scripts/catalogue.mjs';
import { stopEventStream } from '../../../web/src/api/events.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const EID = 'dl-002-x';
const OTHER = 'dl-003-y';
const TITLE = 'Use Fastify';
const API = `/api/p/${PID}`;
const BODY = '## Context\n\nWe pick **Fastify**.\n';

const CORE = { id: EID, type: 'decision-log', title: TITLE, status: 'in-discussion' };
const FIELDS = { ...CORE, ref: 'US-G-03' };

function detail(frontmatter: Record<string, unknown>, id = EID, body = BODY, title = TITLE): ElementDetail {
  return {
    element: {
      path: `docs/04_memory/dls/${id}.md`,
      id,
      title,
      type: 'decision-log',
      status: 'in-discussion',
      tags: [],
      localChanges: false,
    },
    // Any mapping: the empty one stands for "no frontmatter".
    frontmatter: frontmatter as ElementDetail['frontmatter'],
    body,
    states: { sequence: ['draft', 'in-discussion', 'ready'], gates: {} },
  };
}

function history(id: string): MemoryHistory {
  return { id, path: `docs/04_memory/dls/${id}.md`, entries: [] };
}

function api(frontmatter: Record<string, unknown>, body = BODY): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'custom', path: '/x', remote: null, availability: 'available' }] },
    },
    [`${API}`]: { status: 200, body: header({ kind: 'no-identity' }) },
    [`${API}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
    [`${API}/elements/${EID}`]: { status: 200, body: detail(frontmatter, EID, body) },
    [`${API}/elements/${EID}/history`]: { status: 200, body: history(EID) },
    [`${API}/elements/${OTHER}`]: {
      status: 200,
      body: detail({ ...CORE, id: OTHER, title: 'Other' }, OTHER, BODY, 'Other'),
    },
    [`${API}/elements/${OTHER}/history`]: { status: 200, body: history(OTHER) },
  };
}

/** The element page's Summary section, once the body is rendered in it. */
async function summarySection(): Promise<HTMLElement> {
  const section = (await screen.findByRole('heading', { name: 'Summary' })).closest('section')!;
  await waitFor(() => expect(section.querySelector('.element-summary strong')?.textContent).toBe('Fastify'));
  return section;
}

/** Render the element page with `frontmatter` and return the Summary section. */
async function openPage(frontmatter: Record<string, unknown>): Promise<HTMLElement> {
  stubApi(api(frontmatter));
  renderApp(`/p/${PID}/e/${EID}`);
  return summarySection();
}

const boxButton = (scope: HTMLElement): HTMLElement => within(scope).getByRole('button', { name: 'Fields' });

/** The element the expanded disclosure `button` controls. */
function controlled(button: HTMLElement): HTMLElement {
  const id = button.getAttribute('aria-controls');
  expect(id).toBeTruthy();
  const panel = document.getElementById(id!);
  expect(panel).not.toBeNull();
  return panel!;
}

/** Expand the box of `scope` and return its top-level list. */
async function expand(scope: HTMLElement): Promise<HTMLElement> {
  const button = boxButton(scope);
  await userEvent.click(button);
  const panel = controlled(button);
  const list = panel.matches('dl') ? panel : panel.querySelector('dl');
  expect(list).not.toBeNull();
  return list as HTMLElement;
}

/** The names and value cells of one list level (a row may be wrapped in a `div`). */
function rows(list: Element): { name: string; value: Element }[] {
  const names = [...list.querySelectorAll(':scope > dt, :scope > div > dt')];
  const values = [...list.querySelectorAll(':scope > dd, :scope > div > dd')];
  expect(values).toHaveLength(names.length);
  return names.map((n, i) => ({ name: n.textContent!, value: values[i]! }));
}

/** The value cell of the field `name`. */
function valueOf(list: Element, name: string): Element {
  const row = rows(list).find((r) => r.name === name);
  expect(row, `no field ${name}`).toBeDefined();
  return row!.value;
}

/** `a` comes before `b` in the document, neither inside the other. */
function precedes(a: Element, b: Element): boolean {
  return a.compareDocumentPosition(b) === Node.DOCUMENT_POSITION_FOLLOWING;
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

it('is collapsed by default, before the rendered summary, and discloses every field (G-03.5)', async () => {
  const section = await openPage(FIELDS);
  const button = boxButton(section);
  expect(button.tagName).toBe('BUTTON');
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(button.hasAttribute('aria-controls')).toBe(false);
  expect(precedes(button, section.querySelector('.element-summary')!)).toBe(true);
  expect(section.querySelector('dl')).toBeNull();

  const list = await expand(section);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  // Every key, the four core ones included, in the order of the response.
  expect(rows(list).map((r) => [r.name, r.value.textContent])).toEqual(Object.entries(FIELDS));
  expect(precedes(list, section.querySelector('.element-summary')!)).toBe(true);
  // The box's names are not the References' `dt.field-name` (the strings check, D37-13).
  expect(list.querySelector('.field-name')).toBeNull();

  await userEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(button.hasAttribute('aria-controls')).toBe(false);
  expect(section.querySelector('dl')).toBeNull();
});

it('toggles with Enter and with Space', async () => {
  const section = await openPage(FIELDS);
  const button = boxButton(section);
  button.focus();
  await userEvent.keyboard('{Enter}');
  expect(button.getAttribute('aria-expanded')).toBe('true');
  await userEvent.keyboard(' ');
  expect(button.getAttribute('aria-expanded')).toBe('false');
});

it('lists list values, nested maps and lists of maps as nested lists, never as JSON', async () => {
  const section = await openPage({
    ...CORE,
    depends_on: ['task-001', 'task-002'],
    owner: { name: 'Casey', limits: { days: 3 }, areas: ['web', 'server'] },
    links: [{ to: 'dl-001' }, { to: 'dl-004' }],
  });
  const list = await expand(section);

  const items = (cell: Element): Element[] => [...cell.querySelectorAll(':scope > ul > li')];
  expect(items(valueOf(list, 'depends_on')).map((li) => li.textContent)).toEqual(['task-001', 'task-002']);

  const owner = valueOf(list, 'owner').querySelector(':scope > dl')!;
  expect(rows(owner).map((r) => r.name)).toEqual(['name', 'limits', 'areas']);
  expect(valueOf(owner, 'name').textContent).toBe('Casey');
  const limits = valueOf(owner, 'limits').querySelector(':scope > dl')!;
  expect(rows(limits).map((r) => [r.name, r.value.textContent])).toEqual([['days', '3']]);
  expect(items(valueOf(owner, 'areas')).map((li) => li.textContent)).toEqual(['web', 'server']);

  const links = items(valueOf(list, 'links'));
  expect(links).toHaveLength(2);
  expect(links.map((li) => rows(li.querySelector('dl')!).map((r) => [r.name, r.value.textContent]))).toEqual([
    [['to', 'dl-001']],
    [['to', 'dl-004']],
  ]);
  expect(list.textContent).not.toContain('{');
});

it('shows an empty value as a dash, and zero and false as written', async () => {
  const section = await openPage({ ...CORE, none: null, blank: '  ', list: [], map: {}, zero: 0, flag: false });
  const list = await expand(section);
  for (const name of ['none', 'blank', 'list', 'map']) expect(valueOf(list, name).textContent, name).toBe('—');
  expect(valueOf(list, 'zero').textContent).toBe('0');
  expect(valueOf(list, 'flag').textContent).toBe('false');
});

it('is not shown for a file with no frontmatter field', async () => {
  // The positive control: with a field, the box is there.
  expect(boxButton(await openPage(FIELDS))).toBeTruthy();
  cleanup();
  stopEventStream();
  resetSession();

  const section = await openPage({});
  expect(within(section).queryByRole('button', { name: 'Fields' })).toBeNull();
});

it('is in the document dialog after the view switch and before the body, in both modes', async () => {
  const section = await openPage(FIELDS);
  const pageButton = boxButton(section);
  await userEvent.click(pageButton);
  const pagePanelId = pageButton.getAttribute('aria-controls');
  await userEvent.click(within(section).getByRole('button', { name: 'Open document' }));
  const dialog = await screen.findByRole('dialog', { name: TITLE });
  const button = boxButton(dialog);
  const views = within(dialog).getByRole('radiogroup', { name: 'View' });
  const article = await within(dialog).findByRole('article', { name: TITLE });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(precedes(views, button)).toBe(true);
  expect(precedes(button, article)).toBe(true);
  const list = await expand(dialog);
  expect(rows(list).map((r) => r.name)).toEqual(Object.keys(FIELDS));
  // The page and the dialog are both in the DOM: their ids differ.
  expect(button.getAttribute('aria-controls')).not.toBe(pagePanelId);

  await userEvent.click(within(dialog).getByRole('radio', { name: 'Source' }));
  const source = within(dialog).getByRole('region', { name: 'Source' });
  expect(precedes(boxButton(dialog), source)).toBe(true);
});

it('is in the document dialog of an element with an empty body', async () => {
  stubApi(api(FIELDS, '   \n'));
  renderApp(`/p/${PID}/e/${EID}`);
  await userEvent.click(await screen.findByRole('button', { name: 'Open document' }));
  const dialog = await screen.findByRole('dialog', { name: TITLE });
  expect(precedes(boxButton(dialog), within(dialog).getByText('No content yet'))).toBe(true);
});

it('is in the side panel too', async () => {
  stubApi(api(FIELDS));
  renderApp(`/p/${PID}/directives?panel=${EID}`);
  const panel = await screen.findByRole('dialog', { name: TITLE });
  const section = within(panel).getByRole('heading', { name: 'Summary' }).closest('section')!;
  await waitFor(() => expect(section.querySelector('.element-summary strong')).not.toBeNull());
  const list = await expand(section);
  expect(rows(list).map((r) => r.name)).toEqual(Object.keys(FIELDS));
});

it('starts collapsed on another element', async () => {
  stubApi(api(FIELDS));
  const { router } = renderApp(`/p/${PID}/e/${EID}`);
  await expand(await summarySection());
  await router.navigate({ to: '/p/$pid/e/$eid', params: { pid: PID, eid: OTHER } });
  const other = await screen.findByRole('region', { name: 'Other' });
  const button = await within(other).findByRole('button', { name: 'Fields' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
});

it('names the button from the catalogue (element.frontmatter.title)', async () => {
  stubApi(api(FIELDS));
  renderApp(`/p/${PID}/e/${EID}`, keyCatalogue(en));
  expect(await screen.findByRole('button', { name: 'element.frontmatter.title' })).toBeTruthy();
});

it('shows HTML and Markdown in a value as text, its line breaks kept (AC-2)', async () => {
  const value = '<img src=x onerror="window.__pwned=1"> **bold** [a](https://example.test/x)\nsecond line';
  const list = await expand(await openPage({ ...CORE, note: value, list: ['<b>x</b>'] }));
  expect(valueOf(list, 'note').textContent).toBe(value);
  expect(valueOf(list, 'list').textContent).toBe('<b>x</b>');
  expect(list.querySelector('img, b, strong, a')).toBeNull();
});

it('escapes control and bidi characters in names, nested keys and values (AC-2)', async () => {
  const list = await expand(
    await openPage({
      ...CORE,
      'a‮b': 'c\x1bd',
      path: 'x\\y',
      nested: { 'k‮': ['v​w'] },
    }),
  );
  expect(valueOf(list, 'a\\u202eb').textContent).toBe('c\\x1bd');
  expect(valueOf(list, 'path').textContent).toBe('x\\\\y');
  const nested = valueOf(list, 'nested').querySelector(':scope > dl')!;
  expect(valueOf(nested, 'k\\u202e').textContent).toBe('v\\u200bw');
});

it('keeps a zero width joiner between two letters in a value, not in a name (task-087)', async () => {
  const list = await expand(await openPage({ ...CORE, n‍m: 'क‍ष', edge: 'a‍' }));
  expect(valueOf(list, 'n\\u200dm').textContent).toBe('क‍ष');
  expect(valueOf(list, 'edge').textContent).toBe('a\\u200d');
});

it('does not escape rejection_reason twice: the server already did', async () => {
  // As served: `neutralise` has written the escape and doubled the backslash.
  const served = 'see a\\u202eb in c\\\\d';
  const list = await expand(await openPage({ ...CORE, rejection_reason: served }));
  expect(valueOf(list, 'rejection_reason').textContent).toBe(served);
});

it('shows the served leaves of a structured rejection_reason, its keys escaped', async () => {
  const served = 'a\\u202eb';
  const list = await expand(await openPage({ ...CORE, rejection_reason: { 'k‮': [served] } }));
  const map = valueOf(list, 'rejection_reason').querySelector(':scope > dl')!;
  expect(valueOf(map, 'k\\u202e').textContent).toBe(served);
});
