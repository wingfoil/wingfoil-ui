// @vitest-environment jsdom
// task-090 AC-1 (bug-052; WCAG 1.4.13, content on hover is hoverable) — the reference chip's tooltip
// under a pointer: it stays open while the pointer goes from the chip onto it, even across a moment
// outside both, and while the pointer rests on it; it closes after a short delay once the pointer
// has left both; going back onto the chip keeps the same tooltip. A file of its own: React Aria keeps
// module-wide state across tooltips (as `today/progress-tooltip.test.tsx`).
import type { Traceability, TraceabilityElement } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { BO, header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const BASE = `/api/p/${PID}`;

/** Longer than the tooltip's close delay (500 ms, task-090 design). */
const PAST_CLOSE_DELAY_MS = 700;

const ELEMENT: TraceabilityElement = {
  path: 'docs/k-003-element-panel.md',
  id: 'k-003-element-panel',
  shortId: 'k-003',
  title: 'Element panel',
  type: 'k',
  status: 's-open',
  tags: [],
  localChanges: false,
  descriptor: {
    id: 'k-003-element-panel',
    type: 'x',
    status: 's-open',
    kind: 'work',
    tone: 'human',
    verbs: [],
    actor: { kind: 'none' },
  },
  done: false,
  inScope: true,
  bug: false,
};

const ANSWER: Traceability = {
  ui: { source: 'file' },
  patterns: true,
  scope: {
    type: 'release',
    current: { id: 'minor-v0.1', title: 'Minor', type: 'release', status: 'planning', tone: 'active' },
    applied: 'current',
  },
  figures: {
    completion: {
      state: 'shown',
      value: 0,
      percent: 0,
      references: [{ id: 'US-M-01', element: false, done: 0, total: 1, percent: 0 }],
      referencesCount: 1,
      ids: [ELEMENT.id],
    },
    phaseCompletion: { state: 'read-only', reason: { code: 'not-in-release' } },
    coverage: { state: 'shown', carrying: 1, total: 1, percent: 100 },
    referencesWithoutElements: 0,
    withoutBugs: {
      completion: {
        state: 'shown',
        value: 0,
        percent: 0,
        references: [{ id: 'US-M-01', element: false, done: 0, total: 1, percent: 0 }],
        referencesCount: 1,
        ids: [ELEMENT.id],
      },
      referencesWithoutElements: 0,
    },
  },
  references: [
    {
      id: 'US-M-01',
      category: 'requirement',
      element: false,
      linked: [ELEMENT.id],
      done: 0,
      total: 1,
      percent: 0,
      status: 'not-started',
      withoutBugs: { done: 0, total: 1, percent: 0, status: 'not-started' },
    },
  ],
  missing: [],
  elements: [ELEMENT],
  unreadable: [],
  capped: [],
};

function api(): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [BASE]: { status: 200, body: header(BO) },
    [`${BASE}/traceability?scope=current`]: { status: 200, body: ANSWER },
  };
}

const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/**
 * Open Traceability and hover the chip as a pointer user does (the pointer moves on the page first,
 * so React Aria's interaction modality is `pointer`), up to its open tooltip.
 */
async function openChipTooltip(): Promise<{
  user: ReturnType<typeof userEvent.setup>;
  chip: HTMLElement;
  tip: HTMLElement;
}> {
  stubApi(api());
  const user = userEvent.setup();
  renderApp(`/p/${PID}/traceability`);
  const table = await screen.findByRole('table', { name: 'References' });
  const chip = within(table).getByRole('link', { name: 'k-003 — Element panel — s-open' });
  await user.pointer({ target: document.body });
  await user.hover(chip);
  const tip = await screen.findByRole('tooltip');
  expect(tip.textContent).toContain(ELEMENT.id);
  return { user, chip, tip };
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

describe('task-090 AC-1 — the chip tooltip is hoverable (bug-052)', () => {
  it('stays open when the pointer leaves the chip, and while it rests on the tooltip', async () => {
    const { user, chip, tip } = await openChipTooltip();
    // Outside both boxes for a moment: still open.
    await user.unhover(chip);
    expect(screen.queryByRole('tooltip')).toBe(tip);
    await user.hover(tip);
    await pause(PAST_CLOSE_DELAY_MS);
    expect(screen.queryByRole('tooltip')).toBe(tip);
  });

  it('closes after a short delay, not at once, when the pointer has left the chip and the tooltip', async () => {
    const { user, tip } = await openChipTooltip();
    await user.hover(tip);
    await user.unhover(tip);
    expect(screen.queryByRole('tooltip')).toBe(tip);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull(), { timeout: 2000 });
  });

  it('is never removed while the pointer goes onto the tooltip and back onto the chip', async () => {
    const { user, chip, tip } = await openChipTooltip();
    await user.hover(tip);
    expect(screen.queryByRole('tooltip')).toBe(tip);
    await user.hover(chip);
    expect(screen.queryByRole('tooltip')).toBe(tip);
    await pause(PAST_CLOSE_DELAY_MS);
    // The same node: it was not closed and reopened after the open delay.
    expect(screen.queryByRole('tooltip')).toBe(tip);
  });
});
