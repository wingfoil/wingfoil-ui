# CLAUDE.md — agent entry point

**Version:** 0.36 · **Date:** 2026-12-22 (0.1: release v0.1, `user-docs` `align-agent-docs`; 0.2: v0.1.0 released, release submit; 0.3: `test:smoke` wave gate — task-026; 0.4: e2e on three engines, inner-loop Chromium run — task-027; 0.5: `test:publish-smoke`, the publishing guide — task-029; 0.6: release v0.2 user-docs — v0.2 in release validation; 0.7: v0.2.0 released — git tag and npm, the first version by hand; 0.8: the GitHub Release of v0.2.0 made; 0.9: the pin on `wingfoil@0.3.1` — task-046; 0.10: the packs `base`, `software`, `methodology/scrum` adopted, `AGENTS.md` — governance-alignment-rel-v0.3-plan step 3; 0.11: BOOTSTRAP.md marked historical — its review round 1; 0.12: W-20, W-25, W-26 already superseded — round 2; 0.13: `wingfoil-cli` re-checked against 0.3.1 — step 4; 0.14: the next step and the directive version after the v0.3 pre-step — its step 7 review; 0.15: v0.3 in development in Sprint 1, directive 1.20 — release-planning-rel-v0.3-plan step 9; 0.16: the procedures folded into directives, `test:timing` at the wave gate and before a release — task-049; 0.17: the draft GitHub Release job — task-052; 0.18: the agents' own git identity (`WingFoil UI Agent <352896614+wingfoil-dev@users.noreply.github.com>`, the machine account `wingfoil-dev`), its reach and self-check, approvals from the approver's console — task-050; 0.19: the self-check stops on any identity but the agent's — its review round 2; 0.20: the heavy gates on `.github/workflows/gates.yml` — task-071, dl-016; 0.21: v0.3 in release validation, its surface on `main` not released — release-submit-rel-v0.3-plan step 4; 0.22: 38 tasks with task-083 — its review round 1; 0.23: v0.3.0 released — release-publishing-rel-v0.3-plan step 3; 0.24: the status rewrapped — its review; 0.25: the next step after Sprint 1, the release order — dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1; 0.26: five deviations from the packs — dl-022; 0.27: the script runner and the pin `wingfoil@0.3.2` — `governance-evolution-8-plan`; 0.28: six deviations — dl-025; 0.29: targeted runs through `npm test -- <files>` — dl-026; 0.30: seven deviations, design, red, green and refactor as steps — dl-028; 0.31: v0.3.1 in release validation, its surface on `main` not released — release-submit-rel-v0.3.1-plan step 3; 0.32: bug-063 among the open bugs — release-submit-rel-v0.3.1-plan step 8; 0.33: v0.3.1 released — release-publishing-rel-v0.3.1-plan step 3; 0.34: eight deviations, R-12 — dl-039; 0.35: the commit signature common to every project, the agent identity of task-050 ended, the checked-in permissions — dl-040; 0.36: v0.3.2 in release validation, its surface on `main` not released — release-submit-rel-v0.3.2-plan step 3)

WingFoil UI: a local web UI for WingFoil-governed projects. A Node.js server (`server/`) drives
each project's pinned `wingfoil` CLI and reads git; a React app (`web/`) shows the result;
`contracts/` holds the JSON schemas, the support matrix and the capability table. This repository
is itself governed by WingFoil (`.wingfoil/`).

## Project status

Latest release: **v0.3.1 — Corrections** (`docs/04_memory/planning/v1/patch-v0.3.1.md`), the patch
of **v0.3 — Project state**: git tag `v0.3.1` (`package.json` version `0.3.1`) and npm
`wingfoil-ui@0.3.1`, through `.github/workflows/publish.yml` — `gate`, `stage`, then `promote` to
the npm stage queue through the trusted publisher, live after the approver's `npm stage approve`;
the workflow's `release` job creates a draft GitHub Release after `promote`, made public by the
approver after `npm stage approve` (task-052; [`docs/publishing.md`](docs/publishing.md)). v0.3
(git tag `v0.3.0`, npm `wingfoil-ui@0.3.0`) was the first version through that pipeline. **v0.2 —
Unblock** (git tag `v0.2.0`) was the first version on npm, `wingfoil-ui@0.2.0`, published **by
hand** by the approver with 2FA (npmjs.com offers no trusted publisher for a name with no version):
that version has no provenance statement, and its GitHub Release was made by hand (2026-10-20).
**v0.1 — Read-only console** (git tag `v0.1.0`) was not published on npm (dl-004). Next:
**v0.3.2 — New features on the screens already shipped** (`patch-v0.3.2`, still `in-development`)
is in release validation in `sprint-004` (run `sw-life-cycle-1-plan`): its 21 tasks (task-098 …
task-119 but task-116) are `done`, and `release-submit` › `pre-release-checks` runs by hand in
`release-submit-rel-v0.3.2-plan`, the runner's loop held before `sprint.sprint-review`; v0.3.3 is
planned (`sprint-planning-rel-v0.3.3-plan`), its tasks held out of `sprint-004` until v0.3.2 is
released. The v0.3.2 surface is on `main` but **not released** (no tag, no npm version). The order
of the releases up to v0.4.1 is `dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1`.

Released in `v0.1.0`:

- the launcher command line `wingfoil-ui [--port <n>] [--no-open] [--version] [--help]` —
  [`docs/cli-reference.md`](docs/cli-reference.md), spec-007 (unchanged in v0.2);
- read-only views: project list (add a local folder, clone a remote), project switcher, project
  header (WingFoil version, capabilities, identity, role view), Memory list, element panel, DNA,
  directives, team, documentation — [`docs/user-guide.md`](docs/user-guide.md);
- cross-cutting: loopback-only server with session token and Host/Origin checks, externalised
  strings, light/dark themes, accessibility.

Released in `v0.2.0` (`CHANGELOG.md` *[0.2.0]*): *Today*, the notification bell, the gate footer
(`memory approve` / `reject`) and *Submit* (`memory submit`) with toasts, *How to join*, UI
settings, the git status with *Fetch*, *Update* (fast-forward only) and *Push*, the automatic sync
(auto-fetch on, auto-update and auto-push off by default); e2e on Chromium, Firefox and WebKit.

Released in `v0.3.0` (`CHANGELOG.md` *[0.3.0]*): WingFoil 0.3 support (0.2.2 to 0.3.x), Today's
progress card, recent activity, card filters and role tags, the element page and side panel with
short ids and the rendered document, *Traceability*, the Memory list's state and missing-reference
filters, *Configuration › Taxonomy* and *› Progress* with *Use preset* (the `.wingfoil/ui.yaml`
commit), held gates and state limits, the console address file.

Released in `v0.3.1` (`CHANGELOG.md` *[0.3.1]*): a Content Security
Policy on the console's pages, repository keys shown with visible escapes, a zero width joiner
between two letters kept, the bounded Markdown render (2 000 lines, 128 KiB), the bell keyed by
commit and element, hoverable chip tooltips, no sideways scroll at a narrow width, a broken git
configuration read as no identity, the development dependencies refreshed, the dependencies at
the fixed versions `npm audit` names, WingFoil 0.3.2 contract-tested.

On `main`, not released (v0.3.2, `CHANGELOG.md` *[0.3.2]*): the home page with one card per
project, *Traceability* rows of one height and *Show bugs* (the figures with and without bugs in
the API), the Memory list's text filter, the count badge on Today's sidebar entry, UI categories and
the missing reference warning on an element, the *Fields* box, icons on the DNA cards, built-in and
custom badges on Directives; the fixes of bug-054, bug-057, bug-058, bug-059, bug-062, bug-063 and
bug-064. Open, planned for v0.3.3: bug-058's timing check with bug-066, and bug-065 (*Known
limitations*).

