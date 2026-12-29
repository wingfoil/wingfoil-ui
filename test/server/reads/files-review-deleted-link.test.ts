// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { listFiles, MAX_FILE_VIEW_BYTES, readFileView } from '../../../server/src/reads/files.js';
import { nodeTreeFs } from '../../../server/src/reads/working-tree.js';

it('does not treat a broken link at the requested directory as an absent deleted directory (spec-014 §3)', async () => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-deleted-link-')));
  try {
    await mkdir(path.join(root, 'present'));
    await symlink('missing-target', path.join(root, 'present', 'deleted'));
    await expect(
      listFiles(
        root,
        'present/deleted',
        { roots: [], memory: [], governance: ['.wingfoil'] },
        nodeTreeFs,
        async () => [{ xy: ' D', path: 'present/deleted/file.txt' }],
      ),
    ).rejects.toMatchObject({ kind: 'missing' });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

it('reads no bytes when the descriptor opened for content is already oversized (spec-014 §4)', async () => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-grown-file-')));
  const file = path.join(root, 'grow.txt');
  let bytesRead = 0;
  try {
    await writeFile(file, 'small');
    const fs = {
      ...nodeTreeFs,
      inspect: async (target: string) => {
        const size = await nodeTreeFs.inspect!(target);
        await writeFile(target, Buffer.alloc(MAX_FILE_VIEW_BYTES * 2, 0x61));
        return size;
      },
      readBytes: async (target: string) => {
        const bytes = await nodeTreeFs.readBytes(target);
        bytesRead += bytes.length;
        return bytes;
      },
    };
    const result = await readFileView(
      root,
      'grow.txt',
      { roots: [], memory: [], governance: [] },
      fs,
      async () => [],
    );
    expect(result.type).toBe('too-large');
    expect(bytesRead).toBe(0);
    expect(result.size).toBe(MAX_FILE_VIEW_BYTES * 2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
