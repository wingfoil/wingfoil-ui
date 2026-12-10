// task-101 AC-2 (spec-004 erratum, ruling N-086, design item 5): `project.schema.json` accepts the
// header of a repository git cannot read — `repository: null` and the read-only reason
// `{code: "repository-unavailable"}` — and still refuses another reason code, an extra key on the
// new reason and a missing `repository`.
import { Ajv } from 'ajv';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../harness/cli.js';

const ajv = new Ajv({ allErrors: true });
for (const dir of ['api', 'cli', 'files']) {
  for (const file of readdirSync(path.join(REPO_ROOT, 'contracts', dir))) {
    if (file.endsWith('.schema.json')) {
      ajv.addSchema(JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', dir, file), 'utf8')) as object);
    }
  }
}
ajv.addSchema(
  JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', 'capabilities.schema.json'), 'utf8')) as object,
);
const project = ajv.getSchema('https://wingfoil-ui.local/contracts/api/project.schema.json')!;

/** The degraded header of design item 1. */
const UNAVAILABLE = {
  id: 'p_7kq2m9x4r1tz',
  name: 'kanban',
  wingfoil: { text: '0.3.2', version: '0.3.2', state: 'in-range', inRange: true, source: 'project' },
  capabilities: { capabilities: [], missing: [] },
  readOnly: [{ code: 'not-in-team' }, { code: 'repository-unavailable' }],
  repository: null,
  conditions: [],
  identity: { kind: 'no-identity' },
  roleViews: [],
  roleView: null,
};

describe('project.schema.json — an unavailable repository (task-101, spec-004 erratum)', () => {
  it('accepts the degraded header: repository null, not-in-team and repository-unavailable', () => {
    expect(project(UNAVAILABLE), JSON.stringify(project.errors)).toBe(true);
  });

  it('accepts repository-unavailable beside version-unsupported', () => {
    const body = {
      ...UNAVAILABLE,
      readOnly: [...UNAVAILABLE.readOnly, { code: 'version-unsupported', range: '0.2.2 to 0.3.x' }],
    };
    expect(project(body), JSON.stringify(project.errors)).toBe(true);
  });

  it('refuses another reason code, an extra key on the new reason and a missing repository', () => {
    expect(project({ ...UNAVAILABLE, readOnly: [{ code: 'repository-broken' }] })).toBe(false);
    expect(project({ ...UNAVAILABLE, readOnly: [{ code: 'repository-unavailable', message: 'fatal: x' }] })).toBe(
      false,
    );
    const { repository: _repository, ...without } = UNAVAILABLE;
    expect(project(without)).toBe(false);
  });
});
