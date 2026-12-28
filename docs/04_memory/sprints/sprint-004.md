---
type: sprint
format: 1
id: sprint-004
title: "Sprint 4 — v0.3.3 Work that does not depend on WingFoil v0.4"
goal: "Casey gets the v0.3.2 features released, then the work that does not wait for WingFoil v0.4 — timeline, files, command palette, git worktrees — on the console v0.3.2 extends"
status: active
---

## Sprint Goal

Casey, the product owner, and the agents that use the console first get the features of v0.3.2 in
their hands, then the work that does not depend on WingFoil v0.4: v0.3.3, *Work that does not
depend on WingFoil v0.4, while WingFoil v0.4 is awaited*
(`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1` Decisions 2 and 5; next in the
release order after v0.3.2, `trunk:sprint-003` *Sprint Review*, *Changes to the Product Backlog*).

The candidate scope is Decision 5 of that record: R6 and R7 (the timeline), R8 (files), S6 (the
command palette), the git worktrees of dl-013 as amended by dl-030, the automatic update spike
(dl-009 action 3), `SafeToolMessage` (dl-009 action 10), the note on where a type's elements come
from, and the *Configuration › Identity* tab. When WingFoil v0.4 is released, what is finished
closes v0.3.3 and the rest moves to v0.4.1 (Decision 5). Also to be placed by the
release-planning of v0.3.3, as `dl-041-retrospective-sprint-3` *Actions* lists them: TypeScript 7
and js-yaml 5 (open since `dl-020-retrospective-sprint-1` action 3), and bug-065, bug-066,
bug-067 and bug-068 where not ruled into v0.3.2. The release element is `patch-v0.3.3`, added at
this Sprint's planning (ruling N-146, `sprint-planning-rel-v0.3.3-plan` Session 2).

The Sprint Backlog is the tasks of the release v0.3.3 whose `sprint` names this Sprint, set at its
`sprint-planning` by the release-planning of v0.3.3 (directive `release-planning`), which confirms
the scope and the budget with the approver. Length: two weeks (`methodology/scrum`,
`sprint_length`).

Before this Sprint's planning:

- Release `patch-v0.3.2` reads `status: in-development` and `sprint: "sprint-003"`; it is reported
  late in Sprint 3 (`trunk:sprint-003` *Sprint Review*, *The open release*), its validation not
  started. Whether it is carried into this Sprint, as `patch-v0.3.1` was carried into Sprint 3
  (ruling N-072), and its `sprint` rewritten, is the approver's ruling; this record does not
  rewrite it. Its validation waits on the approver's ruling on bug-066
  (`dl-041-retrospective-sprint-3` *Actions*). Ruled at N-145: `patch-v0.3.2` is carried into
  this Sprint, its `sprint` rewritten to `sprint-004` (`265c3179`), its `pre-release-checks` first.
- Points AP-1 … AP-3 and P-1 … P-6 of `dl-041-retrospective-sprint-3` go to their own
  `governance-evolution` runs (facilitator); they are not items of this Sprint Backlog, and this
  record rules none of their options.

## Wave gates

### Wave 1 — gate `trunk:task-133-wave-1-gate-v0.3.3`

- **Dates:** the phase branch's task-120 was added 2026-12-21; the gate's evidence is of
  2026-12-28 (timing runs 09:44–11:01). Active days used: 8 (2026-12-21 … 2026-12-28, calendar days
  between the first task and the gate; the runner keeps no finer count).
- **Tasks closed (`done`):** task-120, task-121, task-122, task-123, task-124, task-127, task-129,
  task-130, task-131, task-132.
- **Not closed, deferred to the release-planning of v0.4:** task-125 (TypeScript 7, N-167),
  task-126 (js-yaml 5, N-188), task-128 (the Memory note, N-168): `backlog`, not failures.
- **Review rounds** (dl-020 action 4), counted from the run records, not from the prose headings of
  the Execution Notes (a task may carry fewer `### Review` sections than review steps): the lines
  with `"phase":"review"` in each task's `docs/runs/<task>.jsonl`
  (`git grep -c '"phase":"review"' -- 'docs/runs/task-12*.jsonl' 'docs/runs/task-13*.jsonl'`, at the
  phase branch's state after the gate's first review): task-120 2, task-121 2, task-122 3,
  task-123 3, task-124 3, task-127 3, task-129 3, task-130 5, task-131 6, task-132 2.
- **CI:** `gates.yml` run 52172650404, `scope=wave`, on `dba116944b2757633eaf920e2daaf2673a35ed1d`:
  every job success (e2e on Chromium, Firefox and WebKit).
- **Timing:** `test:timing` three runs in a row, exit 0, longest render task 153, 165, 146 ms
  (bound 200 ms): bug-066's exit criterion met.
- **Audit:** `npm ci` then `npm audit --omit=dev` in one checkout: see the gate's Execution Notes
  (*Green — fifth stop*) for the revision, the environment and both outcomes.
- **Accessibility and UX (AC-5):** the approver's inspection (N-205) of *Configuration › Identity*,
  the Memory list with the copies filter and the element page's copy selector, light and dark, at
  1360 and 400 px: accepted; no console error, no sideways scroll.
- **Deviations or limits:** the three deferrals; one first dispatch was cancelled by the push's run,
  not by a failure. One limit: bug-072 (task-131), at 400 px the branch chip in the element page's
  top line squeezes the element id; severity low, filed for the approver's triage, no product code
  changed in the gate.

## Sprint Review

<!-- What the Increment showed the stakeholders, and what changes in the Product Backlog. -->
