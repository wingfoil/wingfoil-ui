# Features — WingFoil UI

**Version:** 0.12
**Date:** 2026-12-25 (0.12: S6, R6, R7, R8 in v0.3.3, the rest of v0.4 unchanged — task-132, dl-021 Decision 5; 0.2: journey coverage completed by the coherence audit; 0.3: external review — session 7; 0.4: S8 row completed — specification session 1; 0.5: permissions left to WingFoil — specification session 3; 0.6: X4 wording — coherence audit of the specification — session 6; 0.7: S3 supported range rule — dev-loop task-006; 0.8: S8 content fingerprint, Key Decisions rows split — audit follow-up of the Wave 2 amendments; 0.9: *Update* is `git pull --ff-only`, the automatic update a fast-forward `merge --ff-only` of the fetched upstream — dev-loop task-040, D40-8; 0.10: L10 the git worktrees of one repository read as one project, in v0.3.3 — dl-013, dl-021, dl-030; 0.11: S2, T1, G1, M1, M2, R1, R2, R5 take the behaviour `patch-v0.3.2` adds, no row changes release — task-099, dl-021 Decision 4)
**Status:** Accepted in lean-inception session 4 (2026-10-01)
**Input:** `05_journeys.md` (steps and gaps) · `04_personas.md` · `02_product-vision.md` ·
`03_is-isnot.md` · **Evidence:** `docs/00_reference/ux-reference.md`, the prototype,
`docs/00_reference/adr-draft-local-server.md`

Features are grouped by **area** (the `pillar` of a release, see `.wingfoil/memory.yaml`). Each has:
ID · journeys (`J<n>` = `05_journeys.md` Journey n) · personas · description · **WF** (minimum
WingFoil version) · review scores.

**Review scores** (Lean Inception technical/business/UX review), 1 = low, 3 = high:
**Val** business value · **Eff** effort · **UX** user-experience impact. **Conf** = confidence we
know how to build it (H/M/L).

---

## Area S — Shell, projects and identity

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| S1 | Local server + CLI adapter | all | all | Node server on `localhost` that runs **the observed project's own** `wingfoil` (pinned in its `node_modules`, else on the PATH) with `--format json`, as `execFile` without a shell; reads git; serves the UI (draft ADR) | 0.2.2 | 3 | 3 | 1 | M |
| S2 | Project list | J0, J5 | Alex, all | Add a local folder or clone a remote; remove; persisted as local UI state. The same repository cannot be added twice (Q3). v0.3.2: a home page with one card per project, showing its completion and the actions required from the user | — | 3 | 2 | 2 | H |
| S3 | WingFoil version and capabilities | J0, J3 | all | Detect the project's WingFoil version against the supported range (declared minimum 0.2.2 → the caret line of the latest contract-tested version, e.g. 0.2.2 to 0.2.x): outside it the project is read-only with the reason; no CLI found → not opened, with install instructions. Per capability: **read-only with the reason** when it applies to the project but the version or the role lacks it, **hidden** when it does not apply (GAP J0/J3) | 0.2.2 | 3 | 2 | 2 | M |
| S4 | Identity and role views | J1–J6 | all | User from `git config user.email` → `dna.team.members`; role-view switch for multi-role members; "not in team" badge. No git email → read-only ("no identity"); email matching several members → read-only with a warning | 0.2.2 | 3 | 1 | 3 | H |
| S5 | All-roles summary | J5 | Alex | In Today, per role held: count and top items requiring it (GAP J5) | 0.2.2 | 2 | 1 | 2 | H |
| S6 | Command palette (⌘K) | J5, J7 | all | Navigate, open any element, start an ingestion, switch project, pending actions. In v0.3.3 (dl-021 Decision 5); the ingestion start joins with G5 in v0.4 | 0.2.2 | 2 | 2 | 3 | H |
| S7 | In-app notifications | J1 | Morgan, Casey | Bell with count: *To unblock* (same as Requires you) and *Updates* | 0.2.2 | 2 | 1 | 2 | H |
| S8 | Live refresh and snapshot | all | all | The project as the CLI reads it (working tree); elements with uncommitted changes marked *local changes*. Cache keyed on git HEAD **and** the working-tree status (`git status --porcelain`, plus a content fingerprint of changed entries); re-read on change and file watch | 0.2.2 | 3 | 2 | 2 | M |
| S9 | Action descriptor | J1–J4, J7 | all | For each element, derived from `memory.yaml` (sequence, gates, waiting), the workflows and the CLI version: available verbs, reject targets, role required (0.2.2: `approver` for every gate), terminal and engine-waiting states. Unknown states get a generic **"Action required"** fallback. Basis of T1, G1–G3 | 0.2.2 | 3 | 2 | 2 | M |

