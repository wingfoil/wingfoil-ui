# Changelog

All notable changes to WingFoil UI are recorded in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html); release `v0.1` is the git tag `v0.1.0`,
release `v0.2` the git tag `v0.2.0` and the npm version `wingfoil-ui@0.2.0`, release `v0.3` the git
tag `v0.3.0` and the npm version `wingfoil-ui@0.3.0`, its patch `v0.3.1` the git tag `v0.3.1` and
the npm version `wingfoil-ui@0.3.1`, its patch `v0.3.2` the git tag `v0.3.2` and the npm version
`wingfoil-ui@0.3.2`.

## [Unreleased]

### Added

- **Timeline, web — the time axis** (task-139, US-R-02, US-R-03, spec-015 §2): `/p/<id>/timeline`
  shows per day the creations and state changes as bars on one axis common to the range, one scale
  for both sides, the newest (or open) day in view, the author by name, and as text (a list of days, readable
  without colour and by keyboard), the events of the open day each linking to its element, a type
  filter, *Earlier* / *Later*, the range, filter and day kept in the URL, and the empty and capped
  states with their text.
- **Files, web — the tree and the read-only viewer** (task-137, US-R-10, US-R-11, spec-014): the
  *Files* page (`/p/<id>/files/<path>`): the working tree as an ARIA tree (arrow keys,
  `aria-expanded`, an open folder owns its group), the files differing from HEAD marked by a letter
  and a word, a viewer with line numbers and highlighting (an in-repository tokenizer, no new
  dependency), Markdown *Preview* / *Source* through the bounded, CSP-safe render, the binary,
  too-large, outside, missing and governed states, and *New*, *Edit*, *Delete* disabled with *Coming
  after v1.0*. Documentation shows the binary and too-large states of the widened content API and
  its link checks read metadata only (`meta=true`, a query key of their own); a served file that is
  not Markdown opens on Files.
- **Timeline, server — the time axis** (task-138, spec-015 §2): `GET /api/p/<pid>/timeline/days?from=&to=&offset=`
  answers the Memory events of the cached `wf(…)` parse per local day of the server's zone (creations
  and state changes, by type, the events listed). No git process after the parse. Bounded: 366 dates
  per range, 200 events per day and 2 000 per response, cut at a commit boundary (`more`,
  `truncated`); a malformed `wf` commit or a Memory subject naming no id or more than 256 is counted
  in `skipped`. Schema `contracts/api/timeline-days.schema.json`.
