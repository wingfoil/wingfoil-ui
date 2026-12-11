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

- **The wave scope on CI:** pending — the approver's push of the phase branch and the
  `gates.yml` `workflow_dispatch` `scope=wave` on its tip (task-106 AC-1).
- **Timing:** pending — `npm run test:timing` alone through the machine-free slot on the same tip
  (task-106 AC-2).
- **Runtime audit:** pending — `npm audit --omit=dev` after `npm ci` on the same checkout (task-106
  AC-3).
- **The tools:** pending — `check_tasks.py v0.3.2`, `check_releases.py`, `check_bdd.py` on the tip;
  a headless runner launch may not call `python3` (task-106 AC-4).
- **Into `main`:** pending (task-106 AC-6).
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
  `in-review → resolved` and then `resolved → closed` are pending.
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

## Sprint Review

<!-- What the Increment showed the stakeholders, and what changes in the Product Backlog. -->