## Area T — Today

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| T1 | Requires you | J1, J3, J4 | Morgan, Jordan, Sam, Alex | Items whose next move needs one of the view's roles, **computed by the action descriptor (S9)**: gates, rejected-back work, reviews; rejected first; one primary action each; generic "Action required" for unknown states. v0.3.2: a count badge on Today's sidebar entry | 0.2.2 | 3 | 2 | 3 | H |
| T2 | Progress card | J2 | Casey, all | Scope, phase X of Y (0.3), project/phase completion, iterated x/y, open bugs, pending gates; each figure clickable (→ M1) | 0.2.2 (phases 0.3) | 3 | 2 | 3 | M |
| T3 | Next workflow step | J3 | Jordan | Next step for the role with the context the agent will receive | 0.3 | 3 | 2 | 3 | L |
| T4 | Waiting on others | J1 | Morgan | Items blocked on another role, with the role that must act | 0.2.2 | 2 | 1 | 2 | H |
| T5 | Recent activity | J2 | Casey | Last Memory events, link to Timeline | 0.2.2 | 1 | 1 | 1 | H |

## Area G — Gates and governed actions

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| G1 | Element panel | J1–J4, J7 | all | State machine chips, rejection banner, summary, references (missing required flagged), directives, history with commits. v0.3.2: the element's UI category and that of its references; the document opens with an expandable box of the frontmatter fields before the rendered body | 0.2.2 | 3 | 2 | 3 | H |
| G2 | Gate footer — all outcomes | J1, J2, J4, J7 | Morgan, Casey, Sam | Every outcome of the gate side by side (approve + each reject target), reason field focused; runs `memory approve/reject --reason`. The reason is **required for approve too** (WingFoil 0.2.2 requires it, `wingfoil-cli` W-05), pre-filled with an editable default. Blocked (with the reason) when the element has local changes or the copy is behind; informational for roles without `approver` on 0.2.2 | 0.2.2 | 3 | 2 | 3 | H |
| G3 | Single-action footer | J3, J7 | Jordan, all | Submit (and, with 0.3+, start review / launch agent); blocked like G2 on local changes or when behind | 0.2.2 | 3 | 1 | 2 | H |
| G4 | Action feedback | J1–J4, J7, J8 | all | Toast with result and the `wf(…)` commit ("pushed" when pushed); red toast with the CLI's reason on refusal | 0.2.2 | 3 | 1 | 3 | H |
| G5 | Ingestion start | J7 | all | Start an ingestion from Memory, Workflow or ⌘K, **only for types whose required fields the CLI can all set**: on 0.2.2 that is decision-log (`memory add` + `submit`); the others (bug, adr, tech-spec, service) when WingFoil sets fields (`memory amend` / field setter) or starts the workflow (`workflow start`, 0.3); until then read-only with the reason | 0.2.2 (decision-log); field setter / 0.3 (others) | 3 | 2 | 3 | M |

