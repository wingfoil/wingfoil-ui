// @vitest-environment jsdom
// trunk:task-137-files-web-the-tree-and-the-read-only-viewer — independent review regressions.
// spec-014 §4: unreadable documents and metadata-only link checks; AC-3: the tree-view pattern.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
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

for (const type of ['binary', 'too-large']) {
  it(`spec-014 §4: Documentation shows the ${type} state of the widened API`, async () => {
    stubApi(
      api({
        [`${BASE}/files/content?path=docs%2Fbig.md`]: {
          status: 200,
          body: { path: 'docs/big.md', label: 'docs/big.md', size: 2_000_000, type },
        },
      }),
    );
    renderApp('/p/p_fx/docs/docs/big.md');
    await screen.findByText('docs/big.md');
    expect(await screen.findByText(type === 'binary' ? /binary/i : /too large/i)).toBeTruthy();
  });
}

it('spec-014 §4: link checks request metadata without reading target content', async () => {
  const fetchStub = stubApi(
    api({
      [`${BASE}/files/content?path=docs%2Fa.md`]: {
        status: 200,
        body: { path: 'docs/a.md', label: 'docs/a.md', size: 25, content: '[source](../src/index.ts)' },
      },
      [`${BASE}/files/content?path=src%2Findex.ts`]: {
        status: 200,
        body: { path: 'src/index.ts', label: 'src/index.ts', size: 10, type: 'text', content: 'const x=1;' },
      },
      [`${BASE}/files/content?path=src%2Findex.ts&meta=true`]: {
        status: 200,
        body: { path: 'src/index.ts', label: 'src/index.ts', size: 10 },
      },
    }),
  );
  renderApp('/p/p_fx/docs/docs/a.md');
  await screen.findByRole('link', { name: 'source' });
  const targetCalls = fetchStub.mock.calls.map((c) => String(c[0])).filter((url) => url.includes('src%2Findex.ts'));
  expect(targetCalls.length).toBeGreaterThan(0);
  expect(targetCalls.every((url) => new URL(url, 'http://example.test').searchParams.get('meta') === 'true')).toBe(
    true,
  );
});

it('AC-3: an expanded group is owned by its directory treeitem', async () => {
  stubApi(
    api({
      [`${BASE}/files/tree?path=`]: {
        status: 200,
        body: { path: '', entries: [{ name: 'docs', label: 'docs', path: 'docs', kind: 'directory' }] },
      },
      [`${BASE}/files/tree?path=docs`]: {
        status: 200,
        body: { path: 'docs', entries: [{ name: 'a.txt', label: 'a.txt', path: 'docs/a.txt', kind: 'file' }] },
      },
    }),
  );
  renderApp('/p/p_fx/files');
  const dir = await screen.findByRole('treeitem', { name: 'docs' });
  dir.focus();
  await userEvent.keyboard('{ArrowRight}');
  await screen.findByRole('treeitem', { name: 'a.txt' });
  const group = screen.getByRole('tree').querySelector('[role="group"]')!;
  const owned = group.id !== '' && (dir.getAttribute('aria-owns') ?? '').split(' ').includes(group.id);
  expect(dir.contains(group) || owned).toBe(true);
});

it('AC-3: Right on an expanded empty directory stays on the directory', async () => {
  stubApi(
    api({
      [`${BASE}/files/tree?path=`]: {
        status: 200,
        body: {
          path: '',
          entries: [
            { name: 'docs', label: 'docs', path: 'docs', kind: 'directory' },
            { name: 'x.txt', label: 'x.txt', path: 'x.txt', kind: 'file' },
          ],
        },
      },
      [`${BASE}/files/tree?path=docs`]: { status: 200, body: { path: 'docs', entries: [] } },
    }),
  );
  renderApp('/p/p_fx/files');
  const dir = await screen.findByRole('treeitem', { name: 'docs' });
  dir.focus();
  await userEvent.keyboard('{ArrowRight}');
  await waitFor(() => expect(dir.getAttribute('aria-expanded')).toBe('true'));
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(dir);
});
