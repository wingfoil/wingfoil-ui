// @vitest-environment jsdom
// task-137 (red) — the Files page at component level, on the whole application with a stubbed API
// (spec-014 §3–§5, ux-reference §4.13; AC-1, AC-2): the tree pattern (roles, `aria-expanded`, arrow
// keys), the status mark as text, the chosen path kept in the URL, the unreadable states, the
// three editing actions disabled with "Coming after v1.0", and no request but GET.
import type { ProjectHeader } from '@wingfoil-ui/contracts';
import { cleanup, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { BO, header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const PID = 'p_fx';
const BASE = `/api/p/${PID}`;
const ROOT = `${BASE}/files/tree?path=`;
const DOCS = `${BASE}/files/tree?path=docs`;

const TREE = {
  path: '',
  more: 0,
  entries: [
    { name: 'docs', label: 'docs', path: 'docs', kind: 'directory' },
    { name: 'README.md', label: 'README.md', path: 'README.md', kind: 'file', size: 12, status: 'modified' },
    { name: 'logo.png', label: 'logo.png', path: 'logo.png', kind: 'file', size: 99 },
    { name: 'big.log', label: 'big.log', path: 'big.log', kind: 'file', size: 9_000_000 },
  ],
};

function api(over: FakeApi = {}, who: ProjectHeader = header(BO)): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: PID, name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [BASE]: { status: 200, body: who },
    [ROOT]: { status: 200, body: TREE },
    [DOCS]: {
      status: 200,
      body: {
        path: 'docs',
        more: 0,
        entries: [{ name: 'a.txt', label: 'a.txt', path: 'docs/a.txt', kind: 'file', size: 3 }],
      },
    },
    [`${BASE}/files/content?path=README.md`]: {
      status: 200,
      body: {
        path: 'README.md',
        label: 'README.md',
        size: 12,
        type: 'text',
        content: 'hello\nworld\n',
        lines: 2,
        status: 'modified',
      },
    },
    [`${BASE}/files/content?path=logo.png`]: {
      status: 200,
      body: { path: 'logo.png', label: 'logo.png', size: 99, type: 'binary' },
    },
    [`${BASE}/files/content?path=big.log`]: {
      status: 200,
      body: { path: 'big.log', label: 'big.log', size: 9_000_000, type: 'too-large' },
    },
    ...over,
  };
}

beforeEach(() => resetSession());
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

describe('task-137 — Files tree and viewer', () => {
  it('AC-1: the tree is a tree, directories carry aria-expanded, a changed file is marked in text', async () => {
    stubApi(api());
    renderApp(`/p/${PID}/files`);
    expect(await screen.findByRole('tree')).toBeTruthy();
    const docs = await screen.findByRole('treeitem', { name: /docs/ });
    expect(docs.getAttribute('aria-expanded')).toBe('false');
    const readme = await screen.findByRole('treeitem', { name: /README\.md/ });
    expect(readme.textContent).toContain('modified');
  });

  it('AC-1: Right expands a directory and loads its level, Left collapses it', async () => {
    const user = userEvent.setup();
    const fetchStub = stubApi(api());
    renderApp(`/p/${PID}/files`);
    const docs = await screen.findByRole('treeitem', { name: /docs/ });
    docs.focus();
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(docs.getAttribute('aria-expanded')).toBe('true'));
    expect(await screen.findByRole('treeitem', { name: /a\.txt/ })).toBeTruthy();
    expect(fetchStub.mock.calls.map((c) => c[0])).toContain(DOCS);
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(docs.getAttribute('aria-expanded')).toBe('false'));
  });

  it('AC-1: choosing a file shows it in the viewer and keeps its path in the URL', async () => {
    const user = userEvent.setup();
    stubApi(api());
    const { router } = renderApp(`/p/${PID}/files`);
    await user.click(await screen.findByRole('treeitem', { name: /README\.md/ }));
    expect(await screen.findByText(/hello/)).toBeTruthy();
    await waitFor(() => expect(router.state.location.pathname).toBe(`/p/${PID}/files/README.md`));
  });

  it('AC-1: a binary file states it', async () => {
    stubApi(api());
    renderApp(`/p/${PID}/files/logo.png`);
    expect(await screen.findByText(/binary/i)).toBeTruthy();
  });

  it('AC-1: a too large file states it', async () => {
    stubApi(api());
    renderApp(`/p/${PID}/files/big.log`);
    expect(await screen.findByText(/too large/i)).toBeTruthy();
  });

  it('AC-1: a governed file states why its content is not shown', async () => {
    stubApi(
      api({
        [`${BASE}/files/content?path=.wingfoil/memory.yaml`]: {
          status: 404,
          body: { error: { code: 'not-allowed', message: 'governed' } },
        },
      }),
    );
    renderApp(`/p/${PID}/files/.wingfoil/memory.yaml`);
    expect(await screen.findByText(/governed/i)).toBeTruthy();
  });
});

describe('task-137 — Files is read-only', () => {
  it('AC-2: New, Edit and Delete are disabled "Coming after v1.0" and only GET is sent', async () => {
    const fetchStub = stubApi(api());
    renderApp(`/p/${PID}/files/README.md`);
    await screen.findByText(/hello/);
    for (const name of ['New', 'Edit', 'Delete']) {
      const button = screen.getByRole('button', { name: new RegExp(`^${name}`) }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
      expect(button.textContent).toContain('Coming after v1.0');
    }
    for (const call of fetchStub.mock.calls) {
      const init = call[1] as RequestInit | undefined;
      expect((init?.method ?? 'GET').toUpperCase()).toBe('GET');
    }
  });

  it('security: a file of HTML and script is shown as text, never as markup', async () => {
    const payload = '<script>window.__pwned = 1</script><img src=x onerror="window.__pwned = 2">\n';
    stubApi(
      api({
        [`${BASE}/files/content?path=README.md`]: {
          status: 200,
          body: {
            path: 'README.md',
            label: 'README.md',
            size: payload.length,
            type: 'text',
            content: payload,
            lines: 1,
          },
        },
      }),
    );
    const { container } = renderApp(`/p/${PID}/files/README.md`);
    await waitFor(() => expect(container.textContent).toContain('<script>'));
    expect(container.querySelector('main script, main img')).toBeNull();
    expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
  });
});