## Area M — Memory and workflows

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| M1 | Memory list | J2, J4, J7 | all | Type filters from `memory.yaml` with counts; state filters (buckets for all types, real states per type); list → element panel. v0.3.2: a text filter by title or id | 0.2.2 | 3 | 2 | 2 | H |
| M2 | Missing references | J2 | Morgan, Casey | Filter and badge for elements missing a reference their type `requires` (`ui.yaml`). v0.3.2: the warning for a missing required reference on the element panel | 0.2.2 | 2 | 1 | 2 | H |
| W1 | Workflow tree | J2, J3 | all | Main workflow tree from the definitions; current position, iterated elements and who must act | 0.2.2 (position 0.3) | 2 | 2 | 2 | M |
| W2 | Ingestion cards | J7 | all | One card per ingestion workflow: steps, open runs, Start (→ G5) | 0.2.2 | 2 | 1 | 2 | H |

## Area R — Reading the project

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| R1 | DNA view | J6 | Riley, all | Modules, stacks, methodologies, team and roles, paths. v0.3.2: icons beside the card titles | 0.2.2 | 2 | 1 | 1 | H |
| R2 | Directives view | J3, J4, J6 | Jordan, Sam | Directives with bound roles; "only mine / all"; rendered body. v0.3.2: a built-in or custom badge on each directive, the overridden directive dimmed and labelled | 0.2.2 | 2 | 1 | 2 | H |
| R3 | Team view | J1, J6 | Morgan | Member cards, roles, pending gates per member; agents "never approve" | 0.2.2 | 2 | 1 | 2 | H |
| R4 | Documentation | J2, J6 | Casey, Riley | Index of `paths.docs` **excluding Memory/plan files** (Q9); Markdown rendered in the UI; links stay in the UI | 0.2.2 | 2 | 2 | 2 | H |
| R5 | Traceability | J2 | Casey, Morgan | Reference → linked elements, completion (Q8), coverage, missing references. v0.3.2: rows of uniform height, truncated text with the full content reachable; a checkbox that hides linked bugs, each percentage returned with and without bugs, bugs shown by default | 0.2.2 | 3 | 3 | 2 | M |
| R6 | Timeline — time axis | J2 | Casey | Memory creations and state changes per day, parsed from `wf(…)` commits. In v0.3.3 (dl-021 Decision 5) | 0.2.2 | 2 | 2 | 2 | M |
| R7 | Timeline — git tree | J8 | Morgan, Alex | Commits with lanes and filters; Memory commits marked; commit → files, element. In v0.3.3 (dl-021 Decision 5) | — | 1 | 2 | 1 | M |
| R8 | Files (read-only) | J6, J9 | all | Tree + viewer of the **working tree**, files differing from HEAD marked; highlighting and Markdown preview; New/Edit/Delete shown as "coming"; no path outside the repository. In v0.3.3 (dl-021 Decision 5) | — | 2 | 2 | 1 | H |

## Area A — Agents

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| A1 | Launch agent | J3, J4 | Jordan, Sam | Launch `agent execute` on the next step or an element, with confirmation and the context shown | 0.3+ | 3 | 2 | 3 | L |
| A2 | Agent log view | J3, J4 | Jordan, Sam | After launch the button becomes **View agent's logs**: live output of the run in the UI (GAP J3/J4, Q6) | 0.3+ | 3 | 2 | 3 | L |

## Area C — Configuration

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| C1 | `ui.yaml` and presets | J0, J2 | Alex, Morgan | Taxonomy and Progress tabs explaining each key; when a project has no `ui.yaml`, the UI infers defaults and offers a **preset** (Kanban, Scrum, WingFoil `sw-life-cycle`) to commit (Q7). Write class (b): schema-validated before writing, by any team member, one `chore(ui): …` commit touching only `.wingfoil/ui.yaml` | 0.2.2 | 2 | 2 | 2 | M |
| C2 | Identity and *How to join* | J6 | Riley | How the user is recognised; for users not in the team, the tech lead to contact and the exact `dna add team.members` command (GAP J6, Q5) | 0.2.2 | 2 | 1 | 2 | H |
| C4 | UI settings | J8 | all | Local, per-user settings (not versioned): auto-fetch, auto-update (fast-forward), auto-push, theme, agent launch confirmation (sync options) | — | 2 | 1 | 2 | H |

