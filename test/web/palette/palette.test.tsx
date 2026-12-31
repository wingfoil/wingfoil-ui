// @vitest-environment jsdom
// task-135 — the ⌘K dialog in the page (US-S-20, spec-016 §4–§6, AC-1, AC-2): the shortcut and the
// header's Search button, the combobox/listbox pattern, the dismissal (Close and Escape, not a click
// outside), the disabled ingestion entry, the actions' state texts and a title shown as text.
// Red first: `web/src/palette/` does not exist.
import type { PaletteResponse } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../project/header-data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_a';
const PALETTE = `/api/p/${PID}/palette`;

const index = (over: Partial<PaletteResponse> = {}): PaletteResponse => ({
  elements: [
    { id: 'task-003-logout', shortId: 'task-003', title: 'Logout', type: 'task', status: 'pending' },
    { id: 'task-001-login-form', shortId: 'task-001', title: 'Login form', type: 'task', status: 'done' },
  ],
  elementsMore: 0,
  actions: [
    { id: 'task-003-logout', shortId: 'task-003', title: 'Logout', type: 'task', status: 'pending', action: 'approve' },
  ],
  actionsState: 'shown',
  actionsMore: 0,
  ...over,
});

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: {
        projects: [
          { id: PID, name: 'kanban', path: '/x', remote: null, availability: 'ok' },
          { id: 'p_b', name: 'custom', path: '/y', remote: null, availability: 'ok' },
        ],
      },
    },
    [`/api/p/${PID}`]: { status: 200, body: header() },
    [PALETTE]: { status: 200, body: index() },
    ...over,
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

const dialog = () => screen.findByRole('dialog', { name: 'Command palette' });

async function openPalette(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('navigation', { name: 'Project views' });
  await user.keyboard('{Control>}k{/Control}');
  return dialog();
}

it('opens with Ctrl+K from a page of a project: a modal dialog with a combobox on a listbox', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  expect(d.getAttribute('aria-modal')).toBe('true');
  const input = within(d).getByRole('combobox');
  expect(input.getAttribute('aria-autocomplete')).toBe('list');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(input.getAttribute('aria-controls')).toBe(within(d).getByRole('listbox').id);
  expect(document.activeElement).toBe(input);
});

it('opens with the header Search button, which names the shortcut', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const button = await within(await screen.findByRole('banner')).findByRole('button', { name: /^Search/ });
  expect(button.getAttribute('aria-keyshortcuts')).toMatch(/^(Control|Meta)\+K$/);
  await user.click(button);
  expect(await dialog()).toBeTruthy();
});

it('offers neither the shortcut nor the button on the home page (no project open)', async () => {
  stubApi(api());
  renderApp('/');
  const user = userEvent.setup();
  await screen.findByRole('banner');
  await user.keyboard('{Control>}k{/Control}');
  expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull();
  expect(within(screen.getByRole('banner')).queryByRole('button', { name: /^Search/ })).toBeNull();
});

it('does not take the shortcut from another text field of the page', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  await screen.findByRole('navigation', { name: 'Project views' });
  const field = document.createElement('input');
  document.body.append(field);
  field.focus();
  await user.keyboard('{Control>}k{/Control}');
  expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull();
  field.remove();
});

it("closes when the shortcut is pressed in the palette's own input", async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  await openPalette(user);
  await user.keyboard('{Control>}k{/Control}');
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull());
});

it('lists the actions then the pages for an empty query, and filters as the user types (AC-1)', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  const options = await within(d).findAllByRole('option');
  expect(options[0]!.textContent).toContain('task-003');
  expect(within(d).queryByRole('option', { name: /Login form/ })).toBeNull(); // no element until typed
  await user.keyboard('login');
  expect(await within(d).findByRole('option', { name: /task-001 · Login form/ })).toBeTruthy();
});

it('moves the highlight with the arrow keys, wrapping, through aria-activedescendant and aria-selected', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('task');
  const options = await within(d).findAllByRole('option');
  const input = within(d).getByRole('combobox');
  expect(options.length).toBeGreaterThan(1);
  expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id);
  expect(options[0]!.getAttribute('aria-selected')).toBe('true');
  await user.keyboard('{ArrowDown}');
  expect(input.getAttribute('aria-activedescendant')).toBe(options[1]!.id);
  await user.keyboard('{ArrowUp}{ArrowUp}');
  expect(input.getAttribute('aria-activedescendant')).toBe(options[options.length - 1]!.id);
  expect(document.activeElement).toBe(input);
});

