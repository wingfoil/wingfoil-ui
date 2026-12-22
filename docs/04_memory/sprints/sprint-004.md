---
type: sprint
format: 1
id: sprint-004
title: "Sprint 4 — v0.3.3 Work that does not depend on WingFoil v0.4"
goal: "Casey gets the v0.3.2 features released, then the work that does not wait for WingFoil v0.4 — timeline, files, command palette, git worktrees — on the console v0.3.2 extends"
status: planned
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

## Sprint Review

<!-- What the Increment showed the stakeholders, and what changes in the Product Backlog. -->
