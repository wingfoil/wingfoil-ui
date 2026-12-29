// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
// Independent review regressions: spec-014 §2 descriptor checks, §3 deleted trees and §1 governed aliases.
import { mkdtemp, mkdir, writeFile, rm, link, lstat, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { listFiles, readFileView } from '../../../server/src/reads/files.js';
import { nodeTreeFs } from '../../../server/src/reads/working-tree.js';

const scope = { roots: [], memory: ['memory'], governance: ['.wingfoil'] };

it('REQ-SEC-06 refuses a hard link swapped in after the preliminary link check', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'wfui-review-'));
  try {
    const root = path.join(dir, 'project');
    await mkdir(root);
    const file = path.join(root, 'file.txt');
    const outside = path.join(dir, 'outside.txt');
    await writeFile(file, 'inside');
    await writeFile(outside, 'outside');
    let swapped = false;
    const fs = {
      ...nodeTreeFs,
      links: async (target: string) => {
        const count = (await lstat(target)).nlink;
        if (!swapped) {
          swapped = true;
          await rm(file);
          await link(outside, file);
        }
        return count;
      },
    };
    await expect(readFileView(root, 'file.txt', scope, fs, async () => [])).rejects.toMatchObject({
      kind: 'not-allowed',
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

it('AC-1 reaches deeply deleted folders through their nearest existing ancestor', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'wfui-review-'));
  try {
    const result = await listFiles(root, 'old/nested', scope, nodeTreeFs, async () => [
      { xy: ' D', path: 'old/nested/dead.txt' },
    ]);
    expect(result.entries).toMatchObject([{ name: 'dead.txt', status: 'deleted' }]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

it('REQ-ARC-04 flags entries listed through an alias into a governed folder', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'wfui-review-'));
  try {
    await mkdir(path.join(root, '.wingfoil'));
    await writeFile(path.join(root, '.wingfoil', 'dna.yaml'), 'example');
    await symlink('.wingfoil', path.join(root, 'alias'));
    const result = await listFiles(root, 'alias', scope, nodeTreeFs, async () => []);
    expect(result.entries[0]).toMatchObject({ name: 'dna.yaml', governed: true });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
