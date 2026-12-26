# Tests

**Version:** 0.119 · **Date:** 2026-12-25 (0.119: the navigation retry on net::ERR_NETWORK_CHANGED in the timing suite, the one setup-navigation boundary over every navigation of `performance.spec.ts` — task-124, bug-067; 0.118: the alias-bound child run helper and its test — task-123; 0.117: the machine-free qualification of the shapes' timing bound — task-122 review; 0.116: the shapes' strict switch named `WFUI_STRICT_REFRESH` — task-122 review; 0.115: the shapes spec runs first and alone in `test:timing`, `playwright.timing-shapes.config.ts` — task-122 / bug-066; 0.1: workspace tooling and e2e harness — task-001; 0.2: `test/launcher/`, `test/server/` — task-002; 0.3: `test/contracts/`, local state isolation, secret scan — task-007; 0.4: `local-security` suite — task-003; 0.5: process runner fake, hand-made CLI packages, stub after global options — task-004; 0.6: CLI contract tests, captured samples, `test:contract` — task-005; 0.7: action descriptor tests, REQ-ARC-05 lint rule — task-011; 0.8: matrix builds of `cliBuildFor`, capability table and README checks — task-006; 0.9: identity tests, bin with a seeded state — task-009; 0.10: timing suite `test:timing`, `TempWorkspace`, snapshot audits and stand-ins — task-010 / bug-001; 0.11: project-list route tests, a dumb-HTTP git remote — task-008; 0.12: read routes, the read console replacing the stand-ins, spec-002 §3 event parse, confinement — task-012; 0.13: `test/web/` component tests, the shared e2e support of Wave 3, the shell e2e — task-013; 0.14: `test/web/element/` and the element panel e2e `element-panel.spec.ts` — task-018; 0.15: `test/web/docs/` and the documentation e2e `documentation.spec.ts` — task-020; 0.16: `test/web/memory/` and the Memory list e2e `memory-list.spec.ts` — task-017; 0.17: `test/web/dna/`, `directives/`, `team/`, the e2e `dna`, `directives`, `team` specs and G-02 in `element-panel.spec.ts`; load-independent waits, prebuilt fixtures and the console reaper of the e2e support, `test/harness/load.ts` — task-019 / bug-004; 0.18: the Playwright part of `test:timing` (strict live refresh) — task-019, W3-47; 0.19: `wingfoil-feedback.test.ts`, the WingFoil feedback inbox and the `wingfoil-cli` *Note* column — task-023; 0.20: the project switcher e2e `projects.spec.ts`, `stateDir` of the e2e console, `test/web/shell/project-switcher`, `switch-target`, `test/web/api/projects` — task-015; 0.21: the Add project e2e `add-project.spec.ts`, `support/switcher.ts`, `support/git-http.ts`, `test/web/shell/add-project`, `add-project-fields`, `working-directory` — task-014; 0.22: the project header e2e `project-header.spec.ts`, `test/web/project/`, `test/web/api/role-view` — task-016; 0.23: the e2e-smoke `accessibility` spec `accessibility.spec.ts`, `performance.spec.ts` (`@perf`, TT-PERF-04) and the large fixture `test/harness/fixtures/large.ts`, `support/screens.ts`, `strings.ts`, `perf.ts`, `focusRing`/`tabUntil`, `test/web/shell/page-title` — task-021; 0.24: the packaging guard `test/package/`, the launch smoke `test/smoke/` and `test:smoke`, the `scrum` fixture and `scrum.spec.ts`, `test/harness/repo-state.ts` and `no-commit.spec.ts`; the Vitest global setup builds `web/dist` too — task-025 / bug-007; 0.25: *Temporary folders* (the run's temporary root `harness/temp-root.ts`, the clone hooks path, `launcher/clone-hooks.test.ts`), fresh-read preconditions, `test:smoke` as a wave gate — task-026 / bug-008; 0.26: the public-text check `test/docs/public-text.test.ts` — task-028; 0.27: the e2e suite on Chromium, Firefox and WebKit, `test:e2e:chromium`, *Browsers*, `support/clipboard.ts` — task-027 / bug-009; 0.28: the UI settings tests `server/state/settings`, `server/http/settings` (with its process audit), `launcher/settings`, `contracts/api-settings-schema` — task-030; 0.29: `test/server/http/today-routes.test.ts`, `test/server/descriptor/today.test.ts`, the Today process audit — task-031; 0.30: the How to join e2e `how-to-join.spec.ts`, a third `SCREENS` project (Riley), the X-09.1 rule for a CLI command shown as data, `test/web/project/join`, `how-to-join` — task-035; 0.31: the governed-write suites, `test/server/writes/`, `test/scripts/` — task-032; 0.32: the Today e2e `today.spec.ts` (with TT-PERF-09), TT-PERF-01 in `performance.spec.ts`, two `SCREENS` entries, `test/web/today/`; X-06.4 and X-09.1 one test per screen — task-036 / bug-011; 0.33: the git-route suites `server/http/git-routes`, `repository-status` and their console `git-console.ts`, `server/git/` copy, transport, redaction and local-remote tests, the transport characterization, `launcher/git-routes` — task-033 / bug-010, bug-012, bug-013; 0.34: the gate footer e2e `gate-footer.spec.ts`, `lastCommitSubject` in `support/events.ts`, three `SCREENS` entries, the X-09.1 rule for the References field names (D37-13), `test/web/element/footer`, `gate-footer`, `test/web/api/writes` — task-037; 0.35: the auto-sync suites `server/sync/` (scheduler, automatic fetch and update), `server/http/auto-push`, `launcher/auto-sync`, TT-PERF-07 in `timing/auto-sync.timing.test.ts`, the bug-014 and D34 characterization rows, `autoPush` of `git-console.ts`, the runner's drain after exit (`server/process/runner.test.ts`) — task-034 / bug-014; 0.36: the notification bell e2e `notification-bell.spec.ts` (S-21.x, S-23.x, T-07.x), the *notification panel* `SCREENS` entry, `test/web/shell/notification-bell`, `notifications`, `test/web/today/summary`; the X-09.1 recorder of bug-015 — task-042; 0.37: `submit-footer.spec.ts`, the toasts unit suites, `ConsoleOptions.settings`, `support/remote.ts`, TT-PERF-02 in the perf run — task-038; 0.38: the git status e2e `git-status.spec.ts` (Y-01.x … Y-04.x, S-11.x, Cancel; Y-02.1 and Y-04.2 `@live-refresh`), `settings` of the e2e console, `support/remote.ts` `remoteCommit`/`setRemoteUrl`, a fourth `SCREENS` project and the *git status — fetch failed* entry, the X-09.1 time-only rendering, `test/web/repository/`, `test/web/api/git` — task-039; 0.39: the UI settings e2e `ui-settings.spec.ts` (C-07.1 … C-07.3, X-08.3), `ConsoleOptions.settings`, the *configuration — UI settings* `SCREENS` entry, C-07.3 in `timing/ui-settings.timing.test.ts`, `test/web/settings/`, `test/web/api/settings` — task-041; 0.40: *Publish smoke* (`test:publish-smoke`, `smoke/staging.publish.test.ts`, `smoke/registry.ts`, `smoke/registry-cleanup.ts`), `smoke/support.ts`, the publish-workflow invariants `package/publish-workflow.test.ts`, `scripts/check-release-tag`, `scripts/publish-guard`, the root package no longer private — task-029, review round 1; 0.41: the Update and Push e2e `update-push.spec.ts` (Y-05.x … Y-08.x, G-12.x, Push's Cancel; Y-05.2 `@live-refresh`), G-13.2's sidebar step, bug-016 in `shell.spec.ts`, `support/remote.ts` `fetchCopy`/`remoteHook`, a fifth `SCREENS` project and its entry, `test/web/repository/update-push`, `session` `watchFragmentToken` — task-040 / bug-016; 0.42: the commit-provenance e2e `commit-provenance.spec.ts` and its checker `harness/commit-provenance.ts`, G-04.1 with auto-push, X-06.2 Reject by keyboard, G-12.1 Submit while behind — task-043; 0.43: X-06.2 Cancel by keyboard, the bug-018 tests of `gate-footer.spec.ts` and `test/web/today/today.test.tsx`, the tracked-path rule of `harness/commit-provenance.ts` — task-043 AC-7, review round 1; 0.44: the summary item as the opener in `test/web/today/summary.test.tsx` — task-043 review round 2; 0.45: the harness git identity (`HARNESS_GIT_NAME`, `user.useConfigOnly`), `harness/git-identity.test.ts`, the strict-identity run, the remote-tracking `HEAD` rule of `harness/commit-provenance.ts` — task-044 / bug-020, bug-021; 0.46: `RepoState.symrefs`, the `followRemoteHEAD` emulation in the strict-run recipe — task-044 review round 1; 0.47: the matrix [0.2.2, 0.3.1] on the pin 0.3.1, the per-version `behaviours` of `contracts/support.ts`, the `workflow list` branches of `schemas.test.ts`, the `unknown` fixture's own workflow — task-046; 0.48: the `custom` fixture's governance per version (`customGovernance`, the frozen `harness/fixtures/custom-governance-0.2/`), `STANDARD_PACKS`, `test/governance/workflow-diagnostics.test.ts` and its baseline — governance-alignment-rel-v0.3-plan step 3, GA3-11 R-4; 0.49: the variant `usePrePacksStates` — the adoption's decision 1-A and review round 1; 0.50: the 0.2.2 quirks cite `wingfoil-cli` 1.15 — governance-alignment-rel-v0.3-plan step 4; 0.51: the WingFoil 0.3 operations `addOperations` (`harness/fixtures/operations.ts`), the samples `custom/memory-history-operations/`, the `memory history` entry definitions of `schemas.test.ts`, the e2e `history-operations.spec.ts` — task-048 / bug-026; 0.52: the gates named after the directives `definition-of-done` and `release-conventions`, the procedures folded into them, the diagnostics baseline of one row — task-049; 0.53: the sha-only re-capture rule, `test:timing` at the wave gate and before a release — its review round 1; 0.54: `scripts/coverage-totals`, `test-results`, `changelog-section` and the `release` job's invariants in `package/publish-workflow.test.ts` — task-052; 0.55: one console per test, `lint/one-console-per-test.test.ts`, `binTestMs` — task-053 / bug-023; 0.56: the governance checks `plan-versions`, `bug-releases`, `check-releases` — task-051; 0.57: the agent sessions' identity variables in *Git identity*, the `gitEnv` identity pin of `server/process/git-env.test.ts` — task-050; 0.58: the long-id variant `addLongIdElement` (`harness/fixtures/long-id.ts`), the short-id and resolution suites `server/reads/short-id`, `server/http/element-address`, `contracts/api-element-schema`, fixture content built once in a hook (bug-028) — task-057; 0.59: the `ui.yaml` suites `server/ui-config/`, `server/presets/ui-config`, `server/reads/ui-yaml`, `server/snapshot/ui-config`, `contracts/ui-yaml-schema`, `contracts/ui-config-fixtures`, the variant `usePresetUiConfig` — task-054; 0.60: the console address file suites `launcher/console-address`, `server/state/console-address`, `server/launcher/start-address`, `contracts/console-address-schema` and its launch-smoke checks — task-058; 0.61: the run's state directory `<root>/state/` (`WINGFOIL_UI_STATE_DIR`) — task-058 AC-9 / bug-030; 0.62: the `/config` `ui` suites `server/http/ui-config-route`, `server/ui-config/body`, `contracts/ui-config-api-schema`, the `ui.yaml` mark `server/reads/ui-yaml-mark`, the state key of an ignored `ui.yaml` in `server/snapshot/ui-config`, bug-033 in `server/snapshot/fingerprint`, the `/config` process audit — task-068; 0.63: the hostile-text variant `addHostileText` (`harness/fixtures/hostile.ts`), the commit-text suite `server/http/commit-text`, the AC-1 enumeration and its sweep `server/http/text-sweep`, `web/element/history-text`, `web/today/title-text` — task-056 / bug-027; 0.64: the reference index suites `server/references/` and `server/snapshot/reference-index`, the frontmatter parse `server/reads/frontmatter` — task-055 / bug-032; the author-identity cases of `server/identity/git-email` against the pinned CLI's resolver — bug-029; 0.65: *CI gates* (`.github/workflows/gates.yml`, its scopes and jobs), `package/gates-workflow.test.ts`, `scripts/e2e-own-specs` — task-071; 0.66: the measured run times of *CI gates* — task-071 AC-8; 0.67: the shard ratio of *CI gates* — task-071 review round 1; 0.68: the held-gate Given steps `submitToReleasing`, `addReleaseLine`, `releaseHeldRelease` (`harness/fixtures/held-gates.ts`), `server/descriptor/held-gates`, `server/http/held-gates-routes`, `contracts/api-descriptor-schema`, `contracts/held-gates-contract`, the e2e `held-gates.spec.ts` — task-069; 0.69: the per-match `memory search` and refusal-reason suites `server/cli/memory-search-matches`, `server/cli/refusal-reasons`, `server/http/dropped-matches` (real 0.2.2 and 0.3.1), `contracts/api-cli-refusal-schema`, `web/shell/refusal-reasons`, the refused-submit samples `kanban/memory-submit-refused.stderr.txt` (`capture-samples -t 'refusals'`) — task-070 / bug-024, bug-036; 0.70: the state-limit Given steps `planSprints`, `fillSprints` (`harness/fixtures/state-limit.ts`), `server/descriptor/state-limit`, `server/http/state-limit-routes`, `contracts/state-limit-contract`, the e2e `state-limit.spec.ts` — task-073; 0.71: the preset write suites `server/http/ui-config-preset`, `server/writes/preset`, `server/git/index-write`, `contracts/api-ui-config-preset-schema`, `preset` of `git-console.ts`, the preset commit rule of `harness/commit-provenance.ts` and its e2e test — task-060; 0.72: the Today cards e2e `today-cards.spec.ts`, `addPendingTasks` (`harness/fixtures/pending-tasks.ts`), the *today — card filter open* `SCREENS` entry, `test/web/today/cards` — task-061; 0.73: its X-09.1 and focus tests — its checker; 0.74: the project-state Given steps `addSecondRelease`, `draftRelease`, `setFrontmatterValue` (`harness/fixtures/progress.ts`), `server/project-state/`, `server/http/progress-routes`, `contracts/progress-api-schema`, AC-7 in `performance.spec.ts` — task-059; 0.75: own specs that select no test on an engine pass (`--pass-with-no-tests`) — task-059 AC-12 / bug-038; 0.76: own specs with no test on an engine counted first and named in a line — task-059 review round 1 F-4; 0.77: the own-specs list captured, a failed list fails — task-059 review round 2 F-7; 0.78: the element page e2e `element-page.spec.ts`, `support/element.ts`, the *element page — candidates* `SCREENS` entry, `test/web/element/page`, `address` — task-062; 0.79: the hostile repository variant `addHostileRepositoryText` (`harness/fixtures/hostile.ts`), `server/http/repository-text`, the sweep's route coverage and per-field reach, `contracts/api-docs-label-schema`, `web/docs/labels`, `web/team/escaped-names`, `web/shell/repository-text` — task-072 / bug-035; 0.80: the state-tie suites `server/snapshot/read-tie`, `server/snapshot/tie`, the `/config` tie in `server/http/ui-config-route`, `lastMarks` in `server/snapshot/fingerprint`; the key suites `server/reads/yaml-keys` (against `js-yaml` 4.3.2) and `server/reads/frontmatter-cli` — task-075 / bug-034, bug-037; 0.81: the alias bound `server/reads/alias-bound` (a 5 MiB worst case in a child process on `server/dist`), the empty-key rows — task-075 / bug-040, bug-042; 0.82: the recovery in place `web/session/recovery`, the announce cases of `web/session/session`, the e2e `session-recovery.spec.ts` (X-02.3), bug-031 and the 4xx codes in `server/http/app` — task-063 / bug-031; 0.83: `notification-bell.spec.ts` S-23.4 (the count, no item) and S-23.5, `summary.test.tsx` for the line of role tags, the Today summary cases of `contracts/api-element-schema` and the long-role-name wrap test (review round 1, F-1) — task-076; 0.84: `server/http/traceability-routes`, `server/project-state/traceability`, `contracts/traceability-api-schema`, the Traceability timing test of `performance.spec.ts` — task-074; 0.85: the side panel e2e `side-panel.spec.ts`, `sidePanel` of `support/element.ts`, the two *element side panel* `SCREENS` entries, `test/web/element/side-panel` — task-077; 0.86: bug-046 in `test/web/element/gate-footer` (the POST held, the refetch first) and X-06.2's retried focus check — task-077 / bug-046; 0.87: the decision-log e2e `decision-log.spec.ts`, `documentDialog` and `expectNoImageRequest` of `support/element.ts`, the two *element document* `SCREENS` entries, `test/web/element/document`, `summary`, `test/web/docs/classification-in-place`, bug-043's test in `documentation.spec.ts` — task-078 / bug-043; 0.88: `test/web/element/document-unavailable`, the linear-time check `test/web/docs/comment-linear` — task-078 security review rounds 1–2; 0.89: the CommonMark oracle `test/web/docs/commonmark-oracle.ts`, the seeded fuzz of `test/web/docs/render.test.ts` and its F-4 table checked against the oracle — task-078 security review round 4, R4-2; 0.90: the body names task-078's suites, specs, screens and support — its checker, G-4; 0.91: the Configuration tabs e2e `configuration-tabs.spec.ts`, the *configuration — taxonomy* and *— progress* `SCREENS` entries, `test/web/configuration/`, `test/web/shell/ui-yaml-warning` — task-064; 0.92: its 400 px check — task-064 review round 1 F-3, its checker N-3; 0.93: the Memory list filters e2e `memory-filters.spec.ts`, three `SCREENS` entries, `test/web/memory/filters`, `figure-filter`, AC-4 (task-066) in `performance.spec.ts` — task-066; 0.94: the *Use preset* e2e `use-preset.spec.ts`, the *configuration — use preset dialog* and *— use preset blocked* `SCREENS` entries, `test/web/configuration/preset-control`, `preset-ids`, `use-preset` — task-079; 0.95: `test/web/api/ui-config`, the preset write's mutation — task-079 review round 1 F-1; 0.96: the Recent activity e2e `recent-activity.spec.ts`, `cliAs` of `support/events.ts`, two `SCREENS` entries, Recent activity in TT-PERF-01's `ready`, its process audit, `test/web/today/recent-activity` — task-080; 0.97: the `custom` fixture without this repository's `ui.yaml` (`copyGovernance`), its test in `harness/fixtures.test.ts` — task-082 / bug-049; 0.98: Today's progress card e2e `today-progress.spec.ts`, `kanbanCompletion` (`harness/fixtures/progress.ts`), three `SCREENS` entries, `test/web/today/progress-card`, `progress-model`, `progress-data.ts`, `test/web/progress/` — task-065; 0.99: `test/web/today/progress-tooltip`, the X-09.1 list separator inside an `.intl-list` and its harness test — task-065 review round 1; 0.100: the Traceability e2e `traceability.spec.ts`, the *traceability* and *traceability — with the preset* `SCREENS` entries, `test/web/traceability/`, AC-5 (task-067) in `performance.spec.ts` — task-067; 0.101: the Traceability detail and refresh tests, the *traceability — detail open* `SCREENS` entry, `test/web/traceability/detail`, `test/web/element/who-must-act`, `test/web/today/who-pinned` — task-081; 0.102: the matrix 0.2.2, 0.3.2 on the pin 0.3.2 — the runner adoption, `governance-evolution-8-plan`; 0.103: the `repeat` input and job of `gates.yml`, X-02.3's second test counts probes at awaited points — task-091 / bug-053; 0.104: the `repeat` job validates `specs` with `scripts/e2e-own-specs.mjs --explicit`, `package/gates-repeat-step.test.ts` — task-091 review; 0.105: targeted runs through `npm test -- <files>` — dl-026; 0.106: `jsonschema` pinned in both CI jobs of the default suite, the `backlog-tools.test.ts` prerequisite — task-093; 0.107: the bound checks of `backlog-item` version 2, `scripts/project-checks/`, `test/scripts/project-checks.test.ts` — dl-028; 0.108: `harnessEnv` drops the script runner's variables — bug-055; 0.109: the public-text allow-list takes `/bin/bash` as the runner quotes it — bug-056; 0.110: the `engine` input of the `repeat` job, M-02.2 waits for the settled list — task-100 / bug-054; 0.111: an engine example without table separators — task-100 review; 0.112: the alias bound's elapsed-time budgets in `timing/alias-bound.timing.test.ts`, the default `server/reads/alias-bound` keeps the refusal and a 180 s watchdog — task-118 / bug-068; 0.113: `tests-green` waits for `gates.yml` on the runner's `runner/ci/**` refs, the agent identity variables ended — dl-040; 0.114: `tests-green` bound to the CI alone — dl-044)

Every test lives under `test/` (DNA `paths.tests`); sources stay in `server/src`, `web/src`,
`contracts/src`.

| Command | What it runs |
|---------|--------------|
| `npm test` | Vitest: every `test/**/*.test.ts` (unit, contract, harness, gates) except the timing suite |
| `npm run test:coverage` | the same with v8 coverage of `server/`, `contracts/`, `web/` (threshold 80 %, `definition-of-done` › refactor) |
| `npm run test:contract` | the contract tests of `test/contracts/` (the e2e smoke's `contract`, `release-conventions` › `pre-release-checks`; spec-001 §7) |
| `npm run test:timing` | the timing suite: `test/timing/**/*.timing.test.ts`, one file at a time, each measurement printed with the load average — run alone through the machine-free slot at every wave gate and at `pre-release-checks` (dl-009 action 6; see *Timing suite*) |
| `npm run test:e2e` | Playwright: `test/e2e/**/*.spec.ts` on the three projects `chromium`, `firefox`, `webkit` (REQ-INT-08; `@perf` on Chromium only) — the gate at the end of every wave and at release validation; `npm run test:e2e -- <spec files>` runs only those files on the three engines (see *Browsers*) |
| `npm run test:e2e:chromium` | the same suite on the `chromium` project only — the inner development loop; `-- <spec files>` narrows it too |
| `npm run test:smoke` | the launch smoke (the e2e smoke's `launch`, `release-conventions` › `pre-release-checks`): `test/smoke/**/*.smoke.test.ts` — packs the repository (`prepack` builds), installs the tarball into a temporary folder and runs `npx wingfoil-ui` there (see *Launch smoke*) |
| `npm run test:publish-smoke` | the staging publish smoke (task-029, the publish pipeline's `stage` job): `test/smoke/**/*.publish.test.ts` — publishes the packed package to a local registry with no uplink, installs it by name and runs `npx wingfoil-ui` (see *Publish smoke*) |
| `npm run lint` · `npm run format:check` · `npm run typecheck` · `npm run docs:api` | ESLint (with the REQ-SEC-05 no-shell rule on `server/`), Prettier, `tsc`, TypeDoc of `server/` and `contracts/` |
| `.github/workflows/gates.yml` | the heavy gates on GitHub-hosted runners for every push of a `task/*` or `design/*` branch or of the script runner's `runner/ci/*` refs — `test:coverage`, `test:contract`, `test:e2e:chromium`, the task's own specs on Firefox and WebKit, `test:smoke`, `test:publish-smoke`; its `wave` scope runs the whole e2e suite on the three engines (dl-016; see *CI gates*) |

## Layout

- `test/harness/` — the e2e harness: process runner (`run.ts`, `execFile` only), the pinned CLI
  (`cli.ts`), and the fixture builder (`fixtures/`). `repo-state.ts` (task-025, AC-5):
  `snapshotRepo(dir, env)` — HEAD, refs, symbolic refs with their target, stash, `git status
  --porcelain --untracked-files=all --ignored`, hashes of `.git/index` and `.git/config`, read
  without optional locks — and
  `diffRepo(dir, env, before, after)`, the differences with any new commit listed
  (`repo-state.test.ts` proves each kind of change is seen).
  `fixtures/builder.ts` `harnessEnv` gives every process its git identity rule (*Fixtures* ›
  *Git identity*; `git-identity.test.ts`, task-044).
  `commit-provenance.ts` (task-043, AC-1): `provenanceProblems(...)` over two snapshots of a copy and
  its bare remote's refs (`remoteRefs`) — every commit of `<before>..HEAD` the remote did not bring
  (`sessionCommits`, the remote's commits excluded by ancestry) has the CLI's subject form
  (`wf(<type>): submit <id>`, `wf(<type>): <approve|reject> <id> [<from> → <to>]`), touches only
  the element's tracked file at the session's start (`ls-tree` of the before-HEAD) and the list is
  the session's, no merge commit, only the branch and its tracking ref moved (to HEAD) — plus the
  remote-tracking `HEAD` symref git ≥ 2.48 creates on fetch, read from the snapshot's `symrefs`
  (task-044 AC-5, bug-021; a plain ref of that name or another remote's is still reported) —,
  stash, status and `.git/config` unchanged, the remote's branch at HEAD
  (`commit-provenance.test.ts` proves each rule fails). From task-060 it also accepts the console's
  preset commit (`isPresetCommit`): one of the three preset subjects (`PRESET_COMMIT_SUBJECTS`),
  `.wingfoil/ui.yaml` its only path, untracked when the session started.
- `test/package/` (task-025, bug-007) — the package contract: `allow-list.ts` (the paths the
  tarball may hold, those it must hold, the bare imports of `server/dist`, `npm` run with this
  Node.js) and the packaging guard `pack.test.ts` (`npm pack --dry-run --json --ignore-scripts`,
  no build: every path on the allow-list, every run-time file packed, the bin packed 755, the root
  `dependencies` equal to `server/package.json`'s and covering every bare import of
  `server/dist`, no run-time import of `@wingfoil-ui/*`, `prepack`; since task-029 the root is not
  `private` (the workspaces are) and names the repository; the packed
  `server/dist` is exactly one module per `server/src` module — a stale output fails it — and
  `web/dist` holds no React development bundle). The Vitest global setup builds `server/dist` and
  `web/dist` for it, the latter without Vitest's `NODE_ENV=test` (a production bundle).
- `test/e2e/` — Playwright specs on the real bin, one spec per task, one test per scenario titled
  with its id (`S-01.1 …`), assertions on what the user sees, `scanThemes` (`support/axe.ts`, X-06.4)
  on each screen in the light and the dark theme. Shared support (task-013), used by every web task:
  - `support/global-setup.ts` (Playwright `globalSetup`): `tsc -b`, `vite build` and the
    key-rendering build `web/dist-keys` (spec-008 §6), once per run;
  - `support/console.ts`: `startConsole({ projects?, stateFile?, opener?, args?, env? })` — the bin
    with an isolated home and `WINGFOIL_UI_STATE_DIR` seeded with fixture projects (opaque ids in
    `pids`), `opener: 'recording' | 'none'` for S-01.1/S-01.3 (default `--no-open`);
    `openConsole(page, console, { path?, build?: 'keys' })` opens the page with the token in the
    fragment and waits for the shell; `build: 'keys'` serves `web/dist-keys` by route interception;
    `settings` (task-038) writes UI settings (e.g. `autoPush: true`) into the seeded `state.json`,
    and throws when given with a raw `stateFile` or a `stateDir` that already holds a `state.json`;
  - `support/fixtures.ts`: the Playwright `test` with worker-scoped `fixtures.get(kind)` (built once
    per worker) / `fixtures.copy(kind)` (a copy to mutate) and test-scoped `consoles.start()`,
    stopped after the test;
  - `support/events.ts`: `recordServerEvents(page)` (wraps the page's `EventSource` from an init
    script, test side only), `mutateAndWait(page, mutation, { event, pid? })` — no fixed sleeps —,
    `commitFile(fixture, file, content, message)`, `cli(fixture, args)`;
  - `support/remote.ts` (task-038): `remoteHead(fixture, branch?)` — the commit the copy's bare
    remote points at; `remoteCommit`, `setRemoteUrl` (task-039); `fetchCopy(fixture)` and
    `remoteHook(fixture, script)` — the remote's `pre-receive` hook, to decline or hold a push
    (task-040);
  - `support/keyboard.ts`: `expectFocusVisible(locator)`; `focusRing(page)` (the focused element's
    outline and its contrast against the backdrop, TT-ARC-10) and `tabUntil(page, target, seen)`
    (Tab / Shift+Tab until `target` has the focus, each ring on the way given to `seen`) — task-021;
  - `support/screens.ts` (task-021): `SCREENS`, every v0.1 screen reached by URL and structure (no
    English text), shared by the axe scan of X-06.4 and the key-build check of X-09.1 — one test
    per screen (titled with the scenario id and the screen name) on one screens console per worker
    (bug-011, task-036);
    `startScreensConsole` (kanban + custom, Morgan; a kanban copy as Riley, `pids[2]`, for the
    *How to join* panel — task-035), `expectSettled(page)` (no loading status);
  - `support/strings.ts` (task-021): `recordApiData(page)` and `textsOutsideCatalogue(page, data)` —
    the X-09.1 check: every text node and accessible name is a key-catalogue text or project data
    from the API answers the page read (React Aria's "Dismiss" the one library exception); a
    `code.cli-command[translate="no"]` passes only as the *How to join* command rebuilt from a
    string value read (the email) and the placeholder keys (spec-008 §6, task-035 D35-3); the
    recorder follows each API request from its sending and waits for its answer (`COLD_READ_MS` at
    most), a failed body read or a hung answer is reported with what the check flags, and
    `screenTextsOutsideCatalogue` (used by `accessibility.spec.ts`) repeats the check only while new
    answers were learnt, within `COLD_READ_MS`; `reset({ untilNavigation: true })` also forgets what
    the page being left reads until the next navigation, named as a cause when something is flagged
    (bug-015, task-042);
  - `support/perf.ts` (task-021): `timeNavigation(page, target, ready)` (Enter → view rendered,
    measured in the page), `percentile`, `reportRuns`; 20 runs and the 1.0 s p95 budget in
    `test:timing`, 2 runs without a budget in `test:e2e`;
  - `support/cold-read.ts` (bug-004): `COLD_READ_MS` and `expectFirstLoad(locator)` /
    `expectLoaded(scope)` — every spec waits for its first, cold read with them (the CLI behind the
    API is slow under external load), later assertions keep Playwright's default; `refreshClock()`
    for a live refresh (behaviour by default, the strict 5 s in `test:timing`, W3-47);
  - `fixtures.ts` option `prebuild` (bug-004): `test.use({ prebuild: ['kanban'] })` builds the
    spec's fixtures before its first test body (worker fixture, 300 s), not inside a test;
  - `support/reaper.ts` + `support/global-teardown.ts` (bug-004): each console runs in its own
    process group, recorded in the run's directory; it is killed when its test ends, when its worker
    ends (also on the worker's `exit`, SIGTERM, SIGINT) and by the global teardown, which fails the
    run naming any console that survived (`test/harness/e2e-reaper.test.ts`);
  - `support/element.ts` (task-062): `elementView(page)` — the element shown, found by
    `[data-element-view]` (the element page in the main region, or the side panel) —,
    `openElementPage(page, c, eid, pid?)` (its address, then its first reads) and `sidePanel(page)`
    (task-077: the side panel over the current view, `[role="dialog"][data-element-view]`);
    `documentDialog(page)` (task-078: the element's document dialog, `[role="dialog"].element-document`)
    and `expectNoImageRequest(page, action)` (fails when the page requested an image while `action` ran).
  - `support/identity.ts`: `actAs(fixture, name)` — "I am <member>" by `git config user.email`;
  - `support/switcher.ts` (task-015/014): the switcher's trigger, popover and rows,
    `openSwitcher(page)` returning the list read its opening sent, `expectListed`, `expectMemoryList`;
  - `support/clipboard.ts` (task-027, AC-1b): `allowClipboard(context, browserName)` grants each
    engine the clipboard permissions it needs (Chromium read + write, WebKit read, Firefox none —
    it rejects both) and `copiedBy(page, action)` returns the text a *Copy* button wrote: a unique
    sentinel goes on the clipboard first, the action runs, the clipboard is polled until it no
    longer holds the sentinel — a stale value never passes, nothing copied fails
    (`harness/clipboard.spec.ts`);
  - `support/git-http.ts` (task-014): `startGitHttpRemote(base, { credentials?, hold? })` — a dumb-HTTP
    git remote on 127.0.0.1 (Basic auth refusals, answers held until `release()`) — and
    `bareRepository(base, name, files, env)`; remotes stay offline.
  `harness/` holds the self-tests of the support (axe helper, console + SSE helper, the X-09.1
  check, the focus ring helper and the clipboard helper), run on the three engines like every
  spec. `test/harness/fixtures/large.ts` builds the SARD large fixture (custom + 500 generated
  elements + 2 000 commits through `git fast-import`) for `performance.spec.ts` only.
  task-025 (e2e-smoke gaps): `scrum.spec.ts` opens the `scrum` fixture (Memory list, element panel,
  DNA, axe in both themes, AC-4); `no-commit.spec.ts` walks `SCREENS`, picks a role view and
  switches project, then checks with `harness/repo-state.ts` that both repositories are unchanged
  (AC-5). task-035: `how-to-join.spec.ts` (C-08.1 … C-09.2; the copy through
  `support/clipboard.ts`; DNA variants made with the pinned CLI on the copy before the console
  starts); `no-commit.spec.ts` observes the Riley copy too. task-036: `today.spec.ts` (T-01.1 …
  T-11.3, T-03.2 and T-04.2 tagged `@live-refresh`; TT-PERF-09 compares, per fixture, member and
  role view, the rows on screen with `requiresYou` of `GET …/today`); `SCREENS` gains *today* and
  *today — not in team*. task-037: `gate-footer.spec.ts` (G-04.1 … G-09.3, S-24.1 … S-24.4,
  S-13.2, S-15.2, X-06.2; each decision on a fixture copy of its own, its `wf(…)` commit read with
  `lastCommitSubject`; G-04.1 counts the clicks since Today was shown, TT-PERF-10); `SCREENS` gains
  *element panel — gate footer, reason empty*, *element panel — waiting for the workflow engine*
  and *element panel — read-only, not in team*. task-042: `notification-bell.spec.ts` (S-21.1 …
  S-21.3, S-23.1 … S-23.5 — S-23.4 and S-23.5 the line of role tags since task-076, T-07.1, T-07.2; element states moved with the pinned CLI on the copy
  before the console starts, approvals made from Today through the gate footer); `SCREENS` gains
  *notification panel* (the existing *today* screen shows Morgan's all-roles summary).
  task-038: `submit-footer.spec.ts` (G-10.1 … G-10.3, G-11.1 … G-11.3, G-13.1, G-13.2, G-14.1, G-14.2,
  X-07.1 … X-07.3, a keyboard-only Submit; G-13.1 seeds `autoPush: true` and reads the remote with
  `remoteHead`; G-14.2 holds the page's re-reads with `page.route` until the click, so the real
  server answers 409 `element-changed`); `gate-footer.spec.ts` G-04.1 and `notification-bell.spec.ts`
  read the result from the toast; `SCREENS` gains *element panel — submit footer*.
  task-039: `git-status.spec.ts` (Y-01.1 … Y-04.2, S-11.1, S-11.2 and Fetch's Cancel; every console
  seeds `settings: { autoFetch: false }` through `ConsoleOptions.settings` except Y-02.1, which runs
  the scheduler at 15 s (RP-53); the remote moved from another clone with `remoteCommit` of
  `support/remote.ts`, an unreachable or authenticating remote set with `setRemoteUrl`; Y-02.3 counts
  `git fetch` in the bin's `GIT_TRACE` file after two intervals); `SCREENS` gains a fourth project
  (`offlineCopy`: a kanban copy whose `origin` cannot be reached, `no-commit.spec.ts` observes it
  too) and *git status — fetch failed*.
  task-041: `ui-settings.spec.ts` (C-07.1 … C-07.3, X-08.3, another tab following a change, the
  keyboard walk, a refused fetch interval; every console its own, so a forced theme never reaches a
  shared console); C-07.3 seeds `fetchIntervalSeconds` 15 with `ConsoleOptions.settings` (RP-53)
  and counts `git fetch` in the bin's `GIT_TRACE` file after a tick has ended; `SCREENS` gains
  *configuration — UI settings* (opened only, no setting changed).
  task-040: `update-push.spec.ts` (Y-05.1 … Y-08.2, G-12.1 … G-12.3, Push's Cancel and a keyboard
  walk; every console seeds `autoFetch: false` except Y-05.2 — 15 s with Auto-update, RP-53 — and
  Y-07.2, whose settings were never changed; Y-08.2 and the cancel test decline or hold the push
  with a `pre-receive` hook of the copy's bare remote, Y-08.2 checking the redaction of git's text
  end to end); `submit-footer.spec.ts` G-13.2 asserts the sidebar's "1 commit to push" (RP-52);
  `shell.spec.ts` reproduces bug-016 (a token pasted into an open tab); `SCREENS` gains a fifth
  project (`behindCopy`: one commit behind its fetched remote, `no-commit.spec.ts` observes it
  too) and *git status — behind, Update in the sidebar and the footer*.
  task-043 (e2e-smoke gaps of v0.2): `commit-provenance.spec.ts` — one console session (Fetch and
  Update after a commit the test pushed to the remote, a submit, an approve, a reject, a UI setting,
  the role view, Push), then `harness/commit-provenance.ts` on the copy and its remote;
  `gate-footer.spec.ts` gains G-04.1 with `autoPush` (success criterion 1: the toast's commit and
  *pushed*, the remote at HEAD), X-06.2's keyboard Reject and keyboard Cancel, and the describe
  "bug-018 — the focus after the element panel opened from Today" (AC-7: Escape, Close and the
  *Requires you* title link give the focus back to the opener; the main region when the opener is
  gone); `update-push.spec.ts` gains G-12.1's Submit while behind; `test/web/today/today.test.tsx`
  gains the describe "bug-018 — the focus back on the Today action" (Close, Escape, the title and
  *Waiting on others* links, no opener on a modified click, the opener no longer listed, a focus the
  user moved kept, another project's opener not used) and `summary.test.tsx` the roles summary's item
  as the opener (review round 2; removed by task-076 with the items).
  task-061 (v0.3): `today-cards.spec.ts` (T-02.4 … T-02.7 on kanban and custom copies; T-02.6's 11
  more pending tasks with `addPendingTasks` before the console starts; the filters and *Show all*
  from the keyboard, axe in both themes; "X-09.1 — Render the cards’ strings from the message
  catalogue" in the key build, collapsed, expanded and with no row matching; the focus moved to the
  card's heading when a refetch removes the focused toggle, on the three engines — review rounds 1
  and 2); `SCREENS` gains *today — card filter open*; the key-build
  check accepts Today's entry date and its full time (`support/strings.ts`);
  `test/web/today/cards.test.tsx` covers the filters, the 10-row limit, the dates and the short ids.
  task-078 (v0.3): `decision-log.spec.ts` (G-03.1 … G-03.4, G-08.1 … G-08.3, AC-3's no image
  request, AC-4's keyboard path; each on a custom copy where the user is Casey, with scenario-local
  commits — a body, a DNA role, an empty decision-log — before the console starts);
  `documentation.spec.ts` gains "bug-043 — A link clicked while a link check is pending opens" (the
  missing file's check held with `page.route`, the anchor taken before its answer still the page's);
  `SCREENS` gains *element document — rendered* and *element document — source* (the element read
  answered with a body of their own through `page.route`).
  task-064 (v0.3): `configuration-tabs.spec.ts` (C-01.1 on kanban, C-01.2 on a custom copy with
  `usePresetUiConfig`, C-01.3 on unknown, C-04.2 on a kanban copy with a committed unparsable
  `ui.yaml` — both tabs —, AC-2's inferred Progress, the tab links from the keyboard; at 400 px a
  67-character type and a 181-character unbroken pattern wrap, the tab, its tables and the tab row
  scrolling nothing sideways — the page's own scroll at that width is bug-044; axe in both themes);
  `SCREENS` gains *configuration — taxonomy* and *configuration — progress*.
  task-066 (v0.3): `memory-filters.spec.ts` (M-02.4 on the unknown fixture with a reload and *Clear
  filter*; M-03.1, M-03.2 — `@live-refresh`, the commit outside the UI by `setFrontmatterValue` —,
  M-04.3 on custom copies with `usePresetUiConfig`; M-04.1, M-04.2 on the shared fixtures);
  `SCREENS` gains *memory list — bucket narrowed to a state*, *memory list — missing required
  references* (the list's answer given the flag section through `page.route`) and *memory list —
  figure filter*; `performance.spec.ts` gains "AC-4 (task-066)", the Memory list with `requires` on
  a preset copy of `large`; `test/web/memory/filters.test.tsx` (the states of a bucket, the
  missing-references filter, the badge, the notes, the active filter) and `figure-filter.test.tsx`
  (one test per AC-3 case).
  task-079 (v0.3): `use-preset.spec.ts` (C-02.1 and C-02.2 commit the Kanban preset on kanban
  copies as Morgan — the commit's one path, a staged `README.md` left staged —, C-02.3 on a custom
  copy with `usePresetUiConfig`, C-02.5 as Riley, C-02.4 on `behindCopy`, C-03.1 with the POST
  fulfilled by `page.route` with task-060's 422 body, C-03.2 the sw-life-cycle preset on kanban, the
  dialog from the keyboard with axe in both themes, the section and the dialog at 400 px measured on
  their own parts); `SCREENS` gains *configuration — use preset dialog* and *configuration — use
  preset blocked*.
  task-080 (v0.3): `recent-activity.spec.ts` (T-08.1 … T-08.3 on kanban copies where the user is
  Casey: the 5 rows' texts, their times and descriptions, no Timeline link, the side panel by the
  keyboard and the main region focused when it closes, the card at 400 px; T-08.2 `@live-refresh`,
  Morgan's approve through `cliAs(fixture, name, args)` of `support/events.ts` — the pinned CLI with
  the member as `GIT_AUTHOR_*`/`GIT_COMMITTER_*` of that one process, the copy's `user.email` left as
  it is; T-08.3 a README commit before the console starts); `SCREENS` gains *today — recent
  activity* and *today — recent activity, read failed* (the events read answered 500 through
  `page.route`); TT-PERF-01's `ready` waits for Recent activity's rows too;
  `test/server/snapshot/process-audit.test.ts` gains the `?limit=5` read on a cold Today;
  `test/web/today/recent-activity.test.tsx` covers the rows, the states and the silent refresh, and
  the app-level Today suites stub the `?limit=5` read (an unstubbed one is the card's error).
  task-065 (v0.3): `today-progress.spec.ts` (T-12.1 … T-12.6, T-13.1 … T-13.4, T-14.1, T-14.2,
  T-15.1, T-15.2, X-10.4, C-04.1: custom copies with `usePresetUiConfig` and task-059's Given steps,
  the version-fake 0.2.2 for T-15.x, T-12.3 `@live-refresh` on the pre-packs states with a CLI
  approve outside the UI, the unknown fixture, kanban copies — an ignored `ui.yaml` and
  `kanbanCompletion`'s 40 %); `SCREENS` gains *today — progress card*, *today — completion
  explanation open* and *today — progress read-only and ui.yaml ignored* (`/progress` answered
  through `page.route`); `process-audit.test.ts` gains the cold Today with the progress card;
  `progress-routes.test.ts` checks `kanbanCompletion`; `test/web/today/progress-card.test.tsx` (the
  card through the application), `progress-model.test.ts`, `test/web/progress/version.test.ts`, and
  `progress-data.ts`, the `/progress` answer the other Today tests give;
  `progress-tooltip.test.tsx` (the tooltip's hover is React Aria's, in a file of its own: React
  Aria's tooltip state is module-wide; review round 1). The X-09.1 check accepts the `Intl` list
  separator only inside an `.intl-list` — a list of message elements: the completion explanation's
  references, the progress card's announcement (`harness/a11y-support.spec.ts`).
  task-067 (v0.3): `traceability.spec.ts` (R-01.1, R-01.3, R-01.5 … R-01.9 on custom copies as
  Casey — with `usePresetUiConfig`, R-01.5's and R-01.7's commits outside the UI by
  `setFrontmatterValue`, R-01.7 without `ui.yaml` —; R-01.4 on the unknown fixture; C-04.3 on a
  kanban copy as Alex with a committed `progress.mode: spiral`; AC-1's address and *Back*, the chip
  tooltip on hover and focus, the completion explanation (task-065's figure) on hover and focus, AC-3's filters by keyboard with the polite row count, and at 400 px the
  page's parts scrolling nothing sideways but the table's own container — the page's own scroll is
  bug-044; axe in both themes; R-01.2 is task-081's, below); `SCREENS` gains *traceability* (the custom
  fixture without `ui.yaml`) and *traceability — with the preset* (the answer given a pattern
  reference, chips, a coverage and a missing element through `page.route`); `performance.spec.ts`
  gains "AC-5 (task-067)", the page on a preset copy of `large`; `test/web/traceability/model.test.ts`
  (the address, the status key and the category order against the schema lists, facets, search) and
  `view.test.tsx` (the table, chips and tooltips, figures, filters in the address, the announcement,
  empty states, the ui.yaml warning and note, the missing-references section, the notices).
  task-081 (v0.3): `traceability.spec.ts` gains R-01.2 (the custom fixture with the pre-packs
  states and the preset: a click on the row, who must act in the detail, an item opening the
  element page; axe in both themes), AC-2's toggle by keyboard (`aria-expanded`, `aria-controls`,
  one detail at a time, the focus kept), AC-2 at 400 px with an open detail and AC-3 — `@live-refresh`,
  `ref: US-M-01` committed outside the UI by `setFrontmatterValue`: the open detail refreshed, its
  toggle still focused, nothing announced; `SCREENS` gains *traceability — detail open* (a routed
  reference whose elements wait on a member, a role, the engine and a held gate);
  `test/web/traceability/detail.test.tsx` (the toggle and the row click, the detail, the open row
  across a refresh, a scope change and a project switch, the table taking the focus a refresh
  removed, the events notice), `test/web/element/who-must-act.test.ts` (the shared who-must-act
  part against Today's `waitingWho`) and `test/web/today/who-pinned.test.tsx` (Today's *Waiting on
  others* markup for every actor case, pinned before the extraction).
- `test/web/` — unit and component tests of `web/src` (Vitest; `// @vitest-environment jsdom` per
  file, Testing Library): `shell/render.tsx` renders the whole application on a memory history with
  a stubbed `fetch` (`stubApi`) — optionally with the key catalogue; theme tokens and contrast pairs
  (`theme/`), catalogue check and key catalogue (`i18n/`), API client, event stream, error renderer
  and session bootstrap; `element/` the element panel (its pure helpers and the route rendered on the
  stubbed API); `docs/` the Documentation view (link resolution and classification, the Markdown
  rendering and its sanitising with attack payloads, the index and document pages; task-078:
  `classification-in-place` — bug-043's kept anchors —, `comment-linear` — the comment rules within
  5 × plain markdown-it on adversarial bodies —, and in `render.test.ts` the F-4 table and a seeded
  fuzz of 400 bodies checked against the CommonMark oracle `commonmark-oracle.ts`, markdown-it 15.0.2
  with `html: true` and the comments removed); `element/` also the element's document
  (`document`, `summary`, `document-unavailable` — the document module failing to load); `dna/`,
  `directives/`, `team/` the *Rules and context* views (shared fake answers in `dna/data.ts`).
  `repository/` the sidebar's git status and its layout (task-039; `api/git` its fetch mutation),
  *Update*, *Push* and the footer's *Update* link (task-040).
  `configuration/` the Taxonomy and Progress tabs on the stubbed API (`configuration/data.ts`, the
  `ui` section inferred, declared and ignored; task-064); `shell/ui-yaml-warning` the shared ui.yaml
  warning; `configuration/preset-control` the rule of *Use preset*, `preset-ids` the web's preset ids
  against the request schema and the server's names and subjects, `use-preset` the section, the
  dialog, the write's toasts and the focus (task-079); `api/ui-config` the preset write's mutation —
  its request, its toasts raised after the caller unmounted, the project read again (task-079 F-1).
  `setup.ts` (Vitest `setupFiles`) raises Testing Library's async wait to 10 s (bug-004).
- `test/wingfoil-feedback.test.ts` — the WingFoil feedback inbox `docs/wingfoil-feedback/` (WingFoil
  dl-163 R4: the six fields and their values, ids matching file names, the first line, Observed and
  Expected, the README ledger equal to the notes) and the *Note* column of the `wingfoil-cli`
  directive pointing to existing notes.
- `test/governance/workflow-diagnostics.test.ts` — this repository's own `.wingfoil/` under the
  pinned CLI (GA3-11 R-4): `workflow list` exits 0 with no error and reports exactly the diagnostics
  of `workflow-diagnostics.baseline.json`, counted per file, code and severity; a new one, or one
  that went away, fails until the baseline changes in the same commit. It reads `.wingfoil/` as
  committed at HEAD: commit a `.wingfoil/` change before running it (W-24).
- `test/governance/plan-versions.test.ts` (task-051, dl-011) — every `.md` file under
  `docs/05_plans/` is a plan whose frontmatter `version` equals the first token of its Context
  `**Version:**` line; a plan with neither is versioned by git alone and passes (a `workflow
  start` plan as its template leaves it); the commented `EXEMPT` list (closed plans of this
  repository's history) must still match its files.
- `test/governance/bug-releases.test.ts` (task-051, dl-009 action 7) — a `closed` bug of
  `docs/04_memory/bugs/` carries `release`, unless a reject closed it (a non-empty
  `rejection_reason`).
- `test/governance/check-releases.test.ts` (task-051) — `docs/03_backlog/X_tools/check_releases.py`
  on temporary trees (`--root`: the `exempt` lists read from `memory.yaml`, a `draft` with no
  `sprint`) and on the repository; it runs `python3` (set up in the CI `gate`,
  `docs/publishing.md`).
- `test/governance/backlog-tools.test.ts` (task-093) — the backlog tools of
  `docs/03_backlog/X_tools/` (`check_backlog.py` and the others) on temporary trees; the checker
  validates against the JSON schema and **requires the Python package `jsonschema`** (it fails
  with "schema not checked" when it is missing; it is never skipped). Locally:
  `python3 -m pip install jsonschema==4.23.0`; in CI both jobs that run the default suite
  (`gates.yml` › `coverage`, `publish.yml` › `gate`) install exactly that version after
  `actions/setup-python`, and `test/package/gates-workflow.test.ts` and
  `test/package/publish-workflow.test.ts` check the step's presence, pin and order.
- `test/harness/load.ts` — the timeouts of the process-spawning and whole-repository tests, sized
  for the worst measured external load (bug-004); `binTestMs(starts)` for a test that starts the
  bin more than once (task-053).
  **One console per test** (task-053, bug-023, dl-009 action 4): a test body of the default suite
  starts at most one console (`startGitConsole`, `startReadConsole`, `startLauncher`, or a
  function of the same file that calls one, or copies a fixture and builds an app), so each
  console has the budget of its own test under load: a loop over cases becomes `it.each`. A test
  whose second console is the behaviour (a restart, two consoles at once) keeps it with the comment
  `// one-console-per-test: kept — <reason>` in its body and a budget of `binTestMs(starts)`.
  `test/lint/one-console-per-test.test.ts` enforces it (a lexical scan with the TypeScript
  compiler API; its limits are in its header).
  `test/lint/catalogue-placeholders.test.ts` covers the spec-008 placeholder rule.
- `test/launcher/` — the `wingfoil-ui` bin driven as a child process (`launcher.ts`:
  `startLauncher(args, env)` waits for the running line and returns port, token and stop helpers;
  later e2e suites start the console with it). `local-security.test.ts` is the e2e smoke's
  `local-security` suite (REQ-SEC-02/03): raw `http` requests, since `fetch` cannot set `Host`
  or `Origin`; every new `/api/` route adds its rows there. Every `/api/` request needs
  `Authorization: Bearer <token>` (or the `wfui_session_<port>` cookie from `POST /api/session`).
  `console-address.test.ts` (task-058): S-01.4 … S-01.6 with the bin — the address file
  `consoles/<port>.json` on the URL line (modes, schema, no token or session id), gone on the stop
  line (SIGINT, SIGTERM, SIGHUP), a stale file removed at start, two consoles on one state
  directory, a SIGKILLed console's file removed by the next start; a free port, never the
  scenarios' 4870. Its unit suites: `test/server/state/console-address.test.ts` (write, modes,
  links, a FIFO, an unsafe state directory, the heartbeat with fake timers, housekeeping, the
  stale rule, removal) and `test/server/launcher/start-address.test.ts` (its place in the start
  and stop sequences, in process).
- `test/server/` — unit tests of `server/src`, mirroring its folders. `process/fake-runner.ts` is the
  in-memory fake of the process runner port (adr-002); `cli/fake-cli.ts` writes hand-made `wingfoil`
  packages (a marking or sleeping CLI) and installs a package globally (`<prefix>/bin/wingfoil` →
  `<prefix>/lib/node_modules/wingfoil/…`) for the discovery tests.
  `reads/project-reads.test.ts` is the REQ-ARC-04 file-system spy: `vi.mock('node:fs/promises')`
  and `vi.mock('node:fs')` record every call while the read facade runs on real fixtures.
- `test/server/snapshot/` — the snapshot cache, the marker and the watcher on real fixtures.
  `support.ts`: `AuditedRunner` (counts `wingfoil` and git processes, the process audit) and
  `auditedSnapshots(env)`. `memory-events.test.ts` is the spec-002 §5 consistency check (the
  project-wide `git log -p` events equal every element's `memory history`).
  `test/server/http/read-console.ts`: the real read routes (task-012) over a given snapshot
  registry, next to the real `GET /api/events`, on a loopback listener, with the projects in an
  in-memory store — the process audits and the refresh measurement run on it (it replaced
  task-010's stand-ins). `test/server/http/project-routes.test.ts` checks every read route's body
  against its schema in `contracts/api/`. `test/server/http/sse-client.ts` reads an event stream
  over raw `http`.
- `test/server/http/today-routes.test.ts` — `GET /api/p/:pid/today` and `/events/memory`
  (task-031) on copies of the three fixtures: each member (`git config user.email` in the copy,
  then a state check) and each role view against the descriptors of `GET /elements`, the
  refusals, no partial Today; `test/server/descriptor/today.test.ts` — the pure Today output on the
  captured samples. The Today/events process audit is in `snapshot/process-audit.test.ts`.
- `test/server/http/projects.test.ts` — the project-list routes (task-008) on copies of the kanban
  fixture with the file store in a temporary state directory: every refusal compared with a tree
  listing (paths + content hashes, links not followed) taken before it; a local git "dumb HTTP"
  server (`httpRemote`: optional Basic credentials, or never answering) for the authentication,
  credential-URL and cancellation cases; the pinned CLI installed globally on the `PATH` (a fresh
  clone has no `node_modules`). Its TT-INT-06 process audit covers every process of the file (one
  `AuditedRunner`) and makes its own add and clone, so it also passes alone.
  `test/server/projects/` — remote normalisation (`remote.test.ts`) and the undo of a refused clone
  (`clone.test.ts`); `test/server/launcher/project-check.test.ts` — `runLauncher` starts and stops
  the periodic availability check.
- `test/contracts/` — the JSON Schemas of `contracts/` (e.g. `state/state.schema.json`) and the CLI
  contract tests (spec-001 §7, adr-001 D4): `cli-contract.test.ts` builds the three fixtures with
  the CLI of every version of `contracts/matrix.json` (`support.ts`: `cliBuildFor(version)`), runs
  every command of the adapter's static list (`server/src/cli/commands.ts`) through the adapter —
  reads on the fixtures, writes and the archived searches on copies — and every direct reader on
  every file the CLI points at, and checks the §4.1 state resolution against the transitions the
  CLI reports. `schemas.test.ts` validates the samples of `samples/wingfoil-<version>/<fixture>/`:
  real CLI output (`<command>.json`, `memory-history/<id>.json`, on a CLI ≥ 0.3 also
  `custom/memory-history-operations/<id>.json` — `-t 'operations'` re-captures only those —, `version.txt`,
  and the raw stderr of a refused submit `kanban/memory-submit-refused.stderr.txt` — `-t 'refusals'`
  re-captures only those, checked by `api-cli-refusal-schema.test.ts`, task-070) and the
  allow-listed files as found (`files/`), captured with
  `WFUI_CAPTURE_SAMPLES=1 npx vitest run test/contracts/capture-samples.test.ts` (skipped
  otherwise; Prettier leaves `samples/` as captured). The fixtures' commit ids are not stable from
  one capture to the next, and the samples are checked for their shape, not their ids: a
  re-capture whose only change to a `memory-history/` or `memory-history-operations/` file is
  `sha` values is reverted as noise (task-049). A matrix advance re-captures them;
  `cliBuildFor` installs a matrix version other than the pinned one once (`npm install` from the
  registry) into `node_modules/.cache/wingfoil-ui-matrix/<version>` and reuses it.
  The matrix is 0.2.2 and 0.3.2, pinned 0.3.2 (task-046; 0.3.2 in place of 0.3.1 since the runner
  adoption, `governance-evolution-8-plan`): 0.2.2 is the cached build. What the
  versions do differently — the state `memory add` writes (W-21 on 0.2.2), the types of `init
  --template Kanban` (0.3.1 adds `plan`; 0.3.2 as 0.3.1), the `workflow list` branch they answer (`v0.2`, `v0.3`), the
  `memory history` entry definition their entries match (`v0.2`, `v0.3`, task-048) —
  is `behaviours(version)` of `support.ts`, which throws for an unlisted version: a matrix advance
  records the new version's behaviours there. `kanban/directives-list-shadowed.json` of each
  version is made by hand (a built-in directive copied to `directives/custom/`): the capture
  removes it, keep it.
  `capabilities.test.ts` checks `capabilities.json` against its schema and the package README's
  "Supported WingFoil versions" section against `matrix.json` and `capabilities.json`.
  `descriptor-contract.test.ts` checks the action descriptor (spec-003 §9) on the built fixtures:
  every `submit`/`approve`/`reject` of every element, run on a copy, is accepted exactly when the
  descriptor offers it. Its oracle, shared with `test/server/descriptor/`, is
  `test/server/descriptor/standard.ts` (hand-written from the BDD conventions).
- `test/lint/`, `test/docs/` — the `definition-of-done` › refactor gates `lint.clean`, `docs.api.*`, and the lint rules'
  own tests (REQ-SEC-05 `no-shell`, REQ-ARC-05 `methodology-literals`: the rule of
  `lint/methodology-literals.js` reads the fixtures' type and state names from the captured samples,
  so a re-capture updates it); `lint/one-console-per-test.test.ts` the one-console rule (task-053).
- `test/docs/public-text.test.ts` (task-028, dl-006 action 4, dl-005) — the public-text check:
  every tracked text file (`git ls-files`; untracked files are never read, a file with a NUL byte
  in its first 8 000 bytes is binary and skipped) is scanned by `public-text.ts` for absolute
  paths outside the repository — a POSIX path under a standard top-level directory of Linux or
  macOS, a Windows drive path, a `~/` path — and a path not on `public-text.allow-list.ts` fails
  the test as `file:line: path`. Each allow-list entry is a fictitious or generic example with
  its reason (among the standard program locations, `/bin/bash` as the script runner quotes it in a
  notice or a run record, bug-056); none allows a whole root, and an entry no tracked path uses any more fails the test
  with its pattern (delete it). The negative test scans a temporary git repository holding a
  real-looking path per rule in a tracked file (reported) and an untracked one (not read). A new
  example path goes on the allow-list only when it is fictitious or generic; session names stay
  an item of the review checklist (no pattern list is committed, dl-005).

## Browsers

REQ-INT-08 (task-027): the e2e suite runs on the three engines of the pinned Playwright — the
projects `chromium` (Desktop Chrome), `firefox` (Desktop Firefox) and `webkit` (Desktop Safari) of
`playwright.config.ts`, every scenario on each, 100 % passing on each engine. Setup, once per
machine: `npx playwright install chromium firefox webkit` (the browser builds, no administrator
rights) and, for WebKit on Linux, its system libraries `sudo npx playwright install-deps` (done by
the approver on the development machine; a missing library makes every `webkit` test fail at
launch — stop and ask). An engine difference is handled in `test/e2e/support/`, never in a spec
(the clipboard grants of `support/clipboard.ts` are the only one so far); a scenario skipped on an
engine needs the approver's decision, recorded in the task. The `@perf` tests (TT-PERF-04) run on
Chromium only (`grepInvert` of the other two projects) and the timing suite's Playwright part
(`playwright.timing.config.ts`) is Chromium only (RP-44); `test/harness/playwright-config.test.ts`
checks both configs and the scripts.

Where `.github/workflows/gates.yml` exists on the branch, these runs happen on GitHub-hosted runners
(see *CI gates*); the commands below are the same ones its jobs run.

Which run when (task-027 D27-4, the approver's "hybrid"):

- **Inner loop (each task, before handing work back):** `npm run test:e2e:chromium` (the whole
  suite on Chromium) plus the task's own spec files on the three engines,
  `npm run test:e2e -- test/e2e/<own>.spec.ts …` (the global setup builds as for a full run).
- **Gate at the end of every wave and at release validation:** `npm run test:e2e` — the whole
  suite on the three engines; AC-1 of task-027 (100 % on each engine) is proved there.

Note for a narrower run: `--project` takes several values, so `--project chromium <files>` reads
the files as project names; write `--project=chromium` (as the script does).

Run time, measured on 2026-10-13 (default workers — 6 on 12 cores —, `fullyParallel`, other
checkouts running; loads in task-027's Execution Notes): `npm run test:e2e`, 385 tests on the three
engines, **28.5 min** at load 20 → 19 (sum of test durations: Chromium 21 min, Firefox 25 min,
WebKit 19 min); `npm run test:e2e:chromium`, 133 tests, **8.3 min** at load 14.5 → 16.2. Each
engine alone, before task-027's own specs: Chromium 8.2 min, Firefox 14.0 min, WebKit 8.8 min.

## Launch smoke

`npm run test:smoke` (`vitest.smoke.config.ts`, task-025 AC-3, the e2e smoke's `launch`) — excluded
from `npm test` and `test:coverage`, because its `npm pack` runs `prepack`
(`scripts/clean-build.mjs`, which removes `server/dist`, `contracts/dist`, `web/dist` and their
`tsbuildinfo`, then `npm run build`), which rewrites the builds under the bin tests. The smoke
runs `npm` without Vitest's `NODE_ENV=test` (else Vite builds React's development bundle) and
asserts the packed `server/dist` set and a production web bundle. `test/smoke/launch.smoke.test.ts`:
`npm pack --pack-destination <tmp>`, then `npm install <tarball> --prefer-offline` into an empty
folder with the user's npm cache (no network when the cache holds the packages and their
metadata; a cold cache fetches what is missing), then `npx --no -- wingfoil-ui` there (`--no` and
`--`: never a registry fallback) with an isolated home and `WINGFOIL_UI_STATE_DIR`: `--version`,
`--help`, a `--no-open` start (URL line, `GET /` and its script, `GET /api/server` 401 without and
200 with the token, the console address file on the URL line — `0600` in a `0700` folder, no
token — task-058), a stop by SIGINT to the server process (`npx` exits 0, the address file gone
on the stop line) and a Ctrl-C (SIGINT to the process group: `npx` ends by the signal, as npm
does, the address file gone), no process left after either. Each
phase's duration is printed; measured on 2026-10-11 at load 5.1: pack (clean build included)
10.9 s, install 1.6 s, `--version` 0.9 s, start 1.0 s, the whole file ~17 s; tarball 120 files,
514 kB packed, 1.38 MB unpacked.

`npm run test:smoke` is a **gate of every wave** (task-026, AC-3; bug-007 was found only at
release validation): run it at the end of each development wave, after the wave's tasks are
integrated, besides release validation and any task that touches packaging, the launcher or the
bin. The smoke also clones a repository with a committed hook through the installed console
(bug-008): the hooks path of the packed `server/dist` is a regular file and no hook runs.

Do not run `npm test` / `test:coverage`, `test:e2e`, `test:smoke` and `test:publish-smoke` at the
same time in one checkout: each rebuilds `web/dist` (and `server/dist`) in place — the Vitest and
Playwright global setups, and `prepack` (the publish smoke packs too, unless given
`WFUI_PUBLISH_TARBALL`) — so one could read a build the other is rewriting.

## Publish smoke

`npm run test:publish-smoke` (`vitest.publish-smoke.config.ts`, task-029 AC-3, D29-1…D29-3) — the
publish pipeline's `stage` job (`.github/workflows/publish.yml`), run locally; excluded from
`npm test`, `test:coverage` and `test:smoke`. `test/smoke/staging.publish.test.ts` takes the tarball
from `WFUI_PUBLISH_TARBALL` or packs the repository (`prepack` builds), starts a local Verdaccio
(`test/smoke/registry.ts`: the exact-pinned devDependency, a free loopback port, its files in the
test's own `wfui-publish-smoke-*` folder, **no uplink**, a throwaway user whose token stays in that
folder), seeds it with the run-time dependency closure of `package-lock.json` packed offline from
the npm cache (each tarball checked against the lockfile's integrity), then `npm publish`, `npm view`
(the integrity equals the tarball's), `npm install wingfoil-ui@<version>` into an empty folder with a
fresh cache (every `resolved` URL is the local registry's), `npx --no -- wingfoil-ui --version`, a
`--no-open` start, a SIGINT stop with no process left, and the registry's stop. Every npm process
runs behind a dead proxy for anything outside the loopback; the test shows that the public registry
is unreachable in that environment and that an unseeded package is unknown locally. It needs a warm
npm cache (what `npm ci` leaves). The helpers it shares with the launch smoke (`start`, `npxArgs`,
the process-group checks) live in `test/smoke/support.ts`. Run it when packaging or the publish
workflow changes; the publishing guide is [`docs/publishing.md`](../docs/publishing.md).
`test/package/publish-workflow.test.ts` (default suite) freezes the workflow's invariants (triggers,
permissions, job chain, gates, no credential, SHA-pinned actions; the draft `release` job and the
path-free test reports, task-052).

## CI gates

`.github/workflows/gates.yml` (task-071, dl-016; directive `definition-of-done` › *Where the gates
run*) runs the heavy gates on GitHub-hosted runners (`ubuntu-24.04`, Node 22.22.2 — `publish.yml`'s
gate Node), so a task's gates no longer wait for the machine-free slot. Its invariants — triggers,
one run per ref, a limit for every job, read-only permissions, no credential, every action pinned
to the commit `publish.yml` pins, no expression in a `run:` line, the uploads — are frozen by
`test/package/gates-workflow.test.ts`, which also checks that each rule catches a deliberately wrong
copy of the file.

**How a run starts.** Every push of a `task/**` or `design/**` branch, or of the script runner's
`runner/ci/**` refs (the green gate it waits for, dl-040), starts one in the `task` scope;
by hand, on such a branch only: `gh workflow run gates.yml --ref <branch>` (add `-f scope=wave` for
the wave scope, `-f specs='test/e2e/a.spec.ts test/e2e/b.spec.ts'` to choose the own specs). It never
runs on `main`, a tag or pull requests: the first step of `checks` refuses any other ref. One run per
ref: a new push, or a new dispatch, on the same ref cancels the run in progress there — so the phase
branch is not pushed while its `wave` run is in progress (that push cancels it).

**The jobs.** `checks` (typecheck, lint, format:check) comes first and every other job needs it;
then, in parallel:

| Job | Scope | What it runs | Limit |
|-----|-------|--------------|-------|
| `coverage` | both | `npm run test:coverage` (the 80 % thresholds of `vitest.config.ts`), Python 3.12 for the governance suites; artifact `coverage-totals` (`coverage-totals.json`, rebuilt from the json-summary by `scripts/coverage-totals.mjs --source gates`, no path) | 30 min |
| `contract` | both | `npm run test:contract` | 15 min |
| `smoke` | both | `npm run test:smoke` | 20 min |
| `publish-smoke` | both | `npm run test:publish-smoke` (packs on the runner) | 20 min |
| `e2e-chromium` | `task` | `npm run test:e2e:chromium`, in `E2E_SHARDS` shards (2) | 45 min |
| `own-specs` | `task` | the task's own specs on Firefox and on WebKit (one job each) | 45 min |
| `e2e-wave` | `wave` | `npm run test:e2e` per engine and shard (3 × 2 jobs) — replaces `e2e-chromium` and `own-specs`, which it contains | 45 min |
| `repeat` | by hand | with `-f repeat=<n>` (1–200), `-f specs='test/e2e/a.spec.ts'` and optionally `-f engine=firefox` (chromium, firefox or webkit; Chromium by default): those specs on that engine with `--project=<engine> --repeat-each <n>`, no retry (task-100); `specs` is required and validated by `scripts/e2e-own-specs.mjs --explicit` (plain spec paths under `test/e2e/` naming existing files, else the job refuses before Playwright; `package/gates-repeat-step.test.ts` runs the steps); without `repeat` the job does not run (task-091, bug-053) | 45 min |

Run time, measured on 2026-11-08 at commit `33ac2124` (task-071 AC-8; Playwright's default 2
workers on the runner's 4 vCPU): the `task` scope (run `42514947278`) **15.5 min** wall — `checks`
1.4 min, then `coverage` 14.0 min (4118 tests), `e2e-chromium` 8.0 and 12.1 min (162 and 161 tests),
`contract` 2.7, `smoke` 1.1, `publish-smoke` 1.1, `own-specs` 1.0 min each with no spec; the `wave`
scope (run `42516344841`) **14.8 min** wall — `coverage` 13.6 min and the six `e2e-wave` jobs 7.1 to
13.0 min (Chromium 162 + 161, Firefox 156 + 156, WebKit 156 + 156 tests: the 947 of the local wave
gate, which took 49.7 min on this machine). Shard 2 runs about 1.3–1.9× longer than shard 1
(Chromium 1.56×, Firefox 1.82×, WebKit 1.34× in the wave run); the slowest job stays under a third
of its 45-minute limit, so the two shards are kept (D71-3).

**The own specs.** `scripts/e2e-own-specs.mjs` (`test/scripts/e2e-own-specs.test.ts`) picks them: the
`specs` input when given, else the spec files under `test/e2e/` the branch adds, changes or renames
against its merge-base with the phase branch (`PHASE_BRANCH` in the workflow's `env`, the current
release's `design/dev-loop_v…`; changed when the next one is created). None — on the phase branch
itself, or a task with no spec of its own — the job passes with the line `no own e2e spec: nothing
to run on <engine>`; listed specs that select no test on an engine (`performance.spec.ts`, whose
`@perf` tests run on Chromium only) pass there too with the line `no test of the own specs runs on
<engine>: nothing to run`, counted first from `playwright test --list`, captured in a variable (bug-038): a list that fails —
a spec that does not load — fails the step, and the run itself still fails on "No tests found",
so a list it cannot read is run and fails, never passes. Every name must be a plain spec path under `test/e2e/` naming an existing file,
or the job fails with the name escaped. A task that changes only the e2e support
(`test/e2e/support/`) or `playwright.config.ts` runs no spec on Firefox and WebKit before the wave
gate: the script names those files in a `notice:` line; run the affected specs by hand with the
`specs` input when it matters.

**Artifacts.** A Playwright job that fails uploads its HTML report (`--reporter=github,html`, one per
job: `playwright-report-<engine>-<shard>`, `playwright-report-chromium-<shard>`,
`playwright-report-own-<engine>`), kept 14 days; it holds the runner's own paths (stack traces, file
locations), never this machine's. The coverage job uploads only `coverage-totals` — never
`coverage-final.json`, `clover.xml`, `lcov` or the json-summary, which hold a path per file.

**Following a run** (agents and the coordinator): `gh run list --workflow gates.yml --branch <branch>`,
`gh run watch <id>`, `gh run view <id> --log-failed` for the failed steps, `gh run download <id>` for
the artifacts (check them for paths of this machine before quoting them). A gate's evidence in a
task's Execution Notes is the run id, its commit and its result.

**What stays local** (dl-016 item 2): `typecheck`, `lint`, `format:check`, `docs:api` and targeted
`npm test -- <files>` before every push; the suites that touch git under the strict-identity
recipe (*Fixtures* › *Git identity*, dl-011) and the public-text check
(`npm test -- test/docs/public-text.test.ts`) before the push; `test:timing`, alone through the
machine-free slot, at the wave gate and at `pre-release-checks` — a hosted runner's timings are not
this machine's (dl-009). Where `gates.yml` does not exist on a branch, its heavy gates run locally
through the slot, one at a time.

**The wave gate** (dl-016 item 4): the `wave` scope by `workflow_dispatch` on the phase branch's tip,
before its merge into `main`; the merge is then checked to change no file against that tip
(`git diff <tip> <merge>` empty), `test:timing` runs locally, and dl-011's dispatch of `publish.yml`
on `main` follows the push of `main`.

## Timing suite

A test whose verdict depends on elapsed time — a performance budget (REQ-PERF-03, REQ-PERF-06) or a
heavy build racing the test timeout (the TypeDoc build) — fails on a loaded machine although the
code meets its budget (bug-001). Such tests are named `*.timing.test.ts`, live in `test/timing/` and
run only with `npm run test:timing` (`vitest.timing.config.ts`): files sequentially, the load
average printed at the start and with every measurement (`report(label, value)` of
`test/timing/load.ts`, `/proc/loadavg` on Linux). `npm test` and `npm run test:coverage` exclude
them. Run the timing suite alone, through the machine-free slot, at every wave gate and at
`release-conventions` › `pre-release-checks` whatever the diff since its last run (dl-009 action 6),
on a quiet machine (load average well below the core count), and record the printed load with the
result; a failure under load is re-run, not "fixed". Counting tests (processes, events) are not
timing tests and stay in the default suite. A default test of a hostile-input bound asserts the
refusal and that the work terminates under a generous watchdog; its elapsed-time budget is a timing
test (the YAML alias bound: `server/reads/alias-bound.test.ts` and `timing/alias-bound.timing.test.ts`,
bug-068); the child run of the default test is `runInChild` (`harness/child.ts`), whose own test
(`harness/child.test.ts`, task-123) shows that a child that never ends is killed by the watchdog and
that a slow start inside it is not.

`npm run test:timing` also runs a Playwright part (`playwright.timing.config.ts`, W3-47; Chromium
only, task-027): the live-refresh scenarios S-25.2, S-26.1, S-26.2 and S-27.2 (tag `@live-refresh`)
on the real bin, one at a time, with `WFUI_STRICT_REFRESH=1`: the screen must change within 5 s of
the mutation (the commit, the file write or the CLI verb that commits — watcher, event stream,
refetch and render included), and each time is printed with the load (`refreshClock()` of
`test/e2e/support/cold-read.ts`). The same tests in `npm run test:e2e` check the behaviour only (the
screen changes by itself, without a reload) with the cold-read budget, at any load. It also runs
TT-PERF-04 (tag `@perf`, `performance.spec.ts`, task-021): each other view reached by in-app
navigation on the large fixture, 1 warm-up + 20 runs, p95 ≤ 1.0 s asserted and printed with the
load; `npm run test:e2e` runs the same spec with 2 runs and no budget. TT-PERF-01 (task-036, same
spec and tag): Today reached by opening the project — since task-042 (D42-9) a run starts on the
start page `/` (no project, so no notification bell reading Today), opens the project switcher and
presses Enter on the project's row, so the measured path includes opening the project (the header
read) and is not directly comparable with task-036's numbers —, the first open after the start
≤ 5.0 s and 20 warm runs p95 ≤ 2.0 s; the RP-9 "after one commit" runs (an empty commit before each, on a copy of the
large fixture) are printed with the load, not asserted. TT-PERF-02 (task-038, same spec and tag):
on a copy of the large fixture, approvals of distinct `pending` tasks and submits of distinct
`draft` tasks, each timed from the click to the toast showing its commit line, 1 warm-up + 20 runs
per series, p95 ≤ 3.0 s.

Every setup navigation of `performance.spec.ts` (each `openConsole` of TT-PERF-01/04 and of
`presetConsole` for TT-PERF-03/04, and TT-PERF-02's `openConsole` and later `page.goto`) goes through
`setupNavigation` of `test/e2e/support/navigation-retry.ts` (`openSetupConsole`, `gotoSetup`; task-124,
bug-067), the one boundary over `retryNetworkChange`; the other specs are unchanged. When it fails with
`net::ERR_NETWORK_CHANGED` (the host's network changed, not a timing result) it is retried once and
one line `navigation retried after net::ERR_NETWORK_CHANGED: <message>` is written to the console.
Any other error, and a second failure, fail the test as before; the retry wraps the navigation only,
so it is not in a measured time, and no measurement or write (`timeNavigation`, `timeWrite`) is
wrapped. Its tests are `test/harness/navigation-retry.test.ts`, which also scans the spec so that no
`openConsole` or `page.goto` is called outside the boundary.

TT-PERF-07 (task-034, `auto-sync.timing.test.ts`): on the bin with the default interval (60 s), a
commit pushed to the fixture's remote shows one more commit behind in `GET /api/p/:pid` within 65 s
in 10 out of 10 trials, and with `autoFetch` off the bin's `GIT_TRACE` file records no `git fetch`
in 120 s (about 13 minutes in all).

The shapes of task-102 AC-1 (`render-responsive.spec.ts`, tag `@perf`; `distributed-star` and
`distributed-underscore`) assert the longest main-thread task under 200 ms with `WFUI_STRICT_REFRESH`.
Since task-122 (bug-066) `npm run test:timing` runs that spec first and alone, as its own
`playwright test` invocation (`playwright.timing-shapes.config.ts`: one worker, a fresh process),
and `playwright.timing.config.ts` ignores it, so no earlier `@perf` run shares its CPU and heap. The
bound is unchanged; `test/harness/playwright-config.test.ts` checks the split. The bound holds
only with the machine free: three consecutive `npm run test:timing` runs through the slot (load 1.1
to 1.4 at start) measured the longest distributed shape at 107 to 118 ms, while under load 4 to 5
(other loops active) the same head failed 3 of 4 runs, up to 323 ms (task-122, bug-066).
Y-02.1 (task-039, `git-status.spec.ts`, tag `@live-refresh`) runs there with the default 60 s
interval: the sidebar shows "1 behind" within 65 s of the remote commit, printed with the load
(once; the 10-of-10 trials are the API-side test above). Y-04.2 (same spec) is a 5 s live refresh.
Y-05.2 (task-040, `update-push.spec.ts`, tag `@live-refresh`) runs there with the default 60 s
interval and Auto-update on: the copy's HEAD is at the remote's commit within 65 s of it, printed
with the load.

C-07.3 (task-041, `ui-settings.timing.test.ts`): on the bin with the default interval, `autoFetch`
turned off with `PUT /api/settings` right after an automatic fetch ended → no `git fetch` in the
`GIT_TRACE` file for 120 s (about 4 minutes).

A test that runs a long process in a temporary folder uses `TempWorkspace`
(`test/harness/temp-workspace.ts`): `dispose()` in `afterAll` kills the processes still running
(after a test timeout), waits for them, then removes the folder — nothing is left in the temporary
directory.

## Temporary folders

One convention for every temporary folder of the tests and of the console (task-026, bug-008);
a run leaves no `wfui-*` entry in the system temporary directory:

- **The run's temporary root** (`test/harness/temp-root.ts`). The global setup of every runner —
  `test/global-setup.ts` (`npm test`, `test:coverage`, and `test:timing` through
  `test/timing/global-setup.ts`), `test/smoke/global-setup.ts` (`test:smoke`),
  `test/e2e/support/global-setup.ts` (`test:e2e` and the Playwright part of `test:timing`) —
  creates `<system tmp>/wfui-run-<pid>-<time>-<random>/` with an `owner` file (made under a
  staging name, then renamed) and points `TMPDIR`, `TMP` and `TEMP` at its `tmp/` folder
  (`WFUI_TEMP_ROOT` names the root). Every `os.tmpdir()` of the run lands there: test files,
  workers, fixtures, consoles, git, the browsers. The global teardown removes the root its
  process owns, never another one; the next start removes the roots whose owner process is gone
  (a run killed before its teardown) and leaves those of concurrent runs (other checkouts) alone
  (`harness/temp-root.test.ts`).
- **A test's own folder:** `TempWorkspace.create('wfui-<name>-')` (`test/harness/temp-workspace.ts`)
  in `beforeAll`, `dispose()` in `afterAll` — the convention for new tests, required when the
  test runs a process in the folder. Older files with `mkdtemp(path.join(tmpdir(), 'wfui-…'))` and
  `rm` in `afterAll` are kept: they are under the run's root too. A Playwright worker fixture
  removes its folder in `finally` (`support/fixtures.ts`, `performance.spec.ts`).
- **The console** creates no temporary folder: the hooks path of a clone is a regular file of the
  console's own installation (`server/src/projects/clone.ts` `NO_HOOKS_PATH`; git finds no hook
  below a file), so a console killed by SIGKILL leaves nothing behind
  (`test/launcher/clone-hooks.test.ts`: the bin with its own `TMPDIR`, a clone, SIGKILL, restart).
  Its address file (task-058) is written in the state directory, never in the temporary
  directory: every test gives the console a state directory of its own under the run's root.
- **The run's state directory** (bug-030, task-058 AC-9): `useTempRoot` also points
  `WINGFOIL_UI_STATE_DIR` at `<root>/state/`, in the global setup of every runner (the main
  process; the workers and every process they start inherit it, as they inherit `TMPDIR`), so a
  test that starts the console without a state directory of its own — `main()` in process, a
  child with `process.env` — never reaches the state directory of the user who runs the suite.
  The variable wins over `XDG_CONFIG_HOME`, `HOME` and `APPDATA` in the resolution (spec-006 §1),
  so those stay as they are (git and npm read them). `harnessEnv` removes it from its copy: a bin
  test resolves the state directory under its own home, or sets its own; a location test passes
  its own environment. The guard: `harness/temp-root.test.ts` (the resolution in the test process
  and in a child lies under the root; the harness environment has none).
- **The publish smoke** (`test:publish-smoke`) keeps the local registry's files in its own
  `wfui-publish-smoke-*` folder under the run's root; the registry runs detached (its own process
  group), so `test/smoke/registry-cleanup.ts` kills that group on SIGINT, SIGTERM, SIGHUP and exit
  of the test process, besides the normal stop in `afterAll` (`registry-cleanup.publish.test.ts`).
  Like `test:smoke`, it rebuilds `server/dist` and `web/dist` in place through `prepack`.
- **Checking a run:** count the `wfui-*` entries of the system temporary directory before and
  after (`ls -d "${TMPDIR:-/tmp}"/wfui-* | wc -l`); entries of runs in other checkouts that are
  still going are theirs.

Fresh reads (task-026, AC-2; bug-005, task-021 F2): a test that measures or compares a read first
asserts the state it depends on — the `lstat` change or sameness in `fingerprint.test.ts`, the
expected state absent before the change in `live-refresh.timing.test.ts` and in the
`@live-refresh` e2e tests, the view's own read sent after the key press and answered with a 2xx
status in `performance.spec.ts`.

## Fixtures

`buildFixture(kind, { root, now?, cli?, cliVersion? })` builds the `kanban`, `custom` or `unknown`
fixture of `docs/02_requirements/02_bdd/00_conventions.md` (`FIXTURE_KINDS`, type
`BddFixtureKind`) or the `scrum` fixture (task-025 AC-4: `wingfoil init --template Scrum`, the
standard team; tasks pending, draft, approved and deprecated, a bug rejected back to draft, an
approved decision-log; not in `FIXTURE_KINDS`, so no contract samples or descriptor rows; the
`unknown` fixture replaces `init`'s workflows with one of its own, `notes-review`, since its types
are not Kanban's — task-046) with the
pinned CLI (or another build,
for contract tests across the support matrix): a git repository `<root>/<kind>` with the standard
team and elements, its `package.json` pinning `wingfoil`, `node_modules/wingfoil` linked to the
CLI package, and a bare remote `<root>/remotes/<kind>.git` (`origin`, `main` pushed). Setup
commits are dated 4 days before `now`; element commits 1 s apart in the 10 minutes up to
`now − 3 days` (no two commits share a timestamp). Alex is the current identity. Run every
process with `fixture.env`: it isolates git from the user's configuration (no inherited `GIT_*`),
carries no variable of the script runner (`WINGFOIL_RUNNER_*`, `DFD_*`, `WINGFOIL_ELEMENT`, which
the runner's `tests-green` passes on to `npm test`; bug-055) and points `HOME`, `USERPROFILE`,
`APPDATA` and the XDG directories into `fixture.home` (the default clone folder `~/projects` and
the OS state directory land there). The npm cache moves there too: a test that runs `npm`/`npx`
with `fixture.env` sets `npm_config_cache` to the real cache (or runs `node` directly) to stay
offline and fast.

**The `custom` fixture's governance** (governance-alignment-rel-v0.3-plan step 3, decision 16).
`customGovernance(cliVersion)` picks the `.wingfoil/` it imports: from WingFoil 0.3.0 this
repository's live one, composed from the wingfoil-templates packs (its tasks get `sprint: "n/a — …"`;
`minor-v0.1` is in the `exempt` list of `sprint`); for an older CLI the copy frozen before the
adoption, `harness/fixtures/custom-governance-0.2/.wingfoil/` (its README says why: WingFoil 0.2.2
refuses the packs' workflows). Either one is copied without the `ui.yaml` at its root
(`copyGovernance`, task-082 / bug-049): the custom fixture has no UI configuration whatever this
repository's `.wingfoil/` holds — the preset variant below adds one —, nested files of that name
are copied (`harness/fixtures.test.ts` *custom fixture governance*). The descriptor oracle follows: `STANDARD` for the frozen governance,
`STANDARD_PACKS` for the live one (`test/server/descriptor/standard.ts`). The variant *the custom
fixture with the pre-packs states* — `usePrePacksStates(fixture)` on a copy: its `memory.yaml`
replaced by the frozen one and committed, the elements unchanged — runs the scenarios that need an
engine-waiting or gate-waiting state (S-24.2, S-24.4, T-04.2, T-11.2). The variant *the custom fixture with
the sw-life-cycle preset* (task-054) — `usePresetUiConfig(fixture)` on a copy: the shipped preset
rendered by `server/src/presets/ui-config.ts` written to `.wingfoil/ui.yaml` and committed alone as
`chore(ui): apply the WingFoil sw-life-cycle preset` by the fixture's current identity, composable
with `usePrePacksStates` in either order (on CLI ≥ 0.3; below, the custom fixture has the pre-packs
states already) — runs the scenarios of the BDD conventions' *Preset variant* (T2, M2, R5, C1).
The variant *the custom
fixture with the WingFoil 0.3 operations* (task-048) — `addOperations(fixture)` on a copy, CLI ≥ 0.3
only: a phase plan closed by hand (W-04, `finalize`), a task started by hand then parked, a grouped
`start` and a chained `sync`, an `amend` of `dl-002-use-fastify` and a grouped `assign` of two bugs,
dated after the fixture's own commits — feeds the spec-002 §5 check, the route tests, the samples
`custom/memory-history-operations/` and `history-operations.spec.ts`. The variant *the kanban fixture with
a long id* (task-057, spec-011 §8, dl-009 action 9) — `addLongIdElement(fixture, { length?, submit? })`
on a copy: a task whose id is `length` characters long (default 252, the longest WingFoil writes:
`<id>.md` is a 255-byte file name), added by Jordan and, unless `submit: false`, submitted —
feeds the bug-019 route and write tests and the element page's G-01.7 (task-062). The variant *the
kanban fixture with hostile texts* (task-056, bug-027) — `addHostileText(fixture)` on a copy: a task
whose title holds U+202E and U+200B, submitted by Jordan and rejected by Morgan under committed
names holding U+202E (their emails the members'), the reason a 10 000-character line naming the
project and the home folders, then a plain edit commit whose subject and `Reason:` line also hold
ESC, BEL and U+2028 (WingFoil 0.3.1 refuses those in a `--reason`) — feeds the commit-text and
sweep suites. The variant *the kanban fixture with hostile repository texts* (task-072, bug-035) —
`addHostileRepositoryText(fixture)` on a copy: U+202E and ESC (`hostileMark`, served as
`escapedMark`) in the DNA's project, modules, stacks, a role description, the agent's name and a
`paths` value, in Alex's name and email (and his git `user.email`), in a custom directive's name
and title, in a workflow's description, in the `origin` URL (never fetched) and in a state written
by hand on a new task and set back — feeds the repository-text and sweep suites; the sweep also
checks that every GET route the launcher registers is swept and that every display field is
reached by the fixture (*route coverage*, *per-field reach*). The held-gate Given steps (task-069, S-24.5, S-24.6) — on a copy of the custom
fixture, CLI ≥ 0.3, every move a verb run as a member (W-34): `submitToReleasing(fixture)`
(`minor-v0.1` submitted by Alex to `releasing`), `addReleaseLine(fixture)` (`rl-v1`, `version: v1`,
added and submitted by Casey, approved into `active` by Morgan) and `releaseHeldRelease(fixture)`
(`minor-v0.1` approved into `released` by Morgan); with `usePresetUiConfig` they feed the held-gate
route, contract and e2e suites. The project-state Given steps (task-059, `harness/fixtures/progress.ts`;
T-12.4, T-12.5, T-12.6, R-01.5, R-01.7, M-03.2, M-04.3) — on a copy of the custom fixture, CLI ≥ 0.3:
`addSecondRelease(fixture)` (`minor-v0.1` released by the verbs above, `minor-v0.2`, `version: v0.2`,
added by Casey and submitted twice to `in-development`), `draftRelease(fixture)` (`minor-v0.1`
`planning → draft` by the harness's hand transition: no verb makes it, a commit outside the UI) and
`setFrontmatterValue(fixture, id, field, value)` (a top-level field set or added and committed
alone); with `usePresetUiConfig` they feed `server/http/progress-routes` and
`server/http/traceability-routes` (task-074), the unit suites `server/project-state/` (an index
built from the custom fixture's values, `support.ts`), `contracts/progress-api-schema` and
`contracts/traceability-api-schema`, and the AC-7 timing tests of `performance.spec.ts` (`@perf`,
with task-074's `/traceability` warm p95).
The Given step of T-02.6 (task-061) — `addPendingTasks(fixture,
count)` on a kanban copy: `count` tasks added and submitted by Jordan, dated after the fixture's own
commits (`harness/pending-tasks.test.ts`). Fixture content
made with the CLI (a variant, a `memory deprecate`) is built once in a `beforeAll` with
`HEAVY_MS`, never in a test body: each body copies the result and does its own reads (bug-028).

**Git identity** (task-044, bug-020). No commit a test makes may depend on the machine's user
account (a CI runner's account has no full name). The harness `.gitconfig` of `harnessEnv` gives
the author name `HARNESS_GIT_NAME` (`Test Harness`, no team member) and no email — tests of
unidentified users rely on none being set — and sets `user.useConfigOnly`, so git guesses neither
the name nor the email from the account: a commit without a configured email fails on every
machine. A fixture repository carries its member's `user.name`/`user.email` (`as()`); a test that
commits as a member in another clone sets `user.email` there (the name comes from the harness);
a repository built outside a fixture gives its identity explicitly (`-c user.name=… -c
user.email=…`, repository config, or `GIT_AUTHOR_*`/`GIT_COMMITTER_*`). `harness/git-identity.test.ts`
checks the harness configuration. A shell may export `GIT_AUTHOR_*` and `GIT_COMMITTER_*` (agent
sessions did until dl-040 ended task-050's agent identity): `harnessEnv` deletes them with every other `GIT_*`, so a fixture
commit carries its member under them too (`git-identity.test.ts`); a test that builds an
environment from `process.env` deletes the four itself when it commits (`projects/clone.test.ts`
S12). The console's own children keep them (`gitEnv`, `server/process/git-env.test.ts`), and no
test console starts from an environment holding them. To show that a whole run holds on such a machine, put first on
the `PATH` a folder (outside the repository) with a `git` script that runs
`exec <the real git> -c user.useConfigOnly=true "$@"`: the server resolves `git` on the `PATH` and
`harnessEnv` keeps it, so every git process of the run (tests, console, WingFoil CLI) refuses to
guess an identity, whatever any configuration says. git ≥ 2.48 also creates
`refs/remotes/<remote>/HEAD` on fetch (`remote.<name>.followRemoteHEAD`, bug-021), which a git
older than that never does: to cover it too, the same script runs, after a successful `fetch` or
`pull`, `git remote set-head <remote> -a` for every remote that has no `<remote>/HEAD` yet
(task-044 review round 1).

A build takes ~10 s: build once per test file and use `copyFixture(fixture, otherRoot)` for a
fresh copy per test.

Variants (they change only the untracked `node_modules/wingfoil`):

- `installCliStub(fx, { failures })` — the CLI stub: the listed commands fail with the given
  status and stderr, everything else is delegated to the real CLI;
- `installCliStub(fx, { version })` — the version-fake variant: `node_modules/wingfoil` declares
  and answers the fake version, the fixture's own `package.json` pin is left as built;
- `removeCli(fx)` and `envWithoutWingfoil(env, binDir)` — the no-CLI variant (`binDir` keeps
  `git` and `node` on the `PATH`).

A failure is matched on the command's positional words before its first option
(`['memory', 'approve']`), after any global option placed before the command (`--format json`, as
the server invokes the CLI); installing a stub again replaces the previous one.

## Local state

A bin test that needs listed projects before the project-list routes exist seeds
`<WINGFOIL_UI_STATE_DIR>/state.json` with the fixtures' entries (`test/launcher/role-view.test.ts`);
identity tests change `git config user.email` (repository or `--global`, i.e. the harness's
`.gitconfig`) and the team with the pinned CLI (`dna remove` / `dna add team.members`) on a copy.

No test reads or writes the developer's own state directory (spec-006 §1). A test that starts
the console or opens a file store gives it a temporary directory: `WINGFOIL_UI_STATE_DIR`, the
`stateDir` of `LauncherIo`, `openFileStateStore({ dir })`, or the isolated home of `harnessEnv`
(the XDG location under `<root>/home`). Domain and route tests use the in-memory fake
`createMemoryStateStore()`.

UI settings (task-030): a seeded `state.json` may keep `settings: {}` (it reads as the defaults of
spec-006 §2); an `actionLog` entry must be `{ sha, at }` (40 or 64 hex, ISO 8601 UTC) or the file
is kept aside as corrupt. Route tests use the in-memory store and an `InProcessEventBus`; the bin
test `launcher/settings.test.ts` gives every console its own state directory. An e2e console
seeds its settings with `ConsoleOptions.settings` (`support/console.ts`, Wave 5 C2): the given keys
are written into the seeded `state.json`, the others read as their defaults.

Governed writes (task-032): `server/http/element-writes.test.ts` runs the three write routes on
kanban copies with the real snapshot registry over an `AuditedRunner`; a test that asserts "0
processes" for rows 5–6 first reads the project in its current state (`warm()`, as the page does,
D32-3) and changes the copy afterwards for the fresh row-7 and row-9 checks.
`server/cli/governed-verbs.test.ts` characterises the pinned CLI's verbs (W-24, W-28, W-29);
`launcher/element-writes.test.ts` makes one write through the bin. `test/scripts/` tests the
repository's scripts (`action-log-ratio.mjs`, TT-SEC-10; `check-release-tag.mjs` and
`publish-guard.mjs`, task-029; `coverage-totals.mjs`, `test-results.mjs` and
`changelog-section.mjs`, the GitHub Release's assets and notes, each fed inputs that carry paths —
task-052; the bound checks of `backlog-item`, below).

Bound checks of `backlog-item` (dl-028): the script runner runs the checks bound in
`.wingfoil/workflows/bindings.yaml` after each step of a task — design, red, green, refactor —
and the pre check `flow-tdd` before the optional red. This repository's own are
`scripts/project-checks/flow-tdd.mjs` (fails only for `flow: "direct — <reason>"`, so red is skipped)
and `scripts/project-checks/task-tests.mjs` (`tests-red`: red's own files fail, vitest files through
`npm test -- <files>` and `test/e2e/**.spec.*` through `npm run -s test:e2e:chromium -- <files>`;
`--expect green`: `npm test` and red's specs pass, run by hand only); `tests-green` is bound to the
CI alone (dl-040, dl-044): the runner pushes the step's head to `runner/ci/trunk/<element>` and
waits for `gates.yml` there; `red-tests-untouched` and
`commit-trailers` are the runner's common checks (`scripts/checks/`). `test/scripts/project-checks.test.ts`
runs both of ours on a throwaway repository whose `npm test` and `test:e2e:chromium` are a fake,
also with the runner's variables in the environment that starts the run (bug-055). The
heavy gates stay on `gates.yml` (*CI gates*).

Git sync (task-033): `server/http/git-routes.test.ts` and `repository-status.test.ts` start a
console with `server/http/git-console.ts` on a kanban copy (`copyFixture` gives each copy its own
bare `origin`); `remoteCommit()` moves the remote from another clone, so the copy is behind once
fetched. The watcher is off: a change made with git is seen after `check()` or under the write
lock (the fresh state). Process counts separate `transport` (fetch, pull, push) from the reads.
`server/git/transport-facts.test.ts` characterises the git of the machine (`GIT_ALLOW_PROTOCOL`,
automatic maintenance, a local upstream, `pull --ff-only` on a diverged copy; task-034: a merge
commit or a staged squash behind `--ff-only`, tags and branches pruned by `--prune`, the hooks and
askpass programs of unattended runs, a merge under a stopped `git am` — each reproduced with git's
defaults, then held by the arguments used).

Auto-sync (task-034): `server/sync/scheduler.test.ts` drives the timer with fake timers over a
recording work port; `server/sync/auto-sync.test.ts` runs ticks (`SyncScheduler.tick()`) on
`git-console.ts` copies with the settings put in the memory store, one console per test (RP-36 /
D34-5 one test per skip case, task-053); `server/http/auto-push.test.ts`
starts the console with `autoPush` (an optional lower time limit for the held-remote cases).
`launcher/auto-sync.test.ts` runs the bin with `fetchIntervalSeconds` = 15 seeded in its state
(RP-53): the console's real bin also fetches by itself every 60 s by default, which a test that
counts git processes over time must account for (seed `autoFetch: false`).

`secret-scan.ts` is the REQ-SEC-09 scan: `scanForSecrets(paths, values)` searches files and
directories for the given values (the printed token, a planted environment value) and for
credential shapes (URL userinfo, bearer headers, GitHub/GitLab/AWS tokens, session cookies).

`security.ts` holds the REQ-SEC-05 probe (`SHELL_PAYLOAD`, `pwned()`) for every test that passes
user input to a process.

WingFoil 0.2.2 quirks the builder works around: `memory add` always writes `draft` (W-21, the
`unknown` fixture amends the add commit to the first declared state); task transitions after a
waiting state are hand-written `wf(…)` commits (the pre-packs machines; directive `wingfoil-cli`
*Removed entries*, W-34: 0.3.1 accepts them too).
