// spec-015 §2 (task-138): the first open of `GET /timeline/days` on the large fixture of the SARD
// reference environment (500 generated elements, 2 000 commits), cold: a new server, no parse made
// before. The time is printed (`first-open …`) and held to the Today first-open budget (5 s,
// REQ-PERF-01), the same parse of spec-002 §4 being behind both routes.
import { realpath } from 'node:fs/promises';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { TODAY_FIRST_OPEN_BUDGET_MS } from '../../e2e/support/perf.js';
import { git } from '../../harness/run.js';
import { buildLargeFixture, LARGE_COMMITS, type LargeFixture } from '../../harness/fixtures/large.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { auditedSnapshots } from '../snapshot/support.js';

const sink = new Writable({ write: (_c, _e, cb) => cb() });
let ws: TempWorkspace;
let large: LargeFixture;

beforeAll(async () => {
  ws = await TempWorkspace.create('wfui-timeline-large-');
  large = await buildLargeFixture({ root: path.join(await realpath(ws.dir), 'large') });
}, 600_000);

afterAll(async () => {
  await ws.dispose();
});

describe('GET /api/p/:pid/timeline/days on the large fixture (spec-015 §2)', () => {
  it('first open within the Today first-open budget', async () => {
    expect((await git(large.dir, ['rev-list', '--count', 'HEAD'], large.env)).stdout.trim()).toBe(
      String(LARGE_COMMITS),
    );
    const audited = auditedSnapshots(large.env, {});
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: large.dir, name: large.name, remote: '' });
    const app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(sink),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (a) => registerProjectRoutes(a, { store, snapshots: audited.snapshots }),
    });
    try {
      const t0 = performance.now();
      const res = await app.inject({
        method: 'GET',
        url: `/api/p/${entry.id}/timeline/days`,
        headers: { authorization: 'Bearer test-token' },
      });
      const ms = Math.round(performance.now() - t0);
      console.log(`first-open /timeline/days large fixture (500 elements, ${LARGE_COMMITS} commits): ${ms} ms`);
      expect(res.statusCode, res.body.slice(0, 200)).toBe(200);
      expect(ms).toBeLessThanOrEqual(TODAY_FIRST_OPEN_BUDGET_MS);
    } finally {
      await app.close();
      await audited.snapshots.closeAll();
    }
  }, 120_000);
});
