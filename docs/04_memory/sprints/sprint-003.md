---
type: sprint
format: 1
id: sprint-003
title: "Sprint 3 — v0.3.2 New features on the screens already shipped"
goal: "Casey gets the small features asked for on the screens v0.3 already ships — home cards, Traceability, Memory, Today, element panel and document, DNA — on the console v0.3.1 corrects"
status: done
---

## Sprint Goal

Casey, the product owner, and the agents that use the console get the new features asked for on
the screens already shipped, with no new screen beyond the home page: v0.3.2, *New features on the
screens already shipped* (`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1` Decisions
2 and 4; next in the release order after v0.3.1, `trunk:sprint-002` *Sprint Review*, *Changes to
the Product Backlog*).

The candidate scope is Decision 4 of that record: the home page with project selection and one
card per project (its completion and the actions the user owes); *Traceability* rows of uniform
height with the full text still reachable, and a checkbox that hides the linked bugs (the server
returning each percentage with and without bugs, bugs shown by default); a text filter by title or
id on the Memory list; a count badge on Today's sidebar entry; the element panel's UI category, its
references' UI category and the missing-required-reference warning; an expandable frontmatter box
before the rendered body of the element document; icons beside the DNA card titles. Also to be
placed by the release-planning of v0.3.2, as `dl-036-retrospective-sprint-2` *Actions* lists them:
bug-054 (with the `repeat` input of `gates.yml` running Chromium only), bug-057, bug-058 (its
stated budget corrected to the ruled 128 KiB and 2 000 lines at its placing at the latest) and
bug-059, all `triaged` with no release; TypeScript 7 and js-yaml 5, open since
`dl-020-retrospective-sprint-1` action 3.

The Sprint Backlog is the tasks of the release v0.3.2 whose `sprint` names this Sprint, set at its
`sprint-planning` by the release-planning of v0.3.2 (directive `release-planning`), which confirms
the scope and the budget with the approver. Length: two weeks (`methodology/scrum`,
`sprint_length`).

Before this Sprint's planning: the approver's ruling at `retrospective.approve@sprint:sprint-002`
(approved at `b3083235`) sends points P-1 to P-8 of `dl-036-retrospective-sprint-2` to their own
`governance-evolution` runs; they are not items of this Sprint Backlog, and this record rules none
of their options. The runner holds `sprint-planning` until `governance-evolution-18-plan` and
`-19-plan` are applied (`d2619efb`). Release `patch-v0.3.1`, reported late in Sprint 2
(`trunk:sprint-002` *Sprint Review*, *The open release*), is carried into this Sprint: the
approver's ruling N-072 has it released before the development of v0.3.2 starts, its `sprint`
rewritten to `sprint-003` (`717e1c45`); the v0.3.2 tasks hold `sprint: "n/a — held until
patch-v0.3.1 is released"` until that release rewrites it to `sprint-003`
(`sprint-planning-rel-v0.3.2-plan`, Session 2).

## Wave gates

### Wave 1 gate — 2026-12-11

Wave 1 (*the tools and documents, the four bug fixes and the two server parts*): task-099, task-100,
task-101, task-102, task-103, task-104, task-105, and task-117 (the read bound of bug-064, added to
the wave after planning), all `done`. The gate is the runner task task-106 (`flow: direct`); its
Execution Notes hold each check's command and output. Phase branch `design/dev-loop_v0.3.2`.

- **The wave scope on CI** (task-106 AC-1, ruling N-100): tested tip `405e4c14` (phase branch
  `design/dev-loop_v0.3.2`), `gates.yml` `workflow_dispatch` `scope=wave`, run 48784899123,
  conclusion success: `checks`, `coverage`, `contract`, `smoke`, `publish-smoke` success; `e2e-wave`
  chromium 1 and 2, firefox 1 and 2, webkit 1 and 2 success; `own-specs`, `repeat` and
  `e2e-chromium` skipped by the wave scope. Dispatch 48784840192 and push run 48784866531 were
  cancelled by the workflow concurrency group, not by a failure.
- **Timing — deviation** (task-106 AC-2): `npm run test:timing` alone through the machine-free slot
  on the same tip **failed in three runs**, always on task-102 AC-1, shape `distributed-star` (bound
  200 ms; longest main-thread task *Documentation / element page / side panel*): run 1 (13:05, load
  6.36/15.36/16.45, other loops active) 4 failed, 31 passed, 293/300/646 ms, plus TT-PERF-02 G-10.1
  on `page.goto` `net::ERR_NETWORK_CHANGED`; run 2 (18:39, load 4.76/3.18/2.79) 3 failed, 32 passed,
  498/368/342 ms; run 3 (22:55, load 2.87/2.44/1.88, nothing else running) 3 failed, 32 passed,
  259/242/215 ms. `render-responsive.spec.ts` alone, 3 repeats: `distributed-star` 105–154 ms (under
  the bound), `distributed-underscore` 92–229 ms (once over). The strict bound has no margin under
  `test:timing`: bug-066 (the distributed shapes) and bug-067 (the intermittent
  `net::ERR_NETWORK_CHANGED`) opened. bug-058 stays `resolved`, not closed, until bug-066 is
  resolved.
