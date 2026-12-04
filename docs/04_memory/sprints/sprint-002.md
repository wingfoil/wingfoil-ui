---
type: sprint
format: 1
id: sprint-002
title: "Sprint 2 — v0.3.1 Corrections"
goal: "The console Casey relies on since v0.3.0 is corrected — its open bugs fixed and its development dependencies refreshed — with no new feature"
status: active
---

## Sprint Goal

The console shipped in `wingfoil-ui@0.3.0` is corrected for Casey, the product owner, and for the
agents that use it: the bugs carried from Sprint 1 and those found since are fixed, and the
development dependencies are refreshed, with no new feature (v0.3.1, *Corrections*,
`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1` Decisions 1 to 3).

The candidate scope is Decision 3 of that record: bug-039, bug-041, bug-044, bug-045, bug-047,
bug-048, bug-052 and bug-053; the development dependency refresh without TypeScript 7 and js-yaml 5
(dl-020 action 3; `npm audit` reported 45 development-only findings on 2026-11-18, `npm audit
--omit=dev` none — `trunk:sprint-001` *Sprint Review*); the key rendering with bug-041 (dl-009
action 10); the stale generated backlog JSON (task-065 F-8) and the broken git configuration case
of task-055 (dl-020 action 5); the `feature` pattern of `.wingfoil/ui.yaml`; and the task that
makes `docs/03_backlog/X_tools/check_releases.py` read the patch releases (dl-021 *Actions*). The
approver's scope ruling at this Sprint's planning (N-001, 2026-11-21) added two items: bug-051 gets
release v0.3.1 and is closed by the approver after verifying the fix in force since `ed26e1b4`, with
no code task; and the dependency refresh also aligns `engines.node` with what the refreshed
dependencies require (exit criterion: `npm ci` without `EBADENGINE` on the supported Node). The
approved scope is `patch-v0.3.1` (items 1–14, a budget of 6 active days), planned in
`sprint-planning-rel-v0.3.1-plan`.

The Sprint Backlog, approved to `backlog` by the approver (final OK N-003, 2026-11-21), in waves:
*Wave 1* task-093, task-092, task-091; *Wave 2* task-084, task-085, task-087, task-094; *Wave 3*
task-088, task-090, task-086, task-089, task-095. Budget risk accepted at N-003: task-095, task-089
and task-086 move to v0.3.2 if Wave 2 ends past day 3.

The Sprint Backlog is the tasks of the release v0.3.1 whose `sprint` names this Sprint, set at its
`sprint-planning` by the release-planning of v0.3.1 (directive `release-planning`), which confirms
the scope with the approver. Length: two weeks (`methodology/scrum`, `sprint_length`). It is the
first Sprint planned and run through the script runner (`wingfoil-cli` › *The script runner*,
dl-023).

## Wave gates

### Wave 1 gate — 2026-11-24

Wave 1 (*the tools and the ground*): task-093, task-092, task-091, all `done`. The gate ran outside
the script runner (the v0.3.1 planning predates the gate tasks of `release-planning` 1.5; the Wave 2
and Wave 3 gates are runner tasks). Phase branch `design/dev-loop_v0.3.1` at `24309852`.

- **The wave scope on CI:** `gates.yml` `workflow_dispatch` `scope=wave` on `24309852`, run
  45436485768: success at the first attempt — checks, contract, coverage, smoke, publish-smoke,
  e2e-wave Chromium 1 and 2, Firefox 1 and 2, WebKit 1 and 2; e2e-chromium, own-specs and repeat
  skipped by the scope. The push-triggered run 45436423460 is not evidence.
- **Timing:** `npm run test:timing` alone through the machine-free slot on a clean checkout of
  `24309852` (Node 24.22.3, after `npm ci`), 2026-11-24 16:46–17:12 UTC: Vitest 5 files, 6 tests
  passed; Playwright 32 passed (8.5 min); load average 3.43 at the start, 1.69 at the end (12 cores).
