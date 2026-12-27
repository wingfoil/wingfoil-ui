# BDD Scenarios — Conventions

**Version:** 0.15
**Date:** 2026-12-25 (0.15: `@v0.3.3` on the scenarios of US-S-20, US-R-02 … 04, US-R-10, US-R-11 (moved with S6, R6, R7, R8) and on S-12.4, S-13.4 — task-132; 0.2: v0.3–v1.0 conventions — session 3; 0.3: coherence audit fixes — session 6; 0.4: US-X-10 page title — initial-design session 2; 0.5: last *non-archived* state, X-02.2 API request — initial-design session 6; 0.6: CLI stub as the package `bin` script, version-fake and no-CLI variants — release-planning v0.1 session 4 (audit A6); 0.7: `memory-list.feature` bucket header aligned with spec-003 — dev-loop task-011; 0.8: R-08.2 lists asserted on `02_product-vision.md`, the custom fixture's `06_features.md` has none — dev-loop task-020, decided by the user; 0.9: G-14.2 expects the 409 `element-changed` text — release-planning v0.2, RP-12; 0.10: Y-08.1 toast wording, `update.feature` header — dev-loop task-040, D40-6, D40-8; 0.11: the custom fixture on the packs' `.wingfoil/` from WingFoil 0.3.0 and the variant *the custom fixture with the pre-packs states* — governance-alignment-rel-v0.3-plan step 3, the packs adoption; 0.12: the current element by the 0.2.2 derivation on every version in v0.3 — release-planning v0.3, RP3-14 D2; 0.13: the custom fixture without this repository's `ui.yaml` — dev-loop task-082, bug-049; 0.14: the patch release tag `@vX.Y.Z` — task-116, bug-061)
**Status:** Draft — specification-downcast sessions 2–3 (`specification-by-examples`)
**Input:** `../01_user_story_map/02_story-map.md` · `03_mvp-cut.md` · `docs/01_vision/` ·
directives `wingfoil-cli` (v1.1), `cli-only-writes` (v1.3), `accessibility`

The scenarios turn each MVP story into examples in Gherkin (Given–When–Then). They are the
acceptance criteria of the backlog records (`backlog-export`) and the source of the e2e suite
(`e2e-smoke`, Playwright). This file fixes the vocabulary every `.feature` file relies on.

---

## Layout and tags

- `features/<area>/<topic>.feature`, one folder per feature area (`s`, `t`, `g`, `m`, `r`, `c`,
  `y`, `x`; `a` arrives with v0.4).
- Every scenario carries:
  - the story tag `@US-<area>-<nn>` (one story per scenario);
  - the release tag `@v0.1` … `@v1.0` (the story's release), or that of a later release whose
    scenarios extend the story; a patch's tag is `@vX.Y.Z` (e.g. `@v0.3.2`), ranked right after
    its minor;
  - the kind tag `@nominal` or `@edge` — every story has ≥ 1 of each. For a story that is itself
    an edge case, `@nominal` is the story's main protective behaviour and `@edge` a variant of it;
  - the fixture tag `@fx-kanban`, `@fx-custom`, `@fx-unknown` or `@fx-any` (runs on each of the
    three).
- Scenario titles start with the scenario id `<area>-<nn>.<k>` (e.g. `S-03.1`): the SARD and the
  backlog cite scenarios by this id.

## Fixtures

Each fixture is a throwaway git repository built by the e2e suite with the **pinned** CLI
(`e2e-smoke`, phase `fixture-project`), with a bare remote next to it unless a scenario says
otherwise. The builder sets `dna.project.name` to the fixture's name (`kanban`, `custom`,
`unknown`). Element ids are the CLI's: numeric tokens are zero-padded to 3 digits
(`task-001-login-form`); the `unknown` fixture's id patterns are `story-{n}-{slug}` and
`note-{n}-{slug}`.

**Variants:** *the custom fixture with the sw-life-cycle preset* (below); *the custom fixture with
the pre-packs states* — its `.wingfoil/memory.yaml` replaced by this repository's as it was before
the packs adoption (frozen at `93d2933`: `release` `planning` and `task` `backlog`, `approved` are
`waiting:` states, `bug` `triaged` a gate and a `waiting:` state), committed, the elements unchanged
(test harness `usePrePacksStates`); *the kanban fixture's
timeline variant* — after `wingfoil init` and the standard team, the Memory history is only the
commits listed in `features/r/timeline.feature` (the standard elements are replaced); *the CLI
stub* — the `bin.wingfoil` script of the project's `node_modules/wingfoil/package.json` (the file
the server runs, `adr-001` D2) is a wrapper that delegates to the pinned CLI except for the
commands a scenario makes fail (its exit status and message are set by the scenario); *the
version-fake variant* — "the fixture pins `wingfoil` X.Y.Z" for a version that is not the pinned
one: `node_modules/wingfoil/package.json` declares `version: X.Y.Z` and its `bin` script answers
`--version` with `X.Y.Z` and delegates every other command to the pinned CLI (no unpublished
version is installed); *the no-CLI variant* — "no `wingfoil` in its `node_modules`" /
"uninstalled": `node_modules/wingfoil` is removed and the e2e process runs with a `PATH` that
holds no `wingfoil`.

