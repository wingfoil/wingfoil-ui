// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FileTooLargeError, readRegularBytes } from '../../../server/src/reads/confine.js';
import { listFiles } from '../../../server/src/reads/files.js';
import { nodeTreeFs } from '../../../server/src/reads/working-tree.js';

const scope = { roots: [], memory: [], governance: ['.wingfoil'] };
const deletedRows = (dir: string) => async () => [{ xy: ' D', path: `${dir}/file.txt` }];

async function withRoot(run: (root: string) => Promise<void>): Promise<void> {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'wfui-class-')));
  try {
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

describe('the deleted-directory fallback walks the requested path and its ancestors, ENOENT only', () => {
  it('lists a directory deleted below an existing one', async () => {
    await withRoot(async (root) => {
      await mkdir(path.join(root, 'present'));
      const listing = await listFiles(root, 'present/gone', scope, nodeTreeFs, deletedRows('present/gone'));
      expect(listing.entries.map((e) => e.status)).toEqual(['deleted']);
    });
  });

  it('refuses a broken link at an ancestor', async () => {
    await withRoot(async (root) => {
      await symlink('missing-target', path.join(root, 'broken'));
      await expect(listFiles(root, 'broken/gone', scope, nodeTreeFs, deletedRows('broken/gone'))).rejects.toMatchObject(
        { kind: 'missing' },
      );
    });
  });

  it('refuses a regular file at the requested path and as an ancestor', async () => {
    await withRoot(async (root) => {
      await writeFile(path.join(root, 'plain'), 'x');
      await expect(listFiles(root, 'plain', scope, nodeTreeFs, deletedRows('plain'))).rejects.toMatchObject({
        kind: 'missing',
      });
      await expect(listFiles(root, 'plain/gone', scope, nodeTreeFs, deletedRows('plain/gone'))).rejects.toMatchObject({
        kind: 'missing',
      });
    });
  });
});

describe('the bytes read are capped by the descriptor that was checked', () => {
  it('refuses an oversized file from its fstat, reporting its size', async () => {
    await withRoot(async (root) => {
      const file = path.join(root, 'big.txt');
      await writeFile(file, Buffer.alloc(2000, 0x61));
      const error = await readRegularBytes(file, 1025, true, 1024).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(FileTooLargeError);
      expect((error as FileTooLargeError).size).toBe(2000);
    });
  });

  it('reads a file at the limit', async () => {
    await withRoot(async (root) => {
      const file = path.join(root, 'edge.txt');
      await writeFile(file, Buffer.alloc(1024, 0x61));
      expect((await readRegularBytes(file, 1025, true, 1024)).length).toBe(1024);
    });
  });
});