- **Runtime audit:** `npm audit --omit=dev` on the same checkout: 0 vulnerabilities.
- **Into `main`:** merge `286228ba` (`--no-ff`); `git diff 24309852 286228ba` changes only
  `docs/05_plans/governance-evolution/governance-evolution-12-plan.md`, which only `main` carries
  (`5b4c9866`, `e90888f0`). `main` pushed at `3b3ae5ff` with the gate tasks; `publish.yml`
  `workflow_dispatch` on it, run 45477768155: `gate` failed on one test, AC-2 of
  `test/governance/patch-release-review.test.ts`, which pinned "12 tasks" while task-096 and
  task-097 made 14 (no stage, promote or release ran). Fixed by `1797ae57` (the count follows the
  release's task files); `publish.yml` dispatched again on the fix.
- **The wave:** from 2026-11-21 14:46 (task-091 `start`) to 2026-11-24 17:19 (task-093 `done`),
  4 active days (commits on 11-21, 11-22, 11-23, 11-24); 3 tasks closed.
- **Review rounds** (the runner's run records, `docs/runs/`): task-091 4 verdicts (3 rejected, 1
  accepted), task-092 4 (3 rejected, 1 accepted), task-093 4 (3 rejected, 1 accepted; one more review
  run ended in an agent error and was rerun). Every reject was a finding in the task's own change.
- **Bugs:** bug-053 resolved by task-091 (close note in the bug); the approver's `resolved → closed`
  is pending.
- **Seen in the wave, carried forward:**
  - M-02.2 *Group unknown states in generic buckets: To approve* (`test/e2e/memory-list.spec.ts:229`)
    failed once on Firefox (run 45414655791 attempt 1, task-093's own specs: the bucket link's click
    did not navigate) and passed on the rerun and in this gate's run; the code and the spec are
    task-092's (`d0ad607a`, `7529d8c4`). Raised as bug-054 (below). The `repeat` input runs Chromium
    only, so a Firefox repetition is not available on CI today.
  - **Deviation — TDD inside one step.** `definition-of-done` › *build* runs design → red → green →
    refactor inside the one `build` step, so one agent, in one context, wrote the tests and then the
    code: task-091's design and reproduction are recorded after the fact, task-092 has no red for the
    counted-filter fix (`745e103b`), task-093 records "no separate red run of the fixtures". The
    approver rules this not acceptable; the fix is the next `governance-evolution` run (design, red,
    green and refactor as separate steps, the same agent in distinct fresh sessions), before Wave 2.
  - A headless runner launch may not call `python3` from Bash, so task-093's four Python commands
    ran only through `npm run test` (the tests drive them; `check_tasks.py v0.3.1` on a copy tree).
    Run directly at this gate on `24309852`: `python3 docs/03_backlog/X_tools/check_tasks.py v0.3.1`
    "12 tasks … OK", `check_releases.py` "5 minor + 1 patch … OK", `check_backlog.py` "all checks
    passed" (the v0.3.1 exit criteria of task-093 and of planning finding 4).

### Wave 2 gate — 2026-11-30

Wave 2 (*the security and the text*): task-084, task-085, task-087, task-094, all `done`. The gate
is the runner task `trunk:task-096-wave-2-gate-v0.3.1`. Phase branch `design/dev-loop_v0.3.1` at
`8584c033e13d3f15dfe1882382087f8ed8459413`.

- **The wave scope on CI:** `gates.yml` `workflow_dispatch` `scope=wave` on `8584c033`, run
  46478323908: success at the first attempt — checks, coverage, contract, smoke, publish-smoke,
  e2e-wave Chromium 1 and 2, Firefox 1 and 2, WebKit 1 and 2; e2e-chromium, own-specs and repeat
  skipped by the scope. The push-triggered run 46478266828 was cancelled by the concurrency and is
  not evidence.
- **Timing:** `npm run test:timing` alone through the machine-free slot on a clean checkout of
  `8584c033` (Node 24.22.3, after `npm ci`), by a session outside the runner, 2026-11-30
  17:54–18:24 UTC: Vitest 5 files, 6 tests passed; Playwright 32 passed (12.4 min); load average
  2.19 at the start, 6.47 at the end (12 cores). The Wave 1 gate took 8.5 min with load 3.43 to
  1.69: the longer run came with the higher end load; no test failed.
- **Runtime audit:** `npm audit --omit=dev` on the same checkout: found 0 vulnerabilities.
- **The wave:** from 2026-11-25 20:20 (task-084 `start`) to 2026-11-30 16:58 (task-094 `done`
  record), 6 active days (commits on 11-25, 11-26, 11-27, 11-28, 11-29, 11-30); 4 tasks closed.
  With Wave 1's 4 days the Sprint has used 10 active days against the budget of 6.
- **Review rounds** (the runner's review run records, `docs/runs/`; a run ends `rejected`,
  `completed` (accepted), `blocked` (a decision asked of the approver) or `error`): task-084 8 runs
  (1 rejected, 1 blocked, 5 error, 1 accepted); task-085 6 (4 rejected, 1 blocked, 1 accepted);
  task-087 4 (1 rejected, 1 error, 1 blocked, 1 accepted); task-094 3 (1 rejected, 1 blocked, 1
  accepted). The tasks were parked for review findings (`in-progress → backlog`, the reasons in
  `git show b12eacbf 91cc4ed9 dc73234c 10191828 15c7774c a9d49f9e 33c29130 349e8797`): task-085
  four times, task-087 twice, task-084 and task-094 once each. These parks are distinct from the
  review runs that ended `blocked` awaiting a decision.
- **Bugs:** bug-039 (task-084), bug-041 (task-085), bug-045 (task-087) — close notes in each bug;
  all three are `in-review` in the memory, so the approver's `in-review → resolved` and then
  `resolved → closed` are pending, with bug-053's from Wave 1. task-094 closes no bug (dl-020
  action 5, the broken git configuration of task-055). The approver closed bug-039, bug-041 and
  bug-045 on 2026-12-01 (`in-review → resolved → closed`, `memory approve`; `git show 08c0f96b
  d6cb320f 00af8e7c ca90c427 94f9b66e be3608e5`).
