// @vitest-environment jsdom
// trunk:task-107-home-page-with-one-card-per-project review: spec-004's 2026-11-27
// Process Note (raw role keys escaped at display sites), and accessibility / D107-3
// (the pending figures are a polite status). These are separate from red's files.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { renderApp, serverInfo } from '../shell/render.js';

const NAME = 'Alpha \\u202e'; // A display field, already escaped by the server.
const PROJECT = { id: 'p_alpha', name: NAME, path: '/example/project', remote: '', availability: 'ok' };
const figures = (view: string) => ({
  projects: [
    {
      id: PROJECT.id,
      state: 'shown',
      completion: { state: 'shown', percent: 25 },
      requiresYou: { state: 'shown', view, count: 2 },
    },
  ],
});

function api(summary: () => Response | Promise<Response>): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/api/server') return Response.json(serverInfo().body);
      if (url === '/api/projects') return Response.json({ projects: [PROJECT] });
      if (url === '/api/projects/summary') return summary();
      return Response.json({ error: { code: 'not-found', message: 'Not found' } }, { status: 404 });
    }),
  );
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

it.each(['visible text', 'accessible name'] as const)('escapes the role key once in the card %s', async (site) => {
  api(() => Response.json(figures('dev\u202e\x1b\u200b\\role')));
  renderApp('/');
  const link = await screen.findByRole('link', { name: /requiring you/ });
  const text = site === 'visible text' ? link.textContent : link.getAttribute('aria-label');
  expect(text).toContain(NAME);
  expect(text).toContain('dev\\u202e\\x1b\\u200b\\\\role');
});

it('exposes Reading figures as a polite status while the summary request is pending', async () => {
  let settle: (response: Response) => void = () => undefined;
  const pending = new Promise<Response>((resolve) => {
    settle = resolve;
  });
  api(() => pending);
  renderApp('/');
  try {
    const reading = await screen.findByText('Reading figures…');
    expect(screen.getByRole('link', { name: /Alpha/ }).getAttribute('href')).toBe('/p/p_alpha');
    expect(reading.closest('[role="status"], [aria-live="polite"]')).not.toBeNull();
  } finally {
    settle(Response.json(figures('developer')));
  }
});
