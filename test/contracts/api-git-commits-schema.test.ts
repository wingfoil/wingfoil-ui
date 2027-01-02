// task-140 AC-5 (spec-015 §4.5, §5) — `contracts/api/git-commits.schema.json` and
// `git-commit.schema.json`: both compile in Ajv strict mode, a minimal body of each passes, a
// required field missing, an unknown key, a bad status, a bad sha, a negative lane and a `refsState`
// outside its two values fail; the refusal kinds `unknown-ref` and `unknown-commit` are named in the
// refusal schema. Written red first (qa): the schemas do not exist yet.
/* eslint-disable @typescript-eslint/no-explicit-any -- bodies mutated into invalid shapes */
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
const sha = (c: string) => c.repeat(40);
const clone = (b: unknown): any => JSON.parse(JSON.stringify(b));

const commits: any = {
  head: { sha: sha('a'), ref: 'refs/heads/main' },
  refs: [{ name: 'refs/heads/main', label: 'main', kind: 'branch', sha: sha('a') }],
  refsMore: false,
  refsState: 'listed',
  commits: [
    {
      sha: sha('a'),
      parents: [{ sha: sha('b'), lane: 0, inWalk: true }],
      lane: 0,
      timestamp: '2026-09-01T10:00:00+00:00',
      author: 'A <a@example.org>',
      subject: 'wf(task): approve task-001',
      refs: ['refs/heads/main'],
      memory: [{ type: 'task', id: 'task-001', operation: 'approve', from: 'in-review', to: 'approved' }],
    },
  ],
  more: false,
  width: 1,
  filtered: false,
  truncated: false,
  skipped: 0,
};

const commit: any = {
  sha: sha('a'),
  parents: [sha('b')],
  timestamp: '2026-09-01T10:00:00+00:00',
  author: 'A <a@example.org>',
  committedAt: '2026-09-01T10:00:00+00:00',
  committer: 'A <a@example.org>',
  message: 'wf(task): approve task-001\n\nbody',
  messageTruncated: false,
  files: [{ path: 'a.txt', label: 'a.txt', status: 'added' }],
  filesMore: 0,
};

describe('git-commits.schema.json (spec-015 §4.5)', () => {
  const validate = () => ajv.getSchema(`${ID}git-commits.schema.json`)!;
  it('compiles and accepts a body, with and without `memory`, and a detached HEAD / an empty repository', () => {
    expect(validate()).toBeDefined();
    expect(validate()(commits), JSON.stringify(validate().errors)).toBe(true);
    const plain = clone(commits);
    delete plain.commits[0].memory;
    expect(validate()(plain)).toBe(true);
    const detached = clone(commits);
    delete detached.head.ref;
    expect(validate()(detached)).toBe(true);
    const empty = { ...clone(commits), head: null, refs: [], commits: [], width: 0 };
    expect(validate()(empty), JSON.stringify(validate().errors)).toBe(true);
    expect(validate()({ ...clone(commits), refsState: 'unavailable', refs: [] })).toBe(true);
  });
  it('requires every field and refuses an unknown key', () => {
    for (const key of Object.keys(commits)) {
      const b = clone(commits);
      delete b[key];
      expect(validate()(b), key).toBe(false);
    }
    expect(validate()({ ...clone(commits), extra: 1 })).toBe(false);
    const row = clone(commits);
    row.commits[0].extra = 1;
    expect(validate()(row)).toBe(false);
  });
  it('refuses a bad sha, a negative lane, a bad ref kind and a refsState outside its values', () => {
    const badSha = clone(commits);
    badSha.commits[0].sha = 'HEAD';
    expect(validate()(badSha)).toBe(false);
    const lane = clone(commits);
    lane.commits[0].parents[0].lane = -1;
    expect(validate()(lane)).toBe(false);
    const kind = clone(commits);
    kind.refs[0].kind = 'tag';
    expect(validate()(kind)).toBe(false);
    expect(validate()({ ...clone(commits), refsState: 'broken' })).toBe(false);
  });
});

describe('git-commit.schema.json (spec-015 §5)', () => {
  const validate = () => ajv.getSchema(`${ID}git-commit.schema.json`)!;
  it('compiles and accepts a body, with and without `memory`, a root commit, and `filesMore: null`', () => {
    expect(validate()).toBeDefined();
    expect(validate()(commit), JSON.stringify(validate().errors)).toBe(true);
    expect(validate()({ ...clone(commit), memory: commits.commits[0].memory })).toBe(true);
    expect(validate()({ ...clone(commit), parents: [] })).toBe(true);
    expect(validate()({ ...clone(commit), files: [], filesMore: null })).toBe(true);
  });
  it('requires every field but `memory` and refuses an unknown key, a bad status and a bad sha', () => {
    for (const key of Object.keys(commit)) {
      const b = clone(commit);
      delete b[key];
      expect(validate()(b), key).toBe(false);
    }
    expect(validate()({ ...clone(commit), extra: 1 })).toBe(false);
    const status = clone(commit);
    status.files[0].status = 'renamed';
    expect(validate()(status)).toBe(false);
    for (const s of ['added', 'modified', 'deleted', 'type-changed', 'other']) {
      const ok = clone(commit);
      ok.files[0].status = s;
      expect(validate()(ok), s).toBe(true);
    }
    expect(validate()({ ...clone(commit), sha: 'abc' })).toBe(false);
  });
});

describe('the refusal kinds (spec-015 §5, spec-004 §5)', () => {
  it('names unknown-ref and unknown-commit in the git refusal schema', () => {
    const text = readFileSync(path.join(REPO_ROOT, 'contracts', 'api', 'git.refusal.schema.json'), 'utf8');
    expect(text).toContain('unknown-ref');
    expect(text).toContain('unknown-commit');
  });
});