- **Deviations and limits the wave showed:**
  - **Budget.** Wave 2 ended on active day 10 of the Sprint, past day 3 of its own count, so the
    condition of N-003 held (*task-095, task-089 and task-086 move to v0.3.2 if Wave 2 ends past day
    3*). The approver ruled on 2026-12-01, before Wave 3 started: task-095, task-089 and task-086
    stay in v0.3.1 and in this Sprint, and the Sprint runs past its budget of 6 active days.
  - **Review runs ended `error`** (task-084 five, task-087 one): not a verdict on the task; each
    was followed by another review run. The causes are in the run records, not analysed here.
  - **Rejections:** task-085 was rejected four times; the findings are in its Execution Notes.
  - **task-094 narrowed (N-040).** The approver's ruling N-040 narrowed task-094; the header
    outcome of the broken git configuration moved to bug-057.
  - **The script runner moved to 1.2.9 before the gate** (`governance-evolution-15-plan`,
    `dl-031`): the Wave 2 tip carries the runner change.
  - **A timing assertion failed under load (N-039).** An assertion of
    `test/web/docs/comment-linear.test.ts` failed under machine load above 30 at task-087's
    `done` and passed on the retry; the gate's `test:timing` slot ran at load 2.19 to 6.47.

### Wave 3 gate — 2026-12-03

Wave 3 (*the console's fixes and this repository's configuration*, the last wave): task-088,
task-090, task-086, task-089, task-095, all `done`. The gate is the runner task
`trunk:task-097-wave-3-gate-v0.3.1`. Phase branch `design/dev-loop_v0.3.1` at
`d2544e13cb458de4f0a8e11e7cb203a1d431fa9b`, the tested tip. The CI, timing and audit results below
are the approver's, from the ruling N-065 (`docs/notices.md`; `git show b38dbf38`).

- **The wave scope on CI:** `gates.yml` `workflow_dispatch` `scope=wave` on `d2544e13`, run
  47098412753: success — checks, coverage (statements 96.83%, lines 98.48%, functions 97.55%,
  branches 92.14%), contract, smoke, publish-smoke, e2e-wave Chromium 1 and 2, Firefox 1 and 2,
  WebKit 1 and 2; e2e-chromium, own-specs and repeat skipped by the scope. The dispatch 47098303849
  and the push run 47098323476 on the same SHA were cancelled by the concurrency group and are not
  evidence.
- **Timing:** `npm run test:timing` through the machine-free slot on a clean clone of `d2544e13`
  (Node 24.22.3, npm 11.19.1): 32 passed (6.8 min); the slot granted 12:10:28 at load 0.97, ended
  12:33:52 at load 1.28.
- **Runtime audit:** `npm audit --omit=dev` on the same clone: found 0 vulnerabilities. The findings
  of the full audit are development-only (N-065); `npm ci` on the task branch at `73901406`
  summarised 19 (18 moderate, 1 critical), for the release validation.
- **Into `main`:** local `main` fast-forwarded to `origin/main` (`0d7dd7c7`, no fetch), then
  `git merge --no-ff d2544e13` made `e7069598c82882f5e3e2ddf71a3f6611809963e7`.
  `git diff --name-status d2544e13 e7069598` lists one file,
  `docs/05_plans/governance-evolution/governance-evolution-17-plan.md`, which only `main` carries.
  The approver pushed `main` at `e7069598`, a fast-forward of `origin/main`, and dispatched
  `publish.yml` on it: run 47126065936 (`workflow_dispatch`, head `e7069598`) success — `gate` and
  `stage` success, `promote` and `release` skipped (a dispatch never runs them: no npm stage, no
  GitHub Release). Run and results from the ruling N-066 (`git show 01278317`).
