// task-134 review round 1, R134-1 — the probes the design planned and red/green left out, in a file of
// their own (red's files stay untouched): (1) 500 actions listed and `actionsMore` counting the rest
// (spec-016 §2, the 500-action cap); (2) the cost of the cut-and-escape path grows linearly from N to
// 2N titles (dl-020 action 2: the only text work is the slice and `repositoryText`); (3) a failed read
// of `.wingfoil/memory.yaml` leaves the elements answering, with `actionsState: unavailable`.
// The live `memory search` of the kanban copy (pinned CLI, real git) is rewritten in the runner to
// carry the synthetic matches; the real element files stay under their paths.
/* eslint-disable @typescript-eslint/no-explicit-any -- JSON bodies */
import type { FastifyInstance } from 'fastify';
import { realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, memberByName, type Fixture } from '../../harness/fixtures/index.js';
import { binTestMs, HEAVY_MS } from '../../harness/load.js';
import { git } from '../../harness/run.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots } from '../snapshot/support.js';

const security = { authentication: createTokenAuthentication('test-token'), port: () => 80 };
const AUTH = { authorization: 'Bearer test-token' };
const sink = new Writable({ write: (_c, _e, cb) => cb() });
const ESC = String.fromCodePoint(0x1b);

let ws: TempWorkspace;
let template: Fixture;
let n = 0;
const registries: Snapshots[] = [];
const apps: FastifyInstance[] = [];

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-palette-supplement-');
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

/** A console on a copy of the kanban fixture; `rewrite` may replace the matches `memory search` answers. */
async function start(rewrite: { matches?: (real: Match[]) => Match[]; email?: string } = {}) {
  n += 1;
  const fx = await copyFixture(template, path.join(await realpath(ws.dir), `copy-${n}`));
  const audited = auditedSnapshots(fx.env);
  const run = audited.runner.run.bind(audited.runner);
  let lastSearch: Awaited<ReturnType<typeof run>> | undefined;
  let frozen = false;
  audited.runner.run = async (request) => {
    const isSearch = request.args.includes('search') && !request.args.includes('--status');
    if (isSearch && frozen && lastSearch !== undefined) return lastSearch;
    const result = await run(request);
    if (!isSearch || result.exitCode !== 0) return result;
    const body = JSON.parse(result.stdout) as { query: string; matches: Match[] };
    const matches = rewrite.matches === undefined ? body.matches : rewrite.matches(body.matches);
    lastSearch = { ...result, stdout: JSON.stringify({ ...body, matches }) };
    return lastSearch;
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
  if (rewrite.email !== undefined) {
    await git(fx.dir, ['config', 'user.email', rewrite.email], fx.env);
    const snapshot = await audited.snapshots.open(entry.id, fx.dir);
    await snapshot.check();
    expect(snapshot.current()?.email).toBe(rewrite.email);
  }
  const get = async (route: string) => {
    const res = await app.inject({ method: 'GET', url: `/api/p/${entry.id}/${route}`, headers: AUTH });
    return { status: res.statusCode, raw: res.rawPayload, body: res.json() as any };
  };
  const recheck = async () => {
    await (await audited.snapshots.open(entry.id, fx.dir)).check();
  };
  return { fx, get, recheck, freezeSearch: () => (frozen = true) };
}

describe('GET /api/p/:pid/palette — the action cap (spec-016 §2, R134-1)', () => {
  it(
    'lists 500 actions and counts the rest in actionsMore',
    async () => {
      const email = memberByName('Morgan').email;
      // One console: every real match is repeated 501 times, so whichever rows /today lists under
      // Requires you (the ones the identity may act on) come out more than 500 times.
      const c = await start({
        email,
        matches: (real) => [
          ...real,
          ...real.flatMap((base) =>
            Array.from({ length: 501 }, (_, i) => ({
              ...base,
              id: `${base.id}-copy-${String(i)}`,
              title: `Copy ${String(i)}`,
            })),
          ),
        ],
      });
      const full = await c.get('today');
      expect(full.body.requiresYou.length).toBeGreaterThan(500);
      const res = await c.get('palette');
      expect(res.status).toBe(200);
      expect(res.body.actionsState).toBe('shown');
      expect(res.body.actions).toHaveLength(500);
      expect(res.body.actionsMore).toBe(full.body.requiresYou.length - 500);
      expect(res.body.actionsMore).toBeGreaterThanOrEqual(1);
      // The order is /today's: the first 500 rows, none reordered.
      expect(res.body.actions.map((a: any) => a.id)).toEqual(
        full.body.requiresYou.slice(0, 500).map((r: any) => r.element.id),
      );
    },
    HEAVY_MS,
  );
});

describe('GET /api/p/:pid/palette — the cost of the cut and the escape (spec-016 §2, dl-020 action 2)', () => {
  /** The shortest first read of `count` hostile titles (each read on a new console: the body is memoised). */
  async function firstRead(count: number): Promise<number> {
    let shortest = Infinity;
    for (let run = 0; run < 2; run++) {
      const c = await start({
        matches: (real) =>
          Array.from({ length: count }, (_, i) => ({
            ...real[0]!,
            id: `task-${String(1000 + i)}-s`,
            title: `${ESC.repeat(150)}${'x'.repeat(5_000)}`,
          })),
      });
      const begin = performance.now();
      const res = await c.get('palette');
      shortest = Math.min(shortest, performance.now() - begin);
      expect(res.status).toBe(200);
      expect(res.body.elements).toHaveLength(count);
      expect(res.body.elements[0].title).toBe(`${'\\x1b'.repeat(150)}${'x'.repeat(50)}…`);
    }
    return shortest;
  }

  it(
    '2N titles cost at most 3 × the N titles plus a constant',
    async () => {
      // one-console-per-test: kept — a first read is memoised per console, so each measured size needs fresh consoles (two runs of each).
      const base = await firstRead(1_000);
      const doubled = await firstRead(2_000);
      expect(doubled).toBeLessThanOrEqual(3 * base + 750);
    },
    binTestMs(4),
  );
});

describe('GET /api/p/:pid/palette — a failed types read (spec-016 §3, R134-1)', () => {
  it(
    'an unreadable .wingfoil/memory.yaml: the elements still answer, actionsState unavailable',
    async () => {
      const c = await start({ email: memberByName('Morgan').email });
      expect((await c.get('palette')).body.actionsState).toBe('shown');
      // The elements stay the cached search's; only the types read of the new state fails.
      c.freezeSearch();
      await writeFile(path.join(c.fx.dir, '.wingfoil', 'memory.yaml'), 'types: [unterminated\n  : {\n');
      await c.recheck();
      const res = await c.get('palette');
      expect(res.status).toBe(200);
      expect(res.body.actionsState).toBe('unavailable');
      expect(res.body.actions).toEqual([]);
      expect(res.body.actionsMore).toBe(0);
      expect(res.body.elements.length).toBeGreaterThan(0);
    },
    HEAVY_MS,
  );
});