**Test clock and paths:** times and dates in scenarios come from the e2e suite's controlled clock;
the default working directory for a cloned remote is `~/projects/<repository name>`.

| Tag | Project | Memory schema | `ui.yaml` |
|-----|---------|---------------|-----------|
| `@fx-kanban` | `wingfoil init --template Kanban` | every type uses the default states `draft → pending → approved`, gate `pending` (reject → `draft`) | none |
| `@fx-custom` | this repository's `.wingfoil/` (`memory.yaml`, `workflows.yaml`, directives, `roles.yaml`, DNA with the team replaced by the standard team; never its `ui.yaml`) and `docs/01_vision/`; Memory elements created by the builder. From WingFoil 0.3.0 the live `.wingfoil/`, composed from the wingfoil-templates packs (tasks carry `sprint: "n/a — …"`); for an older CLI the copy frozen before the packs adoption (`93d2933`) | WingFoil-style types: `task` (`… in-review …`), `bug`, `decision-log` (`draft → in-discussion → ready`), `plan`, … | none — this repository's `ui.yaml` is not copied; the *Preset variant* commits one |
| `@fx-unknown` | hand-written `.wingfoil/memory.yaml` | one type `story`, states `idea → shaping → ready-to-build → shipped`, gate `shaping` (reject → `idea`), `waiting: [ready-to-build]`; one type `note`, states `open → archived`, no gate | none |

**Standard team** (`dna.team.members`, same in every fixture unless a scenario overrides it):

| Member | Email | Roles |
|--------|-------|-------|
| Morgan | `morgan@example.test` | approver, tech-lead |
| Casey | `casey@example.test` | product-owner |
| Jordan | `jordan@example.test` | developer |
| Sam | `sam@example.test` | reviewer |
| Alex | `alex@example.test` | tech-lead, architect, developer, reviewer, product-owner, approver, qa |

Riley (`riley@example.test`) is **not** in the team. `dna.team.agents` declares one agent,
"Build agent", executing as developer, `approval_authority: false`. Rule 6 of the sequencer: a
scenario about a gate states explicitly whether Sam or Casey also holds `approver` (step
*"the DNA gives Sam the roles reviewer, approver"*).

**Standard elements** (created through the CLI, so every transition is a `wf(…)` commit):

