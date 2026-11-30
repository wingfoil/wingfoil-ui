// task-094 (AC-1 narrowed to the identity readers, ruling N-040): the project routes still answer
// 500 `internal` when git cannot parse its configuration (characterized below). The header-level
// outcome (200, nullable `repository`, a repository-unavailable read-only reason, warm-cache
// clearing) is a public contract change for a later release with its own spec: its cold/warm
// tests stay here, skipped, as that release's expected behaviour.
import type { FastifyInstance } from 'fastify';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { GitReadError } from '../../../server/src/git/git.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLocalIdentitySource } from '../../../server/src/identity/project-identity.js';
import { createLogger } from '../../../server/src/logging.js';
import { LocalProcessRunner } from '../../../server/src/process/runner.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { auditedSnapshots } from '../snapshot/support.js';

let root: string;
let template: Fixture;
let copies = 0;
let app: FastifyInstance | undefined;
let snapshots: Snapshots | undefined;

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-broken-config-review-')));
  template = await buildFixture('kanban', { root: path.join(root, 'template') });
}, HEAVY_MS);

afterEach(async () => {
  await app?.close();
  await snapshots?.closeAll();
  app = undefined;
  snapshots = undefined;
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

async function fresh(): Promise<Fixture> {
  return copyFixture(template, path.join(root, `copy-${++copies}`));
}

async function breakConfig(fx: Fixture): Promise<void> {
  await writeFile(path.join(fx.dir, '.git', 'config'), '[core\n\tbad line private-config-marker\n');
}

describe('task-094 review — broken configuration through the project sources', () => {
  it('the local identity source still reads DNA through the real pinned CLI', async () => {
    const fx = await fresh();
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
    await breakConfig(fx);
    const source = createLocalIdentitySource({ runner: new LocalProcessRunner(), env: fx.env });
    expect(await source.identify(entry)).toEqual({ kind: 'no-identity' });
  });

  it('characterization: a cold project header still answers 500 internal, leaking nothing', async () => {
    const fx = await fresh();
    const audited = auditedSnapshots(fx.env);
    snapshots = audited.snapshots;
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
    app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (server) => registerProjectRoutes(server, { store, snapshots: audited.snapshots }),
    });
    await breakConfig(fx);
    const response = await app.inject({
      method: 'GET',
      url: `/api/p/${entry.id}`,
      headers: { authorization: 'Bearer test-token' },
    });
    expect(response.statusCode).toBe(500);
    expect(response.body).not.toContain('private-config-marker');
  });

  // Later release (own spec): the header answers no-identity/read-only for an unreadable repository.
  it.skip.each(['cold', 'warm'] as const)(
    'later release: a %s project header is no-identity and read-only',
    async (cache) => {
      const fx = await fresh();
      const audited = auditedSnapshots(fx.env);
      snapshots = audited.snapshots;
      const store = await createMemoryStateStore();
      const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
      app = await buildApp({
        staticDir: '/nonexistent',
        logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
        security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
        register: (server) => registerProjectRoutes(server, { store, snapshots: audited.snapshots }),
      });
      const get = () =>
        app!.inject({
          method: 'GET',
          url: `/api/p/${entry.id}`,
          headers: { authorization: 'Bearer test-token' },
        });
      if (cache === 'warm') {
        const before = await get();
        expect(before.statusCode).toBe(200);
        expect(before.json()).toMatchObject({ identity: { kind: 'member' } });
      }
      await breakConfig(fx);
      if (cache === 'warm') {
        // AC-2 keeps the repository check's failure; AC-1 still requires a safe identity response.
        const snapshot = await snapshots.open(entry.id, entry.path);
        await expect(snapshot.check()).rejects.toBeInstanceOf(GitReadError);
      }
      const response = await get();
      expect(response.body).not.toContain('private-config-marker');
      expect(response.statusCode, response.body).toBe(200);
      expect(response.json()).toMatchObject({
        identity: { kind: 'no-identity' },
        roleViews: [],
        roleView: null,
        readOnly: [{ code: 'not-in-team' }],
      });
    },
  );
});
