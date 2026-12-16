// The sidebar registry (routes/nav.ts): built from the routes' `staticData.nav`, ordered by group
// (ux-reference §2) and by NAV_ORDER whatever the order of the routes in the tree (merge-friendly).
import { expect, it } from 'vitest';
import { NAV_ORDER, navGroups, type NavGroupId, type NavRoute } from '../../../web/src/routes/nav.js';

const route = (id: string, group: NavGroupId, order: number): NavRoute => ({
  id,
  fullPath: id,
  options: { staticData: { nav: { group, order, label: { id: `shell.nav.${id}` } } } },
});

it('groups and orders the views independently of the route order', () => {
  const routes = [
    route('/p/$pid/team', 'rules', NAV_ORDER.team),
    route('/p/$pid/memory', 'work', NAV_ORDER.memory),
    route('/p/$pid/dna', 'rules', NAV_ORDER.dna),
    { id: '/p/$pid', fullPath: '/p/$pid', options: {} },
    route('/p/$pid/workflow', 'work', NAV_ORDER.workflow),
  ];
  const shape = (rs: NavRoute[]) => navGroups(rs).map((g) => [g.id, g.items.map((i) => i.to)]);
  expect(shape(routes)).toEqual([
    ['work', ['/p/$pid/workflow', '/p/$pid/memory']],
    ['rules', ['/p/$pid/dna', '/p/$pid/team']],
  ]);
  expect(shape([...routes].reverse())).toEqual(shape(routes));
});

it('drops empty groups and routes without a sidebar entry', () => {
  expect(navGroups([{ id: '/', fullPath: '/', options: {} }])).toEqual([]);
});

it('follows ux-reference §2 in each group', () => {
  expect(NAV_ORDER.workflow < NAV_ORDER.memory && NAV_ORDER.memory < NAV_ORDER.traceability).toBe(true);
  expect(NAV_ORDER.traceability < NAV_ORDER.timeline).toBe(true);
  expect(NAV_ORDER.dna < NAV_ORDER.directives && NAV_ORDER.directives < NAV_ORDER.team).toBe(true);
  expect(NAV_ORDER.team < NAV_ORDER.documentation && NAV_ORDER.files < NAV_ORDER.artifacts).toBe(true);
});

it('puts Today first, in the heading-less start group (task-036, D36-2)', () => {
  const groups = navGroups([
    route('/p/$pid/memory', 'work', NAV_ORDER.memory),
    route('/p/$pid/today', 'start', NAV_ORDER.today),
  ]);
  expect(groups.map((g) => [g.id, g.label?.id, g.items.map((i) => i.to)])).toEqual([
    ['start', undefined, ['/p/$pid/today']],
    ['work', 'shell.nav.group.work', ['/p/$pid/memory']],
  ]);
});

// task-041 (D41-2, Wave 5 C3; ux-reference §2 "pinned at bottom → Configuration · git status"):
// Configuration is in the heading-less `pinned` group, always the last group of the nav (the CSS
// pushes the last group to the bottom of the sidebar).
it('puts Configuration last, in the heading-less pinned group', () => {
  const groups = navGroups([
    route('/p/$pid/configuration', 'pinned', NAV_ORDER.configuration),
    route('/p/$pid/files', 'repository', NAV_ORDER.files),
    route('/p/$pid/today', 'start', NAV_ORDER.today),
  ]);
  expect(groups.map((g) => [g.id, g.label?.id, g.items.map((i) => i.to)])).toEqual([
    ['start', undefined, ['/p/$pid/today']],
    ['repository', 'shell.nav.group.repository', ['/p/$pid/files']],
    ['pinned', undefined, ['/p/$pid/configuration']],
  ]);
});

// task-110 (D110-2): a route may declare a badge component on its sidebar entry; it reaches the item.
it('carries the badge a route declares on its entry (task-110)', () => {
  const Badge = () => null;
  const withBadge: NavRoute = {
    id: '/p/$pid/today',
    fullPath: '/p/$pid/today',
    options: { staticData: { nav: { group: 'start', order: NAV_ORDER.today, label: { id: 'x' }, badge: Badge } } },
  };
  const plain = route('/p/$pid/memory', 'work', NAV_ORDER.memory);
  const items = navGroups([withBadge, plain]).flatMap((g) => g.items);
  expect(items.map((i) => [i.to, i.badge])).toEqual([
    ['/p/$pid/today', Badge],
    ['/p/$pid/memory', undefined],
  ]);
});