Not shipped: the timeline, git tree, files and command palette (v0.3.3); editing (fields, DNA,
directives, files), ingestion, workflow views, agent launch (v0.4 and later). The feature plan per
release is `docs/01_vision/07_sequencer.md`; what shipped and what was accepted as a limitation:
[`CHANGELOG.md`](CHANGELOG.md).

## Read first

| What | Where |
|------|-------|
| The governance every agent shares: approvals, the CLI, the life cycle, Scrum (generated from the packs) | [`AGENTS.md`](AGENTS.md) |
| How this repository was bootstrapped (historical: the `wingfoil@0.2.2` era, before the packs adoption — its CLI facts are superseded by directive `wingfoil-cli` and `.wingfoil/README.md`) | [`BOOTSTRAP.md`](BOOTSTRAP.md) |
| Memory types with paths, id patterns, states and gates; workflows; role → directive bindings; directive list | [`.wingfoil/README.md`](.wingfoil/README.md) — the tables projected from `memory.yaml`, `workflows.yaml` and `roles.yaml` live there, not here |
| Directives (loaded per role, `.wingfoil/roles.yaml`) | `.wingfoil/directives/custom/` and `built-in/` — global to every role: `wingfoil-cli`, `claim-evidence`, `claim-sources`, `documentation`, `doc-versioning`, `security-secrets` |
| How each stage is done here (the packs' workflows say what, `workflow next` prints the directives of each step's role) | directives `release-planning` (planning a release), `definition-of-done` (building a task: design, red, green and refactor as steps of their own, review, done; dl-028), `release-conventions` (the release checks, publishing, seeding a release line) |
| The current phase and its decisions | the `active` plan in `docs/05_plans/` (one plan per workflow phase; e.g. `docs/05_plans/rl-v1/rel-v0.2/`) |
| Tasks, specs, ADRs, decision logs, bugs | `docs/04_memory/` (`v0.1/`, `v0.2/`, `v0.3/`, `sprints/`, `design/specs/`, `design/adrs/`, `design/dls/`, `bugs/`) |
| UX reference and prototype | `docs/00_reference/` |
| Tests and their suites | [`test/README.md`](test/README.md) |
| npm publishing: pipeline, approver checklist, release runbook (agents never publish or configure the registry) | [`docs/publishing.md`](docs/publishing.md) |

## Working with the WingFoil CLI