- **Runtime audit** (task-106 AC-3): `npm ci` then `npm audit --omit=dev` on the tip: found 0
  vulnerabilities; `test:smoke` is the `smoke` job of run 48784899123, success.
- **The tools** (task-106 AC-4), on the tip: `check_tasks.py v0.3.2` OK (21 tasks);
  `check_releases.py` OK (5 minor + 2 patch, features 44/44 MVP); `check_bdd.py` all checks passed
  (342 scenarios, 111 stories).
- **Into `main`** (task-106 AC-6, ruling N-102): `git merge --no-ff` of the tested tip `405e4c14`
  into `main` at `2bab328b` (`main` equal to `origin/main` after `git fetch origin`): merge commit
  `db394b31`, parents `2bab328b` and `405e4c14`. `git diff 405e4c14 db394b31` is empty: no file
  differs from the tested tip and no file is carried only by `main`. Push: `git push origin main`,
  `2bab328b..db394b31`, with the approver's OK. `publish.yml` rehearsal: `gh workflow run
  publish.yml --ref main`, run 48946715595 on `db394b31`, success (`gate` and `stage` success,
  `promote` and `release` skipped, as for every dispatch). The merge of the gate's own approval and
  `done` records is a later, distinct merge.
- **The wave:** from 2026-12-09 18:50 (task-099 `start`, `356abd8f`) to 2026-12-11 12:49 (task-117
  `done`, `6a3587fc`), 3 active days (commits on 12-09, 12-10, 12-11); 8 tasks closed. Merges into
  the phase branch: task-099 `a8014466`, task-100 `2aeb4f9b`, task-101 `4dde4b49`, task-102
  `11bfc6b6`, task-103 `f6115436`, task-104 `f935d843`, task-105 `c5e91a1e`, task-117 `72cc5005`.
- **Review rounds** (the runner's run records, `docs/runs/`): task-099 3 verdicts (2 rejected, 1
  accepted), task-100 3 (2 rejected, 1 accepted), task-101 2 (1 rejected, 1 accepted), task-102 2
  (1 rejected, 1 accepted), task-103 2 (1 rejected, 1 accepted), task-104 1 (accepted), task-105 1
  (accepted), task-117 1 (accepted): 15 verdicts, 7 rejected, 8 accepted.
- **Bugs:** bug-054 (task-100), bug-057 (task-101), bug-058 (task-102), bug-059 (task-103) and
  bug-064 (task-117) each have their close note; all five read `in-review`: the approver's
  `in-review → resolved` and then `resolved → closed` are pending; bug-058's closing also waits for
  bug-066.
- **Raised at the gate:** bug-066 (the distributed shapes' strict 200 ms bound under `test:timing`)
  and bug-067 (`net::ERR_NETWORK_CHANGED` of TT-PERF-02 G-10.1), both `open`.
- **Seen in the wave, carried forward:**
  - bug-065, raised in the wave: the cause of bug-064's stall is not located (`open`, no release);
    task-117 bounds the stall by the approver's ruling N-096 (b) and logs its next occurrence.
  - **Limit — two post checks on a phase merge.** task-105's `phase-merged` and
    `red-tests-untouched` could not both pass on a phase-branch merge carrying another task's change
    to a file red wrote (N-095); resolved by a red amendment.
  - **Red amendments:** task-105 (N-095) and task-117 (green session 1). **Design re-run:** task-117
    in three sessions (its AC-1 hang not reproduced; rulings N-096 (b), N-098).
  - task-102's strict timing was left to the machine-free slot (bug-058's *fix review* note): this
    gate's timing run covers it.

### Wave 2 gate — 2026-12-19

Wave 2 (*the web features*): task-107, task-108, task-109, task-110, task-111, task-112, task-113,
task-114, and task-118 and task-119 (the bug fixes of bug-062 and bug-063, added to the wave after
planning), all `done`. The gate is the runner task task-115 (`flow: direct`); its Execution Notes
hold each check's result. Phase branch `design/dev-loop_v0.3.2`.

- **The wave scope on CI** (task-115 AC-1, ruling N-135): tested tip `b1aa00b4`, `gates.yml`
  `scope=wave`, run 50346942682, all jobs success: `checks`, `contract`, `coverage`, `smoke`,
  `publish-smoke`, `e2e-wave` chromium 1 and 2, firefox 1 and 2, webkit 1 and 2.
- **Timing — deviation** (task-115 AC-2): `npm run test:timing` alone through the machine-free slot
  on the same tip: 3 failed, 32 passed; only task-102 AC-1's distributed shapes over the 200 ms
  bound (Documentation `distributed-star` 208 ms, element page `distributed-underscore` 230 ms,
  side panel `distributed-underscore` 278 ms), at load 9-11 (granted at 2.36, 37 min, load rose to
  24). Accepted as in Wave 1 (N-100); bug-066 stays `open`.
- **Runtime audit** (AC-3): `npm ci` then `npm audit --omit=dev`: 0 vulnerabilities.
- **The tools** (AC-4): `check_tasks.py v0.3.2`, `check_releases.py`, `check_bdd.py`,
  `check_backlog.py` OK.
- **The wave:** from 2026-12-14 10:36 (task-107 `start`, `c321752e`) to 2026-12-18 16:51 (task-119
  `done`, `ce06c2ba`), 5 active days (12-14 to 12-18); 10 tasks closed.
- **Review rounds** (the runner's run records, `docs/runs/`; the review-phase entries of the ten
  tasks, errors told apart from verdicts): 24 review-phase entries, of which 6 are errors (exit
  status 1: task-107 5, task-108 1; an error is not a verdict) and 18 are verdicts, 8 rejected and
  10 completed. Verdicts per task: task-107 2 (1 rejected), task-108 3 (2), task-109 1, task-110 1,
  task-111 2 (1), task-112 1, task-113 1, task-114 1, task-118 4 (3), task-119 2 (1). Counted again
  at the rework of task-115's review (`grep` of `docs/runs/task-1{07..09,10..14,18,19}-*.jsonl`).
- **Bugs:** bug-062 (task-118) and bug-063 (task-119) read `in-review`; the approver's
  `in-review → resolved → closed` are pending.
- **Carried forward:** bug-065 (cause of bug-064's stall not located), bug-066 (the distributed
  shapes' bound under `test:timing`) and bug-067 (`net::ERR_NETWORK_CHANGED`), all `open`.
- **Into `main`** (task-115 AC-6, ruling N-137): `git merge --no-ff` of the tested tip `b1aa00b4`
  into `main`: merge commit `d6106321`, parents `cf966b0a` and `b1aa00b4`. `git diff --name-only
  b1aa00b4 d6106321` is not empty: it names the two files only `main` carries,
  `.wingfoil/directives/custom/wingfoil-cli.md` and
  `docs/05_plans/governance-evolution/governance-evolution-22-plan.md` (the main-only exceptions).
  Push: `origin/main` contains `1d693945` (`git branch -a --contains d6106321` lists
  `remotes/origin/main`), so `main` is pushed: the phase branch at `47c64620` first, then `main` up
  to `1d693945`, with the approver's OK (N-137). `publish.yml` rehearsal: `gh workflow run
  publish.yml --ref main`, run 50473163610 on `1d693945` (the line switch, child of `d6106321`),
  conclusion success: `gate` success, `stage` success, `promote` and `release` skipped as for every
  dispatch. The merge of the gate's own approval and `done` records is a later, distinct merge.
- **The line back to `main`** (AC-7): `config/runner.yaml` switched by commit `1d693945` ("line
  trunk back on main", wingfoil-cli rule 13, N-137).

## Sprint Review

**Sprint:** active since 2026-12-05 (`afd35e9a`), two weeks; the review is held on 2026-12-19, at
`main` `109f7c58`. **Sprint Goal:** met for the Sprint Backlog: every item is `done`. The features
are not in Casey's hands yet: release `patch-v0.3.2` is still `in-development`, its validation not
started. `patch-v0.3.1`, carried into this Sprint, was released on 2026-12-09 (`e0e13821`, tag
`v0.3.1`).

### The Increment

`main` at `109f7c58`, with both waves merged (`db394b31`, `d6106321`). Its product code is the code
the last full gate tested: `git diff --stat b1aa00b4 HEAD -- server web contracts test package.json
package-lock.json .github` prints nothing. That gate is `gates.yml` `wave` run 50346942682 on
`b1aa00b4`, all jobs success; `publish.yml` run 50473163610 on `1d693945` passed `gate` and `stage`
(*Wave gates*, Wave 2). This review ran no suite again.

**No stakeholder inspected the running Increment at this review**: it was written by an agent from
the records. The approver's inspection of the screens is still due, at `pre-release-checks`.

- **Sprint Backlog:** all 22 tasks whose `sprint` names this Sprint read `status: done`: task-098 …
  task-115 and task-117 … task-119 (`docs/04_memory/v0.3.2/`), and task-116
  (`docs/04_memory/v0.3.1/`). None moved to another Sprint. Four were added after the Sprint
  started: task-116 (bug-060, bug-061), needed to release v0.3.1, and task-117, task-118, task-119
  (bug-064, bug-062, bug-063).
- **Features (scope items 1–9 of `patch-v0.3.2`), all built:** the home page (task-105, task-107);
  *Traceability* rows of one height and the bugs checkbox (task-104, task-108); the Memory text
  filter (task-109); the Today count badge (task-110); the element panel's categories and
  missing-reference warning (task-111); the document's frontmatter box (task-112); the DNA icons
  (task-113); the Directives badges (task-114).
- **Bugs of the content:** bug-054, bug-057, bug-058, bug-059, bug-062, bug-063 and bug-064 are
  fixed by `done` tasks and all read `status: in-review`. None is `closed`: the approver's
  `in-review → resolved → closed` are pending, and the release's Success Criteria ask for `closed`.
  bug-060 and bug-061 (v0.3.1) are `closed` (`d897ff2f`, `c6ae927d`).
- **Budget:** 15 active days, validation included. `git log` on `main` shows release work on 12
  dates from 2026-12-05 to 2026-12-19 (none on 12-06, 12-07 and 12-13), the planning and the end of
  v0.3.1 among them. Validation (2–3 active days, dl-009 action 9) is still to come, so the total
  is expected at the budget's limit; that is an estimate.

### The open release

`patch-v0.3.2` (`docs/04_memory/planning/v1/patch-v0.3.2.md`) reads `status: in-development` and
`sprint: "sprint-003"`. `workflow next sw-life-cycle-1-plan` lists
`release-submit.pre-release-checks@release:patch-v0.3.2` as ready. It is **reported late in this
Sprint** and its `sprint` is not rewritten: there is no next Sprint to name
(`docs/04_memory/sprints/` ends at sprint-003, and `next-sprint` follows this review). Its Sprint
Backlog is done, so the `scrum` condition for approving it holds. This review does not gate the
release.

Open for its validation:

- **The screens**, for the approver's inspection against `docs/00_reference/ux-reference.md`: the
  home page, *Traceability*, the Memory list, the Today sidebar entry, the element panel, the
  element document, DNA, Directives, the nested document dialog and the Configuration tabs
  (task-115 AC-4; the tabs at both widths and in both themes, task-119 AC-2).
- **bug-058 and bug-066:** `npm run test:timing` failed at both wave gates on the distributed
  shapes' 200 ms bound, accepted there as a deviation (N-100, N-135). The release's Success
  Criteria name that check for bug-058, and N-100 keeps bug-058 from `closed` until bug-066 is
  resolved. bug-066 is `open` with no release, so as they stand these criteria cannot pass: the
  approver either places bug-066 in v0.3.2 or accepts the limitation for this release.

### Changes to the Product Backlog

- **New, `open`, with no release** (`release: ""`), to be triaged by the approver:
  - bug-065 (high): a project's reads stall after a write on a long-running console, cause not
    located. task-117 bounds the stall at 120 s and logs the next occurrence.
  - bug-066 (medium): the 200 ms bound of the distributed shapes; to be ruled before the release's
    validation ends, as above.
  - bug-067 (low): TT-PERF-02 G-10.1 intermittent on `net::ERR_NETWORK_CHANGED`.
  - bug-068 (medium): the alias-bound test's 20 s watchdog under external load.

  Those not ruled into v0.3.2 are inputs of the release-planning of v0.3.3.
- **Carried to the release-planning of v0.3.3:** TypeScript 7 and js-yaml 5 (dl-020 action 3;
  `patch-v0.3.2` *Scope*).
- **Next in the release order:** v0.3.3, the work that does not depend on WingFoil v0.4
  (`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1` Decision 5): the timeline (R6,
  R7), files (R8), the command palette (S6), the git worktrees of dl-013 as amended by dl-030, the
  automatic update spike, `SafeToolMessage`, the note on where a type's elements come from and the
  *Configuration › Identity* tab. No release element exists for it yet.
- **For the retrospective, not the Product Backlog:** the tasks added after planning; the review
  rejections of both waves (7 of 15 verdicts, then 8 of 18); the timing gate that failed in every
  run; the suite's failures under machine load (bug-062 at N-117 and N-123, bug-068).

## Close — 2026-12-21

*The open release* above was written at the review, before this ruling. The approver ruled at
decision N-145 (`69b31d38`) that `patch-v0.3.2` is carried into Sprint 4: its `sprint` is rewritten
from `sprint-003` to `sprint-004` before this Sprint closes. Its `pre-release-checks` run first in
Sprint 4, before the v0.3.3 work. The same ruling records that bug-066 was already ruled at triage
(`788a57f5`): a known limitation of v0.3.2, fixed in v0.3.3.