## Area Y — Synchronisation

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| Y1 | Repository status | J8 | all | Ahead/behind, local changes, branch, in the sidebar (GAP J8) | — | 3 | 1 | 2 | H |
| Y2 | Fetch | J8 | all | Automatic fetch (C4) and on demand; ahead/behind shown | — | 2 | 1 | 2 | H |
| Y4 | Update (fast-forward) | J8 | all | *Update* = `git pull --ff-only`; automatic when C4 says so, as a fast-forward `git merge --ff-only` of the upstream just fetched; governed actions blocked while behind; when it cannot fast-forward (diverged, local changes in the way) the UI stays blocked and says what to run in the terminal (GAP J8) | — | 3 | 1 | 2 | H |
| Y3 | Push | J8 | all | Automatic push after a UI action (C4), or *Push* button | — | 3 | 1 | 2 | H |

## Area X — Cross-cutting qualities

| ID | Feature | Journeys | Personas | Description | WF | Val | Eff | UX | Conf |
|----|---------|----------|----------|-------------|----|-----|-----|----|------|
| X1 | Accessibility | all | all | WCAG 2.1 AA (directive `accessibility`) | — | 2 | 2 | 3 | M |
| X2 | Externalised strings | all | all | English-only MVP, every string externalised | — | 1 | 1 | 1 | H |
| X3 | Light and dark themes | all | all | Both themes, AA contrast in each | — | 1 | 1 | 2 | H |
| X4 | Local server security | all | all | Listens on loopback only; per-session token given at launch; Origin and Host checks (CSRF, DNS rebinding) on every request, writes included; opaque project ids (no paths in URLs); CLI and git run with `execFile` and argument arrays, never a shell; Files confined to the repository. Distinct from team permissions, which are WingFoil's (L6) | — | 3 | 2 | 1 | H |

## Later — after v1.0 or after a WingFoil capability

| ID | Feature | Needs | Description |
|----|---------|-------|-------------|
| L1 | Edit element fields | WingFoil `memory amend` / field setter | Title, summary, references from the element panel |
| L2 | Edit DNA, directives, workflows | WingFoil verbs (workflow editing is a request to WingFoil) | Edit modes of DNA, Directives, Workflow |
| L3 | Artifacts view | WingFoil `paths.artifacts` (request) or `ui.yaml` | Artifacts by phase, URLs linked to `service` elements |
| L4 | Edit repository files | after v1.0 (Q12) | All files; WingFoil's files only with a specific permission, reconciled with `cli-only-writes` |
| L5 | External notifications | WingFoil notification channels (request) | Email/chat for pending gates |
| L6 | Action permissions | WingFoil action permissions (request) | Configuration › Permissions showing WingFoil's rules, actions dimmed accordingly; the UI defines none itself (former C3, dropped from the MVP in specification session 3) |
| L7 | WingFoil core settings page | WingFoil core settings (request) | Git, approvals, workflow, agents, notifications |
| L8 | Second UI language | — | Built on X2 |
| L9 | Multi-user / remote deployment | — | Out of the MVP (`03_is-isnot.md`) |
| L10 | Worktrees and parallel branches | — | The git worktrees of one repository read as one project, in v0.3.3 (dl-013, dl-021, dl-030); several clones of one repository stay refused (Q3) |

---

## Journey coverage

