# WingFoil UI

Local web UI for [WingFoil](https://github.com/wingfoil/wingfoil)-governed projects, served by a
local server that drives the `wingfoil` CLI.

> **Status: v0.3 — Project state, released as `0.3.0`, with its patch v0.3.1 — Corrections, released
> as `0.3.1`** (git tag `v0.3.1`, npm `wingfoil-ui@0.3.1`; security, display and layout fixes:
> [CHANGELOG](CHANGELOG.md) *[0.3.1]*; the previous release `v0.2.0` was *Unblock*); its patch
> **v0.3.2 — New features on the screens already shipped** is in release validation, not tagged yet
> (a home page, *Traceability* and Memory list additions, badges, fixes: [CHANGELOG](CHANGELOG.md)
> *[0.3.2]*). See on *Today* what requires you, where the project stands and what happened last,
> decide gates and submit work through the project's own WingFoil CLI, follow every reference on
> *Traceability*, read the project's `.wingfoil/ui.yaml` or apply a preset, and keep your copy in
> sync with its remote. No editing, no workflow views and no agents yet (see [What v0.3 does not
> do](#what-v03-does-not-do)).

## What it is

`wingfoil-ui` starts a small Node.js server on your machine and opens the console in your browser.
For each project you add, the server runs **that project's own** `wingfoil` CLI (the one pinned in
its `node_modules`, else the one on the `PATH`) and reads its git repository; the browser shows the
result. Every governed change is a `memory submit`, `approve` or `reject` of that CLI, which makes
WingFoil's own `wf(…)` commit; the console edits no project file itself, except *Use preset*,
which writes `.wingfoil/ui.yaml` for a project that has none and commits it alone. The console is
reachable only from your machine: the server listens on the loopback addresses only, and every API
request needs the session opened with the token printed at start.

What v0.3 offers:

| Area | What you get |
|------|--------------|
| Projects | add a local folder or clone a remote; switch between projects; remove one from the list (its files are not touched); unavailable projects marked with the reason; *(v0.3.2)* a home page with one card per project, its completion and the items requiring you |
| Project header | the project's WingFoil version against the supported range, missing capabilities, your identity (the git author email WingFoil authorises), the role view for members with several roles, read-only notices, *How to join* for a user not in the team, the notification bell (what requires you, the last Memory events) |
| Today | the project's start page: the **progress card** (current scope, project completion, iterated, open defects, pending gates), *Requires you* with one action per item, *Waiting on others* with who must act — each with type and state filters, short ids and entry dates —, *Your roles* as role tags, *Recent activity*; *(v0.3.2)* a count badge on its sidebar entry |
| Memory | every element type of `.wingfoil/memory.yaml` with counts, state filters (also the states of a bucket), *Missing required references*, *local changes* markers, live refresh; *(v0.3.2)* a text filter by title or id |
| Traceability | every reference (a pattern of `ui.yaml` or another element's id) with its linked elements and completion, in the current release or the whole project, with filters and an inline detail; *(v0.3.2)* rows of one height and a *Show bugs* checkbox |
| Element page and side panel | the element as a page (also by short id) or in a side panel over Today and the bell; state machine, rejection banner, summary rendered as Markdown and the whole document, references (missing required fields flagged), directives, history with commits; the **gate footer** (every outcome side by side, a reason required) and **Submit**, blocked with the reason on local changes or a copy behind its remote; a toast with the `wf(…)` commit after each action; *(v0.3.2)* a *Fields* box before the document, the UI categories and the missing reference warning |
| DNA · Directives · Team | the project's DNA (*(v0.3.2)* icons beside the card titles); directives with their bound roles and rendered body (*(v0.3.2)* *Built-in* and *Custom* badges, the overridden one dimmed); team members with roles and pending gates, agents that never approve |
| Documentation | index of the DNA's `paths.docs` (without Memory and plan files), Markdown rendered inside the UI |
| Git status and sync | in the sidebar: branch, local changes, ahead/behind; *Fetch*, *Update* (fast-forward only) and *Push*; Auto-fetch (on by default), Auto-update and Auto-push (off by default) |
| UI settings | *Configuration › UI settings*: the sync settings, the theme (*System*, *Light*, *Dark*), the action log size; kept on this computer, never committed |
| Taxonomy and progress | *Configuration › Taxonomy* and *› Progress*: how the console reads `.wingfoil/ui.yaml` (categories, references, progress, held gates), each value *declared*, *inferred* or *derived*; *Use preset* (Kanban, Scrum, WingFoil sw-life-cycle) for a project without one |
| Everywhere | keyboard access, WCAG 2.1 AA target, light and dark themes (following the system unless the theme setting forces one), English strings from one catalogue (except React Aria's screen-reader-only "Dismiss") |

## Requirements

- **Node.js 22.12 or later** (`engines` of `package.json`; the launcher refuses an older version).
- **git**, with `user.email` set (it identifies you in each project's team): **2.43.4, 2.45.1 or
  later**, or a distribution build that carries the fixes of CVE-2024-32004 and CVE-2024-32465
  (cloning a local repository that someone else prepared could run their code). The console does
  not check the version — a distribution may ship the fixes under an older number — and refuses a
  local repository owned by another user whatever the version (POSIX only, not checked on
  Windows).
- In each project you open: a **WingFoil CLI** — pinned in the project (`npm install --save-dev
  wingfoil`) or on the `PATH` — inside the supported range below.
- A current desktop browser: Chrome, Edge, Firefox or Safari. From v0.2 the end-to-end suite
  runs on the **Chromium**, **Firefox** and **WebKit** engines (REQ-INT-08); release v0.1.0 was
  tested on Chromium only.

## Install and run

Each release is a git tag (`v0.1.0`, `v0.2.0`, `v0.3.0`, `v0.3.1`); from `0.2.0` on, each is also published on
npm as `wingfoil-ui` ([Publishing to npm](docs/publishing.md)). Three ways to run it:

### From npm

```bash
npx wingfoil-ui                            # fetches the package and starts it, e.g. --no-open
```

Or install it in a folder, then start it from there:

```bash
mkdir ~/wingfoil-ui && cd ~/wingfoil-ui
npm init -y
npm install wingfoil-ui
npx wingfoil-ui
```

### From a checkout

```bash
git clone https://github.com/wingfoil/wingfoil-ui.git
cd wingfoil-ui
git checkout v0.3.1           # the release tag
npm ci
npm run build                 # server (tsc) and browser app (vite)
node bin/wingfoil-ui.cjs      # prints the URL and opens the browser
```

The terminal prints `WingFoil UI is running at http://127.0.0.1:<port>/#token=<token>` and the
console opens in your default browser. Stop it with Ctrl-C. Options (`--port`, `--no-open`, …):
[CLI reference](docs/cli-reference.md).

### Install from a package

The same checkout packs an installable package (`npm pack` builds it first). Install the tarball
in any folder and start it with `npx`:

```bash
npm pack                                   # in the checkout: wingfoil-ui-<version>.tgz
mkdir ~/wingfoil-ui && cd ~/wingfoil-ui
npm init -y
npm install /path/to/wingfoil-ui-<version>.tgz
npx wingfoil-ui                            # same options as above, e.g. --no-open
```

The package holds the launcher, the built server and browser application, the JSON contracts and
the message catalogue; its runtime dependencies are installed from npm. Install it before running
`npx wingfoil-ui`: `npx` looks on the registry for a command it does not find installed, and would
start the published version instead of your tarball.

## Documentation

| Document | Content |
|----------|---------|
| [User guide](docs/user-guide.md) | launching, projects, Today, every view, Traceability, deciding gates and submitting, git status and sync, UI settings, taxonomy and progress, themes and keyboard, local security, local state, troubleshooting, known limitations |
| [CLI reference](docs/cli-reference.md) | the `wingfoil-ui` command line: options, environment, output, exit codes |
| [CHANGELOG](CHANGELOG.md) | what each release adds |
| [Publishing to npm](docs/publishing.md) | for maintainers: the publish pipeline, the approver's registry checklist, the release runbook, the local staging smoke, the differences from WingFoil's pipeline |
| [`.wingfoil/README.md`](.wingfoil/README.md) | how this repository is governed with WingFoil (Memory types, workflows, roles, directives) |

## What v0.3 does not do

- No editing: no field editing, no editing of the DNA, directives or files (`ui.yaml` only through
  *Use preset*), no new Memory element or ingestion. The governed changes are submit, approve and
  reject.
- No git beyond fetch, fast-forward update and push: no merge, rebase, stash or forced push, no
  push to a `pushRemote`.
- No timeline, git tree, files view or command palette (v0.3.3, not released); no workflow views
  or agent launch (v0.4); no notification outside the console (`docs/01_vision/07_sequencer.md`).
- Known limitations, among them the declared risk of *Auto-update*:
  [user guide — Known limitations](docs/user-guide.md#known-limitations).

## Supported WingFoil versions

Each project runs its own pinned `wingfoil` (or, when it pins none, the one on the `PATH`). This
release supports **0.2.2 to 0.3.x**: from the declared minimum (`min` of `contracts/matrix.json`)
to the release line of the highest contract-tested version (adr-001 D3); a pre-release only when
the matrix lists it. A project outside the range, or whose `wingfoil --version` is not a semantic
version (WingFoil 0.3 adds its build, e.g. `0.3.1 (870bd44…)`, which is accepted), opens read-only
with the range in the reason.

Support matrix (contract-tested versions): `0.2.2`, `0.3.2`, unchanged on `main` for v0.3.2, not
tagged yet (`0.3.0` was tested on `0.2.2` and `0.3.1`).

Capabilities (`contracts/capabilities.json`): a capability is read-only below its minimum version
and hidden when a project condition it needs does not hold. A capability this release does not use
yet is never available, whatever the project's version: the workflow capabilities and the agent
launch of WingFoil 0.3 come with a later release.

| Capability | Minimum WingFoil | Provided by |
|------------|------------------|-------------|
| Type definitions | 0.2.2 | direct read of `.wingfoil/memory.yaml` |
| Element content | 0.2.2 | direct read of the element file |
| Directive body | 0.2.2 | direct read of the directive file |
| Gate decision | 0.2.2 | `memory approve` / `memory reject` |
| Workflow position | 0.3.0 | not used by this release (later: `workflow status`) |
| Next workflow step | 0.3.0 | not used by this release (later: `workflow next`) |
| Workflow start | 0.3.0 | not used by this release (later: `workflow start`) |
| Agent launch | 0.3.0 | not used by this release (later: `agent execute`) |
| Field editing | not released | a field-editing verb of a later WingFoil |

## Development

npm workspaces: `contracts/`, `server/`, `web/`. After `npm ci`:

| Script | What it runs |
|--------|--------------|
| `npm run build` | `tsc -b` (contracts, server) and the Vite build of `web/` |
| `npm run typecheck` | `tsc -b` and the test project |
| `npm run lint` | ESLint (incl. the no-shell rule on `server/`) and the message-catalogue check of `web/` |
| `npm run format` · `npm run format:check` | Prettier (code only: Markdown and YAML keep their hand layout) |
| `npm test` | Vitest: unit, component, contract and harness tests |
| `npm run test:coverage` | the same with v8 coverage (threshold 80 %) |
| `npm run test:contract` | the CLI JSON contract tests of `test/contracts/` |
| `npm run test:timing` | the timing suite (performance budgets) — on a quiet machine only |
| `npm run test:e2e` | Playwright end-to-end suite on the real launcher, on Chromium, Firefox and WebKit — the gate at the end of every wave and at release validation; `npm run test:e2e -- <spec files>` runs only those specs on the three engines |
| `npm run test:e2e:chromium` | the same suite on Chromium only — the inner development loop (with the task's own specs on the three engines) |
| `npm run test:smoke` | the launch smoke: packs the repository, installs the tarball into a temporary folder and starts it with `npx wingfoil-ui` |
| `npm run test:publish-smoke` | the staging publish smoke: publishes the packed package to a local registry with no uplink, installs it by name and starts it ([Publishing to npm](docs/publishing.md#local-staging-smoke)) |
| `npm run docs:api` | TypeDoc of `server/` and `contracts/` into `docs-api/` |

Browsers for the end-to-end suite, once per machine:
`npx playwright install chromium firefox webkit` and the WebKit system libraries
`sudo npx playwright install-deps` (Linux; needs administrator rights). Details of every suite:
[`test/README.md`](test/README.md). The governance CLI of this repository is the pinned
devDependency: `npm run -s wingfoil -- <command>`.

| Path | Content |
|------|---------|
| `bin/wingfoil-ui.cjs` | launcher: Node.js check, then the server entry point |
| `server/` | local HTTP server, CLI adapter, git reads, local state, launcher (`server/src/launcher/`) |
| `web/` | browser application (React), message catalogue `web/src/i18n/en.json`, theme tokens |
| `contracts/` | JSON schemas of the CLI output, the HTTP API and the local state; support matrix and capability table |
| `test/` | every test (unit, contract, e2e, timing) and the e2e harness |
| `docs/` | vision, requirements, backlog, Memory (`04_memory/`), phase plans (`05_plans/`), UX reference |
| `.wingfoil/` | WingFoil configuration of this repository ([`.wingfoil/README.md`](.wingfoil/README.md)) |

Agents start from [`CLAUDE.md`](CLAUDE.md); the bootstrap of this repository is in
[`BOOTSTRAP.md`](BOOTSTRAP.md).

License: MIT.
