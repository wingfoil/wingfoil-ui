---
id: F-046
title: "An element added outside its step can never be linked to the run: the approval step after it cannot complete"
kind: gap
status: open
wingfoil_version: 0.3.2
answered_by: []
---

Reports W-59.

## Observed

WingFoil 0.3.2 from npm (`0.3.2 (6de2e13c004bbf419acfa7dc4d98d5a7468cd693)`), Linux, 2026-12-14, on a throwaway clone of
this repository, workflow `governance-evolution` (`assess · propose · approve · apply`; `propose` adds a
`decision-log`, `approve` is an `approval:` phase with `fallback: { step: propose }`):

- The run was started with `workflow start governance-evolution --set phase=21`. Its decision-log was added with
  `memory add decision-log …` **without** `--workflow governance-evolution-21-plan --step
  governance-evolution.propose`: the commit carries only `WingFoil-Version`, no `WingFoil-Instance` trailer. It was
  then submitted and approved by the approver (`ready`).
- `workflow finalize governance-evolution-21-plan --step governance-evolution.propose --reason "…"` was accepted with
  no creation recorded (W-53).
- `workflow status` lists `governance-evolution.approve (approver; missing: state)`; `workflow next` gives
  `evidence missing: state`.
- `workflow finalize governance-evolution-21-plan --step governance-evolution.approve --reason probe` answers
  `error: phase 'governance-evolution.approve' completes from its evidence: state`.
- `workflow adopt governance-evolution-21-plan --step governance-evolution.propose --element dl:dl-038 --reason probe
  --dry-run` answers `error: step 'governance-evolution.propose' is not on the frontier of
  governance-evolution-21-plan`; with `--step governance-evolution.approve`, `error: governance-evolution.approve adds
  no element to adopt`; `workflow adopt governance-evolution-21-plan --plan` answers `nothing to adopt`.
- `workflow end governance-evolution-21-plan --dry-run` answers `error: workflow 'governance-evolution' is not
  complete: current step governance-evolution.approve` and `hint: wingfoil memory deprecate
  governance-evolution-21-plan abandons it`.

The run's work is done (its change is applied and merged), yet no verb can complete it: the only way out is
`memory deprecate`, which records a run that was carried out as abandoned.

## Expected

One of:

- `workflow finalize` of a step that adds an element refuses when none was added in the run (W-53), so the gap is
  caught while the step is still on the frontier and `workflow adopt` can still link the element;
- `workflow adopt` accepts an already finalized step whose creation is empty, recording the link as it would on the
  frontier;
- an approval step whose bound creation is missing can be finalized by the approver with a reason.