- **The line back to `main`:** pending, taken by the approver (N-066): after task-097 is `done`, a
  last merge of `design/dev-loop_v0.3.1` into `main`, checked to change nothing under `server/`,
  `web/`, `contracts/`, `test/`, `scripts/` and `package*`, then the runner's line moved to `main`,
  before `pre-release-checks`.
- **The wave:** from 2026-12-01 09:32 (task-086 `start`) to 2026-12-03 12:03 (task-095 `done`),
  times at +01:00, 3 active days (commits on 12-01, 12-02, 12-03); 5 tasks closed. With the 10
  active days of Waves 1 and 2 the Sprint has used 13 against the budget of 6.
- **Review rounds** (the runner's review run records, `docs/runs/`): task-086 2 runs (1 blocked,
  1 accepted); task-088 15 (7 rejected, 6 error, 1 blocked, 1 accepted); task-089 3, task-090 3 and
  task-095 3 (each 1 rejected, 1 blocked, 1 accepted). The parks (`git log --grep='^wf(task):
  park'`): task-088 eight times (`872e2e9f`, `9f70d302`, `79004c89`, `14760d11`, `b0ec1327`,
  `70313341`, `56772f1f` after rejected reviews, and `ea4677be` on the approver's ruling on the
  render budget); task-089 (`91a0edc0`), task-090 (`6a0d8bb4`) and task-095 (`8dc5d83e`) once each;
  task-086 never.
