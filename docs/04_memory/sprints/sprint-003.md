---
type: sprint
format: 1
id: sprint-003
title: "Sprint 3 — v0.3.2 New features on the screens already shipped"
goal: "Casey gets the small features asked for on the screens v0.3 already ships — home cards, Traceability, Memory, Today, element panel and document, DNA — on the console v0.3.1 corrects"
status: planned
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

## Sprint Review

<!-- What the Increment showed the stakeholders, and what changes in the Product Backlog. -->