- **Command palette, web** (task-135, US-S-20, spec-016): Ctrl/⌘+K or the header's *Search*
  button opens a dialog that searches the pages, projects, elements and pending actions of the
  project (task-134's index), with the combobox/listbox pattern, the result count announced, Close
  and Escape (not a click outside) and the focus returned to the opener; *Start an ingestion* is
  shown as coming soon.
- **Command palette, server** (task-134, spec-016, spec-004 §3): `GET /api/p/<pid>/palette`
  answers the palette's index for the current project from the snapshot the server already holds
  (no process spawned on a warm read): the live elements (id, short id, title, type, state) and the
  *Requires you* actions of *Today*, with `actionsState` (`shown`, `not-in-team`, `unavailable`).
  Bounded: titles cut at 200 code points and escaped, 5 000 elements, 500 actions, 4 MiB; what is
  left out is counted (`elementsMore`, `actionsMore`). Schema `contracts/api/palette.schema.json`.
- **Files, server** (task-136, R8, spec-014): `GET /api/p/<pid>/files/tree` and `/files/content` serve
  the project's whole working tree, not only documents — each entry with its git status (`git status
  --porcelain=v1`, ignored entries and `.git` not listed, at most 5 000 entries and `more`), a file
  with its `type` (`text`, `binary`, or `too-large` above 1 MiB, now a 200 body and no longer a 404),
  `lines` and `status`, `meta=true` for a size check without a read; every path is confined (`..`,
  absolute, encoded separators, links out of the project, `.git`, a parent swapped after the check),
  and the governed folders are listed but never read. An entry's `name` is now the raw key and
  `label` its escaped display string (`file-tree.schema.json`, `file-content.schema.json`).
- **Configuration › Identity** (task-129, US-S-12, US-S-13): a fourth, read-only tab showing the git
  email the console reads, its source (the `GIT_AUTHOR_EMAIL` variable, repository, global or system
  configuration — the optional `source` field of the identity in the API and its schema), the matched
  team member with roles and role views, or "not in the team" with the read-only effect and the link
  to *How to join*; no-identity, ambiguous and unknown-team states are rendered.
- **Worktrees of a repository, server** (task-130, dl-013, dl-030, spec-013): `GET
  /api/p/<pid>/copies` lists the repository's worktrees (`git worktree list`, `merge-base` read)
  with their checks (ownership, `.git` target, `.wingfoil`, no git configuration file inside any
  working tree), `?copy=<key>` on the elements list, an element and its history, `GET
  /api/p/<pid>/elements/<id>/copies`, the branch label of an element changed after the merge-base,
  `git.baseBranch` in `.wingfoil/ui.yaml` and in the `ui` section of the config; other copies are
  read-only. A console older than this one ignores a `ui.yaml` that holds the `git` key (unknown
  key).
- **Worktrees, web** (task-131): the branch label as a chip on the Memory list rows and the element
  page; a *Copies* row on the Memory list (`?copy=<key>`, kept with the other filters, read-only
  copies) and the note saying why no base branch resolves; on the element page a *Copies* selector
  (state per copy, the most recent marked, read only when opened), *Not on `<branch>`* as a state
  of the page, the address rewritten with `copy=` when the answer comes from another copy, and no
  gate footer on another copy.

### Changed

- **Tool messages are typed** (task-127): a branded `SafeToolMessage`, produced only by the sanitiser
  `redactLocalPaths` (its forms `message`, `line`, `file-name`), is required by the API fields that
  carry git and CLI text — the `git-refused` and `cli-refused` messages, the `detail.reasons` of
  `cli-refused` and the `detail.files` of `local-changes-in-the-way`, every `warnings` list, the
  sync status and a write's `push` — so the compiler refuses an unsanitised producer there. The
  `workflow list` diagnostics and the commit text of the history stay typed `string` and keep the
  source scan of `tool-messages.test.ts` as their second line. The API's output does not change.

### Fixed

- **TT-PERF-02 survives a host network change during navigation** (task-124, bug-067): a navigation
  of `performance.spec.ts` that precedes a measurement (every setup `openConsole` and `page.goto`,
  through one boundary; the timed reads and writes are never retried) that fails with `net::ERR_NETWORK_CHANGED` is retried once and the retry is
  logged (`navigation retried after net::ERR_NETWORK_CHANGED: <message>`); any other error and a
  second failure still fail the test, and the retry is not in a measured time. Test code only.
- **A project's check is bounded like its reads** (task-121, bug-065): the check of a project's
  state (the git reads, the file fingerprint, the CLI discovery) now rejects after 120 seconds
  instead of waiting for ever, frees the project for the next request, and a write whose check
  stalls releases its lock; a check dropped at its bound stores and publishes nothing when it
  settles late. The watcher's set-up at the project's opening is bounded too: past the bound the
  project goes on opening without it and the stall is logged. The warn entry
  `read pending past its bound: dropped` names the `step` still pending. This is a gap found by
  reading the code, not the proven cause of bug-065, which stays open until an entry names the read.
- **The shapes' 200 ms render bound has a margin under `test:timing`** (task-122, bug-066): the
  `distributed-star` and `distributed-underscore` checks of `render-responsive.spec.ts` run first
  and alone, in their own Playwright invocation, so earlier `@perf` runs no longer share their
  process; the bound is unchanged.
- The default alias-bound test (`test/server/reads/alias-bound.test.ts`) runs its child through a
  helper, `runInChild`, whose own test shows that a non-terminating child is killed by the watchdog
  and that a slow start inside it is not (bug-068, task-123).

## [0.3.2] - 2026-12-23

**New features on the screens already shipped.** A patch of v0.3 that carries features, a
deviation from semantic versioning the approver accepted (dl-021 Decision 2): a home page with one
card per project, *Traceability* rows of one height and a *Show bugs* checkbox, a text filter on the
Memory list, a count badge on Today's sidebar entry, UI categories and the missing reference
warning on an element, a *Fields* box before its document, icons on the DNA cards, built-in and
custom badges on Directives; and the fixes of seven bugs. Supports WingFoil **0.2.2 to 0.3.x**
(contract-tested: 0.2.2 and 0.3.2). On npm as `wingfoil-ui@0.3.2`, staged by the npm trusted
publisher and approved by the approver with 2FA (`docs/publishing.md`).

### Added

- **A *Fields* box before an element's document** (task-112, US-G-03, G-03.5): collapsed by default,
  before the summary (element page and side panel) and in the *Open document* dialog, it lists every
  frontmatter field with its value as text, lists and nested values included; control and bidi
  characters are shown as visible escapes. No box for a file with no field.
- **Text filter on the Memory list** (task-109, US-M-01): a search field narrows the list to the
  elements whose title or full id contains the text, ignoring case, together with the type, state,
  bucket and missing-reference filters; the filter counts follow it, the address keeps it (`?q=`)
  and the number of elements is announced to screen readers.
- **Built-in and custom badges on Directives** (task-114, US-R-06, R-06.5, R-06.6): every directive
  is marked *Built-in* or *Custom*, and *All* also lists a built-in directive overridden by a custom
  one of the same id, dimmed and labelled (R-06.2 amended: it was left out). The API's directive
  entries carry `kind` and `overridden`, and `GET /api/p/:pid/directives/:did?overridden=true`
  serves the overridden file.
- **UI categories and the missing reference warning on an element** (task-111, US-G-01, G-01.9,
  G-01.10): with a used `ui.yaml`, the element page and side panel show the element's UI category,
  each reference's category as *Traceability* shows it, and a warning naming the required
  categories it does not reference. `GET /api/p/:pid/elements/:eid` gains the optional `taxonomy`
  (spec-012 *Process Notes*, 2026-12-16), with no new CLI call or git command.
- **Home page with one card per project** (task-107): with no project open, `/` shows a card per
  listed project, with its completion and the number of items requiring you in your role view, as
  `GET /api/projects/summary` serves them. A card opens the project on *Today*; an unavailable
  project's card says why and shows no figure. The current workflow and phase are not on the card.
- **Traceability figures with and without bugs in the API** (task-104): `GET
  /api/p/:pid/traceability` marks each named element with `bug` (of the project's effective
  `progress.defects` type, none when there is no such type) and gives each reference row a
  `withoutBugs` figure (`done`, `total`, `percent`, `status`) and the project a
  `figures.withoutBugs` (`completion`, `referencesWithoutElements`), the bugs left out of the linked
  elements. The figures with bugs are unchanged; both come from the same read, with no new CLI call
  (spec-012 *Process Notes*, 2026-12-10). One additive contract change:
  `contracts/api/traceability.schema.json` requires the new fields. The page shows them from
  task-108.
- **Traceability rows of one height and a *Show bugs* checkbox** (task-108, US-R-01, R-01.10 …
  R-01.12): every row is one line high, a long title cut with an ellipsis and the chips clipped on one
  line, the full text kept in the chip's tooltip, the inline detail and the accessible name. A
  labelled checkbox *Show bugs*, checked by default, hides the linked bugs and shows the figures
  without them that task-104 serves; its state is in the address (`bugs=hide`). The project
  completion is not a link to the Memory list while the bugs are hidden.
- **A count badge on the Today sidebar entry** (task-110, US-T-02, T-02.8): the number of items
  *Requires you* lists for the role view, the figure the bell shows, seen from every screen of the
  project; absent at zero; the entry's accessible name carries it ("Today, 3 items require you").
- **An icon beside each DNA card title** (task-113, US-R-05, R-05.3): the Modules, Stack, Team and
  roles and Paths cards and the Technologies and Methodologies subtitles of *Stack* each show a
  decorative inline icon, sized by `--space-4` and coloured as the title in both themes; the titles
  stay headings.

### Fixed

- **A click inside a linked element chip's tooltip leaves the reference row closed** (task-103,
  bug-059): on *Traceability* the row toggles only on a click inside the row on screen; a click in
  the chip's tooltip (rendered in a portal) no longer opens or closes its inline detail. A click
  elsewhere on the row and the keyboard paths are unchanged.
- Scenario M-02.2 of the Memory list e2e spec (bug-054) no longer misses its bucket click on Firefox
  (task-100). The cause: when the configuration read answers after the element list, the page intro
  appears above the filters and moves the bucket link down by one line, so a click measured before
  lands off the link. The scenario now forces that late answer on every run, waits for the intro and
  clicks the link once. The page's one-line shift itself is unchanged (user guide, *Known
  limitations*).
- **A repository configuration git cannot read opens the project read-only with no identity**
  (bug-057, task-101): with a line git cannot parse in the project's `.git/config`, `GET /api/p/:pid`
  answers 200 — identity `no-identity`, read-only `not-in-team` and `repository-unavailable`,
  `repository: null`, `X-Repo-State: unavailable` — on a fresh console and on one that had read the
  project before (the cached member is dropped; `repo` with state `unavailable` is published once,
  and the repaired state again by the periodic check). The header shows *Read-only: git cannot read
  this repository's configuration…* and the sidebar no git status; the other project routes keep
  the 500 `internal` (spec-004 *Process Notes*, 2026-12-10, ruling N-086).
- **A Markdown body within the render budget keeps the page responsive** (task-102, bug-058): the
  Documentation view, a directive's page and an element's summary and document parse the body with
  markdown-it in a Web Worker served from the console's own `assets/` (the Content Security Policy
  unchanged), and sanitise its output on the page with DOMPurify as before. While it parses, the
  view reads *Rendering the document…* (the summary *Loading the summary…*). A body not answered
  within 3 seconds, or whose rendered form holds more than 5 000 elements — one line of unmatched
  emphasis delimiters at 128 KiB holds 32 769 — is shown as source under a notice naming that
  limit, as a body above the budget of 2 000 lines or 128 KiB already is.
- **A project's reads answer again after a stalled read, without a console restart** (task-117,
  bug-064): a read of a project's state still pending after 120 seconds is dropped — its requests
  answer 500 `internal` instead of hanging, and the next request reads again — and logged at warn
  (`read pending past its bound: dropped`, with its memo name, kind and state key). Before, such a
  read left the project's reads unanswered until a restart. The stall's cause was not reproduced
  and stays open in bug-065, which the log's next occurrence will help locate (spec-012 *Process
  Notes*, 2026-12-11).
- **The document dialog opened from the side panel gives the focus back to *Open document*** (task-118,
  bug-062): the panel's heading-focus frame, queued when the panel opened, no longer takes the focus
  once it has moved to a control inside the panel, so after Escape closes the dialog (the panel and
  its address remain) the focus is on the trigger, as on the element page. The keyboard paths of the
  panel and the dialog are unchanged.
- **No vertical scrollbar beside the Configuration tabs** (task-119, bug-063): the tab row of
  *Configuration* (*UI settings*, *Taxonomy*, *Progress*) has no vertical overflow at 1280 px and at
  400 px, so a system that always shows scrollbars no longer draws a disabled one at its right end.
  The row holds the tabs' 1 px overlap in its own padding; the active tab's underline, the row's
  bottom border, the keyboard path and the horizontal scroll at a narrow window are unchanged.

### Changed

- The `repeat` input of `gates.yml` runs on the engine the new `engine` input names: Chromium by
  default, Firefox or WebKit selectable (task-100).

### Known limitations

bug-065 and bug-066 are planned for v0.3.3 (`release: "v0.3.3"` in their records under
`docs/04_memory/bugs/`); bug-058 is fixed in this release (`release: "v0.3.2"`) but stays `resolved`
until bug-066 is. The limitations of *[0.3.1]* that this release fixes are listed under *Fixed*
above.

- **The page's responsiveness while a body renders is checked alone, not under the full timing
  suite** (bug-058 with bug-066): task-102's check — the longest main-thread task under 200 ms for
  the distributed emphasis shapes — passes when its spec runs alone (105–154 ms) and fails within
  the whole `npm run test:timing` suite, where the bound has no margin. Accepted at bug-066's
  triage as a margin of the test, not of the page; bug-058 stays `resolved`, not closed, until
  bug-066 is fixed.
- **The cause of a project's stalled read is not located** (bug-065): task-117 bounds the stall
  (bug-064) — the waiting requests answer 500 `internal` after 120 seconds and the next request
  reads again, logged at warn — but what leaves the read pending after a write on a long-running
  console is not reproduced. A view that shows an internal error after a long wait recovers on
  reload.

## [0.3.1] - 2026-12-09

**Corrections.** Security, display and layout fixes of v0.3: a Content Security Policy on the
console's pages, keys and names shown with visible escapes, the bounded Markdown render, the bell
keyed by element, hoverable chip tooltips, no sideways scroll at a narrow width, the dependencies
refreshed. Supports WingFoil **0.2.2 to 0.3.x** (contract-tested: 0.2.2 and 0.3.2). On npm as
`wingfoil-ui@0.3.1`, staged by the npm trusted publisher and approved by the approver with 2FA
(`docs/publishing.md`).

### Security

- **Dependencies at the fixed versions `npm audit` names** (task-116, bug-060): the lockfile moves
  `minimatch` 11.0.9 → 11.0.11 (run-time, through `@fastify/static` → `glob`) and `cross-spawn` 7.0.6
  → 7.1.2 (development only), inside the declared ranges; no `package.json` range changes. `npm audit
  --omit=dev` reports 0, the full audit only the accepted development-only findings
  ([`docs/publishing.md`](docs/publishing.md)).
- **Content Security Policy on the console pages** (task-084, bug-039): every HTML response carries a
  `Content-Security-Policy` header — scripts, styles, fonts, images and connections from the console's
  own origin only, the inline theme script allowed by its hash (computed from the served
  `index.html`), no object, frame or remote image; styles keep `'unsafe-inline'` (spec-004 *Process
  Notes*, 2026-11-26).

### Fixed

- **The notification bell keys its rows by commit and element** (task-089, bug-048): a grouped
  commit touching several elements shows one right row per element after a re-read, as recent
  activity does (task-080).
- **Repository keys are escaped where the page renders them** (task-085, bug-041): an element id,
  type, state, role, category, path key or directive id holding control, bidirectional or format
  characters is shown as a visible escape (`\x1b`, `\u202e`, `\u200b`) on every screen and in every
  accessible name — Memory, Today, the notification bell, the header's role view, the element page
  and side panel, Traceability, Configuration, DNA, Team and Directives — through one function,
  `keyText`; the raw value still addresses and filters. Display fields stay escaped once by the
  server, and the page shows them as served. One additive contract change: each reference of
  `/progress` and `/traceability` `figures.completion.references[]` carries `element` (`true` for an
  element reference contributes, a raw key; `false` for pattern references only, an escaped display
  value; completion's one-reference-per-id aggregation and percentages are unchanged), so the
  page escapes the one and never the other twice (spec-004 and spec-012 *Process Notes*, 2026-11-28).

- **A zero width joiner between two letters of a name is shown as written** (task-087, bug-045): the
  display escape (`neutralise`) keeps U+200C and U+200D when both neighbours are letters or marks
  (Persian, several Indic scripts) instead of writing `\u200c`; at the start or end, beside a
  digit, a space or punctuation, or repeated they stay escapes, as does every other format
  character (the bidirectional controls among them). The redaction boundaries and the
  regular-expression-source escape keep the strict class; no response body or contract changes
  (spec-004 §5 and spec-010 §4, Process Notes of 2026-11-28).

- **A broken git configuration is no identity** (task-094): with a repository configuration git
  cannot read (`fatal: bad config line`, exit 128), the two identity readers answer "no identity"
  (WingFoil's own rule, W-50); any other git failure keeps its answer, git's stderr is still not
  passed to the page, and the repository check is unchanged. Not yet delivered: the project routes
  still answer 500 for such a repository (its state cannot be read), so the console does not yet
  show it read-only (spec-004 *Process Notes*, 2026-11-30; the header outcome moves to a later release with its own spec, ruling N-040; bug-057, under *Known limitations*).

- **A Markdown body of quotes with lazy lines no longer blocks the page** (task-088, bug-047,
  approver rulings N-050 and N-052, the budget raised after review round 7): the Documentation,
  element document and Directives views and the element summary give markdown-it a body only within
  a budget of 2 000 lines and 128 KiB
  (`renderBound`, one pass over the bytes and the lines, recognising no Markdown syntax); a body
  above it, an ordinary document included, is shown as source under a notice that names the limit
  it crossed (too many lines, or too many bytes) and its value, Rendered
  unavailable in the element dialog, and its summary replaced by a line saying it was skipped, with
  the same reason (not
  "No summary in the document."), instead of asking markdown-it, whose parse time grows
  quadratically on the lazy-line shape. Accepted cost: a document longer than the budget is no
  longer rendered; the repository's own documents (`wingfoil-cli`, `docs/user-guide.md`) are within
  the budget. No Worker, no server or contract change. Known limitations (accepted for v0.3.1 by the
  approver, N-053 and the ruling after review round 7; bug-058 for v0.3.2 — parse in a Worker with a
  timeout): the budget bounds bytes and lines, not the time of one parse, so an accepted body of an
  adversarial shape took up to 0.8 s (distributed lazy lines) or 0.9–2.4 s (one long final lazy line
  of `-`, `*` or `_`) under machine load (measured observations, not guarantees), and one line of
  unmatched emphasis delimiters within the budget takes 1.3–2.6 s, which no byte or line budget
  bounds.

- **The tooltip of a linked element's chip stays open under the pointer** (task-090, bug-052; WCAG
  1.4.13): on *Traceability* the pointer can move from a chip onto its tooltip, rest on it and go
  back; the tooltip closes 500 ms after the pointer has left both, on Escape and on blur. The
  completion explanation on Today and *Traceability* was already hoverable, contrary to the
  limitation *[0.3.0]* records; both tooltips are now one component.

- **The page no longer scrolls sideways at a narrow width because of the header** (task-086,
  bug-044): at 400 px the header's current user, its role (sub line) and badge shrink and are
  truncated with an ellipsis, the full text is the element's `title` (the group keeps its full
  `aria-label`); below 480 px the header's padding and gap are tighter, the product name and the
  role view's label stay for assistive technology only, and the project switcher and the role
  button truncate. CSS and a `title` only; the screen otherwise matches ux-reference §3.

### Changed

- **Development dependencies refreshed** (task-092): `npm update` within ranges and `verdaccio`
  6.11.3 (exact pin); `npm audit` goes from 34 findings (3 critical, 4 high, 27 moderate) to 18
  moderate, all dev-only, accepted in `docs/publishing.md`; `npm audit --omit=dev` stays 0.
  TypeScript 7 and js-yaml 5 are kept back. The Node requirement is unchanged, 22.12 or later
  (`engines.node` follows the run-time closure; the dev toolchain needs 22.22.2). The refreshed
  `axe-core` 4.14 reports the counted filters (the Memory list's types, states and buckets, the
  Traceability categories and statuses) for `label-content-name-mismatch`; their accessible name is
  now their content, label, count and a visually hidden unit ("task 4 elements"), with no
  `aria-label` overriding the visible text (WCAG 2.5.3).

- **WingFoil 0.3.2 contract-tested** (`governance-evolution-8-plan`): the supported range stays 0.2.2 to
  0.3.x; the contract tests now run on 0.2.2 and 0.3.2, 0.3.2 in place of 0.3.1 (`contracts/matrix.json`).

### Known limitations

The bugs still open, each planned for v0.3.2 (`release: "v0.3.2"` in its record under
`docs/04_memory/bugs/`); the limitations of *[0.3.0]* that this release fixes are listed under
*Security* and *Fixed* above.

- **A repository configuration git cannot read gives an error instead of the project** (bug-057):
  with a line git cannot parse in the project's `.git/config` (`fatal: bad config line …`), the
  project's pages answer an internal error instead of the project read-only with no identity, and a
  console that had read the project before keeps the member it had identified. Fix the line with
  git; task-094 made the identity readers answer "no identity" on that case, the page outcome needs
  a contract change.
- **A Markdown body within the render budget can still block the page for seconds** (bug-058): the
  budget of 2 000 lines and 128 KiB bounds the size of a body, not the time of its parse. One line
  of unmatched emphasis delimiters (`*a` repeated up to 64 KiB) kept the tab unresponsive for 2–3 s
  in the Documentation view or an element's document, and lazy-line shapes at the budget for up to
  about 2.4 s (a long final lazy line of `-`, `*` or `_`; task-088's measurements under machine
  load, observations, not guarantees). Planned: the parse in a Worker with a time limit, *Source* on
  timeout.
- **A click inside a linked element chip's tooltip opens the row's detail or the element's page**
  (bug-059): on *Traceability*, a click on the tooltip of a chip in *Linked elements* toggles the
  detail of the reference row the chip is in, as before task-090 made the tooltip hoverable; once,
  at the approver's inspection at release validation, it opened the linked element's page instead
  (seen once, not reproduced; `release-submit-rel-v0.3.1-plan` step 8). The row's toggle closes the
  detail again, *Back* returns from the page.
- **A state bucket of the Memory list may not open on the first click** (bug-054): once, in the
  end-to-end suite on Firefox, a click on the *To approve* bucket did not navigate (the rerun
  passed); the cause is not confirmed — the suspicion is a click while the bucket's count is still
  loading. Click it again.
- **Closing an element's document opened from the side panel may not return focus to *Open
  document*** (bug-062): once, in the full unit suite, after Escape closed the document the focus
  stayed on the side panel instead of its *Open document* button (the same test passes on its own
  and in CI, task-116's ruling); seen in the test environment only, the browser behaviour is
  unverified. Press Tab to move on from the panel.
- **A vertical scrollbar beside the Configuration tabs** (bug-063, since v0.2): on a system that
  always shows scrollbars, a disabled vertical scrollbar shows at the right end of the tab row of
  *Configuration*, at any window width; the tabs work as before.

## [0.3.0] - 2026-11-17

**Project state.** See where a project stands — the progress card, recent activity, traceability,
the element page — and configure the console per project with `.wingfoil/ui.yaml` and its presets.
Supports WingFoil **0.2.2 to 0.3.x** (contract-tested: 0.2.2 and 0.3.1). On npm as
`wingfoil-ui@0.3.0`, the first version published through the pipeline: staged by the npm trusted
publisher and approved by the approver with 2FA (`docs/publishing.md`).

### Added

- **Recent activity on Today** (task-080, US-T-08; spec-012 §6): the last card of Today lists the
  last 5 Memory events, newest first — the element's id as a link to its side panel, the transition
  or *created*, who did it and how long ago — refreshed by itself on every change of the
  repository; commits that are not Memory events are not listed. No link to a Timeline yet (v0.4).
- **The progress card on Today** (task-065, US-T-12 … US-T-15, US-X-10 X-10.4, US-C-04 C-04.1;
  spec-012 §3): after the greeting, the current scope (the most advanced element of the
  `progress.scope` type, *No current <type>* or *Whole project*) with its state, then the project
  completion with its bar and its explanation on hover and keyboard focus, the phase figures
  read-only with their reason, *Iterated: <type> x/y*, *Open: <type> n* and *Pending gates n* — each
  shown figure a link to the Memory list filtered on its elements. A completion that cannot be
  computed says why (*Completion needs references — see Configuration › Taxonomy*, *No references
  linked in <scope>*); an ignored `ui.yaml` is named above the card. The figures follow the
  repository by themselves, a change announced to screen readers, and the tab title of Today carries
  the project completion (*kanban · 40 % · Today — WingFoil UI*).
- **Traceability** (task-067, US-R-01, US-C-04 C-04.3; spec-012 §4): a page in the sidebar's
  *Work* group lists every reference — an element's frontmatter value that is another element's id,
  or that matches a `ui.yaml` pattern — with its linked elements as chips (short id, state colour,
  full title, id and state on hover and focus) and its completion, in natural id order. The scope
  follows the current release by default, or the whole project; the figures show project
  completion with Today's explanation, phase completion (read-only) and reference coverage. A search and the category and
  status filters, with counts, are kept in the address. The elements missing required references
  are listed with *Show in Memory*; without `ui.yaml` a note says only references between Memory
  elements are recognised, and an ignored file shows its warning.
- **Traceability's inline detail** (task-081, US-R-01 R-01.2; ux-reference §4.8): a click on a row,
  or Enter or Space on its toggle, opens its detail under it, one at a time — the reference, its
  completion x/y and each linked element with its state and who must act, in the words of Today's
  *Waiting on others* (nothing for a done element), each opening the element's page. The page
  follows the repository by itself: an open row stays open while its reference exists, the focus
  stays where it is and a refresh announces nothing.
- **Configuration › Taxonomy and › Progress** (task-064, US-C-01, US-C-04 C-04.2; spec-005 §1–§4,
  spec-012 §2): two tabs after *UI settings* show how the console reads the project's
  `.wingfoil/ui.yaml`, each value marked *declared*, *inferred* or *derived* as the server serves
  it. *Taxonomy* explains the 8 UI categories and lists every Memory type with its category (or
  *No category — not counted in progress figures*), the references each type must carry and the
  reference patterns as written; *Progress* lists `mode`, `scope` with its current element as a
  link to its page, `phases`, `iterates`, `defects` and the held gates, each with its meaning and
  allowed values. A file the console cannot use is named at the top of both tabs, "ui.yaml
  ignored:" and its first problem, and every value is then *inferred*.
- **Use preset on Configuration › Taxonomy** (task-079, US-C-02, US-C-03; spec-005 §5): for a
  project with no `.wingfoil/ui.yaml`, *Use a preset* right after the tab's intro offers *Kanban*,
  *Scrum* and *WingFoil sw-life-cycle*; the dialog names the file and the commit it will make,
  `chore(ui): apply the <Preset> preset`, and Confirm writes it alone — other staged changes stay
  staged. A toast names the commit (and whether it was pushed); a refusal is a red toast with its
  reason, such as "ui.yaml not written: type service is not declared in memory.yaml". The control is
  not shown when a `ui.yaml` exists or to a user who is not in the team, and is disabled with the
  reason while the copy is behind (with *Update*), diverged or detached, or WingFoil is outside the
  supported range.
- **The element's document** (task-078, US-G-03, US-G-08): the summary of an element is its body's
  first paragraph rendered as Markdown, and *Open document* opens the whole body in a dialog,
  rendered or as its source, on the element page and in the side panel alike. The rendering is the
  Documentation view's — raw HTML shown as text, no image loaded, relative links read from the
  element file's folder (another element's file opens its page) — and leaves the body's HTML
  comments out, only the comments: the text after one is kept, and the source keeps them. When the
  summary and the document cannot be loaded (a tab left open across an upgrade), their place says
  so and offers *Reload the page*; the rest of the element stays. A decision-log is read and
  decided from its element by a product owner holding `approver`.
- **The side panel in the address** (task-077, US-G-01 G-01.8, US-S-21 S-21.4; spec-011 §2, §6):
  Today's rows and the notification bell's items open the element in a side
  panel over the current view, which stays as it was (Today keeps its filters); the address carries
  it as `?panel=<id>`, so a reload keeps it, and *Close* or Escape remove it and keep every other
  parameter, the focus back on the control that opened it. Opening another element while the panel
  is open replaces it, so one *Close* returns to the view. On the element page a bell item opens
  that item's page. A short id in `panel=` is rewritten to the full id; an ambiguous one lists its
  candidates in the panel; any other value is looked up only as an element of the current project
  (*not found* otherwise).
- **The element page** (task-062, US-G-01 G-01.4 … G-01.7; spec-011 §2, §3): an element opens as a
  page of the main region, with the sidebar — from its address, the Memory list and a link inside
  a document, a directive or another element — with the same content and footer as the v0.2 panel,
  the footer in a bar at the bottom of the window (the toasts stay above it). An address with a
  short id (`/p/<project>/e/task-046`) opens its element and is rewritten to the full id; a short
  id that names several elements lists them, each a link to its page, instead of *not found*; an
  element whose id is longer than 100 characters is opened and decided like any other.
- **Progress figures and missing references in the API** (task-059, TT-STATE-08; spec-012 §2,
  §3, §5): `GET /api/p/:pid/progress` serves the progress card's figures of a repository state —
  the current element of the `ui.yaml` scope (the most advanced release, derived on every WingFoil
  version), the completion of the `requirement` and `feature` references linked in that scope,
  the iterated elements done, the open defects and the pending gates (held gates excluded), each
  with the ids a Memory list filter will use, the phase figures read-only until WingFoil's
  `workflow status` is consumed. `GET /api/p/:pid/elements` names, per element, the categories
  `taxonomy.requires` asks of its type that it carries no reference of, and whether that filter
  is offered; `/config` fills `ui.progress.scope.current`. Computed once per state from the
  reference index, no CLI process added; titles and reference ids escaped. The screens are later
  tasks'.
- **Traceability in the API** (task-074, US-R-01; spec-012 §4): `GET
  /api/p/:pid/traceability?scope=current|project` serves every reference with a category — a
  `taxonomy.patterns` value or another Memory element's id — with its linked elements in the
  current release (default) or the whole project, their done count, percent and status
  (completed, in progress, not started, no elements), the project completion, the reference
  coverage, the elements missing required references and every element named, as the Memory
  list's rows. Computed once per state from the reference index, no CLI process added; titles and
  reference ids escaped. The page is a later task's.
- **Today's cards** (task-061, US-T-02 T-02.4 … T-02.7; `ux-reference.md` §4.1 v0.3): *Requires
  you* and *Waiting on others* each have a type and a state filter, listing the types and states of
  that card's rows with their counts (a filter applies to its own card; the greeting and the bell
  count every row); each card shows its first 10 rows, then *Show all (<n>)* / *Show fewer*; each
  row names its element by the short id the API serves (else the full id) and shows the date it
  entered its current state, the full time as the accessible description of the date and of the
  row's link.
- **Held gates** (task-069, US-S-24 S-24.5, S-24.6; spec-003 §3, §5, §8; spec-005 §4a): a gate the
  project's `.wingfoil/ui.yaml` (or its preset) holds in `holds` offers no *Approve* — `never`
  ("Approved outside the console (ui.yaml)") or `when-references-done` while elements referencing
  it are not done ("Waits for N referencing elements to be done", counted from the reference
  index). Its *Reject* stays offered to `approver` holders, with the hold's line in the gate footer;
  any other member sees the line only. A held gate is in nobody's *Requires you* (nor in the
  greeting's or the bell's count, nor in the Team view's pending gates) and is in *Waiting on
  others* for everyone, approvers included, with the hold in place of "Reserved to approver". The
  descriptor carries it as `approveHeld`; an ignored `ui.yaml` holds nothing; the `approve` itself
  is still accepted by the CLI.
- **A move into a state at its limit** (task-073, US-S-24 S-24.7; spec-003 §6 rule 5): on WingFoil
  0.3, a *Submit* or *Approve* whose next state already holds as many elements of the type as its
  `limits` in `.wingfoil/memory.yaml` allow is disabled with "Blocked: only 1 active at a time"
  (the descriptor's `state-limit {state, limit}`); a *Reject* is never limited. The console counts
  the non-archived elements `memory search` lists; WingFoil also counts the elements other branches
  moved there, so a move the console offers can still be refused (422 `cli-refused`, its toast).
  `limits` is read leniently — only positive integers are kept — and is served with the resolved
  states of `/config` and of an element.
- **The actor after an approve** (task-069, spec-003 §4, RP3-14 D6): an element in a working state
  that an `approve` entered — a task approved into `backlog` — is the work of the member who made
  the last submit before that approve, no longer of the approver ("Jordan (submitter) must act"); a
  submitter who is not in the team gives the tech-lead fallback, as every other rule does.
- **A draft GitHub Release for every tagged version** (task-052): the publish workflow's `release`
  job creates it after `promote`, with the version's CHANGELOG section as notes and, as assets, the
  tarball staged on npm, the coverage totals (`coverage-totals.json`) and the test counts per suite
  (`test-results.md`) of the tag's run — no file holding a path. The approver makes it public once
  the version is live on npm (`docs/publishing.md`, *Every release*).
- **Short ids in the API** (task-057, spec-011): the element read, the Memory list rows and the
  Today rows carry each element's short id (`task-046` for `task-046-wingfoil-0.3-support`,
  derived from its type's `id_pattern`; none for an id without a number), and the element read
  accepts a short id as well as the full id — an address such as `/p/<project>/e/task-046` can
  now reach its element once the page uses it (task-062). A short id that names several elements
  answers their list (409 `ambiguous-id`, at most 20) instead of *not found*. History and the
  actions still take the full id.
- **A console address file for scripts and agents** (task-058): each running console keeps
  `consoles/<port>.json` in the state directory (folder `0700`, file `0600`) with its URL, port,
  whether the port came from `--port`, process id, host, start time and version — never the
  token, a session or a project path — written before the URL line, refreshed every 10 s and
  removed at stop; a file left by a killed console is removed at the next start. An agent can
  build a link to an element from it and from `state.json` (`docs/cli-reference.md`, *Address
  file for scripts and agents*).
- **The project's `ui.yaml` configuration in the API** (task-054, task-068; spec-005, spec-012
  §2): `GET /api/p/:pid/config` carries a `ui` section with the effective configuration of
  `.wingfoil/ui.yaml` — categories, reference patterns and required references, the progress
  settings, held gates and artifacts, each value marked `declared` or `inferred` — and, when the
  file is not used, its first failure as `failure` (`progress.mode must be sequence or flow
  (found spiral)`); without a file, the values inferred from the project's types. Every text echoed from
  the file comes back with control and bidi characters escaped. An edit of `ui.yaml`, tracked,
  untracked or ignored by git, refreshes open pages. *Configuration › Taxonomy* and *›
  Progress* show it (task-064).
- **The reference index** (task-055, spec-012 §1, §8): the server's one index of every element's
  frontmatter values and the references they make — another element's full id, or a value matching
  a `taxonomy.patterns` entry of `.wingfoil/ui.yaml` — shared by the progress, traceability and
  held-gate features of later tasks. It keeps values only (at most 200 per element), reads at most
  16 element files at a time, reuses a file's values on the next repository state when the file
  is unchanged at HEAD (one `git ls-tree` per commit, no WingFoil process), spends at most 500 ms
  per state testing patterns, and works in slices of about 20 ms between which the console answers
  other requests (measured: never more than about 26 ms without an answer, on 500 elements of 200
  values with costly patterns); an element it
  could not read or index fully is named, never failing the whole. Nothing shows it yet.
- **Why WingFoil refused, in the refusal toast** (task-070; spec-004 §5): when WingFoil 0.3.x
  refuses an action with its reasons — a submit from a state that waits for an approval, for
  example — the refusal toast shows them under WingFoil's message, one line each, as WingFoil
  wrote them (the local folders shown as `<project>`, `<repository>`, `<wingfoil>`, `~`, the
  credentials of a URL removed, control and bidi characters as visible escapes); the API's `cli-refused` answer carries them as
  `detail.reasons`. A refusal of WingFoil 0.2.2, which gives no reasons, is shown as before.
- **Applying a UI preset, in the API** (task-060; spec-005 §5, spec-004 §3): `POST
  /api/p/:pid/ui-config/preset` with `kanban`, `scrum` or `sw-life-cycle` writes that preset as
  `.wingfoil/ui.yaml` and commits it alone as `chore(ui): apply the <Preset> preset` — other staged
  changes stay staged, the repository's hooks run as for a WingFoil write, no git transport can
  start from them, and the commit is recorded in the action log, auto-pushed when *Auto-push* is
  on and announced to the other pages. It refuses when `ui.yaml` already exists anywhere (the
  working tree, the index or HEAD), when the user is not in the team, when the copy is behind,
  diverged or detached, and when the preset does not fit the project (`ui.yaml not written: type
  service is not declared in memory.yaml`); it never overwrites a file. *Use preset* on
  Configuration › Taxonomy shows it (task-079).

- **A page of a restarted console recovers in place** (task-063, US-X-02 X-02.3; adr-003 D6, D7;
  spec-004 §2): when the console was stopped and started again on the same port (`--port`), a page
  that shows *This page is no longer recognised by the console* reconnects by itself once the new
  console URL is opened in any tab of the same browser, or when you return to it, and opens again
  at its own address — the element it showed, for example. No token or session crosses tabs and
  nothing is added to the address; a page of a console started without `--port` cannot reconnect
  (another port is another origin), as the notice says.

- **More filters on the Memory list** (task-066, US-M-02, US-M-03, US-M-04; spec-012 §3, §5): with
  *All types*, a selected bucket lists the states of its elements, which narrow it to one state
  (`?bucket=waiting&state=open`); *Missing required references* with its count, shown whenever
  `ui.yaml` `taxonomy.requires` names a type (0 when nothing is missing), lists the elements the
  console flags (`?missing=refs`), each marked **missing refs** wherever it is listed, its
  description naming the missing categories, and a note names the element files that could not be
  checked; `?figure=<code>` lists the elements behind a figure of the progress card
  (`completion`, `iterated`, `open-defects`, `pending-gates`), the ids never in the address. An
  active filter is named under the filters with *Clear filter*.

### Changed

- **Close and Escape on an element opened from its address** (task-062, spec-011 §2) go to the
  project's Memory list, no longer to its landing view.
- **WingFoil 0.3 support** (task-046): a project on WingFoil 0.2.2 to 0.3.x is supported
  (contract-tested: 0.2.2 and 0.3.1); this repository pins `wingfoil@0.3.1`. The `--version` text
  of WingFoil 0.3, which carries its build (`0.3.1 (870bd44…)`), is read as its version; the
  configuration read answers the workflows in the shape of the project's WingFoil version, WingFoil
  0.3's configuration diagnostics sanitised; its warnings, written as JSON lines, are shown as
  their text. The workflow capabilities and the agent launch of WingFoil 0.3 are not used by this
  release: never shown as available, nor as missing. Every WingFoil process the console runs works
  without optional git locks and without a repository's fsmonitor program, and it and the console's
  own git reads run with no transport protocol allowed (`GIT_ALLOW_PROTOCOL=none`), so a partial
  clone's lazy fetch is refused before it starts any program and a read leaves `.git/index` as it was;
  a filter driver the configuration names still runs in status reads, as in the user's own `git
  status` (spec-010 §6). A git read that fails is logged without git's message, on every route.
  Every process the console's process runner starts (the CLI, git and what they start) gets the
  absolute `PATH` entries only, so a program a repository ships is never found through an empty or
  relative entry.

- **Your roles on one line** (task-076, US-S-23 S-23.4, S-23.5; REQ-PERF-11; spec-003 §5): on
  *Today*, *Your roles* is one line of role tags, each with its count (*approver · 2*): pressing a
  tag switches the role view and moves the focus to *Requires you*, the tag of the current view is
  marked *current view*. The v0.2 items and *N more* under each role are gone, and so are `items`
  and `more` from the `summary` of `GET /api/p/:pid/today` (`{ role, count }` only).

### Fixed

- **A link clicked while the documentation view checks its links opens** (bug-043; task-078): a
  link check answering while a link is clicked no longer replaces the link the click lands on (seen
  on WebKit as an external link whose new tab never opened); only the links whose mark changes are
  updated. The same holds in the Directives view and an element's document. The defect shipped in
  v0.1.0 and v0.2.0.
- **The address value on the element page is isolated from the text around it** (task-078; task-077
  security review F-5): an address holding right-to-left or other directional characters can no
  longer reorder the text next to it in the element page's top line or its *Not found* heading, as
  on the side panel.
- **The focus stays on the element after a gate decision** (bug-046, shipped in v0.2.0; task-077):
  when the console's refresh shows the new state before the decision's reply arrives, the element's
  heading takes the keyboard focus at once instead of leaving it on the page body until the reply —
  on the element page and on the side panel.
- **The identity is the author WingFoil authorises** (bug-029): the console reads who you are as
  the WingFoil CLI does — `GIT_AUTHOR_EMAIL` of its environment, else `author.email`, else
  `user.email` — so a console started with another author identity no longer offers *Approve* or
  *Reject* that the CLI then refuses; the header names that identity.
- **A large frontmatter no longer blocks the console** (bug-032): an element whose frontmatter
  holds many keys is parsed in time linear in its size (1 MiB of keys took about 99 s, now about
  2 s), a duplicate key still refused with its line; the reference index refuses a frontmatter
  above 64 KiB as unreadable.
- **An element whose id is longer than 100 characters can be opened and decided** (bug-019,
  task-057): the server refused a path parameter over 100 characters, so such an element was
  listed but its panel showed *not found* and its gate could not be decided. A path parameter of
  up to 255 UTF-16 code units now works on every route — every id WingFoil writes, at most 252
  characters — and a longer one answers *not found* on every route.
- **The element history and the Memory events read WingFoil 0.3's operations** (bug-026,
  task-048): on a project on WingFoil 0.3.x the element panel's history failed for every element
  with a `finalize`, `park`, `amend`, `start`, `sync` or `assign` commit — every phase plan closed
  by hand among them. The history now shows each with a line of its own ("closed by", "parked by",
  "amended by", "started by", "moved with a linked element by", "assigned to a release by"); the
  bell's *Updates* list them too, except an `assign`, which changes no state; the time in the
  current state and who must act follow a park, a start, a sync or a closing, never an amend.
- **A directive overriding a built-in one is listed once** (bug-025, task-047): when a project's
  custom directive has the id of a built-in one, the Directives view and the element panel's
  *Directives* section listed both files — extra rows, the bound roles repeated, the order wrong
  after switching "only mine / all". They now list one row per directive, the one WingFoil uses
  (the custom file), and show WingFoil's warning naming both files.
- **A project folder replaced by a symbolic link is no longer read through** (bug-033, task-068):
  when a folder of a project — `.wingfoil` or a Memory folder — was replaced by a link to a folder
  elsewhere, the check of the repository state hashed the files behind the link, so an edit
  outside the project could refresh open pages. Such a folder is now marked by itself, and no
  file behind it is read. The defect shipped in v0.2.0 (it dates from v0.1.0).
- **Commit texts are shown as safe text** (bug-027, task-056): the element panel's history (each
  entry's subject, reason, author and approver), the bell's *Updates* and the rejection shown in
  Today, the Memory list and the element panel passed a commit's text on as written, so a bidi
  override, a control character, a very long line or an absolute local folder in a commit message
  reached the screen — and so did the reject's reason among the element panel's fields. They now
  go through the same rule as every other tool message: control,
  bidi and invisible characters shown as visible escapes (`\u202e`), the project's, the
  repository's, the WingFoil package's and the home folders shown as `<project>`, `<repository>`,
  `<wingfoil>` and `~`, at most 4 000 characters. Who must act is still found by the author's
  email. The defect shipped in v0.1.0 and v0.2.0.

- **One Memory file that is not an element no longer hides the project** (bug-024, task-070): on
  WingFoil 0.2.2, a Markdown file without frontmatter under a Memory folder (or one whose
  frontmatter lacks the id, title, type or status) was returned among the elements, and the
  console refused the whole list — the Memory list, the element panel, Today and the bell showed
  no element (*Unexpected output of memory search*). The console now lists the valid elements and
  names each such file in the Memory list's notice (`memory search left out docs/…/notes.md: not a
  Memory element (id, title, type, status missing or not text)`), archived elements included.
  WingFoil 0.3.1 leaves such a file out by itself, without a word (`wingfoil-cli` W-47). The
  defect shipped in v0.1.0 and v0.2.0.
- **Every name the repository supplies is shown as safe text** (bug-035, task-072): the project's
  name (the header, the project switcher, the page title, *Already in the list*) and its remote,
  the DNA's texts (the project, modules, technologies, methodologies, role descriptions, agents,
  paths), the members' names and emails (the header, Team, Today, the element panel's footer), your
  own git email, the directives' names and titles (the list, the page's heading and title), the
  workflow descriptions, the states an element's history names, the documentation's file names
  and paths (the index, a document's toolbar and page title) and a file named in an error passed on
  a bidi override or a control character as written. They now show it as a visible escape
  (`\u202e`), as the titles do; the links of the documentation still open the file as named. Ids,
  types, states, roles and tags are still shown as WingFoil returns them (bug-041). The defect
  shipped in v0.1.0 and v0.2.0.
- **An edit undone before the console looked again is no longer shown** (bug-034, task-075): a file
  edited, read by a page and put back before the console's next look at the repository gave the
  same repository state again, and the console kept serving what it had read from the edited file
  (an element, `ui.yaml`, `memory.yaml`, a directive) until the next change. Each read is now tied
  to what the console's check saw: a read of other content, or a `wingfoil` read that finished after
  a file event, answers once, then the console checks again and the page refetches. The defect
  shipped in v0.1.0 and v0.2.0.
- **The console and WingFoil agree on which frontmatters have a duplicate key** (bug-037, task-075):
  keys that are one key for WingFoil's YAML loader — `1` and `"1"`, `true` and `"true"`, `~` and
  `"null"`, two spellings of one date, an alias repeating a key, a repeated complex key — were read
  as two by the console, which showed as an element a file every `wingfoil` command leaves out
  (`duplicated mapping key`); and `2026-01-01` with `"2026-01-01"`, two keys for WingFoil, was
  refused. Keys are now compared as WingFoil stores them (also in `.wingfoil/memory.yaml`). A key
  with a tag the console does not emulate (`!!binary`, `!!set`, a local tag) or a nested list is
  refused. The defect shipped in v0.1.0 and v0.2.0.

- **A build asset whose name is too long answers 404** (bug-031, task-063; spec-004 §5): a path
  the file system refuses as too long answered 403 `invalid-request`; it is now missing — 404
  `not-found` under `/assets/`, the application for any other path — and every client error gets
  a code that matches its status (`forbidden`, `payload-too-large`, `unsupported-media-type`, …)
  instead of `invalid-request`.

### Security

- **Runtime dependencies updated to their fixed versions** (bug-050, task-083): `dompurify` 3.4.18,
  `markdown-it` 15.0.3, `fastify` 5.12.8 and `@fastify/static` 10.1.11 (now the minimum of their
  ranges), with `fast-uri`, `glob`, `minimatch` and `seroval` in the lockfile; `npm audit
  --omit=dev` reports 0 vulnerabilities. Among them, `markdown-it`'s advisory GHSA-gfr2-rv44-r23c
  (quadratic rendering of a multi-line link reference definition) applies to the default options
  the console renders Markdown with, so a Markdown file of the observed repository could slow a
  page down.
- **An empty key no longer makes an element of a file WingFoil leaves out** (bug-040, task-075): a
  frontmatter with a line `: value` (a key with nothing before the colon) was read by the console,
  while every `wingfoil` command leaves the file out. Such a key is now refused as WingFoil refuses
  it; an empty key WingFoil accepts (written `? ` alone, with a tag or an anchor, or inside `{…}`)
  is still read. The defect shipped in v0.1.0 and v0.2.0.
- **A file with many YAML aliases no longer blocks the console** (bug-042, task-075): reading a
  Memory file or `.wingfoil/memory.yaml` holding thousands of aliases (`*name`) took time growing
  with the square of their number — minutes for a large file — while every other request waited.
  Such a file is now refused as unreadable at once (`too many aliases to resolve`); a file with the
  aliases a project writes by hand is read as before. The defect shipped in v0.1.0 and v0.2.0.
- **The token fragment is removed on this origin only** (task-063 AC-8): the page builds the
  address it keeps after removing `#token=…` from its whole URL, so a path starting with `//` can
  no longer make that step fail and leave the token in the address bar (unreachable today: the
  console refuses such a path).
- **Repository text escaped in the API** (task-056, RP3-18 K1; spec-004 §5): an element's title in
  the Memory list, the element panel and Today comes back with control, bidi and invisible
  characters as visible escapes, as the `ui.yaml` strings of the configuration do (task-068), so a
  title cannot reorder or hide what the page shows; a backslash in a title is shown doubled
  (`Fix \\n handling`), so that every escape on the page is one the console wrote. Ids, types and
  states stay as WingFoil returns them (they are what a page sends back), and a document — an
  element's or a directive's body and fields (but the reject's reason, a commit text), a file — is
  shown as written. The other names the repository supplies follow the same rule (bug-035,
  *Fixed*).

### Known limitations

- **A partial clone** (blobless or otherwise filtered) cannot be read in full: the console's reads
  never fetch a missing object, so the Memory events read fails (*Today* answers an internal error,
  the Memory list and the element panel show their events error — from the code, not probed), and
  the console's fetch and Update do not backfill the history. Outside the console, run `git fetch
  --refetch --no-filter <remote>` (a plain `git fetch --refetch` applies the filter again), then `git
  config --unset remote.<remote>.partialclonefilter` so that later fetches stay full (checked by
  hand, git 2.43); or use a full clone (spec-010 §6).
- **WingFoil 0.2.2 and a frontmatter that is not valid YAML** (bug-036, task-070): on a project on
  WingFoil 0.2.2, one Memory file whose frontmatter does not parse (`id: [unclosed`) makes WingFoil's
  `memory search` fail with no list and without naming the file, so the Memory list, the element
  panel, Today and the notification bell answer an internal error. The console has no list to
  show. Find the file by running `wingfoil memory search` in the project (WingFoil prints the YAML
  error and the lines around it), fix its frontmatter, or move the project to WingFoil 0.3.1,
  which lists the other elements and names the file (`W_MEMORY_UNREADABLE`), shown in the Memory
  list's notice.
- **The state limit is the console's estimate** (task-073, design Q2 (a)): it counts what your copy
  lists, WingFoil counts at the last commit and on every branch that moved an element. An element
  another branch moved into the state, or another element's `status:` edited by hand and not
  committed, can make the console offer a move WingFoil refuses (shown as a toast) or, for an
  uncommitted edit into the state, disable one WingFoil would accept (design probes P3, P4, P6, P7).
- **A document of many quotes, each followed by a lazy line, renders in quadratic time**
  (bug-047): such a Markdown body can freeze the Documentation view, the Directives view or an
  element's document while it renders (markdown-it 15's own cost, 15.0.3 included; planned for v0.4).
- **Ids, types, states, roles and tags are shown as written** (bug-041): a control or bidi
  character in a hand-committed `status:`, a type or state name of `.wingfoil/memory.yaml` or a tag
  reaches the page raw, while every display-only text is escaped (planned for v0.4).
- **A zero width joiner between two letters of a name is shown as an escape** (bug-045): U+200C and
  U+200D, as Persian and several Indic scripts write them, show as `\u200c` and `\u200d` in member
  names and the other escaped repository texts (planned for v0.4).
- **The bell's *Updates* after a grouped commit** (bug-048): one commit that moves several Memory
  elements gives events with the same commit, which the list keys its rows by, so a re-read can
  show a duplicated or a missing row (planned for v0.4).
- **The page scrolls sideways at a phone width** (bug-044): at 400 px the user name of the project
  header ends about 38 px past the edge (planned for v0.4).
- **A figure's explanation cannot be hovered** (task-067 review F-4): the completion explanation of
  Today and Traceability and the tooltip of a linked element's chip close when the pointer moves
  onto them (WCAG 1.4.13); by keyboard focus they stay until Escape or blur.
- **No Content Security Policy** (bug-039): the console's pages and API answers carry no
  `Content-Security-Policy` header, a second line of defence the browser does not apply should
  repository text ever reach a page as markup (planned for v0.4).

## [0.2.0] - 2026-10-20

**Unblock.** Decide gates and submit work from *Today*, keep the copy in sync with its remote.
Supports WingFoil **0.2.2 to 0.2.x** (contract-tested: 0.2.2), as v0.1. The first version on npm:
`npx wingfoil-ui` ([README](README.md#from-npm)); published by hand by the approver from the tag
run's smoked tarball, without a provenance statement (`docs/publishing.md`, checklist step 4).

### Added

- **Today** (US-T-01…US-T-06, US-T-11): the greeting with what requires you in your role view;
  *Requires you* — type, title, reason (time in the state, your rejected work first with the
  reason, *Action required* for an undeclared state), state and one action opening the element
  panel; *Waiting on others* with who must act (a member, the members of a role, or the workflow
  engine). Live-refreshed; read-only for a user not in the team, with *How to join*.
- **Notification bell and all-roles summary** (US-S-21, US-S-23, US-T-07): a bell in the header of
  every project view counts what requires you in your role view and opens *To unblock* (the
  Requires you items) and *Updates* (the last 10 Memory events); Today shows, to a member holding
  several roles, one line per role with its count and first three items, a switch to that role
  view; the explicit *Nothing requires you* state, also after the last action.
- **Gate footer** (US-G-04…US-G-07, US-G-09, US-S-24): the element panel decides a gate — every
  outcome side by side (*Approve → …*, each *Reject → …*), a reason required for every outcome and
  pre-filled for an approval, two clicks from Today; an informational footer for a member without
  the gate's role, a read-only line for a user not in the team, and the *Waiting for the workflow
  engine* and *Final state* notes where no action is possible.
- **Submit and action feedback** (US-G-10, US-G-11, US-G-13, US-G-14, US-X-07, REQ-PERF-02): the
  element panel submits a draft or rejected work with *Submit → <state>*; gate and submit actions
  are disabled, with the reason as their description, while the element has local changes; every
  decision or submit ends with a toast — the result and the `wf(…)` commit with its short hash,
  *pushed* when auto-push pushed it or why it was not pushed — and a refusal with a red toast
  carrying WingFoil's own message, or *This element changed since you opened it* when it moved
  meanwhile; toasts are announced to screen readers (refusals assertively). The commits of these
  actions are recorded in the action log of the local state (hash and time only, at most *Entries
  kept* of them).
- **How to join** (US-C-08, US-C-09): for a user not in the team, the *not in team* badge and the
  header notice open a panel naming the project's tech leads (or saying none, or no member, is
  declared) with the exact `wingfoil dna add team.members …` command for the user's git email and
  a *Copy command* button.
- **Git status in the sidebar** (US-Y-01…US-Y-04, US-S-11): the bottom of the project sidebar
  shows the branch and short hash (or a detached HEAD), the local changes and, when the repository
  has a remote, *In sync with git* or the commits ahead and behind, *Fetch* with *Cancel*, and a
  failed fetch with the time of the last successful one and git's message; without a remote no
  sync control is shown. A governed action on a detached HEAD reads *Blocked: no branch checked
  out*.
- **Update and Push from the sidebar** (US-Y-05…US-Y-08, US-G-12): *Update* while the copy is
  behind (`git pull --ff-only`, never a merge, rebase or stash; refusals name the command to run in
  a terminal), "N commits to push" and *Push* (with *Cancel*) while it is only ahead, whatever
  *Auto-push* says; one transport at a time; a rejected push is a red toast with git's message
  (local folders and URL credentials redacted); governed actions blocked while behind end with an
  *Update* link; *Update* and *Push* read-only for a user who is not one member of the team. The
  update only fast-forwards whatever the configuration says (`branch.<b>.mergeOptions`,
  `pull.twohead`, `--squash` do not apply) and neither it nor *Fetch* prunes a local tag or branch;
  a remote whose fetch refspecs write outside `refs/remotes/`, or that has none, is refused by both
  (*Not fetched or updated: this remote has no fetch refspec, or one writes outside refs/remotes/…*;
  bug-014, found before release).
- **Automatic sync with the remote** (US-Y-02, US-Y-05, US-Y-07, REQ-PERF-07): the console fetches
  every opened project's remote every 60 s (on by default), can fast-forward a copy that is behind
  right after (*Auto-update*, off by default) and push the branch after each decision made in the
  console (*Auto-push*, off by default; the push is the branch's, the user's own unpushed commits
  included). The automatic fetch and update start no repository hook, no fsmonitor and no askpass
  program, and do not run at all when the repository's configuration includes another file; an
  automatic fetch or an auto-push is stopped after 60 s; stopping the console lets a running
  automatic update finish. Declared risk: *Auto-update* does on a timer what `git pull` does —
  incoming commits can run commands your own git configuration points at (filters,
  `core.sshCommand`, credential helpers, aliases) when they read project files; it is off by
  default.
- **UI settings and the theme setting** (US-C-07, X-08.3): *Configuration › UI settings*, pinned at
  the bottom of the sidebar, shows and changes Auto-fetch and its interval, Auto-update (with its
  declared risk next to it), Auto-push, Theme (*System*, *Light*, *Dark* — overrides the system
  preference), Confirm agent launch (takes effect from WingFoil 0.3) and the number of action-log
  entries kept. Settings are kept on this computer for every project, never committed, and apply
  without a restart; other tabs follow.
- **npm publish pipeline** (maintainers; dl-004, RP-54): `.github/workflows/publish.yml` runs for
  a pushed `vX.Y.Z` tag — the repository gates, a staging smoke on a local registry
  (`npm run test:publish-smoke`), then `npm stage publish` through an npm trusted publisher after
  the approver's deployment approval; a version goes live only when the approver approves it on
  npm with 2FA. The registry-side setup is the approver's checklist in `docs/publishing.md`. A
  name with no version cannot have a trusted publisher yet, so `0.2.0` itself was published by hand
  (checklist step 4); later versions go through the pipeline.

### Changed

- **A project opens on Today** (US-T-01): `/p/<id>` lands on Today, the first sidebar entry;
  v0.1 opened the Memory list.
- **Supported browsers verified on three engines** (REQ-INT-08): the end-to-end suite runs on
  Chromium, Firefox and WebKit (Chrome, Edge, Firefox, Safari); v0.1 ran it on Chromium only.
- **The package is publishable** (task-029): the root `package.json` is no longer `private` (the
  workspaces stay private) and names the repository; a plain `npm publish` from a checkout stops
  with a pointer to the publish pipeline (`--ignore-scripts` skips that guard: the control is the
  registry setup in `docs/publishing.md`). The tarball's files are unchanged.

### Fixed

- **A console URL pasted into an open tab is read without a reload** (bug-016): the page reads the
  new `#token=…`, exchanges it and shows the console as a new tab does; a page whose session is
  still valid ignores a token it did not need.
- **No temporary folder left by a killed console** (bug-008): a clone no longer creates the empty
  hooks folder `wfui-no-hooks-*` in the system temporary directory; git runs with its hooks path
  on a regular file of the console's own installation, so no hook runs and nothing is left behind
  when the console is killed (`kill -9`).
- **The focus comes back to the Today control that opened the element panel** (bug-018): a panel
  opened from a *Requires you* action or title, a *Waiting on others* row or an item of the roles
  summary, and closed with the gate footer's *Cancel*, with Escape or with its *Close* gives the
  focus back to that control, as the Memory list does for its row; to the main region only when it
  is no longer listed (e.g. the gate was decided).

### Security

- **Governed changes only through WingFoil** (task-032): submit, approve and reject run the
  project's own `wingfoil memory submit`, `approve` or `reject`, one at a time per repository,
  after checking that the element is still in the state the page showed and has no local changes
  (a residual window is listed under Known limitations); only the action's own `wf(…)` commit is
  reported and logged (a concurrent commit is not); auto-push, when on, pushes the branch (see
  *Automatic sync* above).
- **Git transports** (task-033, task-034): fetch, update and push, like a clone (bug-013 below),
  allow only the `https`, `http`, `ssh`, `git` and `file` transports; they never prompt in a
  terminal (an askpass program the user configured may still open its dialog, except in the
  automatic fetch and update), run ssh in batch mode unless an ssh command is configured, keep only
  the absolute `PATH` entries and turn off git's automatic maintenance; a local remote of another
  user is refused (as a clone source, bug-010 below); git's messages lose the URL credentials and
  the local folders the console knows (`<project>`, `<repository>`, `<remote>`, `~`). Unattended
  runs: see *Automatic sync* above.
- **A clone runs no `ext::` command, whatever the environment** (bug-013): with
  `GIT_ALLOW_PROTOCOL` set in the environment the console was started from, git allowed the
  transports it names (`ext::` runs a command) despite the console's own protocol settings; every
  clone now sets it to `https`, `http`, `ssh`, `git` and `file`.
- **A local repository of another user is not cloned** (bug-010): a `file://` URL or a path whose
  repository folder belongs to another user of the computer is refused (*The repository of this
  remote is a folder of another user…*): cloning such a repository can run that user's code in your
  git. The user guide states what may run during a clone (your own git tools: filter drivers such
  as git-lfs, your ssh command, credential helpers) and the README a minimum git version.
- **No absolute folder of the machine in WingFoil's refusals** (bug-012): the message of a refused
  WingFoil command shows the project's folder as `<project>` (the repository's as `<repository>`,
  the home folder as `~`); a project without a CLI no longer sends its folder with the install
  command.
- **Tool messages are shown safely** (bug-017): a message of git or WingFoil shown by the console
  (a refused push, update, fetch, add or clone, a refused action) has its control characters, its
  invisible format characters (those reversing text direction, zero-width ones) and line separators
  written as visible escapes (`\x1b`, `\u202e`) and a backslash as `\\`; it is shown left to right
  in the order it was printed, and a very long one keeps its beginning and its end, where git's
  own reason is (a hook printing megabytes is bounded before anything else). The CLI's warnings
  and the file names a refused update quotes follow the same rule.

### Known limitations

- An element whose id is longer than 100 characters is listed but cannot be opened or decided
  from the console (404; bug-019, to be fixed in v0.3).
- *Auto-update* (off by default) is a declared risk: on a timer it does what `git pull` does, so
  incoming commits can run commands the user's own git configuration points at.
- *Push* and Auto-push go to the upstream's remote only, never to a `pushRemote`; a cancelled
  Fetch or Push is not recorded in the git status.
- A mouse click into the untouched default reason places the caret instead of selecting it.
- Messages of git and WingFoil: absolute paths outside the known folders, and scheme-less
  credentials not after a space, quote or bracket, are shown as printed; names and reasons read
  from commits and Memory files (event authors, rejection reasons) are not escaped like them.
- While the operating system reports no network, the page holds its requests to the console.
- Between the console's check and the WingFoil process an edit by another program is not caught
  (WingFoil's approve and reject refuse one `git status` shows; submit commits it); a concurrent
  commit from another console or a terminal makes one of the two fail on git's `index.lock`.
- Two projects of one repository keep their own fetch status: a manual Fetch in one does not move
  the other's *last fetched* time.
- The refusal of another user's local repository is POSIX only and has residual cases (a parent
  folder another user can write, a linked worktree's `commondir`, `~user` from `/etc/passwd`).
- Still from v0.1: the two clone-URL edge cases, a killed clone leaving its folder, the paths typed
  in *Add project* echoed as typed in its refusals, the role-view refusal, Windows tested only with
  simulated platforms, no limit on event streams, the history re-read in full after each commit,
  React Aria's "Dismiss" outside the catalogue.

Details: [user guide — Known limitations](docs/user-guide.md#known-limitations).

## [0.1.0] - 2026-10-11

**Read-only console.** Open any WingFoil project and read it safely. Supports WingFoil **0.2.2 to
0.2.x** (contract-tested: 0.2.2). Run from a checkout: `npm ci && npm run build && node
bin/wingfoil-ui.cjs` ([README](README.md#install-and-run)), or `npm pack` it and install the tarball
([README](README.md#install-from-a-package)); not published on npm.

### Added

- **Launcher** `wingfoil-ui` with `--port`, `--no-open`, `--version`, `--help`: refuses Node.js
  below 22.12, prints the console URL with a per-start session token, opens the default browser
  (or prints the URL to open), stops cleanly on Ctrl-C / `SIGTERM` / `SIGHUP` with documented exit
  statuses ([CLI reference](docs/cli-reference.md)). (S1)
- **Local server and CLI adapter:** runs each project's own `wingfoil` (pinned in its
  `node_modules`, else on the `PATH`) with JSON output and a 30 s timeout, reads git, serves the
  browser application and an HTTP API with one event stream per page. (S1)
- **Project list:** add a local folder or clone a remote repository into a new folder (default
  `~/projects/<repo>`, cancellable); the same folder or remote cannot be added twice; project
  switcher keeping the current view; remove a project without touching its files; unavailable
  projects (folder missing, no `.wingfoil/`, CLI missing) marked with the reason and the install
  command; the list persists outside every repository and is shared by consoles running at once.
  (S2)
- **WingFoil version and capabilities:** the project's CLI version against the supported range;
  outside the range, or with an unreadable version, the project opens read-only with the range in
  the reason; capabilities a version lacks are listed with their minimum version. (S3)
- **Identity and role views:** the user from `git config user.email` matched to the DNA team
  (letter case ignored); read-only notices for "not in team", "no identity", an ambiguous email and
  an unreadable DNA; a *Role view* select for members with several roles, remembered per project.
  (S4)
- **Live refresh and snapshot:** the project as the CLI reads it, cached per repository state
  (HEAD and working-tree status); *local changes* markers for uncommitted elements; open views
  update by themselves when the repository or the git email changes. (S8)
- **Action descriptor** computed for every element from `memory.yaml` and the CLI version (state
  buckets, tones, pending gates); no action is offered in this release. (S9)
- **Memory list:** type filters with counts, state buckets across types or a type's own states,
  unknown types and states shown under their own names, filters kept in the URL. (M1)
- **Element panel** (non-modal, read-only, addressable by URL): state machine chips, rejection
  banner, summary, references with missing required fields flagged, applicable directives, history
  with commits. (G1)
- **DNA view** (R1), **Directives view** with "only mine / all" and rendered bodies (R2), **Team
  view** with roles, pending gates and agents that never approve (R3).
- **Documentation:** index of the DNA's `paths.docs` without Memory and plan files; Markdown
  rendered inside the UI; links between documents and to Memory files stay in the UI, broken or
  outside links marked, external links in a new tab, images not loaded. (R4)
- **Accessibility:** keyboard access to every screen, skip link, visible focus, polite
  announcements, tab titles naming project and view; axe scans with no serious or critical
  violation on every screen in both themes. (X1)
- **Externalised strings:** every UI and launcher string from an English message catalogue,
  except one screen-reader-only library string (React Aria's "Dismiss"); the web catalogue is
  checked by `npm run lint`. (X2)
- **Light and dark themes** following the system preference, AA contrast in both. (X3)
- `README` section *Supported WingFoil versions* with the support matrix and capability table.

### Security

- Listens on the loopback addresses (`127.0.0.1`, `::1`) only. (X4)
- Per-start session token in the URL fragment, exchanged for an `HttpOnly`, `SameSite=Strict`
  cookie; every API request and the event stream need it; token and session id never logged or
  stored. (X4)
- `Host` and `Origin` checks on every request, `Sec-Fetch-Site` on every API request (cross-site
  requests, DNS rebinding). (X4)
- Opaque project ids in URLs; file reads confined to the project's repository. (X4)
- `wingfoil` and `git` run without a shell; inherited `GIT_*` variables that redirect git are
  dropped (bug-002); a confined read no longer blocks or exhausts memory when the file is swapped
  after the check (bug-003).
- Clones: only the `https`, `http`, `ssh`, `git` and `file` transports; no hook and no CLI of the
  cloned repository runs; git never prompts. Clone URLs carrying credentials are refused before
  anything runs, so no password lands in the clone's `.git/config` or on a command line
  (bug-006; except the unknown-scheme case under Known limitations).
- The local state holds no token, credential or project content; remote URLs are stored without
  user info.

### Known limitations

- An scp-like clone address with an `@` in its path (after the host's `:`) and no `/`, e.g.
  `git@host:repo@v2.git`, is refused as if it held credentials; a URL with an unknown scheme and
  credentials reaches `git clone`, which refuses the transport (nothing connects or is stored).
- A clone interrupted by killing the console leaves its folder behind.
- If a *Role view* change is refused and the following header re-read never completes, the
  refusal is not shown and the select stays disabled; reload the page.
- Windows behaviour (browser opener, CLI discovery, child-process stop) is tested only with
  simulated platforms.
- End-to-end tests run on Chromium only.
- No limit on the number of open event streams.
- Memory history is re-read by walking the whole git log after each new commit (not incremental).
- One screen-reader-only library string (React Aria's "Dismiss", in popovers) is outside the
  message catalogue.
- A console killed by a signal it does not handle (e.g. `kill -9`) after a clone leaves an empty
  temporary folder `wfui-no-hooks-*` in the system temporary directory (bug-008, fix planned for
  v0.2).

Details: [user guide — Known limitations](docs/user-guide.md#known-limitations).

[Unreleased]: https://github.com/wingfoil/wingfoil-ui/compare/v0.3.2...HEAD
[0.3.2]: https://github.com/wingfoil/wingfoil-ui/releases/tag/v0.3.2
[0.3.1]: https://github.com/wingfoil/wingfoil-ui/releases/tag/v0.3.1
[0.3.0]: https://github.com/wingfoil/wingfoil-ui/releases/tag/v0.3.0
[0.2.0]: https://github.com/wingfoil/wingfoil-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/wingfoil/wingfoil-ui/releases/tag/v0.1.0