- **Bugs:** bug-044 (task-086), bug-047 (task-088), bug-048 (task-089) and bug-052 (task-090) —
  close notes in each bug; all four read `in-review` (2026-12-03), so the approver's `in-review →
  resolved` and then `resolved → closed` are pending. task-095 closes no bug. bug-053, from Wave 1,
  reads `closed`.
- **Deviations and limits the wave showed:**
  - **Budget.** As ruled on 2026-12-01 (Wave 2 record), the Sprint ran past its budget of 6 active
    days.
  - **Review on a stale base.** task-089, task-090 and task-095 were each rejected because the
    phase branch had not been merged into the task branch before `review` (the park reasons of
    `91a0edc0`, `6a0d8bb4`, `8dc5d83e`). `definition-of-done` (1.11) states that merge under
    *done*, as made before `review`; its *design* to *refactor* sections do not order it.
  - **task-088.** The runner halted the line after rejected reviews (N-050, N-051, N-052). The
    approver ruled the render bound a body-level budget (N-050), later set to 128 KiB and 2 000
    lines (N-053; the park `ea4677be`). Its task branch was replayed linearly onto the phase branch
    after a `CHANGELOG.md` conflict at its `done` (N-056).
  - **Accepted residual and open defect:** bug-058 (render time inside the 128 KiB / 2 000-line
    budget, `open`, v0.3.2 by task-088's notes) and bug-059 (a click on a chip tooltip, `open`),
    both raised in the wave.
  - **A test exceeded its bound under load (N-059).** `test/server/reads/alias-bound.test.ts`
    exceeded its 20 s bound at load average about 29 at task-089's `done` and passed in the full
    rerun at load 4.9 to 24.8; load as the cause is an inference (task-089's Execution Notes).
  - **Agent runs stopped at 45 minutes:** task-089 `done/1` and task-090 `green/1` (their Execution
    Notes and `docs/runs/`).
  - **task-095 AC-3, closed at the gate:** its *done* note records no inspection; the approver
    checked *Traceability*, **Whole project**, category *feature* (N-065): `S1` lists bug-007 (2/2
    with minor-v0.1), `S2` lists bug-008 and bug-010 (3/3 with minor-v0.1).
  - **Two CI runs cancelled** by the concurrency group before the evidence run (47098303849,
    47098323476).
  - **Governance changed during the wave:** `governance-evolution-16-plan` (dl-032, the rework
    after a review's park) and `governance-evolution-17-plan` (dl-033, the script runner 1.2.11)
    entered the phase branch (`26b2f319`, `f69c4122`).

## Sprint Review

**Sprint:** from 2026-11-21 (the scope ruling N-001, task-091 `start`) for two weeks; the review is
held on 2026-12-04, at `main` `d2619efb`. **Sprint Goal:** met for the Sprint Backlog — every
planned item is `done` and every bug of the content is `closed`. The Increment is not released yet:
release `patch-v0.3.1` is still `in-development`, its validation not started. The Sprint used 13
active days against a budget of 6. The approver ruled the overrun on 2026-12-01 (*Wave gates*,
Wave 2).

### The Increment

`main` at `d2619efb`. It holds the three waves merged into `main`: Wave 3's merge is
`e7069598`, and the records after its gate are `a9b72128`. The last full gate is `gates.yml`
`wave` run 47098412753 on `d2544e13`, which passed. `publish.yml` run 47126065936 on `e7069598`
passed `gate` and `stage` (*Wave gates*, Wave 3). No stakeholder inspected the running Increment
at this review. The approver inspected part of it at the gates: *Traceability* for task-095 AC-3
(N-065), and each bug closure below.

- **Sprint Backlog:** all 14 tasks whose `sprint` names this Sprint read `status: done`
  (`docs/04_memory/v0.3.1/`): task-084 … task-095, plus the gate tasks task-096 and task-097.
  None moved to another Sprint. task-095, task-089 and task-086 stayed in the Sprint by the
  approver's ruling of 2026-12-01.
- **Bugs of the content (scope items 1–8 and 14), all `closed`:** each fixed bug went through the
  approver's `memory approve` (`resolved → closed`): bug-039 `d6cb320f`, bug-041 `ca90c427`,
  bug-044 `3b168bb4`, bug-045 `be3608e5`, bug-047 `35a6cbe5`, bug-048 `332aa15b`, bug-052
  `520233d0` and bug-053 `3b3ae5ff`. The approver closed bug-051 with no code task (N-001;
  `cd59124a`, `triaged → closed`). Two runner bugs carry `release: "v0.3.1"` and were closed by the
  approver's reject (`triaged → closed`): bug-055 `471c8798` and bug-056 `46639bee`.
- **The repository's items (scope items 9–13):** task-092 (the dependency refresh and
  `engines.node`), task-093 (the backlog tools and the regenerated backlog JSON), task-094 (the
  broken git configuration read as no identity, narrowed by N-040) and task-095 (the `feature`
  pattern), all `done`.
- **Not verified yet:** the Success Criteria of `patch-v0.3.1`. `pre-release-checks` records them
  (`release-conventions`). One item is open for that step: the Wave 3 gate saw a full `npm audit`
  summary of 19 findings, 1 of them critical, at `73901406` (N-065). `docs/publishing.md`
  *Accepted dev-only findings after the refresh* lists 18 moderate findings and none critical. A
  critical finding outside that list is a decision for the approver (`docs/publishing.md`, the
  audit check).

### The open release

`patch-v0.3.1` (`docs/04_memory/planning/v1/patch-v0.3.1.md`) reads `status: in-development` and
`sprint: "sprint-002"`. `workflow next sw-life-cycle-1-plan` lists
`release-submit.pre-release-checks@release:patch-v0.3.1` as ready. The release is **reported late
in this Sprint**, and its `sprint` is not rewritten (`sprint` workflow, `sprint-review`). The
reasons: there is no next Sprint yet (`docs/04_memory/sprints/` holds sprint-001 and sprint-002
only, and `next-sprint` follows this review), and the runner holds `sprint-planning` until
governance-evolution-18 and -19 are applied (`d2619efb`). Its Sprint Backlog is done, so the
`scrum` condition for approving it holds. The release stays the Product Owner's decision, and this
review does not gate it.

### Changes to the Product Backlog

- **Triaged, with no release yet** (`release: ""`), for the release-planning of v0.3.2 to place:
  - bug-054: M-02.2 fails intermittently on Firefox (Wave 1).
  - bug-057: a git configuration git cannot read answers 500, the header outcome moved out of
    task-094 by N-040.
  - bug-058: render time inside the 128 KiB / 2 000-line budget, the residual of task-088. task-088's
    notes name v0.3.2.
  - bug-059: a click on a chip tooltip opens the row detail.
- **Development dependencies:** still on the list after the refresh are TypeScript 7 and js-yaml 5
  (dl-020 action 3), the kept Playwright pin 1.63.0, and the accepted moderate findings of `typedoc`
  and `verdaccio` (`docs/publishing.md`).
- **The process, for the retrospective, not the Product Backlog:** the overrun (13 active days
  against 6) and the review rounds of every wave (*Wave gates*). Two changes already landed between
  the waves: TDD steps split, approver ruling at the Wave 1 gate (dl-028); the rework after a park
  (dl-032). Wave 3 showed a review run on a stale base.
- **Next in the release order:** v0.3.2, *New features on the screens already shipped*
  (`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1`, Decision 4). Nothing of it is
  planned yet.