it('says "No match" outside the listbox, which holds options only (S-20.4)', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('zzz-no-such-thing');
  expect(await within(d).findByText('No match')).toBeTruthy();
  const listbox = within(d).getByRole('listbox');
  expect(within(listbox).queryByText('No match')).toBeNull();
  expect(within(listbox).queryAllByRole('option')).toHaveLength(0);
});

it('announces the result count in a polite live region once typing settles', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('task-0');
  await waitFor(
    () =>
      expect(
        within(d)
          .getByText(/^\d+ results?$/)
          .closest('[aria-live]')
          ?.getAttribute('aria-live'),
      ).toBe('polite'),
    {
      timeout: 2000,
    },
  );
});

it('shows the ingestion entry disabled: Enter does nothing and the palette stays open', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('ingestion');
  const entry = await within(d).findByRole('option', { name: /Start an ingestion/ });
  expect(entry.getAttribute('aria-disabled')).toBe('true');
  expect(d.textContent).toContain('Coming in a later release');
  await user.keyboard('{Enter}');
  expect(screen.queryByRole('dialog', { name: 'Command palette' })).not.toBeNull();
});

it('closes with Escape and with its Close button, not with a click outside it (S-20.5, AC-2)', async () => {
  stubApi(api());
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const opener = await within(await screen.findByRole('banner')).findByRole('button', { name: /^Search/ });
  opener.focus();
  await user.keyboard('{Control>}k{/Control}');
  await dialog();
  await user.click(document.body);
  expect(screen.queryByRole('dialog', { name: 'Command palette' })).not.toBeNull();
  await user.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull());
  expect(document.activeElement).toBe(opener);
  await user.keyboard('{Control>}k{/Control}');
  const d = await dialog();
  await user.click(within(d).getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull());
  expect(document.activeElement).toBe(opener);
});

it('Enter on an element closes the palette and opens its address (S-20.1)', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  await openPalette(user);
  await user.keyboard('task-001{Enter}');
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull());
  await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/e/task-001-login-form`));
});

it('lists the other project and switches to it on the same screen (S-20.2)', async () => {
  stubApi(api());
  const { router } = renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('custom');
  expect(await within(d).findByRole('option', { name: 'Switch to custom' })).toBeTruthy();
  expect(within(d).queryByRole('option', { name: 'Switch to kanban' })).toBeNull(); // not the current one
  await user.keyboard('{Enter}');
  await waitFor(() => expect(router.state.location.pathname).toBe('/p/p_b/team'));
});

it('says why no action is listed instead of reading as "nothing requires you" (spec-016 §4)', async () => {
  stubApi(api({ [PALETTE]: { status: 200, body: index({ actions: [], actionsState: 'not-in-team' }) } }));
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  expect(await within(d).findByText("You are not in this project's team: no action requires you")).toBeTruthy();
});

it('says when the pending actions could not be read, and keeps the pages', async () => {
  stubApi(api({ [PALETTE]: { status: 200, body: index({ actions: [], actionsState: 'unavailable' }) } }));
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  expect(await within(d).findByText('Pending actions could not be read')).toBeTruthy();
  expect((await within(d).findAllByRole('option')).length).toBeGreaterThan(0);
});

it('names the elements left out of the index', async () => {
  stubApi(api({ [PALETTE]: { status: 200, body: index({ elementsMore: 3 }) } }));
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('task');
  expect(await within(d).findByText(/3 more elements: open Memory to see them/)).toBeTruthy();
});

it('keeps the pages searchable while the index loads and when its read fails', async () => {
  stubApi(api({ [PALETTE]: { status: 500, body: { error: { code: 'internal', message: 'boom' } } } }));
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('memory');
  expect(await within(d).findByRole('option', { name: /Memory/ })).toBeTruthy();
});

it('shows an element title as text, never as HTML (spec-016 §8)', async () => {
  const hostile = '<img src=x onerror=alert(1)>';
  stubApi(
    api({
      [PALETTE]: {
        status: 200,
        body: index({
          elements: [{ id: 'task-9-x', shortId: 'task-9', title: hostile, type: 'task', status: 'pending' }],
          actions: [],
        }),
      },
    }),
  );
  renderApp(`/p/${PID}/team`);
  const user = userEvent.setup();
  const d = await openPalette(user);
  await user.keyboard('task-9');
  const option = await within(d).findByRole('option');
  expect(option.textContent).toContain(hostile);
  expect(d.querySelector('img')).toBeNull();
});
