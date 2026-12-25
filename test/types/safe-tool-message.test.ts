/**
 * Task-127 (AC-2), the run of the type fixture by a test tool: `safe-tool-message.types.ts` holds
 * `@ts-expect-error` lines, one per contract field that carries tool text. This test compiles it
 * with the test project's options and expects no diagnostic. Red while the fields are `string`:
 * the directives are unused (TS2578). Green once the fields take `SafeToolMessage`.
 */
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');
const fixture = resolve(root, 'test/types/safe-tool-message.types.ts');

function diagnostics(): string[] {
  const configPath = resolve(root, 'test/tsconfig.json');
  const read = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(root, 'test'));
  const program = ts.createProgram({
    rootNames: [fixture],
    options: { ...parsed.options, noEmit: true },
  });
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(fixture))
    .map((d) => `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}

describe('task-127: SafeToolMessage type fixture', () => {
  it('refuses a raw string in every field that carries tool text (no diagnostic)', () => {
    expect(diagnostics()).toEqual([]);
  }, 120_000);
});
