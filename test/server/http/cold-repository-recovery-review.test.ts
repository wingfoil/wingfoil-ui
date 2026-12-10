// task-101 review — spec-004's 2026-12-10 erratum, item 4: a cold failure registers no
// snapshot, so repairing the configuration alone cannot publish the event that refreshes the UI.
import type { FastifyInstance } from 'fastify';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { auditedSnapshots } from '../snapshot/support.js';

let root: string;
let fx: Fixture;
let app: FastifyInstance | undefined;
let snapshots: Snapshots | undefined;

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-cold-recovery-review-')));
  fx = await buildFixture('kanban', { root: path.join(root, 'project') });
}, HEAVY_MS);

afterAll(async () => {
  vi.useRealTimers();
  await app?.close();
  await snapshots?.closeAll();
  await rm(root, { recursive: true, force: true });
});

it('cold repair waits for another request: no watcher, periodic read or repo event refreshes the degraded header', async () => {
  const watch = vi.fn(() => ({ started: Promise.resolve(), close: () => undefined }));
  const audited = auditedSnapshots(fx.env, { watch: true, watchRepository: watch, fallbackMs: 100 });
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
    app!.inject({ method: 'GET', url: `/api/p/${entry.id}`, headers: { authorization: 'Bearer test-token' } });
  const config = path.join(fx.dir, '.git', 'config');
  const original = await readFile(config);
  await writeFile(config, '[core\ninvalid configuration\n');
  const cold = await get();
  expect(cold.statusCode, cold.body).toBe(200);
  expect(cold.json()).toMatchObject({ identity: { kind: 'no-identity' }, repository: null });
  expect(audited.snapshots.get(entry.id)).toBeUndefined();
  expect(watch).not.toHaveBeenCalled();

  await writeFile(config, original);
  const started = audited.runner.spawned.length;
  vi.useFakeTimers();
  try {
    await vi.advanceTimersByTimeAsync(1_000);
    expect(audited.runner.spawned).toHaveLength(started);
    expect(audited.events).toEqual([]);
    expect(audited.snapshots.get(entry.id)).toBeUndefined();
    expect(watch).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }

  const recovered = await get();
  expect(recovered.statusCode, recovered.body).toBe(200);
  expect(recovered.json()).toMatchObject({ identity: { kind: 'member' }, readOnly: [] });
  expect(watch).toHaveBeenCalledOnce();
});
