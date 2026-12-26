// @vitest-environment jsdom
// task-129 — Configuration › Identity (US-S-12 S-12.4, US-S-13 S-13.4, AC-1, AC-2; ux-reference
// *Identity*) on the whole application with a stubbed API: a sub-tab link, the email with its
// source, the member and the roles, or "not in the team" with the effect and the link to *How to
// join*; the edge states (no identity, ambiguous, several roles); visible escapes.
import type { ProjectHeader } from '@wingfoil-ui/contracts';
import { cleanup, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import en from '../../../web/src/i18n/en.json' with { type: 'json' };
import { resetSession } from '../../../web/src/session/session.js';
import { header, riley } from '../project/header-data.js';
import { renderApp, serverInfo } from '../shell/render.js';

const PAGE = '/p/p_a/configuration/identity';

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

/** The API with `h` as the project header. */
function stub(h: ProjectHeader): void {
  const failed = { error: { code: 'internal', message: 'x' } };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      let body: unknown;
      let status = 200;
      if (url === '/api/server') body = serverInfo().body;
      else if (url === '/api/projects')
        body = { projects: [{ id: 'p_a', name: 'kanban', path: '/x/kanban', remote: '', availability: 'ok' }] };
      else if (url === '/api/p/p_a') body = h;
      else if (url === '/api/p/p_a/config') body = { dna: failed, paths: failed, workflows: failed, types: failed };
      else {
        status = 404;
        body = { error: { code: 'not-found', message: 'Not found' } };
      }
      return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    }),
  );
}

/** `h` with the new optional `source` on its identity (the contract gains it in the green step). */
const withSource = (h: ProjectHeader, source: string): ProjectHeader =>
  ({ ...h, identity: { ...h.identity, source } }) as unknown as ProjectHeader;

const panel = () => screen.findByRole('heading', { level: 2, name: 'Identity' });

/** The Identity tab itself: the shell header and the banner repeat the email, the name and the read-only effect. */
const tab = () => within(screen.getByRole('region', { name: 'Identity' }));

it('is a fourth sub-tab link of Configuration, after Progress', async () => {
  stub(header());
  renderApp(PAGE);
  await panel();
  const nav = screen.getByRole('navigation', { name: 'Configuration sections' });
  expect(
    within(nav)
      .getAllByRole('link')
      .map((l) => l.textContent),
  ).toEqual(['UI settings', 'Taxonomy', 'Progress', 'Identity']);
  expect(within(nav).getByRole('link', { name: 'Identity' }).getAttribute('aria-current')).toBe('page');
});

it('S-12.4 — a member: the email with its source, the matched member, the roles and the role views', async () => {
  stub(
    withSource(
      header({
        identity: {
          kind: 'member',
          email: 'morgan@example.test',
          name: 'Morgan Reyes',
          roles: ['approver', 'tech-lead'],
        },
        roleViews: ['approver', 'tech-lead'],
        roleView: 'approver',
      }),
      'repository',
    ),
  );
  renderApp(PAGE);
  await panel();
  expect(await tab().findByText('morgan@example.test')).toBeTruthy();
  expect(tab().getByText('Repository git configuration')).toBeTruthy();
  expect(tab().getByText('Morgan Reyes')).toBeTruthy();
  const roles = tab().getByRole('list', { name: 'Roles' });
  expect(
    within(roles)
      .getAllByRole('listitem')
      .map((li) => li.textContent),
  ).toEqual(['approver', 'tech-lead']);
  const views = tab().getByRole('list', { name: 'Role views' });
  expect(within(views).getAllByRole('listitem')).toHaveLength(2);
});

it('names the global configuration and the environment as sources', async () => {
  stub(withSource(header(), 'global'));
  renderApp(PAGE);
  await panel();
  expect(await screen.findByText('Global git configuration')).toBeTruthy();
  cleanup();
  stub(withSource(header(), 'environment'));
  renderApp(PAGE);
  await panel();
  expect(await screen.findByText('The GIT_AUTHOR_EMAIL variable')).toBeTruthy();
});

it('S-13.4 — not in the team: the effect and the link to How to join', async () => {
  stub(withSource(riley(), 'global'));
  renderApp(PAGE);
  await panel();
  expect(await tab().findByText('riley@example.test')).toBeTruthy();
  expect(tab().getByText('Not in the team')).toBeTruthy();
  expect(tab().getByText(/read-only/i)).toBeTruthy();
  const user = userEvent.setup();
  await user.click(tab().getByRole('button', { name: 'How to join this project' }));
  expect(await screen.findByRole('dialog', { name: 'How to join this project' })).toBeTruthy();
});

it('an email is rendered as text with visible escapes', async () => {
  stub({ ...riley(), identity: { kind: 'not-in-team', email: 'a\u202eb@example.test' } });
  renderApp(PAGE);
  await panel();
  await tab().findByText('Not in the team');
  const text = screen.getByRole('region', { name: 'Identity' }).textContent ?? '';
  expect(text).toContain('a\\u202eb@example.test');
  expect(text).not.toContain('\u202e');
});

it('no identity: says that no email is set, with the read-only effect', async () => {
  stub(header({ identity: { kind: 'no-identity' }, roleViews: [], roleView: null }));
  renderApp(PAGE);
  await panel();
  expect(await tab().findByText(/no .*email.* is set/i)).toBeTruthy();
  expect(tab().getByText(/read-only/i)).toBeTruthy();
  expect(tab().queryByRole('list', { name: 'Roles' })).toBeNull();
});

it('an ambiguous email names the matching members', async () => {
  stub(header({ identity: { kind: 'ambiguous', email: 'riley@example.test', members: ['Riley', 'Rob'] } }));
  renderApp(PAGE);
  await panel();
  const list = await screen.findByRole('list', { name: 'Matching members' });
  expect(
    within(list)
      .getAllByRole('listitem')
      .map((li) => li.textContent),
  ).toEqual(['Riley', 'Rob']);
});

it('a member with several roles shows one chip per role', async () => {
  stub(
    header({
      identity: { kind: 'member', email: 'alex@example.test', name: 'Alex', roles: ['tech-lead', 'developer', 'qa'] },
    }),
  );
  renderApp(PAGE);
  await panel();
  const roles = await screen.findByRole('list', { name: 'Roles' });
  expect(within(roles).getAllByRole('listitem')).toHaveLength(3);
});

it('the strings are in the catalogue', () => {
  const catalogue = en as Record<string, string>;
  expect(catalogue['settings.tab.identity']).toBe('Identity');
  expect(Object.keys(catalogue).filter((k) => k.startsWith('settings.identity.')).length).toBeGreaterThan(0);
});