| Fixture | Element | State | History |
|---------|---------|-------|---------|
| kanban | `task-001-login-form` | `pending` | submitted by Jordan |
| kanban | `task-002-password-reset` | `draft` | submitted by Jordan, rejected by Morgan with reason "Missing acceptance criteria" |
| kanban | `task-003-logout` | `approved` | approved by Morgan |
| kanban | `task-004-session-timeout` | `draft` | created by Jordan, never submitted |
| kanban | `bug-001-crash-on-save` | `pending` | submitted by Sam |
| custom | `task-001-cli-adapter` | `in-review` | submitted by Jordan |
| custom | `dl-001-initialise-wingfoil-before-inception` | `ready` | approved by Morgan |
| custom | `dl-002-use-fastify` | `in-discussion` | submitted by Casey |
| custom | `bug-001-toast-overlap` | `open` | submitted by Sam |
| custom | `adr-001-local-server` | `draft` | created by Alex, required field `sard_ref` left empty (`memory add` cannot set it, W-01) |
| custom | `minor-v0.1` (release) | `planning` | submitted by Alex (an engine-waiting state with the pre-packs states; a working state, `submit` to `in-development`, with the packs) |
| unknown | `story-001-onboarding` | `shaping` | submitted by Jordan |
| unknown | `story-002-billing` | `ready-to-build` | approved by Morgan |
| unknown | `note-001-kickoff` | `open` | created by Casey |
| unknown | `note-002-retro` | `on-hold` | status written by hand and committed — a state not declared for `note` |

**Progress elements** (custom fixture, from session 3 — used by the v0.3+ scenarios). Written by
the fixture builder as files and committed with `wf(…)`-formatted messages where 0.2.2 has no verb
for the transition (states after a `waiting:` state):

| Element | State | Fields |
|---------|-------|--------|
| `minor-v0.1` (release) | `planning` | `features: [S1, M1]` |
| `task-001-cli-adapter` | `in-review` | `release: v0.1`, `ref: US-S-01` |
| `task-002-memory-list` | `done` | `release: v0.1`, `ref: US-M-01` |
| `task-003-element-panel` | `backlog` | `release: v0.1`, `ref: US-M-01` |
| `task-004-themes` | `backlog` | `release: v0.1`, no `ref` |

**Preset variant** — *"the custom fixture with the sw-life-cycle preset"* is the custom fixture
after the commit `chore(ui): apply the WingFoil sw-life-cycle preset`, which writes
`.wingfoil/ui.yaml` as in `ux-reference.md` §6 but with `progress.scope: { type: release }` (the
type only, no id — session 3) and `taxonomy.patterns` matching `^(REQ|US)-` as `requirement`. The **current** element of the scope type is derived,
on every WingFoil version in v0.3 (spec-005 §4; `workflow status` from v0.4): among the elements of that type
not in the first or last non-archived state of their `sequence`, the one in the most advanced state (ties: the
lowest version) — on the custom fixture `minor-v0.1`; none → "No current release" and
whole-project figures. With it, the custom fixture's figures are: reference `US-M-01` 1/2 done (50 %), `US-S-01` 0/1 (0 %), project
completion 25 %, iterated tasks 1/4, open bugs 1, pending gates 3 (`task-001-cli-adapter`,
`dl-002-use-fastify`, `bug-001-toast-overlap`), reference coverage 3/5 (project-wide:
`task-004-themes` and `adr-001-local-server` lack a requirement — the preset's `requires` covers
`task`, `adr` and `tech-spec`).

## Identity and roles in steps

- *"I am <Member>"* means the fixture's `git config user.email` is that member's email, and the
  role view is the member's first role unless a step selects another.
