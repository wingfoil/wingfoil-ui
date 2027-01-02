// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
// spec-014 §3: losing git must not make the file tree unavailable.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { expect, it } from 'vitest';
import { createTokenAuthentication } from '../../../server/src/auth/authentication.js';
import { buildApp } from '../../../server/src/http/app.js';
import { registerProjectRoutes } from '../../../server/src/http/project-routes.js';
import { createLogger } from '../../../server/src/logging.js';
import { createMemoryStateStore } from '../../../server/src/state/memory-store.js';
import { auditedSnapshots } from '../snapshot/support.js';

it('AC-1 lists a folder without a git repository with git unavailable', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'wfui-review-'));
  const audited = auditedSnapshots(process.env);
  const store = await createMemoryStateStore();
  const entry = await store.add({ path: root, name: 'Files review fixture', remote: '' });
  const app = await buildApp({
    staticDir: '/nonexistent',
    logger: createLogger(new Writable({ write: (_chunk, _encoding, done) => done() })),
    security: { authentication: createTokenAuthentication('test-token'), port: () => 80 },
    register: (server) => registerProjectRoutes(server, { store, snapshots: audited.snapshots }),
  });
  try {
    await writeFile(path.join(root, 'file.txt'), 'example');
    const response = await app.inject({
      method: 'GET',
      url: `/api/p/${entry.id}/files/tree`,
      headers: { authorization: 'Bearer test-token' },
    });
    expect(response.statusCode, response.body).toBe(200);
    expect(response.json()).toMatchObject({ git: 'unavailable', entries: [{ name: 'file.txt' }] });
    expect(response.json().entries[0]).not.toHaveProperty('status');
  } finally {
    await app.close();
    await audited.snapshots.closeAll();
    await rm(root, { recursive: true, force: true });
  }
});
