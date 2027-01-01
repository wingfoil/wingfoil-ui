// task-137 (red) — spec-014 §4 items 1–3, the documentation view's link check: a 200 on a path that
// is not Markdown is a *file* (it opens on the Files page), not a document; a Markdown 200 is still
// a document. `ProbeAnswer` gains `file`.
import { describe, expect, it } from 'vitest';
import { classifyLink, type LinkLookup, type ProbeAnswer } from '../../../web/src/docs/links.js';

function lookup(answer: string): LinkLookup {
  return {
    documents: new Set(),
    elements: new Map(),
    probes: new Map([['server/src/a.ts', answer as ProbeAnswer]]),
  };
}

describe('task-137 — a link to a served file that is not a document', () => {
  it('a probe answer "file" classifies as a file link to the Files page', () => {
    const cls = classifyLink({ kind: 'path', path: 'server/src/a.ts', fragment: '' }, lookup('file'));
    expect(cls).toEqual({ kind: 'file', path: 'server/src/a.ts' });
  });

  it('a probe answer "served" for a Markdown path stays a document', () => {
    const lk: LinkLookup = {
      documents: new Set(),
      elements: new Map(),
      probes: new Map([['docs/x.md', 'served']]),
    };
    expect(classifyLink({ kind: 'path', path: 'docs/x.md', fragment: '' }, lk)).toEqual({
      kind: 'document',
      path: 'docs/x.md',
      fragment: '',
    });
  });
});
