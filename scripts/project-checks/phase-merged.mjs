#!/usr/bin/env node
// Bound check phase-merged (dl-038; a post check of `backlog-item` › refactor and › green,
// `.wingfoil/workflows/bindings.yaml`). This repository's own check, outside the script runner's
// manifest. It holds the step that must merge the phase branch into the task branch (refactor; green
// on the `direct` path, `definition-of-done` › *refactor*, dl-035) to that merge: it rejects when
// `git diff --name-only HEAD...<phase branch>` lists a path other than `docs/runs/`,
// `docs/notices.md` and the task's own element file, the review's check (dl-037), so a missing merge
// comes back to the step instead of costing a review.
// The phase branch: --phase <ref>, else the line's branch the runner gives (WINGFOIL_RUNNER_LINE_BRANCH),
// else `PHASE_BRANCH` in `.github/workflows/gates.yml`.
// --when-direct (green): the check applies only when red was skipped (WINGFOIL_RUNNER_SKIPPED names
// red, or else the task's `flow` is `direct — <reason>`); otherwise it passes, refactor merges later.
// Usage: node scripts/project-checks/phase-merged.mjs [--element <task id>] [--phase <ref>] [--when-direct]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { elementArg, elements, fail, versionLine } from '../lib/memory.mjs';

console.log(versionLine());

const arg = (name) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? null : process.argv[at + 1];
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

const id = elementArg();
if (!id) fail('no element: pass --element <id> or set WINGFOIL_ELEMENT');

/** True when red was skipped for this task: the runner's list of skipped steps, else its `flow`. */
function redSkipped() {
  const skipped = process.env.WINGFOIL_RUNNER_SKIPPED ?? process.env.DFD_SKIPPED;
  if (skipped !== undefined) return skipped.split(',').some((entry) => entry.split(':')[0] === 'red');
  const found = elements('docs/04_memory').filter((element) => element.id === id);
  return found.length === 1 && /^direct(?:\s*[—–:-]\s*|\s+)\S/.test(String(found[0].fm.flow ?? '').trim());
}

/** The phase branch: the argument, the runner's line branch, or gates.yml's PHASE_BRANCH. */
function phaseBranch() {
  const given = arg('--phase') ?? process.env.WINGFOIL_RUNNER_LINE_BRANCH ?? process.env.DFD_LINE_BRANCH;
  if (given) return given;
  const gates = '.github/workflows/gates.yml';
  if (!existsSync(gates)) return null;
  return /^\s*PHASE_BRANCH:\s*["']?([^\s"'#]+)/m.exec(readFileSync(gates, 'utf8'))?.[1] ?? null;
}

if (process.argv.includes('--when-direct') && !redSkipped()) {
  console.log(`ok: ${id} runs red, so refactor merges the phase branch; nothing to check here`);
  process.exit(0);
}
const phase = phaseBranch();
if (!phase) fail('no phase branch: pass --phase <ref>, or run under the runner (its line branch)');
try {
  git('rev-parse', '--verify', '--quiet', `${phase}^{commit}`);
} catch {
  fail(`the phase branch ${phase} is not a commit here`);
}
const own = (file) => file.startsWith('docs/04_memory/') && file.endsWith(`/${id}.md`);
const allowed = (file) => file.startsWith('docs/runs/') || file === 'docs/notices.md' || own(file);
const missing = git('diff', '--name-only', `HEAD...${phase}`)
  .split('\n')
  .filter((file) => file && !allowed(file));
if (missing.length) {
  console.error(
    `reject: the head lacks the phase branch ${phase}: git diff --name-only HEAD...${phase} lists ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ` and ${missing.length - 5} more` : ''}; merge it last (git merge --no-ff ${phase}, definition-of-done › refactor, dl-035), then typecheck and the targeted tests again`,
  );
  process.exit(1);
}
console.log(`ok: the head contains the phase branch ${phase} (past the runner's records and the task's own element)`);
