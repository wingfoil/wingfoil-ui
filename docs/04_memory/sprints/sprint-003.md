---
type: sprint
format: 1
id: sprint-003
title: "Sprint 3 — v0.3.2 New features on the screens already shipped"
goal: "Casey gets the small features asked for on the screens v0.3 already ships — home cards, Traceability, Memory, Today, element panel and document, DNA — on the console v0.3.1 corrects"
status: active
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

### Wave 2 gate — 2026-12-18

Wave 2 (*the web features*): task-107, task-108, task-109, task-110, task-111, task-112, task-113,
task-114, and the two bug fixes task-118 (bug-062) and task-119 (bug-063), all `done`. The gate is
the runner task task-115 (`flow: direct`); its Execution Notes hold each check and its source.
Phase branch `design/dev-loop_v0.3.2`.

- **The wave scope on CI** (task-115 AC-1, ruling N-135): tested tip `b1aa00b4`, `gates.yml`
  `workflow_dispatch` `scope=wave`, run 50346942682, all jobs green: `checks`, `contract`,
  `coverage`, `smoke`, `publish-smoke`, `e2e-wave` chromium, firefox and webkit (two shards each).
- **Timing — deviation** (task-115 AC-2): `npm run test:timing` alone through the machine-free slot
  on the same tip (granted at load 2.36; the run took 37 min and the load rose to 24): 3 failed, 32
  passed, all on task-102 AC-1 distributed shapes over the 200 ms bound (Documentation
  distributed-star 208 ms, element page distributed-underscore 230 ms, side panel
  distributed-underscore 278 ms, at load 9–11). Accepted as a deviation of Wave 2, as Wave 1
  (N-100); tracked by bug-066 (`open`).
- **Runtime audit** (task-115 AC-3): `npm ci` then `npm audit --omit=dev`: 0 vulnerabilities;
  `test:smoke` and `test:publish-smoke` are jobs of run 50346942682, success.
- **The tools** (task-115 AC-4): `check_tasks.py v0.3.2`, `check_releases.py`, `check_bdd.py` and
  `check_backlog.py` OK. Axe results are those of the screens' e2e specs inside `e2e-wave`.
- **Into `main`, the line back to `main`** (task-115 AC-6, AC-7): pending at this record, after the
  approver's push; to be added with their commits.
- **The wave:** merges into the phase branch (`git log --grep '^merge: task-1'`): task-107
  `48e269d2` and task-108 `e6c4583f` (2026-12-15), task-110 `7401a3a8` (12-16), task-112 `5e7c14d9`,
  task-109 `f1980a61` and task-113 `84743eee` (12-17), task-111 `30073fad`, task-114 `ff74d13d`,
  task-118 `c76d7995` and task-119 `43ee7302` (12-18); 10 tasks closed over 4 active days.
- **Review rounds** (verdicts, from the `phase: review` entries of `docs/runs/<task-id>.jsonl`,
  corrected after task-115 review round 1; the earlier count read `### review` headings): task-107 2,
  task-108 3, task-109 1, task-110 1, task-111 2, task-112 1, task-113 1, task-114 1, task-118 4,
  task-119 2: 18 verdicts, 8 rejected and 10 completed. The same files hold 24 review runs: the
  other 6 are error runs, not verdicts (task-107 five, task-108 one).
- **Bugs:** bug-062 (task-118) and bug-063 (task-119) read `in-review`: the approver's
  `in-review → resolved` and then `resolved → closed` are pending. bug-066 and bug-067 (Wave 1)
  stay `open`; bug-066 recurred at this gate's timing run, bug-067 did not.

## Sprint Review

<!-- What the Increment showed the stakeholders, and what changes in the Product Backlog. -->