- The **action descriptor** (S9) decides who an item requires. The scenarios assume its 0.2.2
  rules: every gate (approve/reject) requires `approver` (W-13); an element in the first state of
  its `sequence` requires the member who created it — when its last transition was a reject, the
  member who submitted it, listed first with the reason; a `waiting:` state requires the workflow
  engine (no member); the last non-archived state of `sequence` (archived: `deprecated`,
  `superseded`) requires no one; a state not declared for the
  type requires the `tech-lead` role and is shown as **"Action required"**. A state that is both a
  gate and a `waiting:` state (custom `bug` `triaged` with the pre-packs states) is advanced by the workflow engine: it is not
  a pending gate and is not in *Requires you*, and members holding `approver` see only its reject
  outcome in the gate footer, with "Waiting for the workflow engine to advance". For members holding
  `approver`, *Requires you* lists the gate states in both the `reviewer` and the `approver` role
  views (action *Review* in the reviewer view, *Approve* in the approver view); members without
  `approver` see the gate states only in *Waiting on others*, "reserved to approver". The exact
  derivation is a tech-spec of `initial-design`.
- **Inferred taxonomy** (no `ui.yaml`): a type whose name is `task`, `bug`, `adr`, `decision-log`,
  `tech-spec`, `release`, `release-line` or `service` gets the category `work`, `defect`,
  `decision`, `decision`, `spec`, `release`, `release` or `external`; any other type has none.
- **Workflows:** an *ingestion* workflow is a `kind: main` workflow whose first phase runs
  `memory.add`; the *main workflow* is the first `kind: main` workflow included in
  `workflows.yaml` that is not an ingestion (both fixtures: `sw-life-cycle`). An ingestion is
  offered only when every required field of its type is set by the CLI (on 0.2.2: `title` and
  id/path tokens): on the custom fixture only `decision-log-ingest`. The Kanban template's
  `bug-ingest`, `decision-log-ingest` and `adr-ingest` have one phase with no action, so they are
  not ingestions and the kanban fixture offers none (hidden: not applicable). An ingestion's
  *open runs* on 0.2.2 are the elements of its type not in the last non-archived state of their `sequence` nor
  in a reject target with no way out.
