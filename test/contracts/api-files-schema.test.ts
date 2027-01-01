// task-136 AC-4 (spec-014 §5) — `contracts/api/file-tree.schema.json` and `file-content.schema.json`
// for R8: the entry's `label`, `size?`, `status?`, `governed?`, the listing's `more` and `git?`; the
// content's `type`, `lines`, `status?`, `content` only for `text`; a body outside the schema fails.
import { Ajv } from 'ajv';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../harness/cli.js';

const ajv = new Ajv({ allErrors: true, strict: true });
for (const dir of ['api', 'cli', 'files']) {
  for (const f of readdirSync(path.join(REPO_ROOT, 'contracts', dir))) {
    ajv.addSchema(JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', dir, f), 'utf8')) as object);
  }
}
const ID = 'https://wingfoil-ui.local/contracts/api/';
const treeSchema = ajv.getSchema(`${ID}file-tree.schema.json`)!;
const contentSchema = ajv.getSchema(`${ID}file-content.schema.json`)!;
const entry = { name: 'a.ts', label: 'a.ts', path: 'src/a.ts', kind: 'file', size: 3, status: 'modified' };
const listing = { path: 'src', entries: [entry], more: 0 };
const text = { path: 'a.txt', label: 'a.txt', size: 2, type: 'text', content: 'x\n', lines: 1, status: 'untracked' };

describe('file-tree.schema.json (spec-014 §5)', () => {
  it('accepts a listing with label, size, status, governed, more and git', () => {
    expect(treeSchema(listing), JSON.stringify(treeSchema.errors)).toBe(true);
    const full = { ...listing, git: 'unavailable', entries: [{ ...entry, governed: true, kind: 'symlink' }] };
    expect(treeSchema(full), JSON.stringify(treeSchema.errors)).toBe(true);
  });

  it.each(['unchanged', 'modified', 'added', 'deleted', 'untracked', 'conflicted', 'changed', 'ignored'])(
    'accepts the status %s',
    (status) => expect(treeSchema({ ...listing, entries: [{ ...entry, status }] })).toBe(true),
  );

  it.each([
    ['an entry without label', { ...listing, entries: [{ name: 'a', path: 'a', kind: 'file' }] }],
    ['a listing without more', { path: '', entries: [] }],
    ['an unknown status', { ...listing, entries: [{ ...entry, status: 'staged' }] }],
    ['an unknown git value', { ...listing, git: 'broken' }],
    ['a negative more', { ...listing, more: -1 }],
    ['a machine path key', { ...listing, root: '/home/x' }],
    ['an entry key outside the schema', { ...listing, entries: [{ ...entry, target: '/etc' }] }],
  ])('rejects %s', (_label, body) => expect(treeSchema(body)).toBe(false));
});

describe('file-content.schema.json (spec-014 §5)', () => {
  it('accepts text, binary, too-large and the meta body', () => {
    expect(contentSchema(text), JSON.stringify(contentSchema.errors)).toBe(true);
    const { content: _c, lines: _l, ...binary } = { ...text, type: 'binary' };
    expect(contentSchema(binary), JSON.stringify(contentSchema.errors)).toBe(true);
    expect(contentSchema({ ...binary, type: 'too-large' })).toBe(true);
    const { type: _t, content: _c2, lines: _l2, ...meta } = text;
    expect(contentSchema(meta), JSON.stringify(contentSchema.errors)).toBe(true);
  });

  it.each([
    ['a text body without content', { ...text, content: undefined }],
    ['a text body without lines', { ...text, lines: undefined }],
    ['a binary body with content', { ...text, type: 'binary' }],
    ['a too-large body with content', { ...text, type: 'too-large' }],
    ['an unknown type', { ...text, type: 'image' }],
    ['an unknown status', { ...text, status: 'staged' }],
    ['a body without size', { ...text, size: undefined }],
  ])('rejects %s', (_label, body) => expect(contentSchema(JSON.parse(JSON.stringify(body)))).toBe(false));

  it('names R8’s scope and the refusal kinds without too-large', () => {
    const schema = JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts/api/file-content.schema.json'), 'utf8')) as {
      description: string;
    };
    expect(schema.description).toMatch(/working tree/i);
    expect(schema.description).not.toMatch(/outside, missing, not-allowed or too-large/);
  });
});
