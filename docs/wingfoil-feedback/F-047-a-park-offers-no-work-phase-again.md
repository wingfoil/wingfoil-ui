---
id: F-047
title: "A park returns a task to its first phase, and the workflow offers none of its work phases again"
kind: gap
status: open
wingfoil_version: 0.3.2
answered_by: []
---

Reports W-58.

## Observed

WingFoil 0.3.2 from npm (`0.3.2 (6de2e13c004bbf419acfa7dc4d98d5a7468cd693)`), Linux, 2026-12-01, on this repository,
workflow `backlog-item` version 2 (`start · design · red · green · refactor · review · approve · done`), a task in
`review` with every phase before it finalized:

- The reviewer rejects with `memory park <task> --reason "…"`: the task goes `in-progress → backlog`.
- `workflow next` offers `backlog-item.start@task:<id>`; once that is done it offers `backlog-item.review`. The phases
  finalized before the park (`design`, `red`, `green`, `refactor`) are not offered again.
- Seen twice on `task-088` (its run records `start/4` → `review/4` and `start/5` → `review/5`).

So the state machine says the work is to be done again, while the workflow goes from the start straight to the review:
no step is offered for the rework. Here the start does it, by a rule of this repository.

## Expected

One of:

- a park reopens the phases of the element's open iteration that come after the state it returns to, so the frontier
  offers them again;
- the workflow declares where a rejected review goes back to, as `fallback:` does for an approval phase, and the park
  follows it.
