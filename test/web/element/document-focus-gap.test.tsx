// @vitest-environment jsdom
// task-118, bug-062 (AC-1, AC-2) — the cause of the failure left after the heading frame's fix: React
// Aria's `useDialog` refocuses the side panel's dialog when its 500 ms timer (set at the panel's mount)
// finds <body> focused. The nested document dialog's unmount leaves <body> focused until the focus
// restore's frame, so a slow machine can run the timer in that gap. The component closes the gap: the
// focus is on **Open document** as soon as the dialog is gone, with every frame and timer held.
import type { ElementDetail } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi } from '../shell/render.js';

const PID = 'p_fx';
const EID = 'dl-002-x';
const TITLE = 'Use Fastify';
const API = `/api/p/${PID}`;

const DETAIL: ElementDetail = {
  element: {
    path: 'docs/04_memory/dls/dl-002-x.md',
    id: EID,
    title: TITLE,
    type: 'decision-log',
    status: 'in-discussion',
    tags: [],
    localChanges: false,
  },
  frontmatter: { id: EID, type: 'decision-log', title: TITLE, status: 'in-discussion' },
  body: '## Context\n\nWe pick **Fastify**.\n',
  states: { sequence: ['draft', 'in-discussion', 'ready'], gates: {} },
};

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
  vi.restoreAllMocks();
});

describe('the nested document dialog and the panel’s focus timer (bug-062)', () => {
  it('puts the focus on Open document in the same commit the dialog goes, before any frame or timer', async () => {
    stubApi({
      '/api/server': serverInfo(),
      '/api/projects': {
        status: 200,
        body: { projects: [{ id: PID, name: 'custom', path: '/x', remote: null, availability: 'available' }] },
      },
      [`${API}`]: { status: 200, body: header({ kind: 'no-identity' }) },
      [`${API}/directives`]: { status: 200, body: { entries: [], warnings: [] } },
      [`${API}/elements/${EID}`]: { status: 200, body: DETAIL },
      [`${API}/elements/${EID}/history`]: {
        status: 200,
        body: { id: EID, path: DETAIL.element.path, entries: [] },
      },
      [`${API}/docs`]: { status: 200, body: { roots: ['docs'], documents: [] } },
      [`${API}/elements`]: { status: 200, body: { elements: [DETAIL.element], warnings: [] } },
    });
    renderApp(`/p/${PID}/directives?panel=${EID}`);
    const panel = await screen.findByRole('dialog', { name: TITLE });
    const section = within(panel).getByRole('heading', { name: 'Summary' }).closest('section')!;
    await waitFor(() => expect(section.querySelector('.element-summary strong')?.textContent).toBe('Fastify'));
    const trigger = within(section).getByRole('button', { name: 'Open document' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: TITLE });
    // From here on no frame runs: React Aria's restore (and the panel's) stay queued, as on a slow machine.
    const queue: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => queue.push(cb));
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('.element-document')).toBeNull());
    // <body> was never the active element once the dialog was gone: the 500 ms timer finds the trigger.
    expect(document.activeElement).toBe(trigger);
    expect(document.activeElement).not.toBe(document.body);
    // The panel itself stays open and the late frames change nothing.
    while (queue.length > 0) queue.shift()!(performance.now());
    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole('dialog', { name: TITLE })).toBe(panel);
  });
});