- Run only the pinned CLI: `npm run -s wingfoil -- <command>` (`wingfoil@0.3.2`, devDependency, since
  the runner adoption, `governance-evolution-8-plan`; the support matrix is 0.2.2 and 0.3.2).
- `.wingfoil/` is composed from the packs `base@2.0.1`, `software@1.0.0` and
  `methodology/scrum@1.0.0`, with this repository's own entries and eight deviations
  ([`.wingfoil/README.md`](.wingfoil/README.md)); delivery runs in Sprints of 2 weeks.
- Every governance change goes through a CLI verb (`memory add`, `memory submit`, `memory approve`,
  `memory reject`, `memory park`, …; directive `cli-only-writes`); hand edits only where directive
  `wingfoil-cli` says so — the only one is closing a phase plan by hand (W-04). The task
  transitions `backlog → in-progress` and `approved → done`, and the release transitions up to
  `releasing`, are `memory submit`; `releasing → released` and a bug's `triaged → planned` are the
  approver's `memory approve` (W-25, W-26). WingFoil 0.3.x accepts a hand-committed `status:`
  without the approver (W-34): never set a state a verb owns by hand. The directive was re-checked
  against `wingfoil@0.3.2` at `governance-evolution-8-plan` (1.30); where an
  entry and `.wingfoil/memory.yaml` disagree, `memory.yaml` is right. Read the directive's *Known
  behaviours* table before running a verb; do not copy it here.
- The DNA's agents, `Claude Code` and `Codex` (interactive sessions and the script runner alike),
  execute as facilitator, product-owner, developer, reviewer, qa, architect and tech-lead with **no
  approval authority**: `memory approve` / `reject` / `amend` are run by the human approver.
  **Commit signature** (dl-040, common to every WingFoil project): an interactive session commits
  as the approver (the global git identity; never set an identity in the repository's git
  configuration, never export `GIT_AUTHOR_*`/`GIT_COMMITTER_*`), and the commit's last paragraph
  carries one pair — `Co-Authored-By: Claude Code <the agent's address in .wingfoil/dna.yaml>` and
  `AI-Model: <the model id you report>` (`not-reported` if none) — read from `dna.yaml`, never typed
  from memory; for a CLI verb run in a session the pair joins the `WingFoil-*` trailers' paragraph.
  Approvals and the approver's own commits carry no pair. The runner's steps commit as their tool on
  the machine account with the pair (`config/runner.yaml` `co_author`). With no agent identity the
  CLI does not refuse an approval made in a session: "an agent never approves" is a process rule,
  guarded by the denies of the checked-in `.claude/settings.json` (the common base `base-sw` and
  this project's extras). An agent never runs `approve`, `reject` or `amend`, in any form, nor
  clicks Approve or Reject — not in a console, not through the desktop app's terminal panel, not in
  a browser driven on the approver's console; approvals are made from a console the approver
  started. The same holds for the runner's `gate.mjs`, `run.mjs` and `sync.mjs`: the approver runs
  them from their own terminal (`wingfoil-cli` › *The script runner*).
- A wrong or surprising CLI behaviour becomes a `wingfoil-cli` entry and, when it is a WingFoil
  defect or gap, a note in `docs/wingfoil-feedback/`.

## Rules of thumb

- **Language:** chat in the user's language; everything written to the repository (code, docs,
  Memory elements, commit messages) in English.
- **Claims:** every factual claim names the command, test or file that establishes it (directive
  `claim-evidence`); nothing of a later release is described as shipped.
- **Docs:** bump a document's `Version`/`Date` on its first edit after a commit (`doc-versioning`);
  update the affected docs in the same change as the behaviour (`documentation`).
- **Checks before handing work back:** `npm run typecheck`, `npm run lint`, `npm run format:check`,
  `npm test` (or `test:coverage`); when the UI changes `npm run test:e2e:chromium` plus the task's
  own specs on the three engines (`npm run test:e2e -- <spec files>`); `npm run test:e2e` (Chromium,
  Firefox, WebKit) at the end of every wave and at release validation; `test:timing` alone
  through the machine-free slot at the end of every wave and at `pre-release-checks` (dl-009
  action 6); `npm run test:smoke` at the end of every wave and when packaging, the launcher or
  the bin changes ([`test/README.md`](test/README.md) *Launch smoke*, *Temporary folders*);
  `npm run test:publish-smoke` when packaging or `.github/workflows/publish.yml` changes
  ([`docs/publishing.md`](docs/publishing.md) *Local staging smoke*). Where
  `.github/workflows/gates.yml` exists on the branch, the heavy ones (`test:coverage`,
  `test:contract`, `test:e2e:chromium`, the own specs on Firefox and WebKit, both smokes; its
  `wave` scope for the three-engine `test:e2e` at the wave gate) run there, on the run a push
  starts — followed with `gh run watch`, `gh run view --log-failed`, `gh run download`; typecheck,
  lint, format:check, `docs:api`, targeted `npm test -- <files>` and `test:timing` stay local
  ([`test/README.md`](test/README.md) *CI gates*, dl-016).
- **Never** edit `.wingfoil/` or Memory files to change a state a verb owns; never put secrets in
  the repository or the local state (`security-secrets`).
