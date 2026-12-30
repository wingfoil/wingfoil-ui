// task-134 AC-3 (spec-016 §2) — `contracts/api/palette.schema.json`: the schema compiles in Ajv
// strict mode, valid bodies pass (shown, not-in-team, unavailable, rows with and without a short
// id, every action of `today.schema.json`), and an unknown key, a missing field, an unknown
// `actionsState` or `action`, a negative or fractional count and a row with an extra key fail; the
// `@wingfoil-ui/contracts` type `PaletteResponse` mirrors it. RED: the schema and the type do not
// exist yet.
import { Ajv } from 'ajv';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PaletteResponse } from '@wingfoil-ui/contracts';
import { REPO_ROOT } from '../harness/cli.js';

const ajv = new Ajv({ allErrors: true });
for (const dir of ['api', 'cli', 'files']) {
  for (const f of readdirSync(path.join(REPO_ROOT, 'contracts', dir))) {
    ajv.addSchema(JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', dir, f), 'utf8')) as object);
  }
}
const ID = 'https://wingfoil-ui.local/contracts/api/';
const palette = ajv.getSchema(`${ID}palette.schema.json`)!;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- bodies mutated into invalid shapes
type Json = any;
const clone = (b: unknown): Json => JSON.parse(JSON.stringify(b));

const OK: PaletteResponse = {
  elements: [
    { id: 'task-001-login-form', shortId: 'task-001', title: 'Login form', type: 'task', status: 'in-progress' },
    { id: 'adr-001-local-server', title: 'Local server', type: 'adr', status: 'approved' },
  ],
  elementsMore: 0,
  actions: [
    {
      id: 'task-001-login-form',
      shortId: 'task-001',
      title: 'Login form',
      type: 'task',
      status: 'in-review',
      action: 'review',
    },
  ],
  actionsState: 'shown',
  actionsMore: 0,
};

describe('contracts/api/palette.schema.json', () => {
  it('exists and compiles in Ajv strict mode', () => {
    expect(palette).toBeDefined();
    const read = (f: string) => JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', 'api', f), 'utf8')) as object;
    const strict = new Ajv({ strict: true });
    for (const f of readdirSync(path.join(REPO_ROOT, 'contracts', 'api'))) {
      if (f !== 'palette.schema.json') strict.addSchema(read(f));
    }
    expect(() => strict.compile(read('palette.schema.json'))).not.toThrow();
  });

  it('accepts the bodies of the route: shown, not-in-team, unavailable, empty, counted', () => {
    for (const b of [
      OK,
      { ...OK, actions: [], actionsState: 'not-in-team' },
      { ...OK, actions: [], actionsState: 'unavailable' },
      { elements: [], elementsMore: 0, actions: [], actionsState: 'shown', actionsMore: 0 },
      { ...OK, elementsMore: 12, actionsMore: 3 },
    ]) {
      expect(palette(b), JSON.stringify(palette.errors)).toBe(true);
    }
  });

  it.each(['submit', 'rework', 'review', 'approve', 'resolve'])('accepts the action %s', (action) => {
    const b = clone(OK);
    b.actions[0].action = action;
    expect(palette(b), JSON.stringify(palette.errors)).toBe(true);
  });

  it('refuses an unknown key, a missing field, an unknown state or action, a bad count, an extra row key', () => {
    const cases: ((b: Json) => void)[] = [
      (b) => (b.extra = 1),
      (b) => delete b.elements,
      (b) => delete b.elementsMore,
      (b) => delete b.actions,
      (b) => delete b.actionsState,
      (b) => delete b.actionsMore,
      (b) => (b.actionsState = 'nope'),
      (b) => (b.actions[0].action = 'delete'),
      (b) => delete b.actions[0].action,
      (b) => (b.elementsMore = -1),
      (b) => (b.actionsMore = 1.5),
      (b) => (b.elements[0].localChanges = false),
      (b) => (b.elements[0].action = 'review'),
      (b) => delete b.elements[0].title,
      (b) => delete b.elements[0].status,
      (b) => (b.elements[0].shortId = ''),
      (b) => (b.elements[0].id = 7),
    ];
    for (const [i, mutate] of cases.entries()) {
      const b = clone(OK);
      mutate(b);
      expect(palette(b), `case ${i}`).toBe(false);
    }
  });
});
