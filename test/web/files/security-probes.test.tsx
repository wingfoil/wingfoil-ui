// @vitest-environment jsdom
// trunk:task-137-files-web-the-tree-and-the-read-only-viewer — the security probes of the design
// (Implementation Notes: "a file with an HTML or script payload is probed and recorded"): a Markdown
// payload through the Preview and a hostile file name in the tree stay text or are stripped.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { stopEventStream } from '../../../web/src/api/events.js';
import { resetSession } from '../../../web/src/session/session.js';
import { BO, header } from '../dna/data.js';
import { renderApp, serverInfo, stubApi, type FakeApi } from '../shell/render.js';

const BASE = '/api/p/p_fx';

function api(over: FakeApi = {}): FakeApi {
  return {
    '/api/server': serverInfo(),
    '/api/projects': {
      status: 200,
      body: { projects: [{ id: 'p_fx', name: 'demo', path: '/x', remote: null, availability: 'available' }] },
    },
    [BASE]: { status: 200, body: header(BO) },
    [`${BASE}/docs`]: { status: 200, body: { roots: ['docs'], documents: [] } },
    [`${BASE}/elements`]: { status: 200, body: { elements: [], warnings: [] } },
    ...over,
  };
}

beforeEach(() => resetSession());
afterEach(() => {
  cleanup();
  stopEventStream();
  vi.unstubAllGlobals();
});

it('security: a Markdown payload in the Preview keeps no script, handler or javascript: link', async () => {
  const payload = [
    '# Probe',
    '',
    '<script>window.__pwned = 3</script>',
    '',
    '<img src=x onerror="window.__pwned = 4">',
    '',
    '[js](javascript:window.__pwned=5)',
    '',
    '<a href="https://example.test/" onclick="window.__pwned = 6">click</a>',
    '',
    '<iframe src="https://example.test/"></iframe>',
    '',
  ].join('\n');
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
          lines: 12,
        },
      },
    }),
  );
  const { container } = renderApp('/p/p_fx/files/README.md');
  await waitFor(() => expect(container.querySelector('article h1')?.textContent).toBe('Probe'));
  const main = container.querySelector('main')!;
  expect(main.querySelector('script, iframe, img[onerror], [onclick], [onerror]')).toBeNull();
  for (const a of main.querySelectorAll('a[href]')) {
    expect(a.getAttribute('href')!.trim().toLowerCase().startsWith('javascript:')).toBe(false);
  }
  expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
});

it('security: a file name with markup or bidi controls is text in the tree and in the viewer header', async () => {
  const label = '<img src=x onerror="window.__pwned = 7">\\u{202E}evil.txt';
  const path = '<img src=x onerror=window.__pwned=7>.txt';
  stubApi(
    api({
      [`${BASE}/files/tree?path=`]: {
        status: 200,
        body: { path: '', entries: [{ name: path, label, path, kind: 'file', size: 3 }] },
      },
      [`${BASE}/files/content?path=${encodeURIComponent(path)}`]: {
        status: 200,
        body: { path, label, size: 3, type: 'text', content: 'abc\n', lines: 1 },
      },
    }),
  );
  const { container } = renderApp(`/p/p_fx/files/${encodeURIComponent(path)}`);
  await waitFor(() => expect(container.textContent).toContain('abc'));
  const main = container.querySelector('main')!;
  expect(main.querySelector('img, script, [onerror]')).toBeNull();
  expect(screen.getAllByText(label, { exact: false }).length).toBeGreaterThan(0);
  expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
});
