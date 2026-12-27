/**
 * Task-127 second rework (review R1), the run of `safe-tool-message-detail.types.ts` by a test tool:
 * the nested `detail` of the public API errors refuses a raw `string` (no diagnostic expected).
 */
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const fixture = resolve(root, 'test/types/safe-tool-message-detail.types.ts');

function diagnostics(): string[] {
  const read = ts.readConfigFile(resolve(root, 'test/tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(root, 'test'));
  const program = ts.createProgram({ rootNames: [fixture], options: { ...parsed.options, noEmit: true } });
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(fixture))
    .map((d) => `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}

describe('task-127 rework 2: the nested detail boundary', () => {
  it('refuses a raw string in detail.files and detail.reasons, through every route (no diagnostic)', () => {
    expect(diagnostics()).toEqual([]);
  }, 120_000);
});
