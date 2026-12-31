// task-135 — the palette's ranking (spec-016 §5), a pure function: the four ranks, the ties by kind,
// the empty query, the cap of 50 and the total. Red first: `web/src/palette/rank.ts` is new.
import { describe, expect, it } from 'vitest';
import { MAX_RESULTS, rank, type PaletteItem } from '../../../web/src/palette/rank.js';

function element(id: string, title: string, shortId?: string): PaletteItem {
  return {
    kind: 'element',
    key: `/e/${id}`,
    label: `${shortId ?? id} · ${title}`,
    id,
    title,
    ...(shortId ? { shortId } : {}),
  };
}
function action(id: string, title: string, shortId?: string): PaletteItem {
  return {
    kind: 'action',
    key: `/e/${id}`,
    label: `Approve ${shortId ?? id} · ${title}`,
    id,
    title,
    ...(shortId ? { shortId } : {}),
  };
}
const page = (label: string): PaletteItem => ({ kind: 'page', key: `/p/x/${label.toLowerCase()}`, label });
const project = (name: string): PaletteItem => ({ kind: 'project', key: `/p/${name}`, label: `Switch to ${name}` });
const ingestion: PaletteItem = { kind: 'ingestion', key: '', label: 'Start an ingestion', disabled: true };

const keys = (items: PaletteItem[], q: string) => rank(items, q).results.map((r) => r.key);

describe('rank — the four ranks of spec-016 §5', () => {
  it('rank 1 beats rank 2, 3 and 4 ("timeline": the page over an id prefix, a word start, a containing text)', () => {
    const items = [
      element('task-9-xtimelinex', 'Contains it'),
      element('task-8-b', 'Timeline of the sprint'),
      element('timeline-1-c', 'Prefix of the id'),
      page('Timeline'),
    ];
    expect(keys(items, 'timeline')).toEqual([
      '/p/x/timeline',
      '/e/timeline-1-c',
      '/e/task-8-b',
      '/e/task-9-xtimelinex',
    ]);
  });

  it('rank 2: an id or short id beginning with the query', () => {
    const items = [element('bug-003-crash', 'Other', 'bug-003'), element('task-003-logout', 'Logout', 'task-003')];
    expect(keys(items, 'task-0')).toEqual(['/e/task-003-logout']);
    expect(keys(items, 'bug-003')).toEqual(['/e/bug-003-crash']);
  });

  it('rank 3: a word of the title starts with the query (after a space or - _ . / ·)', () => {
    const items = [
      element('a', 'the login form'),
      element('b', 'pre-login step'),
      element('c', 'snake_login case'),
      element('d', 'path/login'),
      element('e', 'x.login'),
      element('f', 'xx · login'),
      element('g', 'relogin'),
    ];
    const found = keys(items, 'login');
    expect(found.slice(0, 6).sort()).toEqual(['/e/a', '/e/b', '/e/c', '/e/d', '/e/e', '/e/f']);
    expect(found[6]).toBe('/e/g'); // rank 4: contained only
  });

  it('rank 4: a text containing the query; no text, no entry', () => {
    const items = [element('a', 'relogin'), element('b', 'unrelated')];
    expect(keys(items, 'login')).toEqual(['/e/a']);
  });

  it('compares case-insensitively and trims the query', () => {
    expect(keys([element('task-1-a', 'Login Form')], '  LOGIN ')).toEqual(['/e/task-1-a']);
  });

  it('searches the id, the short id and the title of an element, the label of the others', () => {
    expect(keys([element('task-003-logout', 'Out', 'task-003')], 'task-003')).toHaveLength(1);
    expect(keys([element('task-003-logout', 'Out', 'task-003')], 'logout')).toHaveLength(1);
    expect(keys([project('custom'), page('Memory'), ingestion], 'custom')).toEqual(['/p/custom']);
    expect(keys([project('custom'), page('Memory'), ingestion], 'ingestion')).toEqual(['']);
  });
});

describe('rank — ties and order', () => {
  it('ties go by kind (pages, actions, elements, projects, ingestion), then in the given order', () => {
    const items = [
      project('zz-same'),
      element('e2', 'same thing'),
      ingestion,
      action('a1', 'same thing'),
      page('Same thing'),
      element('e1', 'same thing'),
    ];
    // Every entry but the ingestion holds the word "same" (rank 3).
    expect(rank(items, 'same').results.map((r) => `${r.kind}:${r.key}`)).toEqual([
      'page:/p/x/same thing',
      'action:/e/a1',
      'element:/e/e2',
      'element:/e/e1',
      'project:/p/zz-same',
    ]);
  });

  it('"task-003": the element and its action row tie, the action wins by kind', () => {
    const items = [element('task-003-logout', 'Logout', 'task-003'), action('task-003-logout', 'Logout', 'task-003')];
    expect(rank(items, 'task-003').results.map((r) => r.kind)).toEqual(['action', 'element']);
  });
});

describe('rank — the empty query', () => {
  const items = [
    element('task-1-a', 'An element'),
    project('custom'),
    page('Memory'),
    action('task-2-b', 'An action'),
    ingestion,
    page('Today'),
  ];

  it('lists the actions first, then the pages; no element and no project', () => {
    const shown = rank(items, '').results;
    expect(shown.map((r) => r.kind)).toEqual(['action', 'page', 'page']);
    expect(shown.filter((r) => r.kind === 'page').map((r) => r.label)).toEqual(['Memory', 'Today']);
  });

  it('treats a blank query as empty', () => {
    expect(rank(items, '   ').results.map((r) => r.kind)).toEqual(['action', 'page', 'page']);
  });
});

describe('rank — the cap of 50 and the total', () => {
  const many = Array.from({ length: 73 }, (_, i) => element(`task-${String(i).padStart(3, '0')}-x`, 'Same'));

  it('shows at most 50 results and counts every match', () => {
    expect(MAX_RESULTS).toBe(50);
    const r = rank(many, 'task-');
    expect(r.results).toHaveLength(50);
    expect(r.total).toBe(73);
  });

  it('keeps the total equal to the shown count under the cap', () => {
    const r = rank(many.slice(0, 3), 'task-');
    expect(r.results).toHaveLength(3);
    expect(r.total).toBe(3);
  });

  it('says zero for no match', () => {
    expect(rank(many, 'zzz-no-such-thing')).toEqual({ results: [], total: 0 });
  });
});
