// task-134 review round 1, R134-2 — the measure spec-016 §2 asks for: the encoded size and the row
// counts of `GET /api/p/:pid/palette` on a real WingFoil repository, this one (the checked-out
// folder, read only: the same reads the console makes). The search stays in the browser while the
// whole index fits the bounds with room to spare; this test fails when it stops doing so. It prints
// one line. Reproduce: `npm run test -- test/server/http/palette-size.test.ts --silent=false`.
import { Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { REPO_ROOT } from '../../harness/cli.js';
import { auditedSnapshots } from '../snapshot/support.js';

describe('the palette index of this repository (spec-016 §2)', () => {
  it('fits the bounds uncut, at a size a browser searches without a server', async () => {
    const security = { authentication: createTokenAuthentication('t'), port: () => 80 };
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: REPO_ROOT, name: 'this-repository', remote: '' });
    const { snapshots } = auditedSnapshots(process.env);
    const app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(new Writable({ write: (_c, _e, cb) => cb() })),
      security,
      register: (a) => registerProjectRoutes(a, { store, snapshots }),
    });
    const res = await app.inject({
      method: 'GET',
      url: `/api/p/${entry.id}/palette`,
      headers: { authorization: 'Bearer t' },
    });
    const body = res.json() as { elements: unknown[]; elementsMore: number; actions: unknown[]; actionsMore: number };
    console.log(
      `palette-size: status=${String(res.statusCode)} bytes=${String(res.rawPayload.byteLength)} elements=${String(body.elements.length)} elementsMore=${String(body.elementsMore)} actions=${String(body.actions.length)} actionsMore=${String(body.actionsMore)}`,
    );
    await snapshots.closeAll();
    await app.close();
    expect(res.statusCode).toBe(200);
    expect(res.rawPayload.byteLength).toBeLessThan(1024 * 1024);
    expect(body.elementsMore).toBe(0);
    expect(body.actionsMore).toBe(0);
  }, 120_000);
});
