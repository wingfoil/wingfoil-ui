// task-101 design › Security (definition-of-done › design; ruling N-086, row 7): the probes of the
// git reads of an opened project on a configuration git cannot read, holding a command that must
// never run (`core.fsmonitor = touch EXECUTED`). Through the console — the cold header, a warm
// repository check, one refused write — the configuration bytes and the `.git` listing stay as they
// were, nothing from the configuration executes, and git's message never reaches a body. Every git
// process the console started is then replayed with `GIT_TRACE=1`: each stops on the bad line
// (status 128, `fatal:`) before it runs any child (hook, fsmonitor, alias, external command).
// Characterization evidence: it holds before and after the fix (no new git verb, argument or
// environment variable, design › Security); the status codes are rows 1–5 of broken-config-review.
import type { FastifyInstance } from 'fastify';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerElementWriteRoutes } from '../../../server/src/http/element-writes.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { InProcessWriteLock } from '../../../server/src/process/write-lock.js';
import type { SpawnRecord } from '../../../server/src/process/runner.js';
import type { Snapshots } from '../../../server/src/snapshot/snapshots.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { buildFixture, copyFixture, type Fixture } from '../../harness/fixtures/index.js';
import { HEAVY_MS } from '../../harness/load.js';
import { auditedSnapshots, processKind } from '../snapshot/support.js';

const AUTH = { authorization: 'Bearer test-token' };
const MARKER = 'probe-secret-marker';
const BROKEN = `[core]\n\tfsmonitor = touch EXECUTED\n[core\n\tbad line ${MARKER}\n`;

let root: string;
let template: Fixture;
let copies = 0;
let app: FastifyInstance | undefined;
let snapshots: Snapshots | undefined;

beforeAll(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-unavailable-probes-')));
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

/** Every path under `dir` with its size (`dir` for a directory), sorted. */
async function listing(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const rows = await Promise.all(
    entries.map(async (e) => {
      const full = path.join(e.parentPath, e.name);
      return `${path.relative(dir, full)}:${e.isFile() ? (await stat(full)).size : 'dir'}`;
    }),
  );
  return rows.sort();
}

/** The environment without the identity variables (strict identity, dl-011). */
function strictEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const strict = { ...env };
  for (const k of Object.keys(strict)) if (/^GIT_(AUTHOR|COMMITTER)_/i.test(k)) delete strict[k];
  return strict;
}

describe('task-101 — security probes of an unavailable repository (design › Security)', () => {
  it('cold header, warm check and a refused write: config and `.git` unchanged, nothing executed, no marker', async () => {
    const fx = await copyFixture(template, path.join(root, `copy-${++copies}`));
    const env = strictEnv(fx.env);
    const audited = auditedSnapshots(env);
    snapshots = audited.snapshots;
    const store = await createMemoryStateStore();
    const entry = await store.add({ path: fx.dir, name: fx.name, remote: '' });
    app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (server) => {
        registerProjectRoutes(server, { store, snapshots: audited.snapshots });
        registerElementWriteRoutes(server, {
          store,
          snapshots: audited.snapshots,
          writeLock: new InProcessWriteLock(),
          bus: audited.bus,
        });
      },
    });
    const get = () => app!.inject({ method: 'GET', url: `/api/p/${entry.id}`, headers: AUTH });
    // Warm first: the project read once on a valid configuration.
    expect((await get()).statusCode).toBe(200);
    const gitDir = path.join(fx.dir, '.git');
    await writeFile(path.join(gitDir, 'config'), BROKEN);
    const config = await readFile(path.join(gitDir, 'config'));
    const files = await listing(gitDir);
    const started = audited.runner.spawned.length;

    // The warm repository check (its failure is rows 2–3), the header, a write.
    const snapshot = await audited.snapshots.open(entry.id, fx.dir);
    await snapshot.check().catch(() => undefined);
    const header = await get();
    const write = await app.inject({
      method: 'POST',
      url: `/api/p/${entry.id}/elements/task-004-session-timeout/submit`,
      headers: { ...AUTH, 'content-type': 'application/json' },
      payload: JSON.stringify({ expectedStatus: 'draft' }),
    });
    // Cold: a fresh registry on the same broken repository.
    await audited.snapshots.closeAll();
    const coldAudited = auditedSnapshots(env);
    snapshots = coldAudited.snapshots;
    await app.close();
    app = await buildApp({
      staticDir: '/nonexistent',
      logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
      security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
      register: (server) => registerProjectRoutes(server, { store, snapshots: coldAudited.snapshots }),
    });
    const cold = await get();

    for (const response of [header, write, cold]) expect(response.body).not.toContain(MARKER);
    expect(write.statusCode).toBeGreaterThanOrEqual(400);
    expect(await readFile(path.join(gitDir, 'config'))).toEqual(config);
    expect(await listing(gitDir)).toEqual(files);
    await expect(stat(path.join(fx.dir, 'EXECUTED'))).rejects.toThrow();

    // Replay every git process the console started on the broken configuration under GIT_TRACE.
    const replayed: SpawnRecord[] = [...audited.runner.spawned.slice(started), ...coldAudited.runner.spawned].filter(
      (r) => processKind(r) === 'git',
    );
    expect(replayed.length).toBeGreaterThan(0);
    const verbs = new Set<string>();
    for (const record of replayed) {
      let status: number | null = 0;
      let stderr = '';
      try {
        execFileSync(record.file, [...record.args], {
          cwd: record.cwd,
          env: { ...env, GIT_TRACE: '1' },
          stdio: 'pipe',
        });
      } catch (error) {
        ({ status } = error as { status: number | null });
        stderr = String((error as { stderr: Buffer }).stderr);
      }
      const label = record.args.filter((a) => !a.startsWith('-') && !a.includes('=')).join(' ');
      verbs.add(label.split(' ')[0] ?? '');
      expect(status, label).toBe(128);
      const lines = stderr.split('\n').filter((l) => l !== '');
      expect(
        lines.some((l) => l.startsWith('fatal:')),
        label,
      ).toBe(true);
      expect(
        lines.filter((l) => /trace: (run_command|exec):/.test(l)),
        label,
      ).toEqual([]);
    }
    // The reads the design names: the layout and the repository check.
    expect(verbs.has('rev-parse') || verbs.has('status')).toBe(true);
    await expect(stat(path.join(fx.dir, 'EXECUTED'))).rejects.toThrow();
  });
});