- **Permissions:** the UI keeps none (they are WingFoil's, L6, and are not stored in `ui.yaml`):
  every team member may run every action the CLI allows; users not in the team, or with no or an
  ambiguous identity, are read-only (S4).
- **WingFoil 0.3 verbs** (v0.4 scenarios): `workflow start/next/status` and `agent execute`, as
  named in the Vision Package. Their exact options and output are confirmed against WingFoil 0.3
  by v0.4's `release-planning`; the scenarios describe the UI behaviour, not the CLI syntax.
- Commit dates of the standard elements are set by the fixture builder: every element's last
  transition is 3 days before the test date, unless a scenario says otherwise.

## Writing rules (stop-check)

- **Atomic:** one behaviour per scenario, one `When`.
- **Testable:** every `Then` is observable in the browser, in the fixture's git history or on the
  server's HTTP responses.
- **No ambiguous adjectives or adverbs:** no "quickly", "clearly", "user-friendly", "recent",
  "appropriate". Counts, names, states, texts and time limits are concrete.
- **UI texts** in quotes are the English strings of the MVP (X2). Their final wording may change
  in delivery only together with the scenario.
- **Time limits** written in scenarios (e.g. "within 5 seconds") are the values proposed for the
  SARD (session 4); the SARD is the authority and the scenarios follow it.
- **Release tags:** a scenario carries its story's release, or a later one when it needs a screen
  of that release (e.g. S-08.3 needs a UI release that knows WingFoil 0.3 capabilities); it then
  runs from that release. Every story has ≥ 1 nominal and ≥ 1 edge scenario tagged with its own
  release.
- **Commits** are written as the CLI writes them: `wf(<type>): add <id>` and `wf(<type>): submit
  <id>` carry no transition; `wf(<type>): approve|reject <id> [<from> → <to>]` do. A submit's
  `from → to` is read from the element file's `status` before and after the commit.

## Coverage

Checked by `../X_checks/check_bdd.py <releases>` (tags, ids, one `When`, ambiguous words, ≥ 1
nominal and ≥ 1 edge scenario per story of the releases in scope).

| Session | Releases | Stories | Scenarios | Nominal | Edge |
|---------|----------|---------|-----------|---------|------|
| 2 | v0.1, v0.2 | 72 | 189 | 77 | 112 |
| 3 | v0.3, v0.4, v1.0 | 38 | 103 | 39 | 64 |
| 6 (audit) | v0.2 | — | +2 (G-06.4, S-24.4) | 0 | +2 |
| initial-design 2 | v0.1 (+ v0.3, v0.4 variants) | +1 (US-X-10) | +5 (X-10.1 … X-10.5) | +1 | +4 |
| **Total** | v0.1 → v1.0 | **111** | **299** | **117** | **182** |

## Process Notes

- 2026-10-06 — amended in dev-loop task-011 (Wave 2, plan dev-loop-rel-v0.1-plan):
  `features/m/memory-list.feature` header — **Done** = last non-archived state of `sequence`
  (custom `adr` `accepted` → Done, `superseded` → no bucket), *Waiting/drafts/closed* lists the
  `waiting:` states other than the last non-archived one, as spec-003 §2 and §8; no scenario
  changed; decided by the user.
- 2026-10-07 — amended in dev-loop task-020 (Wave 3, plan dev-loop-rel-v0.1-plan): R-08.2 in
  `r/documentation.feature` asserts lists on `docs/01_vision/02_product-vision.md`, since the
  custom fixture's `06_features.md` has headings and tables but no list (W3-37); decided by the
  user.
- 2026-10-12 — amended in `release-planning` v0.2 (plan session 2, RP-12): G-14.2 in
  `g/action-feedback.feature` — when the element changed since the panel was opened, the server
  refuses with 409 `element-changed` before any CLI process (spec-004 §4 row 9), so the red toast
  shows the catalogue text "This element changed since you opened it" (`error.elementChanged`),
  not the message of `wingfoil memory reject`; no `memory reject` process runs; the panel shows
  the new state. Title "Show the refusal when the element moved in the meantime". Decided by the
  approver at checkpoint 2.
- 2026-10-17 — amended in dev-loop task-040 (minor-v0.2 Wave 6, plan dev-loop-rel-v0.2-plan,
  D40-6, D40-8): Y-08.1 in `y/push.feature` reads "a toast shows "Not pushed" in red with the
  rejection printed by git" — a failed auto-push is the write's own toast, polite and sticky, with
  the red line "Not pushed — the commit stays local" and git's text (task-038 D38-4: the write
  succeeded); a failed *Push* from the sidebar (Y-08.2) is a red toast. The `y/update.feature`
  header says that the automatic update is a fast-forward `git merge --ff-only` of the fetched
  upstream, *Update* `git pull --ff-only`. Decided by the approver.
- 2026-11-03 — amended in release-planning v0.3 (plan release-planning-rel-v0.3-plan step 5,
  RP3-14 D2): the current element of the preset variant is the 0.2.2 derivation on every WingFoil
  version in v0.3, `workflow status` from v0.4 (spec-005 §4). Same step, in the features: S-23.1
  and S-23.4 (`@v0.3`, the roles on one line, RP3-7 N1), M-02.4 (a bucket's state, D7), T-08.1 (no
  Timeline link, D8), G-03.1 … G-03.3 (the summary and the document dialog, the element page from
  a document link, RP3-7 N5, N6). Decided by the approver. Review round 1 (decided by the approver): new
  T-02.4 … T-02.7 (the filters by type and state, the entry date, 10 rows then "Show all (n)", short
  ids; RP3-7 N2, N4) and S-24.5 … S-24.7 (the held gates of `holds`, D5; a move at its `limits`,
  D11); T-12.3 on the pre-packs states (F8); the scenarios of US-S-20, US-R-02 … US-R-04, US-R-10,
  US-R-11, US-M-05, US-M-07, US-G-15 … US-G-17 tagged `@v0.4` with their stories (RP3-7, F2).
