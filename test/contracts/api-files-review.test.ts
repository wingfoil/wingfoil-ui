// trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
// spec-014 §4–§5: metadata must not contain text content without a type.
import { Ajv } from 'ajv';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('AC-4 forbids content and lines in a metadata response without type', async () => {
  const schema = JSON.parse(
    await readFile(new URL('../../contracts/api/file-content.schema.json', import.meta.url), 'utf8'),
  );
  const validate = new Ajv().compile(schema);
  expect(validate({ path: 'file.txt', label: 'file.txt', size: 1, content: 'x', lines: 1 })).toBe(false);
});
