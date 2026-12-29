// task-134 AC-2 (spec-016 §2 *Texts*, *Bounds*, §8) — the hostile-text and size probes of
// `GET /api/p/:pid/palette`: the titles are cut to 200 code points (`…` after a cut) and then written
// as repository texts (control and bidi characters escaped, no escape split by the cut, no lone
// surrogate); an element whose id is longer than 256 UTF-16 units is left out and counted in
// `elementsMore`; at most 5 000 elements; the encoded body stays under 4 MiB and the rows past it
// are counted. The live `memory search` of the kanban copy (pinned CLI, real git) is rewritten in
// the runner to carry the synthetic matches (the real element files stay under their paths).
// RED: the route does not exist yet. (The 500-action cap and the cost of the cut are probed at
// green on the module that derives the body: the rows of Requires you come from the element files.)
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies */
import type { FastifyInstance } from 'fastify';
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });

const RLO = String.fromCodePoint(0x202e);
const ESC = String.fromCodePoint(0x1b);
const ASTRAL = String.fromCodePoint(0x1f600);

let ws: TempWorkspace;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-palette-probes-');
  template = await buildFixture('kanban', { root: path.join(await realpath(ws.dir), 'kanban') });
}, HEAVY_MS);

afterEach(async () => {
  for (const a of apps.splice(0)) await a.close();
});

afterAll(async () => {
  for (const s of registries) await s.closeAll();
  await ws.dispose();
});

interface Match {
  path: string;
  id: string;
  title: string;
  type: string;
  status: string;
  tags: string[];
}

/** A console whose live `memory search` answers `matches(real)` (the real matches as the base). */
async function start(matches: (real: Match[]) => Match[]) {
  n += 1;
  const fx = await copyFixture(template, path.join(await realpath(ws.dir), `copy-${n}`));
  const audited = auditedSnapshots(fx.env);
  const run = audited.runner.run.bind(audited.runner);
  audited.runner.run = async (request) => {
    const result = await run(request);
    if (!request.args.includes('search') || request.args.includes('--status') || result.exitCode !== 0) return result;
    const body = JSON.parse(result.stdout) as { query: string; matches: Match[] };
    return { ...result, stdout: JSON.stringify({ ...body, matches: matches(body.matches) }) };
  };
  registries.push(audited.snapshots);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
  const app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(sink),
    security,
    register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots }),
  });
  apps.push(app);
  const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}/palette`, headers: AUTH });
  return { status: res.statusCode, raw: res.rawPayload, body: res.json() as any };
}

const withTitle = (title: string) => (real: Match[]) => [{ ...real[0]!, title }, ...real.slice(1)];
const hasLoneSurrogate = (s: string) =>
  /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/.test(s);

describe('GET /api/p/:pid/palette — hostile texts and bounds (spec-016 §2, §8)', () => {
  it('escapes control and bidi characters of a title as the repository texts are', async () => {
    const res = await start(withTitle(`Hostile ${RLO}eltit${ESC} title`));
    expect(res.status).toBe(200);
    const title = res.body.elements[0].title as string;
    expect(title).toBe('Hostile \\u202eeltit\\x1b title');
    expect(title).not.toContain(RLO);
    expect(title).not.toContain(ESC);
  });

  it('cuts a 10 000-character title at 200 code points and appends an ellipsis', async () => {
    const res = await start(withTitle('a'.repeat(10_000)));
    expect(res.body.elements[0].title).toBe(`${'a'.repeat(200)}…`);
  });

  it('a title of exactly 200 code points is not cut', async () => {
    const res = await start(withTitle('b'.repeat(200)));
    expect(res.body.elements[0].title).toBe('b'.repeat(200));
  });

  it('cuts 300 astral characters at a code point: 200 kept, no lone surrogate', async () => {
    const res = await start(withTitle(ASTRAL.repeat(300)));
    const title = res.body.elements[0].title as string;
    expect(title).toBe(`${ASTRAL.repeat(200)}…`);
    expect(hasLoneSurrogate(title)).toBe(false);
  });

  it('cuts before escaping: 300 escapes are never split, 200 are kept whole', async () => {
    const res = await start(withTitle(ESC.repeat(300)));
    const title = res.body.elements[0].title as string;
    expect(title).toBe(`${'\\x1b'.repeat(200)}…`);
  });

  it('leaves out an element whose id is longer than 256 UTF-16 units and counts it', async () => {
    const res = await start((real) => [...real, { ...real[0]!, id: `task-900-${'x'.repeat(300)}` }]);
    expect(res.status).toBe(200);
    expect(res.body.elementsMore).toBe(1);
    expect(res.body.elements.every((e: any) => e.id.length <= 256)).toBe(true);
  });

  it('an id of exactly 256 units is kept', async () => {
    const id = `task-901-${'y'.repeat(247)}`;
    expect(id).toHaveLength(256);
    const res = await start((real) => [...real, { ...real[0]!, id }]);
    expect(res.body.elements.some((e: any) => e.id === id)).toBe(true);
    expect(res.body.elementsMore).toBe(0);
  });

  it('5 001 elements: 5 000 listed, elementsMore 1', async () => {
    const res = await start((real) =>
      Array.from({ length: 5_001 }, (_, i) => ({ ...real[0]!, id: `task-${String(1000 + i)}-s`, title: `Title ${i}` })),
    );
    expect(res.status).toBe(200);
    expect(res.body.elements).toHaveLength(5_000);
    expect(res.body.elementsMore).toBe(1);
    expect(res.body.elements[0].id).toBe('task-1000-s');
  });

  it('the encoded body stays under 4 MiB; the rows past it are counted', async () => {
    const res = await start((real) =>
      Array.from({ length: 5_000 }, (_, i) => ({
        ...real[0]!,
        id: `task-${String(1000 + i)}-s`,
        title: ESC.repeat(200),
      })),
    );
    expect(res.status).toBe(200);
    expect(res.raw.byteLength).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(res.body.elementsMore).toBeGreaterThan(0);
    expect(res.body.elements.length + res.body.elementsMore).toBe(5_000);
  });
});
