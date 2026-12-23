# Publishing to npm

**Version:** 0.17 · **Date:** 2026-12-23 (0.17: the approval on npmjs.com, the repository named in the `gh release` commands — dl-042; 0.16: `semver` through `verdaccio` accepted, 19 findings — release-submit-rel-v0.3.2-plan step 6; 0.15: the kept pin `@playwright/test` 1.63.0 — task-092; 0.14: the EBADENGINE result scoped to the Node version run — task-092; 0.13: the accepted dev-only findings after the refresh, `verdaccio` 6.11.3, `engines.node` kept at 22.12.0 — task-092; 0.1: the publish pipeline, the approver's checklist, the
local staging smoke, the differences from WingFoil's pipeline — task-029; 0.2: review round 1 — a
dispatch never promotes, the guard's limit, the dev-only audit findings, what is not verified yet;
0.3: release v0.2.0 — the first version by hand, `stage` verified on Node 22.12.0, the GitHub
Release of v0.2.0 by hand; 0.4: what the first publish showed — an expired npm session answers 404,
the `0.0.0-stage` placeholder, checklist steps 4–6 done, the GitHub Release's assets; 0.5: the
release steps after the packs adoption — `release-commit` in `release-publishing`, `released` by the
approver's `memory approve` after the publication, governance-alignment-rel-v0.3-plan step 3; 0.6: the WingFoil comparison names `release-publishing` › `release-commit` (review round 3 nit); 0.7: the `release` job — a draft GitHub Release after `promote`, made public by the approver; the path-free test reports — task-052, review round 1: the tarball's integrity check before the publish; 0.8: Python set up in `gate` for the default suite's `check_releases.py` test — task-051; 0.9: the accepted dev-only findings of every development dependency, not only the registry — release-submit-rel-v0.3-plan step 7; 0.10: the first tag run — the trusted publisher, `promote`, provenance and the `release` job verified by `v0.3.0`; an unused trusted publisher configuration expires — release-publishing-rel-v0.3-plan step 8; 0.11: the development dependency refresh goes to v0.3.1 — dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1; 0.12: the same findings on the pin `wingfoil@0.3.2` — `governance-evolution-8-plan`)

How `wingfoil-ui` reaches the npm registry: the pipeline `.github/workflows/publish.yml`, the
registry-side setup the **approver** performs once, the steps of every release, and the staging
smoke that runs the same check locally. Planned by `release-planning-rel-v0.2-plan` RP-3 (d),
RP-46, RP-54 and `governance-alignment-rel-v0.2-plan` GA-4; v0.1 was released as a git tag only
(dl-004). Release v0.2 is the first version on npm, `wingfoil-ui@0.2.0`: npmjs.com offers no
trusted publisher for a name with no version, so the approver published it by hand from the tag
run's smoked tarball on 2026-10-20 (checklist step 4; no provenance statement for that version), and
did checklist steps 5–6 right after. Later versions go through the pipeline below.

Agents never configure the registry, never hold an npm credential and never approve: every step
marked *approver* is a human act (CLAUDE.md, *Working with the WingFoil CLI*).

## The pipeline

`.github/workflows/publish.yml`, run by a pushed tag `vX.Y.Z` (release-publishing `tag`):

| Job | What it does | Gate it adds |
|-----|--------------|--------------|
| `gate` | `scripts/check-release-tag.mjs <tag> <sha>`: the tag is annotated, equals `v` + the version of the root and of every workspace `package.json` and of `package-lock.json` (its `version`, `packages[""]` and each workspace entry), points at the commit built (`<sha>` peeled to its commit), and that commit is on `origin/main`. Python 3.12 is set up (`actions/setup-python`) for the default suite, which runs `python3 docs/03_backlog/X_tools/check_releases.py` (task-051). Then `npm ci`, `typecheck`, `lint`, `format:check`, `test:coverage`, `test:smoke`, and `npm pack` **once** (its `prepack` builds from a clean tree); the tarball is the run's artifact. | the repository gates |
| `stage` | `npm run test:publish-smoke` on **that** tarball, on Node 22.12.0 (the `engines` floor): see [Local staging smoke](#local-staging-smoke). | the package installs from a registry and starts |
| `promote` | Only for a tag, in the GitHub environment `npm-publish`: waits until the approver approves the deployment, then `npm stage publish ./dist-pack/*.tgz --provenance --access public` through the npm trusted publisher (GitHub OIDC, `id-token: write`, permission limited to staging). | (1) the `npm-publish` approval; (2) the npm stage queue |
| `release` | Only for a tag, after `promote`: a **draft** GitHub Release of the tag (`gh release create "$GITHUB_REF_NAME" … --draft --verify-tag`), with the gate's notes and, as assets, the tarball `promote` staged, `coverage-totals.json` and `test-results.md`. No checkout, no install: three artifact downloads and `gh`, with the job's own token (`contents: write`, this job alone) on the create step only. | the approver makes the draft public after `npm stage approve` ([Every release](#every-release), step 5) |

The staged version is **not live**: it goes live only when the approver runs `npm stage approve`
with 2FA. The workflow holds no npm credential — no secret, no token variable, no npm user config,
no `registry-url`; the one token is the `release` job's own, for `gh`. A plain `npm publish` from a checkout stops at the root `prepublishOnly`
(`scripts/publish-guard.mjs`): a guard against mistakes, which `npm publish --ignore-scripts`
skips — the control is on the registry: the trusted publisher limited to staging and "disallow
tokens" (checklist steps 5 and 6). `test/package/publish-workflow.test.ts` (default suite) freezes these
invariants: triggers, permissions, the job chain and environment, the gates in order, the staging
smoke on the gate tarball, `npm stage publish` with `set +x` first, no live publish, no
credential, Python set up before `test:coverage`, every action pinned to a commit SHA, no expression in a `run:` line; for `release`
(task-052): the same condition as `promote`, `contents: write` there alone, its steps exactly the
three downloads and the draft create, the three assets, and that no coverage report is uploaded.

**Test reports.** The gate's one suite run chooses its reporters on the command line of the
runner (`--coverage.reporter=text --coverage.reporter=json-summary --reporter=default
--reporter=json --outputFile.json=coverage/vitest-results.json`), so a local `npm run
test:coverage` keeps Vitest's defaults. Both files it writes hold absolute paths (per-file
coverage entries; file names, test titles, failure messages) and are never uploaded:
`scripts/coverage-totals.mjs` keeps the four `total` figures and the commit, and
`scripts/test-results.mjs` writes the counts per suite (the first folder under `test/`; files,
files failed, tests passed, failed, skipped), the version, the commit and the run URL — both from
fixed fields only, checked by `test/scripts/coverage-totals.test.ts` and
`test/scripts/test-results.test.ts` on inputs that carry paths. On a tag,
`scripts/changelog-section.mjs` writes the notes: a preface (install line, run) and the
version's `CHANGELOG.md` section with its relative links absolute to the tag; a tag with no
section fails the gate, before anything is staged.

**Dry run before tagging.** *Actions → publish → Run workflow* (`workflow_dispatch`) runs `gate`
and `stage` only, on whatever ref it is started on — `main`, another branch or a tag: the gates on
a GitHub runner, the smoked tarball and the test reports as artifacts. A dispatch **never
promotes** and never makes a Release: `promote` and `release` require
`github.event_name == 'push'` (a manual run on a tag ref has `ref_type == 'tag'` too),
and the environment admits `v*` tags only. On a branch the tag checks are skipped.

**Only a real tag push proves** the OIDC trusted publisher, the `npm-publish` approval,
`npm stage publish` and the provenance statement: the local npm (11.6.2 on 2026-10-17) has no
`stage` command, and none of these exist outside GitHub Actions and npmjs.com.

**Verified on a runner:** `gate` (Node 22.22.2) and `stage` (Node 22.12.0), by the third
`workflow_dispatch` dry run on `main` (run `39451186680`, 2026-10-20: `test:coverage`, `test:smoke`
4/4, `test:publish-smoke` 11/11; the first two dry runs found bug-020, bug-021, bug-022).
**Verified by a tag run:** the `npm-publish` approval, the trusted publisher, `npm stage publish`
with the provenance statement and the `release` job's draft, by the `v0.3.0` tag run
(`44130478400`, 2026-11-17: staged id `ce56da87-…`, the provenance in the Sigstore transparency
log, the draft's tarball equal to the staged one; live after `npm stage approve`). Its first
`promote` failed with `ENEEDAUTH`: the trusted publisher configuration made for `0.2.0` had
expired unused (checklist step 5); re-added, *Re-run failed jobs* staged the version
(`release-publishing-rel-v0.3-plan` step 8).

## Approver checklist (registry-side setup, once)

Done by the approver **before `release-submit`** of the first release published to npm (when step 4
applies, steps 5–6 come right after that first version). If a step is missing then, the release
ships as a git tag only and a decision-log records it, as dl-004 did for v0.1 (RP-46).

1. **Package name.** `npm view wingfoil-ui` answers `E404` (the name is free; `curl -s -o /dev/null
   -w '%{http_code}' https://registry.npmjs.org/wingfoil-ui` printed `404` on 2026-10-17). If it
   answers a package, stop: the name is taken.
2. **2FA on the approver's npm account** (npmjs.com → account → Two-Factor Authentication). Staged
   publishing requires it: approving a staged version prompts for it.
3. **GitHub environment `npm-publish`** (repository Settings → Environments → New environment):
   *Required reviewers* = the approver; *Deployment branches and tags* = *Selected branches and
   tags* with one rule, ref type **Tag**, pattern `v*`. Without it GitHub creates the environment
   unprotected on the first run and `promote` would not wait.
4. **First publish of a new name (check this first on npmjs.com).** npm's documentation does not say
   whether a trusted publisher can be configured for a name that has no version yet (unverified on
   2026-10-17; answered on 2026-10-19 — see the end of this step). If npmjs.com offers *Trusted
   publishing* for `wingfoil-ui` before a first version, go to step 5. If it does not, the approver
   publishes the **first** version by hand, with 2FA, from the tarball the pipeline built and smoked
   — download the `wingfoil-ui-tarball` artifact of the tag run (or of a dry run on the tagged
   commit), check its name and version, then
   `npm publish wingfoil-ui-<version>.tgz --access public`.
   That one version has no provenance; no token is created at any time. Then do step 5 for every
   later release. For `wingfoil-ui` (2026-10-19) npmjs.com offered no trusted publishing before a
   first version: `0.2.0` followed this path on 2026-10-20, with the tag run's `promote` deployment
   rejected. What that publish showed:
   - **Check the npm session first** (`npm whoami`; `npm login` if it fails — a short-lived session,
     revoked by `npm logout`, not a token the repository or the workflow ever holds). With an
     expired session `npm publish` printed the tarball details, then `E404 Not Found - PUT
     https://registry.npmjs.org/wingfoil-ui`: npm answers an unauthenticated write with 404, not
     401; nothing was published.
   - **The first publish of a name is processed for a few minutes.** npm answered
     `Your package is being processed and may take a few minutes to become available` and
     `+ wingfoil-ui@0.2.0`; meanwhile the registry listed only a version `0.0.0-stage` ("Temporary
     package placeholder for staged publishing", 2 files) as `latest`, and `npm view
     wingfoil-ui@0.2.0` answered `E404`. Under three minutes later `0.2.0` was listed and `latest`;
     the placeholder stays in the version list.
   - **Post-check:** `npm view wingfoil-ui@<version> dist.integrity` equals the integrity of the
     artifact's tarball (`npm publish` prints it too), and an install by name in an empty folder
     runs `npx --no -- wingfoil-ui --version`.
5. **Trusted publisher** (npmjs.com → package `wingfoil-ui` → Settings → Trusted publishing →
   GitHub Actions): organization `wingfoil`, repository `wingfoil-ui`, workflow `publish.yml`,
   environment `npm-publish`, permission **limited to staging (stage only)**. It is keyed on the
   repository and the file name: a rename or transfer of either must be mirrored there.
   `package.json` `repository.url` matches this repository, as npm requires
   (`test/package/pack.test.ts`).
   A new configuration is *Pending validation* until a publish uses it, and one left unused
   **expires** (npmjs.com: "This trusted publisher configuration has expired. Delete it and
   create a new one."); `promote` then fails with `ENEEDAUTH` and stages nothing. Before pushing
   a release tag, check that its status is not *Expired*; if it is, delete it and add it again
   with the same values (the `v0.3.0` tag run, `release-publishing-rel-v0.3-plan` step 8).
6. **Publishing access** (package Settings → Publishing access): *Require two-factor
   authentication and disallow tokens*, so no token of any kind can publish `wingfoil-ui`.

## Every release

1. `release-submit` checks the release, moves it to `releasing` and ends with the approver's
   `approve-release`: the OK recorded in the run's plan and, on the workflow engine, `workflow
   finalize --step <the key workflow next prints> --reason "…"` — **never `memory approve` on the
   release there**: `releasing` is a gate, its approve moves the release to `released` at once and
   skips the publication. The console and `workflow status` offer that Approve as soon as the
   release is `releasing`: ignore it until step 6. Then `release-publishing` `release-commit` makes
   the release commit (versions `X.Y.Z` in every `package.json` and the lockfile, CHANGELOG section)
   on `main`, and `staging-rehearsal` runs `npm run test:publish-smoke` on it; optionally run the
   dry run above on it.
2. `release-publishing` `tag`: the annotated tag `vX.Y.Z` on `main`; pushing it needs the
   approver's OK. `gate` and `stage` run unattended.
3. **Approver:** review the `promote` deployment of the run (*Review deployments* → `npm-publish`
   → Approve). Rejecting it ends the run with nothing staged. `promote` prints the stage id.
4. **Approver:** inspect, then approve on npm (npm ≥ 11.15.0; without a global upgrade run each
   through `npx -y npm@11.19.0 …`):

   ```bash
   npm stage list wingfoil-ui          # the stage id; no other version should be pending
   npm stage view <stage-id>           # what is staged and its tag (`latest`)
   npm stage approve <stage-id>        # 2FA prompt — the version goes live
   npm view wingfoil-ui dist-tags      # after: `latest` names this version
   ```

   The approval can also be given on npmjs.com, as for v0.3.2: the stage queue is under the account
   menu → *Staged Packages*. A freshly staged
   version may first show an automated review, during which *Approve* is not available (WingFoil's
   runbook, v0.2.2). A bad staged version is discarded with `npm stage reject <stage-id>`: it never
   goes live.
5. **Approver: make the draft GitHub Release public** once the version is live. The run's
   `release` job created it right after `promote` (a draft is visible to repository writers only):

   First check the draft on GitHub (notes, the three assets: `wingfoil-ui-X.Y.Z.tgz`,
   `coverage-totals.json`, `test-results.md`) and that its tarball is the version npm serves —
   the two lines must be equal:

   ```bash
   npm view wingfoil-ui@X.Y.Z dist.integrity
   echo "sha512-$(gh release download vX.Y.Z -R wingfoil/wingfoil-ui -p 'wingfoil-ui-X.Y.Z.tgz' -O - | openssl dgst -sha512 -binary | openssl base64 -A)"
   ```

   Then publish it:

   ```bash
   npm view wingfoil-ui@X.Y.Z version && gh release edit vX.Y.Z -R wingfoil/wingfoil-ui --draft=false --latest
   ```

   The `&&` publishes only when npm answers the version.
   After a **rejected** stage, delete the draft (the tag stays):
   `gh release delete vX.Y.Z -R wingfoil/wingfoil-ui --yes`.
   If the `release` job failed (nothing created), *Re-run failed jobs* re-runs it alone; if it
   failed after creating the draft, delete the draft first.
6. `release-publishing` `publish` post-check: `npm view wingfoil-ui@X.Y.Z version` answers the
   version; then `mark-released`: **the approver** runs `memory approve <release> --reason "…"`
   (`releasing → released`) — the only moment the release is approved (directive
   `release-conventions`).

**At release validation** (before `release-submit`), re-check the dependency audit: `npm audit
--omit=dev` must report 0 vulnerabilities (what the published package installs), and `npm audit`
is compared with the accepted dev-only findings (the local registry's, see
[Local staging smoke](#local-staging-smoke), and the other development dependencies' below); a new
finding outside that list is a decision for the approver.

**Accepted dev-only findings of the other development dependencies** (the approver, 2026-11-17,
release v0.3, option A of `release-submit-rel-v0.3-plan` step 7; `npm audit --json` on `main`
`3ed28dec`, 34 findings in all — 3 critical, 4 high, 27 moderate — with `npm audit --omit=dev` 0):
besides the registry's own (below), `body-parser` (high), `qs` and the `@verdaccio/*` packages
(moderate, through `minimatch`) of `verdaccio` 6.10.5 (6.11.3 since task-092); `hono`, `@hono/node-server` and `zod` (high)
through `@modelcontextprotocol/sdk` of the pinned CLI `wingfoil@0.3.1` (and of `wingfoil@0.3.2`, pinned since `governance-evolution-8-plan`: `npm audit --json` gives the same 34 findings, `--omit=dev` 0, 2026-11-19); `undici` (high) of `jsdom`
30.1.2, the web tests' environment; `minimatch` (moderate) of `eslint`, `typescript-eslint` and
`typedoc`; `zod` of `eslint-plugin-react-hooks`. None reaches the published package: they run only
in linting, the tests, the API docs build and the staging smoke, on this machine or a CI runner.
Status: **accepted risk** for v0.3; a refresh of the development dependencies (most of them have a
fix in range; `typedoc`'s is not usable) is part of v0.3.1 (`dl-021-scope-and-order-of-the-releases-from-v0.3.1-to-v0.4.1`).

**Accepted dev-only findings after the refresh** (task-092, `trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned`,
approver-side run of commit `2691f25e`, Node 22.21.0 / npm 11.6.2): `npm audit` reports 18 findings
(0 critical, 0 high, 18 moderate), `npm audit --omit=dev` reports 0. The 18 are `minimatch`
through `typedoc` and the `@verdaccio/*` packages of `verdaccio` 6.11.3 (`verdaccio`,
`verdaccio-audit`, `verdaccio-htpasswd`, `@verdaccio/auth`, `config`, `core`, `hooks`, `loaders`,
`local-storage-legacy`, `logger`, `logger-commons`, `middleware`, `package-filter`, `signature`,
`tarball`, `url`); the critical and high findings listed above are gone. Reason they stay: no fix
is usable in range (`typedoc`'s, as before) and they run only in the API docs build and the staging
smoke, on a machine or CI runner, never in the published package. Status: **accepted risk**
(moderate, dev-only); re-checked at release validation.

**Accepted at the release validation of v0.3.2** (the approver, 2026-12-22,
`release-submit-rel-v0.3.2-plan` step 6; `npm audit --json` on `main` `4871d266`, Node 24.22.3 /
npm 11.19.1): `npm audit` reports 19 findings (0 critical, 0 high, 19 moderate), `npm audit
--omit=dev` reports 0. The 19th is `semver` (Regular Expression Denial of Service in range parsing,
GHSA-rfgr-cjwv-66j6) through `@verdaccio/core` and `@verdaccio/package-filter` of `verdaccio`
6.11.3; `minimatch` now also carries GHSA-c859-jr93-m5j4, through the same `typedoc` and
`@verdaccio/core` paths. Reason they stay: as above, they run only in the API docs build and the
staging smoke, never in the published package. Status: **accepted risk** (moderate, dev-only);
re-checked at release validation.

**Kept pin: `@playwright/test`, `playwright` and `playwright-core` at 1.63.0** (task-092,
`trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned`, commit `90fba817`;
`@playwright/test` is an exact version in `package.json`). Reason: with `@playwright/test` 1.65.1
(Firefox 159.0, playwright firefox v1572) the `gates.yml` `scope=wave` run 45283632876 on
`1398b53f3ab808b9d4026f14cd86370ef8bff31a` showed 127 `Page crashed` failures on Firefox, across
every spec (shard 1: 61, shard 2: 66); run 45219044794 showed the same (approver's evidence,
N-017). The version change is the **inferred** cause, not yet confirmed: the next wave run on the
pinned version confirms or refutes it. The pin stays until a later Playwright release is shown
green on the three-engine wave; `npm outdated` lists it as a pin kept on purpose.

**`engines.node` stays `>=22.12.0`** (task-092, decision N-001 left to design; D29-5). The strictest
`engines` in `package-lock.json` are dev-only: `jsdom` 30.1.x, `@asamuzakjp/css-color`,
`@asamuzakjp/dom-selector` and `w3c-xmlserializer`, `^22.22.2 || ^24.15.0 || >=26.0.0` (already so
before the refresh); `undici` `>=22.19.0`; the run-time closure's strictest is `>=22.12.0`. The
field describes what the *published* package needs, so it follows the run-time closure; raising it
to 22.22.2 would refuse users the package runs on. The dev toolchain runs on 22.22.2 in CI
(`gates.yml`, `publish.yml` `gate`), where `npm ci` prints no `EBADENGINE`. Executed result: on
Node 22.21.0 (the only version tried) `npm ci` printed four `EBADENGINE` warnings, for those four
dev packages, before and after the refresh. Derived from the lockfile's `engines`, not executed:
Node below 22.19.0 also falls short of `undici` 8.13.1 (`>=22.19.0`), so the warnings there are
not limited to those four; no other Node 22.x version was run. The four `package.json` files, `README.md`, `docs/cli-reference.md` and the
launcher keep 22.12.

**A failed gate or stage** stages nothing (`promote` needs `stage`). Fix on `main`; the approver
decides whether the same version is tagged again on the fixed commit (nothing was published) or a
patch version follows. **A bad version that went live** is never unpublished (npm's policy, and
others may depend on it): the approver runs `npm deprecate wingfoil-ui@X.Y.Z "broken: <reason> —
upgrade to X.Y.Z+1"` and the fix ships as a patch release through the same tag flow.

**GitHub Release.** From v0.3 the `release` job creates it as a **draft** after `promote`, and the
approver makes it public after `npm stage approve` (step 5). Decided by the approver on
2026-11-04 (task-052 D52-1, "q1-a"): of a draft made public by the approver, an approver-gated
environment with a bounded wait on npm, and WingFoil's unattended 330-minute poll, the draft keeps
the only write token alive for minutes and announces nothing before the approver's act; assets
`coverage-totals.json` ("q2") and a generated `test-results.md` ("q3"); no `.wingfoil/` change
("q4"). For `v0.2.0` the approver asked for one by hand: once `npm view wingfoil-ui@0.2.0 version` answered, it was created by hand on the
approver's OK (2026-10-20) — `gh release create v0.2.0 --verify-tag --title v0.2.0 --latest`, notes
= a short preface (the hand publish, the tag run, the local test results) and the CHANGELOG section
`[0.2.0]` with its relative links made absolute to the tag; assets = the published tarball,
`coverage-summary.json` (the totals of the release tree's local `test:coverage`) and
`test-results.md` (the pre-release checks). The full local coverage reports (`coverage-final.json`,
`clover.xml`) are not attached: they hold the machine's absolute paths (dl-005); the automatic
assets are rebuilt with fixed fields for the same reason ([Test reports](#the-pipeline)).

## Local staging smoke

`npm run test:publish-smoke` (`vitest.publish-smoke.config.ts`, `test/smoke/staging.publish.test.ts`,
`test/smoke/registry.ts`) — the `stage` job, run locally (AC-3). It is a heavy gate: run it when
packaging or `.github/workflows/publish.yml` changes (CLAUDE.md, *Checks*).

1. The tarball: `WFUI_PUBLISH_TARBALL` when set (the pipeline passes the gate's), otherwise
   `npm pack` (its `prepack` builds).
2. A local Verdaccio — the exact-pinned devDependency `verdaccio@6.11.3` — on a free loopback port,
   its config, storage and user file in the test's own `wfui-publish-smoke-*` folder under the
   run's temporary root, with **no uplink**. It is seeded with the run-time dependency closure of
   `package-lock.json` (from the root's `dependencies`), packed offline from the npm cache
   (`npm pack <resolved URL> --offline`), each tarball checked against the lockfile's integrity.
   A throwaway user is registered for the run; its token lives only in a user config of that
   folder.
3. `npm publish <tarball>` to it; `npm view wingfoil-ui@<version> dist.integrity` equals the
   tarball's.
4. `npm install wingfoil-ui@<version>` into an empty folder with a fresh npm cache: every installed
   package's `resolved` URL is the local registry's.
5. `npx --no -- wingfoil-ui --version` prints the version; a `--no-open` start answers `GET /` and
   `GET /api/server` with the token; SIGINT stops it with exit status 0 and no process left; the
   registry stops and its port no longer answers.

It never contacts the public registry: every npm process runs with a dead proxy for anything
outside the loopback (`npm_config_proxy`, `npm_config_https_proxy` and the usual proxy variables
pointing at a closed loopback port, `noproxy` = the loopback), and the test shows both that a
request to `https://registry.npmjs.org/` fails in that environment and that a package nobody seeded
is unknown to the local registry. It needs a warm npm cache holding the lockfile's tarballs — what
`npm ci` leaves.

**Audit findings of the registry (dev-only).** `verdaccio@6.10.5` (replaced by 6.11.3, task-092) brought 9 `npm audit` findings
(3 critical, 6 high on 2026-10-17): `handlebars` (through `@verdaccio/hooks`), `braces`,
`micromatch`, `fast-glob`, `globby` (through `@verdaccio/local-storage-legacy`) and `compression`.
`npm audit --omit=dev` reports 0: none reaches the published package. The exposure is a
devDependency running only during the smoke, bound to the loopback, with no uplink, for about a
minute, serving packages the smoke itself put there. Status: **accepted risk (the approver,
2026-10-17)** (task-029 review round 1, R2); re-checked at release validation.

The run leaves no `wfui-*` entry and no Verdaccio process ([`test/README.md`](../test/README.md),
*Publish smoke*, *Temporary folders*).

## Differences from WingFoil's pipeline

Compared against the public repository `wingfoil/wingfoil`, branch `main` at commit `07292cf`
(2026-10-17; `.github/workflows/publish.yml` last changed in `17bb863`, 2026-10-16), its
`.github/workflows/publish.yml` (header runbook and jobs) and `scripts/publish-staging.cjs`. The two
gates of RP-54 — the `npm-publish` environment and `npm stage publish` through a stage-only trusted
publisher, made live by the approver's `npm stage approve` with 2FA — are the same.

| Topic | WingFoil | WingFoil UI | Why |
|-------|----------|-------------|-----|
| Triggers | `vX.Y.Z` tag push only; local runs with `act` (`if: !env.ACT` guards) | tag push, plus `workflow_dispatch` running `gate` and `stage` only, on any ref (promote needs a `push` event); no `act` guards | this repository has no other CI: without a manual run the tag would be the suite's first run on a GitHub runner (D29-4); `promote` needs a tag, so a local `act` run cannot stage either |
| Release line | the tag's commit on `main` or on `release/X.Y` of its own X.Y | on `origin/main` only | release-publishing tags on `main`; no maintenance branches yet |
| Tag checks | `check-release-tag.cjs` in three steps, also `server.json` versions | `check-release-tag.mjs`, one step: annotated, `v` + root, workspace and lockfile versions (a glob workspace entry is refused), the commit built (peeled), on `origin/main` | no `server.json`; the workspaces carry the version (release-publishing `release-commit`) (D29-13) |
| Gate content | `build`, `test:report` (Jest with coverage and JSON), `lint`, a test-results summary, `npm publish --dry-run`, `npm pack --ignore-scripts`; test reports uploaded (the full `coverage-summary.json`, `lcov.info`, `jest-results.json`) | `typecheck`, `lint`, `format:check`, `test:coverage` (its reporters chosen on the runner), `test:smoke`, `npm pack` with `prepack` (clean build); uploaded: `coverage-totals.json` and `test-results.md` rebuilt with fixed fields, and on a tag the Release notes | the gates named by task-029 AC-1; no report holding a path is uploaded (dl-005, task-052); the notes are made in `gate` so a missing CHANGELOG section fails before the stage |
| Stage job install | no `npm ci`: the staging script installs Verdaccio itself into its work folder | a full `npm ci` (dev dependencies included) before the smoke | the smoke is a Vitest file, the pinned Verdaccio comes from the lockfile, and the npm cache it fills is what the registry is seeded from offline |
| Staging registry | `verdaccio@6` installed at run time into the work folder, fixed port 4873, an uplink to npmjs for the dependencies (none for the package under test) | `verdaccio@6.11.3` as an exact-pinned devDependency, a free loopback port, **no uplink**: seeded offline with the lockfile's run-time closure; npm behind a dead proxy | AC-3: the smoke never contacts the public registry; the lockfile pins Verdaccio and its dependencies by integrity; worktrees run concurrently (D29-1, D29-2) |
| Staging install and check | `npm install -g`, then `wingfoil --version` must be `<version> (<commit>)` — `--expect-commit "$GITHUB_SHA"` ties the installed tarball to the tagged commit — plus an init smoke | `npm install wingfoil-ui@<version>` into an empty folder, `npx wingfoil-ui --version` = the version, a `--no-open` start with an authenticated API read, SIGINT stop; the published tarball's integrity equals the gate's | the README's install path is a local install and `npx`; the launcher prints no commit, so nothing ties the tarball to `$GITHUB_SHA` beyond the gate's tag checks and the artifact hand-over |
| Staging implementation | a standalone script (`npm run publish:staging`) with its own signal handling and teardown | a Vitest file reusing the launch smoke's helpers (`test/smoke/support.ts`), teardown in `afterAll`, folders under the run's temporary root | task-029 Implementation Notes: reuse `test/smoke/`; the temp-folder convention of task-026 (D29-3) |
| Node versions | `gate` and `stage` 22.12.0, `promote` 24.21.0 | `gate` 22.22.2, `stage` 22.12.0, `promote` 24.21.0 | the dev toolchain declares more than the runtime floor (`jsdom` `^22.22.2`); the installed package still starts on the `engines` floor in `stage` (D29-5) |
| dist-tag | explicit `--tag`: `latest`, or `latest-X.Y` for a patch of an older line (`npm-dist-tag.cjs`) | no `--tag`: npm applies `latest` and refuses a version lower than the current `latest` | one release line; WingFoil's header notes that an explicit tag switches npm's guard off (D29-6) |
| After the stage | `release` job: checkout, setup-node, notes, then an unattended bounded poll (`wait-npm-version.cjs`, 330 min inside `timeout-minutes: 345`) and a **public** Release once the version is live; `mcp-registry` job | `release` job: a **draft** Release right after `promote` (`timeout-minutes: 10`, no checkout or install, three artifact downloads and `gh`); the approver makes it public after `npm stage approve` with `npm view … && gh release edit … --draft=false --latest` | the approver's choice (task-052 D52-1 (a)): the write token lives minutes, not hours, and no environment or poll code is added; WingFoil UI is not an MCP server (D29-7) |
| `prepublishOnly` | build, test with coverage, lint (the gate of a publish from a checkout) | stops a plain `npm publish` from a checkout (`scripts/publish-guard.mjs`; `--ignore-scripts` skips it) | the pipeline is the only way to publish, enforced on the registry (checklist steps 5, 6); the staged tarball runs no lifecycle script (D29-8) |
| `publishConfig` | `registry`, `access: public`, `provenance: true` in `package.json` | none: `--provenance --access public` on the `npm stage publish` line | keeps the local registry's publish free of provenance without an override flag in `package.json` |
| First publish | the runbook records a stage-only token, revoked once the trusted publisher existed | no token at any time: if npm requires an existing package for a trusted publisher, the approver publishes the first version by hand from the pipeline's smoked tarball | task-029 AC-1: no token in the repository or the workflow (D29-10) |
| Action pins | the same SHA-pinned releases; a test freezes the SHA ↔ tag table | the same SHAs; a test checks every `uses:` is a 40-hex SHA with a release-tag comment | the table is checked by hand (`git ls-remote`) when a pin changes |

WingFoil is the reference, not a dependency: a change there is mirrored here by a later task, and a
difference that looks like something WingFoil should change is reported as feedback
(`docs/wingfoil-feedback/`), not edited here.
