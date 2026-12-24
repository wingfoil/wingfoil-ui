/**
 * Task-127 rework (review R1, R2), the run of `safe-tool-message-boundary.types.ts` by a test tool,
 * and the behaviour of the sanitiser's `file-name` and `line` forms (the output the second brand
 * source `neutraliseFileName` and the adapter's `oneLine` produced before): the escapes, no folder or
 * userinfo rule on a file name, a single line, the cap.
 */
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { MAX_MESSAGE, redactLocalPaths } from '../../server/src/git/redact.js';
import { relativeToProject } from '../../server/src/writes/transport.js';

const root = resolve(import.meta.dirname, '../..');
const fixture = resolve(root, 'test/types/safe-tool-message-boundary.types.ts');

function diagnostics(): string[] {
  const read = ts.readConfigFile(resolve(root, 'test/tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(root, 'test'));
  const program = ts.createProgram({ rootNames: [fixture], options: { ...parsed.options, noEmit: true } });
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(fixture))
    .map((d) => `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}

const ESC = String.fromCharCode(0x1b);
const RLO = String.fromCharCode(0x202e);

describe('task-127 rework: the type boundary', () => {
  it('refuses a raw string at every sink, and has one constructor (no diagnostic)', () => {
    expect(diagnostics()).toEqual([]);
  }, 120_000);
});

describe('task-127 rework: the sanitiser forms', () => {
  it('file-name: escapes controls and bidi, keeps a name that looks like userinfo, caps', () => {
    expect(redactLocalPaths(`dir/${ESC}[31m${RLO}x.txt`, {}, 'file-name')).toBe('dir/\\x1b[31m\\u202ex.txt');
    expect(redactLocalPaths('user:pw@host.txt', {}, 'file-name')).toBe('user:pw@host.txt');
    expect(redactLocalPaths('a'.repeat(MAX_MESSAGE * 2), {}, 'file-name').length).toBeLessThanOrEqual(MAX_MESSAGE);
  });

  it('relativeToProject: the relative names, escaped (the output as before the change)', () => {
    expect(relativeToProject([`sub/${RLO}a.txt`, 'sub/b/c.txt'], 'sub/')).toEqual(['\\u202ea.txt', 'b/c.txt']);
  });

  it('message: an absolute path of a root is redacted, which file-name does not do', () => {
    expect(redactLocalPaths('failed in /w/proj/x', { project: ['/w/proj'], home: null })).toBe('failed in <project>/x');
  });

  it('line: one line, newline and tab as escapes, root redacted, capped', () => {
    const out = redactLocalPaths('left out /w/proj/a\nb\tc', { project: ['/w/proj'], home: null }, 'line');
    expect(out).toBe('left out <project>/a\\x0ab\\x09c');
    expect(redactLocalPaths(`${'x\n'.repeat(MAX_MESSAGE)}`, {}, 'line')).not.toContain('\n');
  });
});
