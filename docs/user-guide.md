# User guide — WingFoil UI v0.3

**Version:** 0.73 · **Date:** 2026-12-28 (0.73: the wave 1 gate, shared header bumped once for task-121 … task-132 — task-129, task-130, task-131 and task-132 changed this guide — task-133; 0.72: *Configuration › Identity*, unreleased v0.3.3 — task-129; 0.71: v0.3.2 released as `0.3.2` — release-publishing-rel-v0.3.2-plan step 4; 0.70: the guide describes v0.3 with its patches v0.3.1 and v0.3.2, v0.3.2 in release validation — its changes marked *(v0.3.2)*, the icons of the DNA cards, the notice of a repository configuration git cannot read among the read-only notices, the known limitations v0.3.2 fixes removed, bug-058 with bug-066 and bug-065 added, the features of a later release named as such — release-submit-rel-v0.3.2-plan step 2; 0.69: the kind badge and the overridden built-in on Directives, unreleased v0.3.2 — task-114, numbered 0.66 on its branch before the merge with task-109, task-112 and task-111; 0.68: UI categories and the missing reference warning in the element panel, unreleased v0.3.2 — task-111, numbered 0.65 on its branch before the merge with task-109, task-110 and task-112; 0.67: the Memory list's text filter, unreleased v0.3.2 — task-109, numbered 0.66 on its branch before the merge with task-112; 0.66: the *Fields* box of an element, unreleased v0.3.2, the right-to-left override of its entry written as its escape — task-112, numbered 0.65 and 0.66 on its branch before the merge with task-110; 0.65: the count badge on the Today sidebar entry, unreleased v0.3.2 — task-110; 0.64: Traceability rows of one height and *Show bugs*, unreleased v0.3.2 — task-108, numbered 0.63 on its branch before the merge with task-107; 0.63: the home page with one card per project, unreleased v0.3.2 — task-107; 0.62: a body rendered in the background, the time and element limits, bug-058 marked fixed in the unreleased v0.3.2 — task-102, numbered 0.60 on its branch before the merge with task-101; 0.61: reload the page after repairing the repository configuration, a cold open does not notice the repair — task-101 review F-1; 0.60: a repository configuration git cannot read opens the project read-only with its notice, unreleased v0.3.2 — task-101 / bug-057; 0.59: v0.3.1 released as `0.3.1` — release-publishing-rel-v0.3.1-plan step 3; 0.58: bug-059 also opens the element page, bug-063 added to the known limitations — release-submit-rel-v0.3.1-plan step 8; 0.57: the guide describes v0.3 with its patch v0.3.1, in release validation — the v0.3.1 changes marked *(v0.3.1)*, the repository keys escaped and the Content Security Policy, the known limitations v0.3.1 fixes removed, the open bugs bug-054, bug-057, bug-058, bug-059 and bug-062 added — release-submit-rel-v0.3.1-plan step 2; 0.56: the chip tooltip's limitation marked fixed in the unreleased v0.3.1, the completion explanation no longer listed as not hoverable — task-090 / bug-052; 0.55: the budget is 2 000 lines or 128 KiB — task-088, the approver's ruling after review round 7; 0.54: the budget is 1 000 lines or 64 KiB and the notice names the limit crossed — task-088, N-052; 0.1: release v0.1; 0.2: bug-008 known limitation, release submit; 0.3: bug-008 wording; 0.4: bug-008 marked fixed after 0.1.0 — task-026; 0.5: *How to join*, unreleased v0.2 — task-035; 0.6: *Today*, unreleased v0.2 — task-036; 0.7: what runs during a clone, a local repository of another user, unreleased v0.2 — task-033 / bug-010, bug-013; 0.8: a local source git cannot read — task-033 review round 3; 0.9: *Deciding a gate*, unreleased v0.2 — task-037; 0.10: *Automatic sync with the remote*, unreleased v0.2 — task-034 / bug-014, its security reviews; 0.11: the notification bell and *Your roles* on Today, unreleased v0.2 — task-042; 0.12: *Submitting* and *After an action*, unreleased v0.2 — task-038; 0.13: *Git status in the sidebar*, unreleased v0.2 — task-039; 0.14: *UI settings*, unreleased v0.2 — task-041; 0.15: *Update* and *Push* in the sidebar, a URL pasted into an open tab, tool messages shown safely, unreleased v0.2 — task-040 / bug-016, bug-017; 0.16: release v0.2 user-docs — the guide describes v0.2 as a whole, known limitations of v0.2; 0.17: the focus back on the Today action after the element panel closes — bug-018, task-043; 0.18: every opener on Today and the "otherwise" rule — task-043 review rounds 1–2; 0.19: bug-019 known limitation — e2e-smoke; 0.20: release v0.2.0 — git tag and npm, release submit; 0.21: one row per directive in force, unreleased v0.3 — task-047 / bug-025; 0.22: the WingFoil 0.3 operations in the history, unreleased v0.3 — task-048 / bug-026; 0.23: the WingFoil 0.3 history labels marked unreleased — the v0.3 pre-step review; 0.24: the workflow tree, timeline, git tree, files, command palette and ingestion planned for v0.4 — release-planning v0.3, RP3-7; 0.25: bug-019 marked fixed in the unreleased v0.3 — task-057; 0.26: its entry rewrapped — task-057 review round 1; 0.27: commit texts and element titles shown safely, unreleased v0.3 — task-056 / bug-027; 0.28: the reject's reason among the fields, a backslash in a title — task-056 review round 1; 0.29: held gates and the actor after an approve, unreleased v0.3 — task-069; 0.30: the files that are not elements named in the Memory list, WingFoil's reasons in a refusal toast, unreleased v0.3, and the WingFoil 0.2.2 limitation of a frontmatter that does not parse — task-070 / bug-024, bug-036; 0.31: a move into a state at its limit, unreleased v0.3 — task-073; 0.32: the Today cards' filters, 10 rows, short ids and entry dates, unreleased v0.3 — task-061; 0.33: the full time as the description of the date and of the row's link — its review round 1; 0.34: the element page, short ids in its address and the candidates of an ambiguous one, unreleased v0.3 — task-062; 0.35: every name the repository supplies shown safely, unreleased v0.3 — task-072 / bug-035; 0.36: a page of a restarted console recovers in place, unreleased v0.3 — task-063; 0.37: *Your roles* as one line of role tags, unreleased v0.3 — task-076; 0.38: the side panel over Today and the view of the bell, unreleased v0.3 — task-077; 0.39: the summary rendered as Markdown and *Open document*, unreleased v0.3 — task-078; 0.40: text after a comment kept, the summary that could not be loaded — its security review rounds 1–2; 0.41: *Configuration › Taxonomy* and *› Progress*, unreleased v0.3 — task-064; 0.42: the states of a bucket, the missing required references and the figure filter on the Memory list, unreleased v0.3 — task-066; 0.43: *Use preset*, unreleased v0.3 — task-079; 0.44: *Recent activity* on Today, unreleased v0.3 — task-080; 0.45: the progress card on Today and the completion in the tab title, unreleased v0.3 — task-065; 0.46: *Traceability*, unreleased v0.3 — task-067; 0.47: the detail of a Traceability row and its refresh, unreleased v0.3 — task-081; 0.48: the guide describes v0.3 as a whole, what v0.3 does not do, the known limitations of v0.3 and the open bugs — release-submit-rel-v0.3-plan step 3; 0.49: bug-050 among the fixes — its review round 1; 0.50: v0.3 released as `0.3.0` — release-publishing-rel-v0.3-plan step 3; 0.51: a zero width joiner between two letters kept in shown text, unreleased v0.3.1 — task-087 / bug-045; 0.52: a body out of the render bound shown as source, unreleased v0.3.1 — task-088 review round 2, R2-2; 0.53: the render budget of 4 000 lines or 256 KiB and the skipped summary, unreleased v0.3.1 — task-088, N-050, review round 5)

WingFoil UI v0.3 — **Project state** — is a local console for WingFoil-governed projects: you open
a project, see on **Today** what requires you, where the project stands (the progress card) and
what happened last, decide its gates and submit its work, follow every reference on
**Traceability**, and keep your copy in sync with its remote; you also read its Memory, elements,
DNA, directives, team, documentation and its `.wingfoil/ui.yaml` configuration, kept up to date
while you work in the repository. The console changes a project only through:

- the WingFoil CLI of the project — `memory submit`, `memory approve` and `memory reject`, which
  make WingFoil's own `wf(…)` commit (see [Deciding a gate](#deciding-a-gate) and
  [Submitting](#submitting));
- git — *Fetch*, *Update* (fast-forward only) and *Push* from the sidebar, and the automatic sync
  you turn on in the UI settings ([Git status in the sidebar](#git-status-in-the-sidebar),
  [Automatic sync](#automatic-sync-with-the-remote));
- cloning a remote repository into a new folder ([Projects](#projects));
- *Use preset*, which writes `.wingfoil/ui.yaml` for a project that has none and commits it alone
  ([Taxonomy and progress](#taxonomy-and-progress-uiyaml)).

Apart from that `ui.yaml`, it never edits a file of a project itself. What changed in each release
is listed in the [CHANGELOG](../CHANGELOG.md); this guide describes v0.3, released as `0.3.0` (git
tag `v0.3.0`, npm `wingfoil-ui@0.3.0`), with its patch v0.3.1 (*Corrections*), released as `0.3.1`
(git tag `v0.3.1`, npm `wingfoil-ui@0.3.1`), and its patch v0.3.2 (*New features on the screens
already shipped*), released as `0.3.2` (git tag `v0.3.2`, npm `wingfoil-ui@0.3.2`): what v0.3.1
changes is marked *(v0.3.1)*, what v0.3.2 changes *(v0.3.2)*.

Contents: [Launching](#launching) · [Session](#the-session-and-the-browser) ·
[Projects](#projects) · [Project header](#the-project-header) · [Today](#today) · [Memory](#memory) ·
[Traceability](#traceability) · [Element panel](#the-element-panel) · [DNA](#dna) ·
[Directives](#directives) · [Team](#team) · [Documentation](#documentation) ·
[Git status](#git-status-in-the-sidebar) · [Automatic sync](#automatic-sync-with-the-remote) ·
[UI settings](#ui-settings) · [Taxonomy and progress](#taxonomy-and-progress-uiyaml) ·
[Themes, keyboard, accessibility](#themes-keyboard-and-accessibility) ·
[Local security](#local-security) · [Local state](#where-the-local-state-lives) ·
[Troubleshooting](#troubleshooting) · [Not in v0.3](#what-v03-does-not-do) ·
[Known limitations](#known-limitations)

## Launching

Requirements and installation are in the [README](../README.md#install-and-run): `npx wingfoil-ui`
fetches and starts the version published on npm; from a checkout:

```bash
node bin/wingfoil-ui.cjs
```

The terminal prints one line:

```
WingFoil UI is running at http://127.0.0.1:<port>/#token=<token>
```

and the console opens in your default browser. If no browser can be opened, it prints
`Open this URL in your browser: <url>` and keeps running: copy the URL into a browser. To choose
the port or skip the browser, use `--port <n>` and `--no-open`
([CLI reference](cli-reference.md)). Stop the console with Ctrl-C in its terminal; it prints
`WingFoil UI stopped` (an automatic update that is running finishes first; a second Ctrl-C stops at
once — [Automatic sync](#automatic-sync-with-the-remote)).

Starting reads no project: the URL is printed first, each project is read when you open it. The
automatic fetch (*Auto-fetch*, on by default) runs one *Fetch interval* after the start and then
at every interval, for the projects opened since the console started.

## The session and the browser

- The token after `#token=` is drawn anew at every start. The page reads it, removes it from the
  address bar and exchanges it for a session cookie of this console; reloading the page keeps the
  session.
- After the console is stopped and started again (or when the page belongs to another console),
  the page shows **This page is no longer recognised by the console**: open the URL the console
  printed in its terminal — in a new tab or pasted into this one (the page then reads the new token
  without a reload of its own). A page whose session the console still knows ignores a `#token=…`
  it did not need and keeps its session.
- When the console was started again **on the same port** (`--port`), a
  page showing that notice reconnects by itself as soon as the new URL is opened in any tab of the
  same browser — usually the tab `--open` opens at start — or when you come back to it: it opens
  again at the same address (the element it showed, for example). Without `--port` the console
  gets another port at each start and old pages cannot reconnect: open the new URL instead.
- The console keeps up to 64 browser sessions; opening one more evicts the oldest, whose page then
  shows the same **This page is no longer recognised by the console**.
- When the console cannot be reached for 10 s, a banner says so (**Cannot reach the console…**);
  the page reconnects by itself when the console answers again.
- Project pages have stable addresses (`/p/<id>/memory`, `/p/<id>/e/<element id>`, …): the id is
  an opaque id issued by the console, never a path, and stays the same across restarts.

## Projects

With no project open, the start page shows **Projects** and **Add project…**. The project switcher
at the left of the header lists the projects you added, in the order you added them, each with its
name and path.

*(v0.3.2)* The start page is the **home page**: one card per listed project, in the order of the
switcher, then **Add project…**. A card shows the project's name, its **Project completion** and the
number of items **requiring you** in the role view it names — the figures of that project's *Today*.
Select a card to open the project on *Today*. Where a figure cannot be given, the card says why (for
example *You are not in this project's team*). An unavailable project's card shows the reason and no
figure, and is not a link. While the figures are read the card says *Reading figures…*; if they
cannot be read, one line above the cards says so and the projects still open. The cards have no
*Remove*: that stays in the switcher.

### Add a local folder

**Add project…** → *Local folder* → enter the **Folder path** (absolute, or starting with `~`) →
**Add**. The folder must be a git repository with a `.wingfoil/` folder at its root, and the
project must have a WingFoil CLI (pinned in its `node_modules`, else on the `PATH`). The project
opens when it is available.

Refusals you may see:

| Message | Meaning |
|---------|---------|
| `Folder not found: <path>` | the path does not exist |
| `Not a WingFoil project: no .wingfoil/ folder in <path>` | no `.wingfoil/` at the root |
| `Git refused the action:` + git's message | e.g. the folder has `.wingfoil/` but is not a git repository |
| `Already in the list: <name>` (with an **Open <name>** link) | the same folder, or a working copy of the same remote, is already listed |
| `WingFoil CLI not found for this project. Install it with: npm install --save-dev wingfoil` | no CLI for this project |
| `The state directory <stateDir> of WingFoil UI lies inside the project <path>` | see [local state](#where-the-local-state-lives) |

### Clone a remote repository

**Add project…** → *Remote git repository* → **Repository URL** (e.g.
`https://github.com/org/repo.git` or `git@github.com:org/repo.git`) → **Local working directory**
(filled in as `~/projects/<repo>`; you can change it) → **Clone and add**.

- The URL is compared with the listed projects **before** cloning: a second working copy of a
  known remote is refused (`Already in the list: <name> (same remote)`).
- The working directory must be empty or not exist yet, and must not lie inside a listed project
  or inside the state directory of WingFoil UI.
- While cloning, the fields are disabled and a progress bar shows; **Cancel**, **Close** or Escape
  stop the clone and remove what it created.
- Nothing of the cloned repository runs during the clone: no hooks, no CLI. Its name is the folder
  name until you first open it. Your own git configuration still applies, as in a terminal: the
  tools it names may run — filter drivers such as git-lfs (chosen by the repository's
  `.gitattributes`), your ssh command (`core.sshCommand`), your credential helper, and hooks your
  configuration defines itself (`hook.<name>.command`, recent git versions).
- A local repository (a `file://` URL or a folder path) that belongs to another user of the
  computer is refused (*The repository of this remote is a folder of another user…*): cloning it
  could run that user's code in your git. Use a git version with the fixes of CVE-2024-32004 and
  CVE-2024-32465 (README *Requirements*).
- A local source that git cannot read — the folder does not exist or cannot be opened — is
  refused before git runs (*Git cannot read the repository of this remote: check its path with git
  in a terminal*).
- A clone without `.wingfoil/` is removed (`Not a WingFoil project: no .wingfoil/ folder in the
  cloned repository`). A clone whose project has no CLI is kept and listed as unavailable, with
  the install command.
- Transports: `https`, `http`, `ssh`, `git` and `file` — also when `GIT_ALLOW_PROTOCOL` is set in
  your environment; git never prompts for a password. A failed
  clone (unreachable remote, refused authentication) shows `Git refused the action:` and git's
  message.

**URLs with credentials are refused.** A URL holding a user name, token or password
(`https://user:token@host/…`, any user info in `git://`, a password in an `ssh://` or
`user:pass@host:` address) is refused before anything runs, with: *The URL holds credentials:
WingFoil UI does not clone with them, because git would keep them in the clone's configuration.
Clone over SSH, or enter the URL without them and let a git credential helper supply the
password.* A plain SSH login (`git@github.com:org/repo.git`, `ssh://user@host/…`) is accepted.

### Switch and remove

- Open the switcher and choose a project: the console switches to it and keeps the current view
  (e.g. from one project's DNA to the other's DNA). An open element panel is closed.
- A project whose folder is missing, which has no `.wingfoil/` any more, or whose CLI is missing
  shows **Unavailable — <reason>** (with the install command for a missing CLI) and cannot be
  opened. It becomes available again by itself when the cause is fixed (e.g. the folder comes
  back).
- **Remove <name>** (×) asks *Remove <name> from the list?* — "Its folder and its files are not
  touched." Removing the open project returns to the start page.

## The project header

Inside a project, the right end of the global header shows **you**: your initials and name (and
your role, when you hold a single one), resolved from the author email WingFoil authorises —
`GIT_AUTHOR_EMAIL` of the console's environment, else `git config author.email`, else `git config
user.email` (the repository's, else your global one) — matched without regard to letter case
against `dna.team.members` of the project. A change of your git email is followed without a
reload.

Above each view, the project header strip shows:

- **The WingFoil version line:** `WingFoil <version>`, plus `(from PATH)` when the project pins no
  CLI, then *Every capability of this release is available* or the capabilities the version lacks
  with the version they need.
- **Out of the supported range** (v0.3 supports **0.2.2 to 0.3.x**,
  [README](../README.md#supported-wingfoil-versions)): `WingFoil <version> — read-only: supported
  0.2.2 to 0.3.x`. A version that cannot be read shows `(unknown version)`.
- **Read-only notices**, one per reason: you are not in the team (`<email>` with a *not in team*
  badge), git has no `user.email` (with the `git config user.email` command to fix it), your email
  matches several members (give each member an email of their own), or the DNA cannot be read
  (*team unknown*).
- *(v0.3.2)* **A repository configuration git cannot read** (bug-057): with a line git cannot parse
  in the project's `.git/config` (git says `fatal: bad config line …`), the project opens read-only
  with no identity and the notice *Read-only: git cannot read this repository's configuration…*,
  with no git status in the sidebar; the project's other views still show their error until the
  line is fixed. Once it is, reload the page: a console that opened the project before the line
  broke notices the repair within its periodic check, one that opened it after does not.

While a notice or an unsupported version applies, the element panel offers no decision and no
submit, with the reason; while you are not identified as one member of the team, *Update* and
*Push* in the sidebar are disabled too (*Fetch* stays available to anyone). Between the role view
and your name, the **notification bell** counts what requires you ([Today](#today)).

**How to join.** When you are not in the team, the *not in team* badge and the notice's **How to
join** button open the panel *How to join this project*: it names the project's tech leads (the
members holding the `tech-lead` role, as *Name <email>*) — or says that the project declares no
tech lead, or no member at all — and gives the exact command a member runs to add you, for your
git email:

```sh
wingfoil dna add team.members --value "<Your Name>" --entry-email <your email> --entry-roles <roles>
```

**Copy command** puts it on the clipboard; replace `<Your Name>` and `<roles>` (comma-separated,
among the roles the panel lists — WingFoil refuses a role the DNA does not declare) before running
it. Close or Escape closes the panel.

**Role view.** When you hold several roles, a **Role view** select lists them in DNA order. The
choice is remembered per project and changes what requires you on Today and in the bell, what
"mine" means in the Directives view and which directives the element panel lists.

## Today

A project opens on **Today** (`/p/<id>/today`), the first entry of the sidebar (in v0.1 it opened on
the Memory list). The greeting counts what requires you in your role view — *Morgan, 2 things
require you* — and names the role view (*Role view: approver*). *(v0.3.2)* The same number is a
badge on the *Today* entry of the sidebar, seen from every screen of the project; it is absent when
nothing requires you, and the entry's name for assistive technology carries it (*Today, 3 items
require you*).

- **Requires you** lists the elements whose next move needs you or a role of your view: type, title,
  the reason (the state and how long the element has been in it, e.g. *pending for 3 days*; your
  work rejected back, listed first, with *Rejected by <name>: <reason>*; *Action required* for a
  state its type does not declare), the state pill and **one action** — *Approve*, *Review*,
  *Submit* or *Open*. The action and the title open the element panel; nothing is run from Today.
  *Approve* and *Review* open it with the reason of the gate focused: the second click decides
  (see *Deciding a gate*).
  With nothing to do it says **Nothing requires you**.
- **Waiting on others** lists the elements blocked on someone else, with who must act: a member
  (*Jordan (submitter) must act*), a role you do not hold with the members holding it (*Reserved to
  approver — Morgan, Alex*), or *Waiting for the workflow engine* for a state WingFoil 0.2.2 leaves
  only by a hand-edited commit. A gate the project holds in `.wingfoil/ui.yaml`
  (`holds`) is listed here for everyone, approvers included, with the hold in place of who can act
  — *Approved outside the console (ui.yaml)* or *Waits for 2 referencing elements to be done* — and
  never under Requires you; an element an approval moved into a working state (a task approved into
  `backlog`) waits on the member who submitted it.
- Each card has a **Type** and a **State** filter listing the types and the
  states of its rows with their counts (*All (2)*, *bug (1)*); a filter applies to its own card, and
  the greeting and the bell still count every row. Each card shows its first **10 rows**, then
  *Show all (<n>)* and *Show fewer*. Each row names its element by its **short id** (*task-046*;
  the full id when the type's id has no number) and says when it entered its state (*since Sep 29,
  2026*; the full time is the accessible description of the date and of the row's link).
- The **Progress** card, right after the greeting, shows where the project
  stands, from the server's figures (nothing is computed in the page). Its first line is the
  **scope**: the current element of the type `.wingfoil/ui.yaml` names in `progress.scope` (e.g.
  the most advanced release, *minor-v0.1* with its state pill — a link to its side panel), *No
  current release* when none is under way, or *Whole project* without a scope. Then one row of
  figures: **Project completion** (*25 %*, with a bar; hover it or reach it with the keyboard for
  how it is computed — *Mean of reference completion over 2 references with at least 1 linked
  element: US-M-01 50 %, US-S-01 0 %*), the **phase** and **phase completion** (read-only until a
  later release: *Phase — needs WingFoil 0.3 (this project: 0.2.2)*, or *comes with a later WingFoil
  UI release*), **Iterated: <type> 1/4**, **Open: <type> 1** and **Pending gates 3**. Each figure
  opens the Memory list showing exactly its elements, with the figure as the active filter. In place
  of the completion the card may say *Completion needs references — see Configuration › Taxonomy*
  (no reference category declared) or *No references linked in minor-v0.2*; a project with no
  iterated or defects type shows no such figure. Elements the server could not read are named in a
  note. When `ui.yaml` cannot be used, *ui.yaml ignored: <its first problem>* is shown above the card
  and the figures use the inferred values. A change in the repository updates the figures by itself;
  screen readers hear the figures that changed. While the project completion is shown, the browser
  tab title carries it on Today: *kanban · 40 % · Today — WingFoil UI*.
- Changing the **Role view** changes the list; a change in the repository updates it by itself and
  screen readers hear the new count.
- **Your roles** — when you hold several roles, a line between the greeting and Requires you gives
  one **role tag** per role, in the order of the DNA, each with how many items require it
  (*approver · 2*). Pressing a tag switches the role view to it; the focus moves to Requires you
  once it is read. The tag of your current view is marked *current view*.
- **The notification bell** — in the header of every project view, between the role view and your
  name, the bell shows how many items Requires you lists in your role view (no number when there
  is none). It opens a panel (Escape closes it) with **To unblock** — the same items as Requires
  you, each a link to the element panel — and **Updates** — the last 10 Memory events, newest
  first: the element, what happened and who did it, the transition and how long ago. *Open Today*
  goes to Today. The count follows every change, also an approval you make.
- **Recent activity**, the last card of Today, lists the last 5 Memory events,
  newest first, one line each: the element's id — a link that opens the element in the side panel
  over Today —, the transition (*pending → approved*) or *created* for a new element (the
  operation's word, e.g. *amended*, when the event shows no transition), who did it (the approver of
  an approval, a rejection or an amendment, else the author, as the bell's *Updates*) and how long
  ago, the full date and time being the accessible description of the link. Commits that are not
  Memory events are not listed. A change in the repository updates it by itself, silently; it has
  its own loading line and error, and shows even when the rest of Today cannot be read. There is no
  link to a Timeline yet (planned for v0.4).
- When you are not in the team, Today shows Waiting on others only, with *You are not in this
  project's team —* **How to join**; with no git identity, or an ambiguous one, it points to the
  read-only notice of the header.

## Memory

The **Memory** list (`/p/<id>/memory`) shows every element of every type of
`.wingfoil/memory.yaml`, each with its type, title, id, age in its state and state pill.

- **Element types:** *All types* or one type, each with its count. Types found on elements but not
  declared in `memory.yaml` are listed under their own names after the declared ones.
- **States:** with *All types*, four buckets — *To approve*, *In progress*, *Waiting/drafts/closed*,
  *Done*; with one type, that type's own states in their sequence, followed by any state found on
  its elements that the type does not declare. Archived elements are read once you select a type.
- Filters are kept in the address, so a filtered list can be bookmarked.
- An element with uncommitted changes in your working copy is marked **local changes**; a new,
  uncommitted element appears too.
- **Live refresh:** when the repository changes (a commit, a checkout, an edit in the working
  tree), the list updates by itself and screen readers hear *The list was updated.*

If `memory.yaml` cannot be read, the list still shows, with a notice that some filters, buckets or
tones may be missing.

**Files that are not elements** (bug-024): a Markdown file under a Memory folder
that has no frontmatter, or whose frontmatter lacks the id, title, type or status, is not an
element. On WingFoil 0.2.2 the list leaves it out and its notice names it — `memory search left out
docs/…/notes.md: not a Memory element (id, title, type, status missing or not text)` — while the
other elements are listed as usual (with archived elements, once you select a type). WingFoil 0.3.1
leaves such a file out by itself and says nothing; a file whose frontmatter does not parse is named
by WingFoil 0.3.1's own warning (`W_MEMORY_UNREADABLE`). On WingFoil 0.2.2 such a file stops the
whole list: see [Known limitations](#known-limitations).

**More filters:**

- **The states of a bucket:** with *All types*, selecting a bucket also lists the states of its
  elements, by name, with their counts (*In Waiting/drafts/closed*: `open`, `idea`, …); a state
  narrows the bucket to its elements in that state. The address keeps both
  (`?bucket=waiting&state=open`).
- **Missing required references:** when `.wingfoil/ui.yaml` `taxonomy.requires` names a type, the
  state filters end with *Missing required references* and its count — 0 when every element
  carries the references its type requires; it lists the elements that miss one
  (`?missing=refs`). With one type selected, it is offered when `requires` names that type. Each
  such element carries the badge **missing refs** in every list; its tooltip, and what a screen
  reader hears, name the missing categories (*Missing required references: requirement*). When an
  element file could not be read, or was checked on its first 200 values only, a note names it:
  its references are not checked. The filter is hidden when nothing is required (no `ui.yaml`, or
  no `requires`).
- **A figure of the progress card:** the address `/p/<id>/memory?figure=<code>` (`completion`,
  `iterated`, `open-defects`, `pending-gates`) lists the elements behind that figure of Today's
  progress card, with the other filters cleared; the ids come from the console, never from the
  address. An unknown code, or a figure the card does not show, gives the whole list.
- **Active filter:** a bucket, a bucket and its state, the missing references or a figure is named
  under the filters (*Active filter: Waiting/drafts/closed · open*) with **Clear filter**, which
  returns to the list without it and puts the focus on the *Memory* heading.
- **Filter by title or id** *(v0.3.2)*: the search field above the filters narrows the list to the
  elements whose title or full id contains the typed text, ignoring case; the text is matched as
  written, not as a pattern. It combines with the type, state, bucket and missing-reference filters,
  and every filter's count follows it. The address keeps it (`?q=`), so a reload or a bookmark shows
  the same list; screen readers hear the number of elements after a pause in the typing. When the
  text alone leaves no row, the list says *No element matches “…”*. The field is not shown while a
  figure of the progress card filters the list.

## Traceability

**Traceability** (`/p/<id>/traceability`, in the sidebar's *Work* group after
*Memory*) lists every **reference** of the project with the elements that link it. A reference is a
frontmatter value of an element that is the id of another element (an *element reference*, its
category the category of that element's type) or that matches one of the `taxonomy.patterns` of
`.wingfoil/ui.yaml` (a *pattern reference*, such as `US-M-01`). Everything shown — the rows, the
counts, which element is done — is the console server's.

- **Scope.** When the progress scope has a current element (for example *minor-v0.1 (current
  release)*), the page follows it by default: each row lists only its linked elements in that
  scope. *Whole project* lists every element, and also the requirements and features no element
  references (*No elements*). Without a current element the page is project-wide and the control is
  hidden.
- **Figures.** *Project completion* over the scope shown (its explanation, as on Today, on hover
  and keyboard focus), *Phase completion* (read-only until a
  later release) and *Reference coverage* — the elements that carry every reference their type
  requires, project-wide, with the references without elements under *Whole project*. A figure the
  configuration cannot give says so, with a link to *Configuration › Taxonomy*.
- **The table.** *Reference*: the category and the id — a pattern reference by its id only, an
  element reference by its short id (a link to its page), its title and its state. *Linked
  elements*: one chip per element, labelled with its short id and coloured by its state; hovering or
  focusing a chip shows its full title, id and state (Escape closes it), and a chip opens the
  element's page. *Completion*: a bar and "50 % · 1/2", or "—" with no linked element. Rows and
  chips are in natural id order. *(v0.3.2)* Every row is one line high: a long title is cut with an
  ellipsis and the chips are clipped on one line; the full text is in the chip's tooltip and in the
  row's detail, and a screen reader hears it whole.
- **Show bugs** *(v0.3.2)*. A checkbox above the figures, checked by default. Unchecked, the bugs
  linked to the references leave the chips and the detail, and the completion of each row and of the
  project is the figure without them (the server's); coverage, phase completion and the missing
  references do not change. The choice is kept in the address (`bugs=hide`), so a refresh, *Back*
  and *Clear filters* keep it.
- **Filters.** A search (part of an id or of an element reference's title, any case), the
  **category** (*All* and each category found, with counts) and the **status** — *Completed*, *In
  progress*, *Not started*, and *No elements* under *Whole project* — counted within the category.
  The filters and the scope are kept in the address (`?scope=project&category=requirement&status=
  partial&q=…`; *In progress* is `status=partial`), so a filtered page can be bookmarked and *Back*
  restores it. After a change, screen readers hear the number of rows shown. When nothing matches:
  *No reference matches* and **Clear filters**, which keeps the scope.
- **Elements missing required references (<n>).** When `ui.yaml` `taxonomy.requires` names a type:
  every element missing a reference its type requires, with what it needs, each opening its page,
  and **Show in Memory**, which opens the Memory list on *Missing required references*.
- **Without `ui.yaml`** (or with a file the console ignores) only references between Memory elements
  are recognised, and a note says so, with a link to *Configuration › Taxonomy* and, when the
  project has no `ui.yaml` and you are in the team, *Use preset*. An ignored file also shows its
  *ui.yaml ignored:* warning at the top. With no reference at all: *No references found — declare
  taxonomy patterns in ui.yaml*.
- **The detail of a row.** A click on a row, or Enter or Space on the toggle at the start of its
  *Reference* cell, opens its detail under it (one row at a time; the toggle says whether it is
  open). It shows the reference, its category — for an element reference also its title, its state
  and **Open** —, its completion (*Completion 1/2*, or *No linked element*), then each linked
  element as "short id · title · state", followed for an element that is not done by who must act,
  in the words of Today's *Waiting on others* ("Jordan (submitter) must act", "Reserved to approver
  — Morgan, Alex", "Waiting for the workflow engine", a held gate's reason). Each element opens its
  page. If the repository history cannot be read, a notice says that who must act may be
  incomplete.
- **Kept up to date.** The page follows the repository by itself (within 5 seconds): an open row
  stays open while its reference exists and shows the new elements and states, the focus stays
  where it is, and a refresh alone announces nothing to screen readers. A filter that hides the
  open row keeps it open for when it shows again. If the change removes the row or the element
  that had the focus, the table takes it — or, when no row is left, the text that says so.

## The element panel

An element opens with the same content and footer in two ways: as the **element page**
(`/p/<id>/e/<element id>`, from the Memory list, its address or a link) or in the **side panel**
over the view you are on (from Today and the notification bell) — both below. Neither is modal:
the header and the sidebar stay usable. **Close** or Escape (and the gate footer's *Cancel*) close
it and give the focus back to the control that opened it when that is the Memory list's row, or on
Today a *Requires you* action or title or a *Waiting on others* row, and it is still listed.
Otherwise the focus goes to the main region: for example after a gate you have just decided (it
leaves *Requires you*), or when you opened the panel from the notification bell or from its
address.

**The element page.** The element opens as a **page** in the main region, with the sidebar — the
same content and footer, the
title as the page's heading, the footer in a bar at the bottom of the window. *Close* and Escape go
back to where you opened it, or to the Memory list when you opened its address directly. The
address also takes an element's **short id** — `/p/<id>/e/task-046` opens
`task-046-wingfoil-0.3-support-read-wingfoil-0.3.x-and-pin-0.3.1` and the address bar then shows
the full id; a short id that names several elements lists them, each a link to its page, instead
of *Not found*; a short id is matched exactly (`task-46` is not `task-046`).

**The side panel.** From Today (*Requires you*, *Waiting on others*)
and from the notification bell the element opens in a **side panel** over the view
you are on, which stays as it was — Today keeps its filters and expanded lists. The address shows
it as `?panel=<element id>` after the view's own address, so a reload or a copied address keeps
it; *Close* and Escape (and the gate footer's *Cancel*) close it, keep the view's other parameters
(a Memory list filter, for example) and give the focus back as described above. Opening another
element while the panel is open replaces it, so one *Close* returns to the view. On an element
page a bell item opens that item's element page. A short id in `panel=` shows its element and the
address then shows the full id; a short id that names several elements lists them in the panel;
any other value shows *Not found* — it is only looked up as an element of the project you are in.

The panel shows:

- the type, id and title, and the **state machine** of the type as chips (past, current, future
  states; a state off the sequence is shown too);
- a **rejection banner** when the last transition was a reject (*Rejected by <name>: <reason>*);
- *(v0.3.2)* a **Fields** button before the summary, and again in the *Open document* dialog before
  the body: closed at first, it opens (with a click, Enter or Space) the list of every field of the
  file's frontmatter with its value, as text — lists and nested values as lists, an empty value as
  *—*, control and text-direction characters as visible escapes (`\x1b`, `\u202e`). The values are
  the parsed ones, so a number such as `1.10` reads `1.1`;
- a **summary** — the first paragraph of the element's body, rendered as Markdown (emphasis, code,
  links), with **Open document** under it, which opens the whole body in a dialog — **Rendered** by
  default, or its **Source** as written; an empty body reads *No content yet*. *Close* or Escape
  close the dialog and give the focus back to *Open document*. The rendering is the Documentation
  view's: raw HTML is shown as text, images are never loaded (their text is shown, marked), a
  relative link is read from the element file's folder — a link to another element's file opens that
  element's page, a documentation file the Documentation view, an `http`/`https` link a new tab,
  anything else is marked and opens nothing; a link to a heading of the same document moves to that
  heading. The HTML comments of the body (a template's placeholders) are left out of the summary and
  the rendered document, and only the comments: text after a comment is kept; *Source* shows them.
  *(v0.3.1)* A body longer than 2 000 lines or 128 KiB — whatever it contains — is not rendered, as
  rendering such a body can freeze the page: the dialog opens on *Source* under a notice, *Rendered*
  is unavailable and the summary line says it is not shown and why (more than 2 000 lines, or larger
  than 128 KiB; *Open document* stays); the notice names the same limit. *(v0.3.2)* A body is
  rendered in the background, so the page stays responsive: the summary reads *Loading the summary…*
  and the dialog *Rendering the document…* until it is ready. A body whose rendering takes longer
  than 3 seconds, or whose rendered form has more than 5 000 elements (one line of thousands of
  unmatched `*`, for example), is shown as source the same way, the notice and the summary line
  naming that limit. When the summary and the document cannot be loaded (for example in a tab left
  open while the console was upgraded), their place reads *The summary and the document could not be
  loaded* with **Reload the page**; the rest of the element stays;
- **References** — the other frontmatter fields with their values; a required field that is missing
  reads *<field> — required field, missing*. *(v0.3.2)* In a project with a used
  `.wingfoil/ui.yaml`, the element's UI category follows its type, each referenced value has the
  reference's category beside it, as *Traceability* shows it, and a warning *Missing required
  references: <categories>* names the categories `taxonomy.requires` asks for that the element does
  not reference. An element indexed only in part says that both may be incomplete. Without a used
  `ui.yaml` there is neither category nor warning;
- the **directives** that apply to the current role view, plus the global ones, each linking to
  its page;
- the **history**: who created, submitted, signed off, rejected or edited the element — on
  WingFoil 0.3 also who started, parked, amended, closed it, moved it with a linked element or
  assigned it to a release — the transition, the reason, the date and the commit (short hash; the
  full hash as its tooltip).

An open panel refreshes when the element changes in the repository. Its fields cannot be edited;
at its bottom, a footer offers the decision of a gate or the submit when one applies (below).

### Deciding a gate

At the bottom of the panel of an element waiting on a gate, a member holding the gate's role
(`approver` on WingFoil 0.2.2) sees the **gate footer**:

- a **reason**, recorded in the commit and required for every outcome. For an approval it is
  pre-filled with *Approved via WingFoil UI*, selected so that typing replaces it; moving to a
  reject clears that untouched text, moving back to approve restores it. While the reason is empty
  (or only spaces) the outcomes are disabled and the footer says *A reason is required*;
- **every outcome side by side**: *Approve → <next state>* first, then each *Reject → <state>*,
  then *Cancel*, which closes the panel without running anything. From Today the gate takes two
  clicks (or Tab and Enter): *Approve* on the row, then *Approve → …* in the panel;
- the outcome runs `wingfoil memory approve` or `memory reject` with your reason; the panel then
  shows the new state and a toast says the result (see *After an action*). On a refusal the
  reason is kept;
- an outcome is also disabled, with the reason, when the element has local changes, the WingFoil
  version is not supported or your copy is behind, diverged or detached;
- on WingFoil 0.3, *Approve* is disabled with *Blocked: only 1 active at a time*
  when its target state already holds as many elements of the type as its `limits` in
  `.wingfoil/memory.yaml` allow; each *Reject* stays available (WingFoil sets no limit on a reject).

Instead of the gate footer the panel says:

- *Reserved to approver — Morgan, Alex can act* when you do not hold the gate's role;
- for a gate the project holds in `.wingfoil/ui.yaml` (`holds`): the hold's
  line — *Approved outside the console (ui.yaml)*, or *Waits for 1 referencing element to be done*
  while elements referencing it are not done — and no *Approve*; a member holding the gate's role
  keeps the reason and each *Reject → <state>* below the line;
- *Read-only: <email> is not in the team —* **How to join**, or *Read-only: see the notice above
  the view* (no git identity, an ambiguous one), when you are not identified as one member;
- *Waiting for the workflow engine (state: <state>)* for a state WingFoil advances by itself or
  that this repository leaves by a hand-edited commit; a gate that is also such a state offers only
  its reject, with *Waiting for the workflow engine to advance*;
- *Final state: no action is possible* on a final state (the state chip reads *final state*).

### Submitting

On an element whose state moves on by `memory submit` (a draft, work sent back by a reject), every
member of the team sees *Submit → <next state>* and *Cancel* at the bottom of the panel: one click
runs `wingfoil memory submit`. *Submit* is disabled, with the reason, when the element has local
changes (*Blocked: this element has local changes — commit or discard them first*: `memory submit`
would commit them), when the WingFoil version is not supported or when your copy is behind, diverged
or detached. On WingFoil 0.3, it is also disabled when the next state is at its
limit (`limits` in `.wingfoil/memory.yaml`, e.g. one active Sprint at a time): *Blocked: only 1
active at a time*. The console counts the elements your copy lists; WingFoil also counts the ones
another branch moved there, so it may still refuse a *Submit* the console offers — its refusal is
shown as a toast. An element waiting on a gate offers no *Submit*.

### After an action

Every submit or decision ends with a **toast** at the bottom of the window — while the element panel
is open, between the sidebar and the panel, or just above the panel's buttons when the window is too
narrow, so a toast covers neither those buttons nor the sidebar:

- the result (*Approved <id>*, *Submitted <id>*, *Rejected <id>*), the commit line — short hash
  and `wf(…)` subject — and *pushed* when auto-push pushed it. When auto-push is on and the push
  failed, the toast says *Not pushed — the commit stays local* with the reason (git's own message,
  or e.g. *The push did not finish within 60 s*) and stays until you close it;
- a refusal is a **red toast** that stays until you close it: *Submit of <id> not done* with
  WingFoil's own message (e.g. a required field left empty), *This element changed since you
  opened it* when someone moved it meanwhile (the panel then shows its new state), or *This element
  has local changes …*. When WingFoil 0.3.x gives its reasons for a refusal, they follow its
  message, one line each, as WingFoil wrote them; WingFoil 0.2.2 gives none.

A result toast goes after 8 s, not while the pointer is over it or the focus is inside it; each
toast has a *Close notification* button, and a new result for the same element replaces its toast.
At most three toasts are shown: a new toast beyond three removes the oldest toast that closes by
itself. Refusals and failed pushes never close by themselves and stay until you close them (or a new
result for the same element replaces them); when the toasts are taller than the window, the stack
scrolls (to a new toast's top when one arrives, otherwise where you left it), and Tab reaches every
*Close notification*. Closing a toast with the keyboard moves the focus to the next toast's *Close
notification* (or the previous one; back to the page when none is left). Screen readers hear results
politely and refusals at once.

## DNA

**DNA** (`/p/<id>/dna`) shows the project's `dna.yaml`: Project (with its methodology), Modules,
Stack (technologies and methodologies), Team and roles (members, roles, agents) and Paths. An empty
section reads *No … declared*. *(v0.3.2)* A decorative icon stands beside the title of the Modules,
Stack, Team and roles and Paths cards and of the Technologies and Methodologies subtitles; the
titles stay headings. If the DNA cannot be read, only this view shows the error; it recovers by
itself when the file is fixed.

## Directives

**Directives** (`/p/<id>/directives`) lists the project's directives with the roles they are bound
to; directives that apply to every role are marked *All roles*.

- **Only mine / All**: a member starts on *Only mine* (the directives of the current role view and
  the global ones). If you hold no role in the project, *Only mine* is disabled with the reason.
- *(v0.3.2)* Each directive is marked *Built-in* or *Custom*, after the folder its file is in.
- When a custom directive has the id of a built-in one, WingFoil uses the custom one, and the list
  shows WingFoil's warning naming both files. *Only mine* and the element panel list the custom one
  only. *(v0.3.2)* *All* also lists the built-in one, dimmed and labelled *Overridden by the custom
  directive*; its title opens its text.
- Selecting a directive opens its page with its body rendered (links: `http(s)` in a new tab,
  another directive opens its page, other repository paths read *not shown in the UI*). *(v0.3.1)* A
  body longer than 2 000 lines or 128 KiB is shown as source under a notice that names the limit
  instead of rendered. *(v0.3.2)* The body is rendered in the background (*Rendering the
  document…*); one that takes longer than 3 seconds, or has more than 5 000 elements once rendered,
  is shown as source the same way.

## Team

**Team** (`/p/<id>/team`) shows a card per member — initials, name, email, roles, *you* on your
own card, and the number of pending gates on their roles — and then the agents, marked as
executing as their roles and never approving. Filters: **Search by name or email**, **Roles**,
**With pending gates**; they are kept in the address.

## Documentation

**Documentation** (`/p/<id>/docs`) indexes the files under the DNA's `paths.docs`, grouped by
folder, **without** Memory element files and plan files. A Markdown document opens inside the UI.

- A link to another indexed document stays inside the UI; a link to a Memory file opens the
  element panel.
- `http` and `https` links open in a new tab; any other scheme is marked *link not supported*.
- A link to a repository file outside the index is checked with the console and marked *outside
  the repository*, *broken link* or *not shown in the UI* (at most 100 distinct targets per
  document are checked; the others read *not shown in the UI*).
- Images are never loaded (*Image not shown: <alt text>*); raw HTML in Markdown is shown as text.
- *(v0.3.1)* A document longer than 2 000 lines or 128 KiB is shown as source under
  a notice that names the limit instead of rendered.
- *(v0.3.2)* A document is rendered in the background, so the page stays responsive (*Rendering the
  document…*); one that takes longer than 3 seconds, or has more than 5 000 elements once rendered,
  is shown as source under a notice that names that limit.

## Git status in the sidebar

The bottom of the project sidebar shows where your copy stands, read with git each time the
repository changes:

- **Always:** the branch and its short commit hash (or *Detached HEAD at <hash>* when no branch is
  checked out — governed actions are then blocked with *Blocked: no branch checked out*) and the
  number of files with local changes, when there are any.
- **When the repository has a remote:** *In sync with git*, or how many commits your copy is *ahead*
  of and *behind* the last fetched state of its upstream (*No upstream branch on the remote* when
  the branch tracks none; *<upstream> is not on the remote yet — Fetch reads it* when the branch
  tracks a remote branch that the last fetch did not bring), and **Fetch**. Without a remote none of
  this is shown — no count, no *Fetch*; it appears by itself once you add one with `git remote add`.
- **Fetch** asks git to fetch the upstream's remote now (the only remote, or `origin`, when the
  branch has no upstream); it never changes your branch or your files. While it runs the button
  reads *Fetching…* and **Cancel** stops it. Anyone may fetch, also a user not in the team. Your
  ssh agent and credential helpers are used; git never prompts in a terminal, ssh runs in batch
  mode unless you configured an ssh command of your own, and an askpass program you configured
  (`GIT_ASKPASS`, `core.askPass`, `SSH_ASKPASS`) may still open its dialog — the automatic fetch
  and update run none. A missing credential fails with git's own message. A manual fetch, update
  or push has no time limit (the automatic fetch and auto-push stop after 60 s).
- **A failed fetch** — offline, refused credentials, a remote that does not answer — shows
  *Fetch failed — last fetched at <time>* (the last successful fetch since the console started;
  *last fetched on <date>* when it was on another day, *not fetched since the console started*
  when there was none), with git's message behind the ⓘ button: hover or focus it, or press or tap
  it to open the message — press it again, press outside or use Escape to close it. Nothing else is
  blocked: every view still reads the project. A fetch refused before git runs (several remotes
  and no upstream, a remote of another user, a mirror configuration) shows the reason under the
  button.
- **Update** shows when your copy is *behind* (also when it diverged): it runs `git pull
  --ff-only` with the console's safeguards (never a merge commit, a rebase, a stash or a squash; no
  local tag or branch pruned) and the repository's hooks, as your own `git pull` would. It cannot be
  cancelled: while it runs the button reads *Updating…*. When git cannot fast-forward, nothing
  changes and the sidebar says what to run in a terminal — *Cannot fast-forward: your copy and the
  remote have diverged — run git pull --rebase or git merge in a terminal*, or *Cannot
  fast-forward: local changes to <files> are in the way — commit or stash them in a terminal*.
  Local changes to other files stay as they are.
- **N commits to push** and **Push** show when your copy is only *ahead* — whatever *Auto-push*
  says, so a push that failed after a submit, approve or reject can be tried again. Push sends
  your branch (`HEAD`) to its upstream branch on the upstream's remote — never to a
  `branch.<name>.pushRemote` or `remote.pushDefault` you configured, and never forced — and runs
  the repository's `pre-push` hook. While it runs the button reads *Pushing…* and **Cancel** stops
  it: nothing is shown then, and the sidebar shows where your copy stands (also when the push
  finished just before the cancel). A push goes on when you switch to another project (back on
  it, the sidebar still reads *Pushing…* with *Cancel*); a fetch is cancelled when you leave its
  project. A push cancelled while a local remote receives it can leave git's temporary folder
  `objects/tmp_objdir-incoming-*` in that remote until git's own clean-up (`git gc`) removes it.
  A rejected push — the remote moved, no permission — is a **red
  toast** *Not pushed — the commit stays local* with git's message (*Not pushed — <project>: …*
  when you are on another project by then), and the sidebar still offers *Push*; the toast goes
  when a new push starts or when no commit is left to push.
- **One at a time.** While a fetch, an update or a push runs, the other buttons wait; when the
  button you used goes away with the result (e.g. *Update* once in sync), the focus moves to
  *Fetch*.
- **Who may update and push:** only a user identified as one member of the team (a fetch, anyone).
  Otherwise *Update* and *Push* show, disabled, with *Read-only: Update and Push need you
  identified in the team*.
- **A failed update** — from *Update* or automatic (*Auto-update*) — shows its reason there too,
  until the next update succeeds or the copy moves.
- **Blocked while behind.** Governed actions are blocked while your copy is behind its remote: the
  element panel's footer says *Blocked: your copy is 1 commit behind the remote — Update*, and its
  **Update** runs the same update; once it succeeds the panel's actions are enabled again and the
  focus moves to the reason (or *Submit*). A copy that is only ahead is not blocked.
- **Git's messages are shown as git prints them**, with the folders of this computer that the
  console knows replaced — the project's (`<project>`), the repository's (`<repository>`), a local
  remote's (`<remote>`) and your home folder (`~`) — and the credentials of a URL removed. Other
  absolute paths that git or a hook prints (a folder outside your home, for example) are shown as
  printed (and a hook that prints `<project>` itself cannot be told from the console's replacement).
  Control characters (an escape sequence, a carriage return), invisible format characters (those
  that reverse the direction of text, zero-width ones) and line separators are shown as visible
  escapes such as `\x1b` or `\u202e` — the zero-width joiners of some scripts and emoji (U+200C,
  U+200D) too in `0.3.0`; *(v0.3.1)* a joiner between two letters of a name is shown as written, and
  one at the start or end of a text, beside a digit, a space or punctuation, or repeated is still an
  escape (task-087); a backslash git printed is shown as `\\`, and the text is shown left to right in the
  order git printed it: words of a right-to-left script (Hebrew, Arabic) therefore read reversed
  there. File names and branch names that the git status and its messages quote follow the same
  rule. A very long message keeps its beginning and its end — where git says why it refused — as
  whole lines around one line that stands for the rest (`…`, or `… N characters without a line break
  omitted` when the rest lies inside one line). Credentials written without a scheme
  (`user:password@host`) are removed only after a space, a quote or an opening bracket; other
  spellings (after `=` or `,`, for example) may stay. The same holds for the messages of a refused
  *Add project* or clone, for WingFoil's refusals and for the CLI's warnings (the Memory list's and
  the Directives' notices).
- **Commit texts and element titles are shown safely too:** the subject,
  reason, author and approver of each history entry in the element panel, the author, approver and
  reason of the bell's *Updates*, and the rejection shown in Today, the Memory list and the element
  panel (its banner, and the reject's reason among the panel's fields) follow the rule above —
  folders replaced, control, format and separator characters as visible escapes, a very long text
  cut around one line. An element's title shows such characters as visible escapes (`\u202e`) in
  the Memory list, the element panel and Today, and a backslash in a title is shown doubled
  (`Fix \\n handling`). An element's body and its other fields, a directive and a file are shown
  as written.
- **Every other name the repository supplies is shown safely as well:** the
  project's name and remote, the DNA's texts, the members' names and emails (and your own git
  email), the directives' names and titles, the workflow descriptions, the states an element's
  history names, and the documentation's file names and paths show control, format and separator
  characters as visible escapes, as the titles do. A document's link still opens the file as it is
  named. *(v0.3.1)* Ids, types, states, roles, categories, path keys and directive ids are shown
  with the same visible escapes on every screen and in every accessible name, while the value as
  written still opens and filters (task-085); in `0.3.0` they are shown as WingFoil returns them.

## Automatic sync with the remote

While it runs, the console keeps the projects you have opened since it started up to date with
their remote, by itself. Three settings drive it (spec-006 §2; change them in *Configuration › UI
settings*, see [UI settings](#ui-settings)):

| Setting | Default | What the console does |
|---------|---------|-----------------------|
| Auto-fetch, every *Fetch interval* | on, 60 s | fetches each opened project's remote: the upstream's remote, else the only remote, else `origin` |
| Auto-update | off | right after a fetch, fast-forwards a copy that is behind (`git merge --ff-only`) — only when you are identified in the team |
| Auto-push | off | after each submit, approve or reject made in the console, pushes the branch to its upstream |

### Before you turn Auto-update on

Auto-update makes the console do what `git pull` does, on a timer: the commits someone pushes can
run commands that **your own** git configuration points at — a filter driver (for example git-lfs
or a `filter.<x>.clean` script), your `core.sshCommand`, a credential helper, an `uploadpack`
command or an alias they call — when such a command reads or runs a file of the project, and hooks
your configuration defines (`hook.<name>.command` in newer git). The console runs no hook of the
repository, no fsmonitor and no configuration that comes with the repository (see also *Hooks come
back with your next action* below), but it cannot tell from your configuration whether a command
reads project files: shell forms such as a `$HOME` path, `$(pwd)/…`, backticks or a script that
sources another file all hide it. Leave Auto-update off if your configuration runs scripts from
your projects. This is a declared risk ([Known limitations](#known-limitations)).

### How the automatic sync runs

- **Projects one at a time.** A project whose repository is busy with a write of the console is
  left to the next round; two projects of one repository are fetched once.
- **What runs, unattended.** The automatic fetch and update run **no hook** of the repository —
  neither `.git/hooks` nor a hooks folder the incoming commits bring (`core.hooksPath`) — and no
  askpass program: a credential git cannot get from your credential helper or ssh agent makes the
  fetch fail with git's message instead of opening a dialog. Your own git tools still run (filter
  drivers such as git-lfs, your ssh command, credential helpers). A fetch is stopped after 60 s and
  tried again at the next round.
- **Not when the repository configures itself.** If the repository's own configuration includes
  another file (`include.path`, `includeIf` — e.g. a `.gitconfig` committed in the project, even
  one not there yet or for another branch), the console does not fetch or update it by itself: the
  commits it would bring could change that file and make git run a command. The sidebar shows why,
  and the console's log names the setting that stopped it (for example `includeif.path`);
  `git config --list --show-origin` shows where it comes from. Fetch and update with git in a
  terminal. Includes of your global configuration (`~/.gitconfig`)
  are yours and do not count, unless they point into the project's folder.
- **Stopping the console during an automatic update** lets the update finish first, so the working
  tree is never left half updated; the log says so, and a second Ctrl-C (or signal) stops at once.
- **Hooks come back with your next action.** Hooks an automatic update brought in through a hooks
  folder of the project (`core.hooksPath`, e.g. husky) run at your next submit, approve or reject
  (WingFoil's commit) or auto-push — as they would after your own `git pull`. Likewise a clean
  filter that a configuration file of the project names runs when the console reads the status,
  once your own pull or Update brought that file — as in your own `git status`.
- **What is never done by itself.** No merge commit, no rebase, no stash: a copy that diverged from
  the remote, a local change to a file the incoming commits change, or a git operation you have in
  progress (a merge, rebase, cherry-pick, revert, `git am` or bisect) is not updated — fast-forward
  it yourself once done. Your local branches and tags are never pruned: a remote whose fetch
  refspecs write outside `refs/remotes/` (a mirror configuration), or that has none, is not fetched
  automatically, and a manual fetch refuses it with a message.
- **Auto-push pushes the branch, not only the console's commit.** It is the same push as *Push*:
  every local commit of the branch not yet on the remote goes with it, your own included. It runs
  the repository's `pre-push` hook, is stopped after 60 s, and never forces: a remote that moved
  rejects it, and the commit stays local (the copy is *ahead*). A commit left by a WingFoil command
  that failed after committing is not pushed by itself: it goes with the next push.

## UI settings

*Configuration* at the bottom of a project's sidebar opens *Configuration › UI settings*: your own
settings for the console, the same under every project. They are kept in the local state on this
computer (see [Where the local state lives](#where-the-local-state-lives)), never in a project and
never committed, and they apply at once, without a restart.

| Setting | Default | What it does |
|---------|---------|--------------|
| Auto-fetch | on | fetches the remote of every project opened in the console ([Automatic sync](#automatic-sync-with-the-remote)) |
| Fetch interval (seconds) | 60 | how often Auto-fetch runs, from 15 to 3600 seconds |
| Auto-update | off | fast-forwards a copy that is behind right after a fetch — read [Before you turn Auto-update on](#before-you-turn-auto-update-on) first |
| Auto-push | off | pushes the branch after each submit, approve or reject made in the console |
| Theme | System | *System* follows your system's light or dark preference; *Light* or *Dark* forces one |
| Confirm agent launch | on | asks before an agent is launched on a step; kept now, takes effect from WingFoil 0.3 |
| Entries kept (action log) | 5000 | how many commits of the console's decisions the action log keeps, from 100 to 100000; lowering it removes the oldest entries at once |

- **Saving.** Each setting is saved as soon as you change it: a switch or the theme at once, a
  number when you leave its field or press Enter (Escape puts the saved value back). A number out
  of its range is shown as an error under its field and is not saved. *Settings saved* confirms a
  save; a save that fails is reported with the setting's name until that setting is saved as you
  wanted, and the page shows what is stored.
- **Other tabs** of the same console follow a change by themselves. A second console started on the
  same state directory shows it the next time it reads the settings (e.g. on a reload).
- **Under the Auto-update switch** the page states its risk and points to
  [Before you turn Auto-update on](#before-you-turn-auto-update-on).

## Worktrees of a repository (unreleased v0.3.3)

**On the screens (task-131).** A row of the Memory list, and the element page, show an element's
*branch label* as a chip next to its other markers; an element that reached the branch from the base
branch has none. When the project has other copies, a *Copies* row of the Memory list lists the main
copy first, then each other copy by its label (a copy the console cannot read is plain text); choosing
one lists that copy, read-only, and keeps the other filters in the address (`?copy=<key>`). When
copies exist but no base branch resolves, a note on the Memory list says why. On an element page the
*Copies* button opens the list of copies with the element's state in each (*on this copy*, *not on
this copy*, *copy unreadable*) and marks the *most recent* one, if any; choosing a copy opens the same
element from it (`?copy=<key>`, none for the main copy). A copy without the element shows *Not on
`<branch>`* in place of the element, with the list of copies beside it; an element read from another
copy shows no *Submit*, *Approve* or *Reject*. The *Copies* row is labelled *Copies*; the name of a
branch or copy always appears with a small worktree icon, and the copy being shown is highlighted in
the row and in the element page's list. Branch and copy names are shown as the server escaped
them.

A project's repository may have several git worktrees (copies). The console's API
(`GET /api/p/<pid>/copies`) lists them — no folder path, only a key and a label (the branch, or
`detached at <commit>`) — and every other copy is checked before it is read: owned by you, its
`.git` pointing into the repository, a `.wingfoil` folder, and no git configuration file inside any
working tree of the repository; a copy that fails is listed as unreadable with its reason and not
read. The main checkout stays the project's copy for views, events and writes; an element read
from an other copy (`?copy=<key>`) is read-only and offers no action. An element carries its branch
label only when its file changed on that branch after the merge-base with the base branch: the
base branch is `git.baseBranch` of `.wingfoil/ui.yaml`, else the remote's HEAD, else none (the API
says why). An element found only in an other copy is served from the first such copy; a copy
without it answers *not found* for that copy.

`git.baseBranch` is a new key of `.wingfoil/ui.yaml` (the *Configuration* views are unchanged in
this task). A console older than v0.3.3 reading a `ui.yaml` that has the key ignores the whole file
as a file with an unknown key and uses its inferred values; keep the key out of a project that
older consoles open.

## Taxonomy and progress (ui.yaml)

Two more tabs of *Configuration*, after *UI settings*, show how the console
reads the project's `.wingfoil/ui.yaml` — the one file the console owns, which tells it what each
Memory type is for and how to count progress. They only show it: the values, and where each comes
from, are the server's.

- **Where a value comes from.** Each value is marked *declared* (written in a valid `ui.yaml`),
  *inferred* (no file, or a key the file leaves out: the console's own default, from the type
  names) or *derived* (the current element of the progress scope, worked out from the elements).
- **Taxonomy** (`/p/<project>/configuration/taxonomy`) explains the 8 UI categories — `work`,
  `defect`, `decision`, `spec`, `requirement`, `feature`, `release`, `external` — then lists every
  type of `memory.yaml` with its category, or *No category — not counted in progress figures*, and
  the categories each type must reference (`requires`), then the reference patterns (`patterns`:
  regular expressions tested on the elements' frontmatter values, the first match wins), each as
  written in the file. The rules a pattern must follow to be accepted are listed there.
- **Progress** (`/p/<project>/configuration/progress`) lists `mode` (`sequence` or `flow`), `scope`
  (the type whose current element the progress card follows — that element shown as a link to its
  page with its state, or *No current <type>*; *Whole project* without one), `phases` (matched to
  the workflow from v0.4), `iterates`, `defects` and `holds` (the gates whose *Approve* the console
  does not offer), each with its meaning and allowed values.
- **Identity** (`/p/<project>/configuration/identity`, the fourth tab, read-only) shows how the
  console recognises you: the git email it reads for this project with its *Source* (the
  `GIT_AUTHOR_EMAIL` variable, the repository, global or system git configuration, or *Not
  reported*), the team member it matches with your roles and the role views (the current one
  marked). An email in no member's entry reads *Not in the team*, with the read-only effect and
  *How to join this project*; an email matching several members lists them; with no git email, or a
  DNA that could not be read, the tab says so. Names and the email are shown with visible escapes.
- **A file the console cannot use** — not valid YAML, an unknown key, a type `memory.yaml` does not
  declare, a pattern outside the accepted rules — is ignored as a whole: both tabs show *ui.yaml
  ignored:* followed by the first problem (a YAML error names its line), and every value is
  *inferred*. Fix the file and the tabs follow at once, as for every change to the repository.
- **Use preset** (*Taxonomy*, right after the tab's intro) writes a `ui.yaml` for a project that has
  none, from one of the shipped presets: *Kanban* and *Scrum* (for projects made with `wingfoil init
  --template Kanban` or `Scrum`) and *WingFoil sw-life-cycle* (for projects that copy WingFoil's own
  configuration, the packs `base`, `software` and `methodology/scrum`). The dialog names the file,
  `.wingfoil/ui.yaml`, and the commit it will make, `chore(ui): apply the <Preset> preset`; Confirm
  writes the file and commits it **alone** — changes you had staged stay staged and out of that
  commit. Escape or *Cancel* closes the dialog without writing anything. A toast names the commit
  (and *pushed* when *Auto-push* is on); the commit is in the console's action log, and the tabs
  then show every value of the preset as *declared*.
  - It is **not shown** when the project already has a `ui.yaml` (valid or ignored), or to a user
    who is not identified as one member of the team.
  - It is **disabled, with the reason**, while WingFoil is outside the supported range, or while
    your copy is behind its remote (*Blocked: your copy is 1 commit behind the remote — Update*:
    *Update* brings it up to date), diverged or on no branch.
  - The server checks everything again before writing: a refusal is a red toast — for example
    *ui.yaml not written: type service is not declared in memory.yaml* when the preset maps a type
    the project does not declare, or *ui.yaml not written: .wingfoil/ui.yaml already exists* when a
    file appeared meanwhile (also one only staged or in the last commit). Nothing is written then.

## Timeline (unreleased v0.3.3)

**Timeline** in the sidebar's *Work* group (`/p/<id>/timeline`) shows the project's Memory events
per day, read from the `wf(…)` commits. One tab, **Time axis**, is shown (the git tree joins it
later).

- Each day of the range is one column on one axis common to the whole range: the dates sit on one
  line, the creations rise above it and the state changes fall below it, as bars and as text ("1
  creation", "2 state changes"), so the figures never depend on colour. Both sides share one scale,
  the largest count of the range, and a day with events always shows a visible bar. The page opens
  with the open day (else the newest day) in view. The columns are a list: Tab reaches each day;
  activating one lists its events — time, the element (a link to its page), *created* or *from →
  to*, and who did it (the name, as the history shows it).
- Not shipped: the bars are not coloured by element type, and there are no author or event-kind
  filters.
- A day with no event reads *No event*. The first open shows the last 30 days; a repository whose
  history is older opens at its first event, and an empty range offers *Go to the first event*.
  **Earlier** and **Later** move the range by its own length (at most 366 days).
- The type buttons narrow the counts and the events to the types chosen. The range, the types and
  the open day are in the address, so a copied link shows the same view.
- A range with more events than one answer lists (200 a day, 2 000 in all) shows the counts of the
  days past the cap and says so; opening such a day lists its events, and **Show more events**
  reads the rest of a long day page by page. A day that cannot be read offers **Try again**.
- **Earlier**, **Later**, *Go to the first event* and the opening range keep the types chosen; a
  chosen type the range lacks stays on its button, and **Clear the type filter** removes them all.
  Dates are written in your language's calendar form, as the console's own day.
- Commits that are not Memory events are not on the axis.

## Files (unreleased v0.3.3)

**Files** (`/p/<id>/files`, group *Repository*) is a read-only browser of the project's working
tree: the files as they are on disk now, not as committed. The address keeps the chosen file
(`/p/<id>/files/<path>`), so a page can be shared or reloaded; a Markdown file in *Source* adds
`?view=source`.

- **The tree** (left) lists one folder level per request, loaded when you open the folder. It is a
  tree for the keyboard: **Up** and **Down** move, **Right** opens a folder or goes to its first
  entry, **Left** closes it or goes to its parent, **Home** and **End** go to the first and last
  visible entry, **Enter** or **Space** opens a folder or chooses a file. A file that differs from
  `HEAD` carries its state as a letter and a word (*modified*, *added*, *deleted*, *untracked*,
  *conflicted*), never colour alone; when git cannot say, a note says that no file is marked. A
  long folder ends with "N more not listed". A symbolic link is listed and can be chosen; the
  console decides what it shows.
- **The viewer** (right) shows the file's name, its size and its state; a text file is shown with
  line numbers (not copied with the text) and, for YAML, JSON, Markdown and the usual code
  languages, with syntax highlighting. Content and names are always shown as text, never as
  markup. A file longer than 2 000 lines or 128 KiB is shown as plain text under a notice.
- **Markdown** files open in *Preview* (the same sanitised, bounded render as the Documentation
  view; a link to another file stays in the console) with *Source* as the other button.
- **Not shown**: a *binary* file or one that is *too large* says so with its size; a path that
  leads outside the repository (also a link whose target is outside) and a missing file say so. The
  files of the *governed* state (`.wingfoil/`, the Memory and plans folders) are listed and marked
  *governed*, but their content is not served: the page says why and links to where the console
  shows them (the element page, *Directives* or *Configuration*).
- **New**, **Edit** and **Delete** are shown disabled with *Coming after v1.0*: the console writes
  no file.

A link in a document to a repository file that is not Markdown (for example a source file) opens
it here. The documentation view checks such links with the file's metadata only, without reading
its content.

## The command palette (unreleased v0.3.3)

Inside a project, **Ctrl+K** (**⌘K** on a Mac) or the header's **Search** button opens the command
palette, a dialog that searches the project's pages, its Memory elements (by id, short id or
title), the other projects of the console and the pending actions of *Today*.

- With nothing typed it lists the pending actions first, then the pages; elements and projects
  appear once you type. Type to filter; the arrow keys move through the results and wrap (the
  highlighted result is scrolled into view); **Enter** goes to the chosen entry (an element opens,
  a project switches, a page opens).
- *Start an ingestion* is listed as *coming soon* and does nothing (ingestion is v0.4 and later).
- The palette runs no verb: a pending action opens its element, where the gate footer is.
- **Close** or Escape closes it and the focus returns to where it was; a click outside does not
  close it. With no match it says so. The count of results is announced to screen readers.
- The shortcut is not taken from another text field.

## Themes, keyboard and accessibility

- **Themes:** light and dark, following your system preference — the page follows a change without
  a reload, unless the *Theme* UI setting forces *Light* or *Dark*
  ([UI settings](#ui-settings)); until the settings are read, a page opens in the system's theme.
- **Keyboard:** every screen is reachable with the keyboard; the first Tab stop is **Skip to
  content**. Focus is always visible. In the project switcher the arrow keys move between projects
  and Tab reaches a project's *Remove* button. Escape closes the element panel and the dialogs; a
  dialog closes with its **Close** button or Escape, not with a click outside it.
- **Screen readers:** status changes (a project added, the list updated, read-only notices) are
  announced politely; the tab title names the project and the view, or the open element
  (e.g. `kanban · Memory — WingFoil UI`).
- **Target:** WCAG 2.1 AA; every screen listed in `test/e2e/support/screens.ts` (the v0.1
  screens; Today with its filters, progress card and recent activity; the gate and submit
  footers, the notification panel, *How to join*, the git status, the UI settings; the element
  page, the side panel and the element's document; the Taxonomy and Progress tabs and *Use
  preset*; the Memory list's new filters; Traceability) passes an axe scan with no serious or
  critical violation in both themes, on Chromium, Firefox and WebKit (`test/e2e/accessibility.spec.ts`).
- **Language:** English. Every UI string comes from one message catalogue, except one
  screen-reader-only library string (React Aria's "Dismiss"); project data (names, titles, states)
  is shown as written.

## Local security

- The console listens on `127.0.0.1` and `::1` only: it cannot be reached from another machine.
- Every API request and the event stream need the session of this start (cookie, or the token as
  a Bearer header for scripts). The token sits in the URL fragment, which the browser never sends,
  and is never written to the log or to disk.
- Every request is checked for its `Host` and, when present, its `Origin` (`127.0.0.1`,
  `localhost` or `[::1]` on the console's port): a request from another web page is refused (*The
  console refused a request that did not come from its own page*).
- URLs carry opaque project ids, never paths. Files are read only inside the project's repository:
  a path that leaves it is refused (*This path is outside the repository.*).
- `wingfoil` and `git` run without a shell, with a fixed set of git commands. Nothing of a cloned
  repository runs at clone time.
- **Governed changes go through WingFoil only.** A decision or a submit runs the project's own
  `wingfoil memory approve`, `reject` or `submit`, which makes WingFoil's `wf(…)` commit; the
  console never edits a Memory file itself. One change runs at a time per repository; the console
  checks that the element is still in the state you saw (*This element changed since you opened
  it* otherwise) and has no local changes right before it runs WingFoil — see
  [Known limitations](#known-limitations) for what happens in between. The
  one commit the console makes itself is *Use preset*'s, which writes only `.wingfoil/ui.yaml`
  ([Taxonomy and progress](#taxonomy-and-progress-uiyaml)), never a Memory file.
- **Git transports** (clone, *Fetch*, *Update*, *Push* and the automatic sync) use only the
  `https`, `http`, `ssh`, `git` and `file` transports, whatever `GIT_ALLOW_PROTOCOL` says in your
  environment, and git never prompts in a terminal. For *Fetch*, *Update*, *Push* and the
  automatic sync, ssh runs in batch mode when you configured no ssh command of your own. A local
  remote that belongs to another user of the computer is refused.
  The automatic fetch and update also run no repository hook, no fsmonitor and no askpass program
  ([Automatic sync](#automatic-sync-with-the-remote)).
- **Messages of git and WingFoil** are shown with the folders of this computer that the console
  knows replaced, the credentials of a URL removed and control characters made visible
  ([Git status in the sidebar](#git-status-in-the-sidebar), last item).
- *(v0.3.1)* **A Content Security Policy** on every page (task-084): the browser runs only the
  console's own scripts and loads styles, fonts, images and connections only from the console's own
  address — no remote image, object or frame —, a second line of defence should repository text ever
  reach a page as markup.
- The local state holds no token, no credential and no project content; the user info of a remote
  URL is removed before it is stored.

## Where the local state lives

The project list, the role view of each project, the [UI settings](#ui-settings) and the action
log (the full hash and the time of each commit made by a decision or submit in the console, at most
*Entries kept* of them) are kept outside every repository, in `state.json` of the state directory:

| Platform | Directory |
|----------|-----------|
| Linux and other Unix | `$XDG_CONFIG_HOME/wingfoil-ui`, else `~/.config/wingfoil-ui` |
| macOS | `~/Library/Application Support/wingfoil-ui` |
| Windows | `%APPDATA%\wingfoil-ui` |
| any (override) | `$WINGFOIL_UI_STATE_DIR` |

- The directory is created on the first change (mode `0700`, the file `0600` on POSIX). You never
  need to edit the file.
- The state directory must not lie inside a listed project: such a project cannot be added, and a
  list that already holds one stops the start with exit 4 (set `WINGFOIL_UI_STATE_DIR` to a folder
  outside every project).
- Two consoles started at once (on different ports) share the list and see each other's changes.
- Each running console also keeps `consoles/<port>.json` there — its URL without the token, port,
  process id and start time, for scripts and agents — removed when it stops
  ([CLI reference](cli-reference.md#address-file-for-scripts-and-agents)).
- A `state.json` that cannot be parsed is kept aside as `state.json.corrupt-<timestamp>` and the
  console starts with an empty list, with a warning naming the kept file. A file written by a newer
  WingFoil UI is read but not changed (*Project list saved by a newer WingFoil UI — changes are not
  saved*).

## Troubleshooting

| You see | Cause and fix |
|---------|---------------|
| `WingFoil UI needs Node.js 22.12 or later (found <major>.<minor>)` | install Node.js 22.12 or later |
| `WingFoil UI stopped on an unexpected error: …` right at start | the checkout is not built (`npm run build`), or `state.json` cannot be read; the message names the cause |
| `Port <n> is already in use` | choose another `--port`, or omit it to get a free port |
| `No free port found after <tries> tries` | the loopback ports are exhausted or blocked; retry, or give a `--port` |
| `The WingFoil UI state directory … lies inside the project …` | set `WINGFOIL_UI_STATE_DIR` to a folder outside every project |
| `Open this URL in your browser: <url>` | no browser opener: open the URL by hand |
| *This page is no longer recognised by the console* | the console was restarted: open the new URL from its terminal |
| *Cannot reach the console…* banner | the console stopped: start it again and open the URL it prints |
| `WingFoil CLI not found for this project. Install it with: npm install --save-dev wingfoil` / *Unavailable — WingFoil CLI not found* | install the CLI in the project (or put `wingfoil` on the `PATH`) |
| `WingFoil <version> — read-only: supported 0.2.2 to 0.3.x` | the project's CLI is outside the supported range: pin a supported version in the project |
| *Unavailable — folder not found* | the folder was moved or deleted: put it back, or remove the project and add the new path |
| *Read-only: git has no user.email for this project…* | `git config user.email '<your email>'` |
| *Read-only: <email> is not in the team of this project.* | your git email is not in `dna.team.members` |
| *Read-only: git cannot read this repository's configuration…* *(v0.3.2)* | fix the line git cannot parse in the project's `.git/config` (`git status` names it), then reload the page: a console that had not read the project before does not notice the repair on its own |
| `The working directory is not empty: <path>` | choose another working directory, or empty it |
| `Git refused the action:` + git's message | read git's message (unreachable remote, refused authentication, not a git repository) |
| `WingFoil did not answer within 30 seconds` | the project's CLI is slow or stuck; retry |
| *Something went wrong in the console: see its log in the terminal* | read the log lines on the console's terminal |
| *A reason is required* (the outcomes disabled) | type the reason of the decision: it is recorded in the commit |
| *Blocked: this element has local changes — commit or discard them first* | commit or discard the element's uncommitted changes with git |
| *Blocked: your copy is N commits behind the remote — Update* | press **Update** (in the footer or the sidebar), then decide |
| *Blocked: your copy has diverged from the remote* / *Cannot fast-forward: your copy and the remote have diverged …* | reconcile in a terminal (`git pull --rebase` or `git merge`); the console never merges or rebases |
| *Blocked: no branch checked out* | check out a branch with git |
| *Blocked: only 1 active at a time* | the next state is at its limit: move one of the elements there on first (the Memory list shows them), then retry |
| *This element changed since you opened it* | someone moved the element meanwhile: the panel shows its new state; decide again if still needed |
| *WingFoil did not finish the action: check <file> with git before trying again* | WingFoil stopped half-way (e.g. a stale `index.lock` or a failing pre-commit hook): inspect the file and the last commit with git |
| *Not pushed — the commit stays local* | read git's message in the toast; when the remote moved, **Update**, then **Push** |
| *Fetch failed — …* in the sidebar | open git's message (ⓘ): offline, refused credentials or an unreachable remote; nothing else is blocked |
| *Not synced automatically: this repository's git configuration includes another file …* | fetch and update with git in a terminal ([Automatic sync](#automatic-sync-with-the-remote)) |
| *Read-only: Update and Push need you identified in the team* | set your git `user.email` to the one of your team entry, or join the team (**How to join**) |

## What v0.3 does not do

From the release plan (`docs/01_vision/07_sequencer.md`, `docs/01_vision/06_features.md`):

- **No editing.** No field editing (the *Field editing* capability needs a WingFoil verb that is
  not released), no editing of the DNA, directives, workflows or repository files (`ui.yaml` only
  through *Use preset*, for a project that has none), no new Memory element and no ingestion
  (ingestion cards and start: v0.4). The governed changes are submit, approve and reject.
- **No git beyond fetch, fast-forward and push.** No merge, rebase, stash, squash or forced push,
  no push to a `pushRemote`, no branch switching or conflict resolution: use git in a terminal.
- **Not yet on Today:** the next workflow step and the phase figures of the progress card (v0.4,
  with WingFoil 0.3's workflow commands); no link from *Recent activity* to a Timeline.
- **No** workflow tree or workflow position (v0.4), git tree, files view (the timeline's time axis
  and the command palette are unreleased v0.3.3) (moved from v0.3 by the v0.3 release planning; planned for v0.3.3, not released —
  `docs/01_vision/07_sequencer.md`); no agent launch or agent log (v0.4, with
  WingFoil 0.3; *Confirm agent launch* is stored but has no effect yet), no artifacts view, no
  "Open on GitHub" link.
- **Notifications stay inside the console:** the bell, Today and the toasts; no e-mail, chat or
  system notification.

## Known limitations

Accepted for each release and recorded in the implementation plans
(`docs/05_plans/rl-v1/rel-v0.1/dev-loop-rel-v0.1-plan.md`,
`docs/05_plans/rl-v1/rel-v0.2/dev-loop-rel-v0.2-plan.md`,
`docs/05_plans/rl-v1/rel-v0.3/backlog-item-rel-v0.3-plan.md`, and for v0.3.1 and v0.3.2 the tasks
under `docs/04_memory/v0.3.1/` and `docs/04_memory/v0.3.2/`), the task notes and the bug records
(`docs/04_memory/bugs/`; bug-065 and bug-066, below, are planned for v0.3.3, not released).

New in v0.3.2:

- **The page's responsiveness while a body renders is measured alone, not under the full timing
  suite** (bug-058 with bug-066): a body is rendered in the background (task-102), and its check —
  the longest task on the page's main thread stays under 200 ms for the distributed emphasis shapes
  — passes when it runs alone (105–154 ms) and fails within the whole timing suite. The bound has
  no margin there: a margin of the test, not a slower page; bug-058 stays resolved, not closed,
  until bug-066 is fixed.
- **A project's read that stalls is dropped after 120 seconds** (bug-065): after a write on a
  console that has run for a long time, a read of a project's state was seen to never answer; since
  v0.3.2 (task-117, bug-064) the requests waiting on it answer an internal error after 120 seconds
  and the next request reads again, with no restart. The cause of the stall is not located: if a
  view shows an internal error after a long wait, reload it. The console's log names the read
  (`read pending past its bound: dropped`). *(Unreleased v0.3.3, task-121)* The entry also names
  the `step` still pending, and the project's check is bounded the same way (it rejects at the
  bound and the next request checks again); the watcher's set-up at the project's opening is
  bounded too, and past the bound the project opens without waiting for it.
- **A click on a state bucket while the page's intro is still loading can land one line lower**
  (task-100's observation, not filed as a bug): when the project's configuration answers after the
  Memory list, the intro appears above the filters and moves the buckets down by one line, so a
  click made just before can miss the link. Click it again. The end-to-end scenario that failed on
  it (bug-054) now waits for the intro.

From v0.3.1, still valid:

- **A document longer than 2 000 lines or 128 KiB is not rendered** (task-088, the cost accepted
  for bug-047's fix): whatever it contains, it is shown as source under a notice that names the
  limit, and an element's dialog offers no *Rendered*.

From v0.3, still valid:

- **WingFoil 0.2.2 and a frontmatter that does not parse** (bug-036). On a project on WingFoil
  0.2.2, one Memory file whose frontmatter is not valid YAML (`id: [unclosed`) makes WingFoil's
  `memory search` fail with no list and without naming the file: the Memory list, the element panel,
  Today and the notification bell answer an internal error. Run `wingfoil memory search` in the
  project — WingFoil prints the YAML error and the lines around it —, fix that frontmatter, or move
  the project to WingFoil 0.3.1, which lists the other elements and names the file.
- **A partial clone** (blobless or otherwise filtered) cannot be read in full: the console's reads
  never fetch a missing object, so the Memory events cannot be read (Today, the Memory list and the
  element panel show an error — from the code, not probed), and *Fetch* and *Update* do not
  backfill the history. Outside the console run `git fetch --refetch --no-filter <remote>`, then
  `git config --unset remote.<remote>.partialclonefilter`; or use a full clone.
- **The state limit is the console's estimate.** *Blocked: only 1 active at a time* counts what
  your copy lists; WingFoil also counts the elements another branch moved into the state, so a move
  the console offers can still be refused (a toast), and an uncommitted hand edit of a `status:`
  can disable a move WingFoil would accept.

From v0.2, still valid — git sync and actions:

- **Auto-update is a declared risk.** Turned on, it does what `git pull` does on a timer: incoming
  commits can run commands your own git configuration points at — see
  [Before you turn Auto-update on](#before-you-turn-auto-update-on). It is off by default. Hooks
  an automatic update brings through a hooks folder of the project run at your next submit,
  approve, reject or push, as after your own `git pull`.
- **Push goes to the upstream only.** *Push* and Auto-push send the branch to its upstream branch
  on the upstream's remote, never to a `branch.<name>.pushRemote` or `remote.pushDefault`, and
  never force.
- **A cancelled Fetch or Push is not recorded.** The sidebar shows no message and *last fetched
  at* does not move, also when git had finished just before the cancel; the console's log records
  the run as a `git transport` line with `"ended":"cancelled"`. A push cancelled while a local
  remote receives it can leave `objects/tmp_objdir-incoming-*` in that remote until `git gc`
  removes it.
- **Fetch status per project.** Two projects of one repository keep their own fetch status: a
  manual *Fetch* in one moves the other's *ahead* and *behind*, but not its *Fetch failed — last
  fetched at …* line, which changes at that project's own next fetch.
- **The checks before a governed change have a gap.** An edit made by another program between the
  console's check and the WingFoil process (milliseconds) is not caught by the console. WingFoil's
  approve and reject refuse an element with an uncommitted edit that `git status` shows; submit
  commits such an edit together with the element. Another console or a terminal committing
  at the same moment makes one of the two fail on git's `index.lock`, with git's message. The
  repository's own commit hooks run inside WingFoil's `git commit`, as for any commit of yours.
- **The default reason and a mouse click.** Clicking into the untouched *Approved via WingFoil UI*
  places the caret instead of selecting the text, so typing adds to it; select it first (Tab and
  focus from Today select it).
- **Messages of git and WingFoil, three gaps.** Absolute paths other than the folders the console
  knows (e.g. a folder outside your home) are shown as printed; credentials written without a
  scheme are removed only after a space, a quote or an opening bracket; a hook that prints
  `<project>` cannot be told from the console's replacement.
- **Offline system, paused page.** While the operating system reports no network connection, the
  page holds its requests to the console (which runs on the same machine) until the connection is
  back: the views do not refresh meanwhile.
- **Local remotes of another user, residual cases.** The refusal is POSIX only (not on Windows); a
  remote whose parent folder another user can write may change between the check and git's use of
  it; a linked worktree whose `commondir` points into another user's repository is not detected;
  `~user` paths are resolved from `/etc/passwd` only (other users fail closed). Pushing to a local
  remote can run that repository's own `git gc --auto`.

From v0.1, still valid:

- **Paths you type are echoed as typed.** The refusals of *Add project* (*Folder not found: <path>*,
  *The working directory is not empty: <path>*, …) show the path you entered without the escaping
  of git's messages.
- **Clone URL check, two edge cases.** An scp-like address with an `@` in its path (after the
  host's `:`) and no `/`, e.g. `git@host:repo@v2.git`, is refused as if it held credentials
  (`git@github.com:repo.git` and `git@host:org/repo@v2.git` are accepted); a URL with an unknown
  scheme and credentials (`git+https://user:pass@…`) is passed to `git clone`, which refuses the
  transport — nothing connects, nothing is stored, the URL is not echoed.
- **A killed clone leaves its folder.** If the console is killed (not stopped) during a clone, the
  partial folder stays; a retry says *The working directory is not empty*. Delete the folder by
  hand.
- **Role view refusal.** If a *Role view* change is refused and the following header re-read never
  completes, the refusal is not shown and the select stays disabled; reload the page.
- **Windows** is tested only through simulated platform behaviour: opening the browser (the
  `#token` fragment through `rundll32`), finding the CLI, stopping child processes (a `wingfoil`
  process may outlive the console briefly) and the git sync have not been checked on a Windows
  machine.
- **Event streams:** the console sets no limit on the number of open pages (event streams).
- **History reading:** after each new commit, the Memory history is re-read by walking the whole
  git log, not incrementally; very long histories make this read slower.
- **One string outside the catalogue:** a screen-reader-only library string (React Aria's
  "Dismiss", in popovers).

Fixed since v0.1.0 (see the [CHANGELOG](../CHANGELOG.md)): the end-to-end suite now runs on
Chromium, Firefox and WebKit; a console killed after a clone no longer leaves an empty
`wfui-no-hooks-*` folder in the system temporary directory (bug-008). Fixed in v0.3: an element
whose id is longer than 100 characters is opened and decided like any other (bug-019); names and
reasons from commits and Memory files — the author of an event, *Rejected by <name>: <reason>*, the
project's and the members' names — show control and direction-changing characters as visible escapes
(bug-027, bug-035); the runtime dependencies are at versions with no known vulnerability (`npm audit
--omit=dev` 0, bug-050). Fixed in v0.3.1: a Content Security Policy on every page (bug-039,
task-084); ids, types, states, roles and the other keys shown with visible escapes (bug-041,
task-085); no sideways scroll at a phone width (bug-044, task-086); a zero width joiner between two
letters of a name shown as written (bug-045, task-087); a document of many quotes with lazy lines is
bounded by the render budget (bug-047, task-088; what the budget left open, bug-058, is addressed in
v0.3.2, its timing check a known limitation); the bell's *Updates* show one row per element after a
grouped commit (bug-048, task-089); the tooltip of a linked element's chip stays open under the
pointer (bug-052, task-090); the run-time `minimatch` at 11.0.11 (bug-060, task-116). Fixed in
v0.3.2: the end-to-end scenario M-02.2 no longer misses its bucket click on Firefox (bug-054,
task-100, a test fix; the product's one-line shift is above); a repository configuration git cannot
read opens the project read-only with no identity (bug-057, task-101); a Markdown body within the
render budget is rendered in the background (bug-058, task-102, resolved; its timing check is
above); a click inside a linked element chip's tooltip leaves the reference row closed (bug-059,
task-103); the document dialog opened from the side panel gives the focus back to *Open document*
(bug-062, task-118); no vertical scrollbar beside the Configuration tabs (bug-063, task-119); a
project's reads answer again after a stalled read, without a restart (bug-064, task-117; the stall's
cause is above).