| Journey | Steps → features |
|---------|------------------|
| J0 Add a project | 1–2 S2 · 3 S3, C1 · 4 S4, T1 |
| J1 Morgan clears the gates | 1 S7 · 2 T1, S9 · 3 G1, S9 · 4 G2, G4 · 5 T4, R3 |
| J2 Casey follows and decides | 1 T2, T5, C1 · 2 M1, M2, R6 · 3 G1, R4 · 4 G2, G4 · 5 R5 |
| J3 Jordan with an agent | 1 T1, T3 · 2 T3 · 3 A1 · 4 A2 · 5 G3, G4 |
| J4 Sam reviews | 1 T1, M1 · 2 G1, R2 · 3 A1, A2 · 4 G2, G4 |
| J5 Alex switches | 1 S5 · 2 S4 · 3 S2, S6 |
| J6 Riley explores | 1 S4 · 2 R1–R8, W1, M1 · 3 C2 |
| J7 Bug ingestion | 1 G5, W2, S6 · 2 G5 (field setter / 0.3) · 3 G3, G4 · 4 G2 |
| J8 Remote sync | 1 Y1, Y2, C4 · 2 Y4, C4 · 3 Y4 · 4 G4 · 5 Y3, C4 |
| J9 Edit a file (after v1.0) | 1–2 L4 (R8 shows "coming") |

All five gaps of `05_journeys.md` are covered: S3, A2, S5, C2, Y1 (+ C4 for the sync options).
**Cross-cutting** features serve every step of every journey and are not listed per step: S1
(server + CLI adapter), S8 (snapshot and refresh), X1–X4 (accessibility, strings, themes, local
server security). S9 (action descriptor) underlies every gate and action step.

---

## Key Decisions

Decided in session 4 (2026-10-01), all as proposed.

| Question | Decision | Rationale |
|----------|----------|-----------|
| **Q7 — `ui.yaml` presets** | **Yes**: presets for Kanban, Scrum (WingFoil's `init` templates) and WingFoil's `sw-life-cycle`. Without `ui.yaml` the UI infers defaults from `memory.yaml` and `workflows.yaml` and works read-only on them; *Use preset* writes `.wingfoil/ui.yaml` as one commit (the only file the UI owns) | A project renders on day one; the preset makes the conventions explicit and versioned |
| **Q8 — Completion %** | **Unweighted mean** of per-reference completion (ux-reference §7) in the MVP; the definition is shown on hover. Weighting (e.g. story points) is a later `ui.yaml` option | Simple, explainable to Casey, needs no extra field |
| **Q9 — Documentation index** | **`paths.docs` only, excluding the Memory and plan paths** declared in `memory.yaml`; those files open in the element panel instead (from Memory, links and search) | One home per file: documents in Documentation, elements in the element panel with their state and history |
| Where the sync options live (from session 3) | **UI settings, local per user** (C4): auto-fetch on by default, auto-push off by default. If WingFoil adds core settings (`git.autoPush`), they take precedence and the UI shows them read-only | Sync is a per-user, per-machine preference; it must not need a commit |
| Areas as release `pillar` | **S, T, G, M, R, A, C, Y, X** as the `pillar` values of releases | Matches the template rule: the release's primary feature area |
| Reason on approve | **Required**, pre-filled with an editable default (G2) | WingFoil 0.2.2 requires `--reason` on approve; supersedes ux-reference §4.2 "reason optional to approve" |
| Ingestion on 0.2.2 *(session 7)* | **Only types whose required fields the CLI can set** (decision-log); bug and the others wait for a field setter or `workflow start` (G5, J7) | The UI never edits a draft file (`cli-only-writes`); no exception to the product's main rule |
| Snapshot and blocked actions *(session 7)* | Working tree as read by the CLI; *local changes* marked; actions blocked on them and while behind (S8, G2, G3, Y4) | `memory submit` commits the target file's uncommitted edits — acting on them would commit someone's local work |
| Permissions *(specification session 3)* | **C3 dropped from the MVP**; permissions are WingFoil's (L6) and are not stored in `ui.yaml` | Supersedes Q11's advisory table: one owner for the rules |
| New features *(session 7)* | **S9** action descriptor, **Y4** fast-forward update, **X4** local server security (all MVP); **L10** worktrees (later) | From the external review of the Vision Package |
