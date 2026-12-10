// task-105 AC-2 (D105-2) — `contracts/api/projects.summary.response.schema.json`, the body of
// `GET /api/projects/summary`: the schema compiles in Ajv strict mode; a body of every variant
// passes (a shown item with each figure state, each unavailable reason, the empty list); a missing
// field, an unknown key at each level, a `shown` item without a figure, an `unavailable` item with
// one, a `percent` above 100, below 0 or not an integer, a negative or fractional `count` and an
// unknown code in each reason fail.
import { Ajv } from 'ajv';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../harness/cli.js';

const FILE = 'projects.summary.response.schema.json';
const ID = 'https://wingfoil-ui.local/contracts/api/';
const API = path.join(REPO_ROOT, 'contracts', 'api');

function load(strict: boolean): Ajv {
  const ajv = new Ajv({ allErrors: true, strict });
  for (const dir of ['api', 'cli', 'files']) {
    for (const f of readdirSync(path.join(REPO_ROOT, 'contracts', dir))) {
      ajv.addSchema(JSON.parse(readFileSync(path.join(REPO_ROOT, 'contracts', dir, f), 'utf8')) as object);
    }
  }
  return ajv;
}
const ajv = load(false);
const schema = () => {
  const validate = ajv.getSchema(`${ID}${FILE}`);
  expect(validate, `${FILE} is not among contracts/api/`).toBeDefined();
  return validate!;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- bodies mutated into invalid shapes
type Json = any;
const clone = (b: unknown): Json => JSON.parse(JSON.stringify(b));

const SHOWN = {
  id: 'p_0123456789AB',
  state: 'shown',
  completion: { state: 'shown', percent: 25 },
  requiresYou: { state: 'shown', view: 'developer', count: 3 },
};
const FIGURES_UNAVAILABLE = [
  ['no-reference-categories', 'not-in-team'],
  ['no-linked-elements', 'read-failed'],
  ['read-failed', 'read-failed'],
].map(([completion, requiresYou], i) => ({
  id: `p_0123456789C${i}`,
  state: 'shown',
  completion: { state: 'unavailable', reason: { code: completion } },
  requiresYou: { state: 'unavailable', reason: { code: requiresYou } },
}));
const UNAVAILABLE = ['folder-not-found', 'not-wingfoil', 'cli-not-found', 'repository-unavailable'].map((code, i) => ({
  id: `p_0123456789D${i}`,
  state: 'unavailable',
  reason: { code },
}));
const BODY = { projects: [SHOWN, ...FIGURES_UNAVAILABLE, ...UNAVAILABLE] };

describe(`contracts/api/${FILE} (task-105 AC-2, D105-2)`, () => {
  it('exists and compiles in Ajv strict mode', () => {
    const file = path.join(API, FILE);
    const strict = load(true);
    expect(strict.getSchema(`${ID}${FILE}`), file).toBeDefined();
    const text = JSON.parse(readFileSync(file, 'utf8')) as { $id: string };
    expect(text.$id).toBe(`${ID}${FILE}`);
  });

  it('a body of every variant passes; the empty list passes', () => {
    const validate = schema();
    expect(validate(BODY), JSON.stringify(validate.errors)).toBe(true);
    expect(validate({ projects: [] }), JSON.stringify(validate.errors)).toBe(true);
    for (const percent of [0, 100]) {
      const b = clone({ projects: [SHOWN] });
      b.projects[0].completion.percent = percent;
      expect(validate(b), `percent ${percent}`).toBe(true);
    }
    const zero = clone({ projects: [SHOWN] });
    zero.projects[0].requiresYou.count = 0;
    expect(validate(zero), 'count 0').toBe(true);
  });

  const mutations: [string, (b: Json) => void][] = [
    ['no projects', (b) => delete b.projects],
    ['an unknown key at the top', (b) => (b.extra = 1)],
    ['an item without id', (b) => delete b.projects[0].id],
    ['an unavailable item without id', (b) => delete b.projects[4].id],
    ['an item without state', (b) => delete b.projects[0].state],
    ['an unknown item state', (b) => (b.projects[0].state = 'hidden')],
    ['an unknown key in a shown item', (b) => (b.projects[0].name = 'Kanban')],
    ['an unknown key in an unavailable item', (b) => (b.projects[4].name = 'Gone')],
    ['a shown item without completion', (b) => delete b.projects[0].completion],
    ['a shown item without requiresYou', (b) => delete b.projects[0].requiresYou],
    ['a shown item with a reason', (b) => (b.projects[0].reason = { code: 'folder-not-found' })],
    ['an unavailable item with completion', (b) => (b.projects[4].completion = clone(SHOWN.completion))],
    ['an unavailable item with requiresYou', (b) => (b.projects[4].requiresYou = clone(SHOWN.requiresYou))],
    ['an unavailable item without reason', (b) => delete b.projects[4].reason],
    ['an unknown key in an item reason', (b) => (b.projects[4].reason.detail = { path: '/x' })],
    ['an unknown item reason code', (b) => (b.projects[4].reason.code = 'ok')],
    ['an unknown key in completion', (b) => (b.projects[0].completion.value = 0.25)],
    ['completion shown without percent', (b) => delete b.projects[0].completion.percent],
    ['percent 101', (b) => (b.projects[0].completion.percent = 101)],
    ['percent -1', (b) => (b.projects[0].completion.percent = -1)],
    ['percent 1.5', (b) => (b.projects[0].completion.percent = 1.5)],
    ['percent as a string', (b) => (b.projects[0].completion.percent = '25')],
    ['completion unavailable with percent', (b) => (b.projects[1].completion.percent = 25)],
    ['completion unavailable without reason', (b) => delete b.projects[1].completion.reason],
    ['an unknown key in a completion reason', (b) => (b.projects[1].completion.reason.message = 'x')],
    ['an unknown completion code', (b) => (b.projects[1].completion.reason.code = 'not-in-team')],
    ['an unknown completion state', (b) => (b.projects[0].completion.state = 'partial')],
    ['an unknown key in requiresYou', (b) => (b.projects[0].requiresYou.rows = [])],
    ['requiresYou shown without view', (b) => delete b.projects[0].requiresYou.view],
    ['requiresYou shown without count', (b) => delete b.projects[0].requiresYou.count],
    ['requiresYou view null', (b) => (b.projects[0].requiresYou.view = null)],
    ['count -1', (b) => (b.projects[0].requiresYou.count = -1)],
    ['count 1.5', (b) => (b.projects[0].requiresYou.count = 1.5)],
    ['requiresYou unavailable with count', (b) => (b.projects[1].requiresYou.count = 0)],
    ['requiresYou unavailable without reason', (b) => delete b.projects[1].requiresYou.reason],
    ['an unknown key in a requiresYou reason', (b) => (b.projects[1].requiresYou.reason.message = 'x')],
    ['an unknown requiresYou code', (b) => (b.projects[1].requiresYou.reason.code = 'no-linked-elements')],
    ['an unknown requiresYou state', (b) => (b.projects[0].requiresYou.state = 'partial')],
  ];
  it.each(mutations)('fails: %s', (_label, mutate) => {
    const validate = schema();
    const b = clone(BODY);
    mutate(b);
    expect(validate(b)).toBe(false);
  });
});
