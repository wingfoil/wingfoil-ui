# Runner notices

**Version:** 0.1 · **Date:** 2026-11-19 (0.1: created by the runner adoption, `governance-evolution-8-plan`)

What the script runner asks of the approver: a gate to rule, a decision, a blocked step, a halted
line. The runner writes this file itself, between the markers below; it is never edited by hand
(`wingfoil-cli` › *The script runner*). A notice closes when its cause is gone or the approver closes it with the
command it names.

## Open

<!-- runner:open -->

<!-- key:halt-trunk-rejected-task-142-spike-a-structural-guard-for-the-automatic-update -->
### N-243 · 2027-01-02 · trunk:task-142-spike-a-structural-guard-for-the-automatic-update

- **Status:** open
- **Kind:** halt
- **Opened:** 2027-01-02T11:20:23Z
- **Line:** trunk
- **Element:** trunk:task-142-spike-a-structural-guard-for-the-automatic-update
- **Reason:** trunk:task-142-spike-a-structural-guard-for-the-automatic-update rejected 2 times in review: rule it first (npx wingfoil memory history task-142-spike-a-structural-guard-for-the-automatic-update)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-139-timeline-web-the-time-axis -->
### N-241 · 2027-01-02 · trunk:task-139-timeline-web-the-time-axis

- **Status:** open
- **Kind:** gate
- **Opened:** 2027-01-02T07:37:23Z
- **Line:** trunk
- **Element:** trunk:task-139-timeline-web-the-time-axis
- **Reason:** backlog-item.approve@task:task-139-timeline-web-the-time-axis waits for the approver
- **Ready:** yes
- **Head:** cf91e1f0
- **Evidence:** run task-139-timeline-web-the-time-axis/review/5 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-241 --reason 'Approved backlog-item.approve@task:task-139-timeline-web-the-time-axis at cf91e1f0: run task-139-timeline-web-the-time-axis/review/5 completed'`

## Closed

<!-- runner:closed -->

<!-- key:merge-trunk-sw-life-cycle-1-plan-backlog-item.refactor@task:task-140-git-tree-server-commits-with-lanes -->
### N-242 · 2027-01-02 · trunk:task-140-git-tree-server-commits-with-lanes

- **Status:** closed 2027-01-02T16:23:05Z — the line merged by hand into the task's branch at 5578dce6, both CHANGELOG entries kept
- **Kind:** merge
- **Opened:** 2027-01-02T10:08:19Z
- **Line:** trunk
- **Element:** trunk:task-140-git-tree-server-commits-with-lanes
- **Reason:** backlog-item.refactor@task:task-140-git-tree-server-commits-with-lanes: a check asked to merge design/dev-loop_v0.3.3 into task/task-140-git-tree-server-commits-with-lanes, and the merge stopped (Auto-merging CHANGELOG.md); the runner undid it: merge it by hand in the worktree, then --resume
- **Unblock:** `cd <trunk worktrees>/task-140-git-tree-server-commits-with-lanes && git merge --no-ff design/dev-loop_v0.3.3`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-137-files-web-the-tree-and-the-read-only-viewer -->
### N-240 · 2027-01-02 · trunk:task-137-files-web-the-tree-and-the-read-only-viewer

- **Status:** closed 2027-01-02T08:37:09Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2027-01-02T07:31:24Z
- **Line:** trunk
- **Element:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer
- **Reason:** backlog-item.approve@task:task-137-files-web-the-tree-and-the-read-only-viewer waits for the approver
- **Ready:** yes
- **Head:** 26c0b12c
- **Evidence:** run task-137-files-web-the-tree-and-the-read-only-viewer/review/5 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-240 --reason 'Approved backlog-item.approve@task:task-137-files-web-the-tree-and-the-read-only-viewer at 26c0b12c: run task-137-files-web-the-tree-and-the-read-only-viewer/review/5 completed'`

<!-- key:halt-trunk-rejected-task-137-files-web-the-tree-and-the-read-only-viewer -->
### N-239 · 2027-01-01 · trunk:task-137-files-web-the-tree-and-the-read-only-viewer

- **Status:** closed 2027-01-02T07:27:30Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2027-01-01T23:45:57Z
- **Line:** trunk
- **Element:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer
- **Reason:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer rejected 2 times in review: rule it first (npx wingfoil memory history task-137-files-web-the-tree-and-the-read-only-viewer)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-137-files-web-the-tree-and-the-read-only-viewer/start/3 -->
### N-238 · 2027-01-01 · trunk:task-137-files-web-the-tree-and-the-read-only-viewer

- **Status:** closed 2027-01-01T22:31:05Z — approved by the approver: All three deviations of ux-reference 4.13 are approved for v0.3.3: no type badge, no GitHub control (deferred), the in-repository highlighter. The approver inspection of AC-3 is done at 94b28f3e. First merge design/dev-loop_v0.3.3 into the task branch: the full inspection note is there, in this task element (commit 6e39a255). Then, test first, in this same start: (1) at 400 px the text Coming after v1.0 overflows the New, Edit and Delete buttons: keep it inside, with an e2e test on the geometry; (2) Preview and Source: show which one is pressed, not by colour alone, in both themes; (3) since a3d103f5 an unclosed quote, such as the apostrophe in the user's file, colours the rest of the line as a string and hides a comment after it: leave an unclosed quote as plain text, with the scan still linear. Item A of the note (cost) is otherwise done in a3d103f5. Then write the ruling in ux-reference 4.13, record the evidence per acceptance criterion, and submit.
- **Kind:** decision
- **Opened:** 2027-01-01T22:29:46Z
- **Line:** trunk
- **Element:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer
- **Reason:** decision (run task-137-files-web-the-tree-and-the-read-only-viewer/start/3): Approver, please rule on the three §4.13 deviations of task-137 (AC-3): (1) no fixed-width type badge on files, (2) no "GitHub ↗" control (spec-014 serves no remote address), (3) in-repository highlighter instead of highlight.js. Approve to accept all three as deviations (I then cite the ruling in the reference and the AC-3 evidence, and submit), or reject to have the badge and the GitHub control built.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-238 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-137-files-web-the-tree-and-the-read-only-viewer -->
### N-237 · 2027-01-01 · trunk:task-137-files-web-the-tree-and-the-read-only-viewer

- **Status:** closed 2027-01-01T22:23:55Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2027-01-01T21:12:23Z
- **Line:** trunk
- **Element:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer
- **Reason:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer rejected 2 times in review: rule it first (npx wingfoil memory history task-137-files-web-the-tree-and-the-read-only-viewer)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-139-timeline-web-the-time-axis -->
### N-236 · 2027-01-01 · trunk:task-139-timeline-web-the-time-axis

- **Status:** closed 2027-01-01T15:45:00Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2027-01-01T15:44:01Z
- **Line:** trunk
- **Element:** trunk:task-139-timeline-web-the-time-axis
- **Reason:** trunk:task-139-timeline-web-the-time-axis rejected 2 times in review: rule it first (npx wingfoil memory history task-139-timeline-web-the-time-axis)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-137-files-web-the-tree-and-the-read-only-viewer/design/1 -->
### N-235 · 2027-01-01 · trunk:task-137-files-web-the-tree-and-the-read-only-viewer

- **Status:** closed 2027-01-01T15:44:55Z — approved by the approver: Approved: amend scenario R-10.1 in files.feature to a YAML file outside the governed folders, config/settings.yaml, added to the copy of the fixture the test uses. REQ-ARC-04 and spec-014 section 4 stay as approved. The governed state has its own e2e test in this task: .wingfoil/memory.yaml is listed, its content is not served, and the page says why and links to where it is shown
- **Kind:** decision
- **Opened:** 2027-01-01T15:36:01Z
- **Line:** trunk
- **Element:** trunk:task-137-files-web-the-tree-and-the-read-only-viewer
- **Reason:** decision (run task-137-files-web-the-tree-and-the-read-only-viewer/design/1): Approve amending scenario R-10.1 (files.feature) to open a YAML file outside the governed folders, keeping REQ-ARC-04 and spec-014 §4 as approved? (Reject means serving .wingfoil/*.yaml in Files, which revises REQ-ARC-04 and spec-014.)
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-235 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository -->
### N-232 · 2026-12-31 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2027-01-01T15:23:03Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-31T13:33:00Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository waits for the approver
- **Ready:** no: the last run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/5 ended check-failed; failed checks in task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/5; open notices: N-231
- **Head:** c291d1d3
- **Evidence:** run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/5 check-failed, checks role-scope:fail
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-232 --reason 'Approved backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository at c291d1d3: run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/5 check-failed, checks role-scope:fail'`

<!-- key:state-trunk-sw-life-cycle-1-plan-backlog-item.red@task:task-139-timeline-web-the-time-axis -->
### N-234 · 2027-01-01 · trunk:task-139-timeline-web-the-time-axis

- **Status:** closed 2027-01-01T15:22:42Z — the red amendment of test/e2e/timeline.spec.ts was made by hand on the approver's order, commit cc6aa8cf on the task branch: runner 1.2.31 refuses --red-amend on a task in backlog
- **Kind:** state
- **Opened:** 2027-01-01T09:12:05Z
- **Line:** trunk
- **Element:** trunk:task-139-timeline-web-the-time-axis
- **Reason:** backlog-item.red@task:task-139-timeline-web-the-time-axis must move task:task-139-timeline-web-the-time-axis out of backlog, and no action of its phase lets its launch do it (an element.set_state that is no plain submit, no memory.submit): the step is not launched
- **Unblock:** `give backlog-item.red a memory.submit action, or turn on hand_records.set_state in config/runner.yaml (cd <runner home> && node scripts/runner/run.mjs --check-config lists such phases); then run the line again`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width -->
### N-230 · 2026-12-31 · trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width

- **Status:** closed 2027-01-01T09:12:04Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-31T11:51:55Z
- **Line:** trunk
- **Element:** trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width
- **Reason:** backlog-item.approve@task:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width waits for the approver
- **Ready:** yes
- **Head:** b0661bf0
- **Evidence:** run task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width/review/4 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-230 --reason 'Approved backlog-item.approve@task:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width at b0661bf0: run task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width/review/4 completed'`

<!-- key:halt-trunk-rejected-task-139-timeline-web-the-time-axis -->
### N-233 · 2026-12-31 · trunk:task-139-timeline-web-the-time-axis

- **Status:** closed 2027-01-01T09:11:56Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-31T15:01:23Z
- **Line:** trunk
- **Element:** trunk:task-139-timeline-web-the-time-axis
- **Reason:** trunk:task-139-timeline-web-the-time-axis rejected 2 times in review: rule it first (npx wingfoil memory history task-139-timeline-web-the-time-axis)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:check-failed-trunk-task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/5 -->
### N-231 · 2026-12-31 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2027-01-01T09:10:26Z — accepted by the approver: the reviewer's commit b8de502b changes only the title of one test, to match its samples; no assertion or product code changed
- **Kind:** check
- **Opened:** 2026-12-31T13:32:52Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** backlog-item.review@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository moved task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository to in-review, then failed its post checks: role-scope: reviewer changed test/server/http/files-verification.test.ts, outside role_scope.reviewer.allow (docs/ and docs/04_memory/v0.3.3/task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository.md, the element's own file): undo those changes, or ask for them in the RESULT line
- **Unblock:** `fix the step's commits, return task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository by hand (its history: cd <runner home> && node scripts/runner/run.mjs --line trunk --read memory history task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository), then close this notice`

<!-- key:blocked-trunk-task-138-timeline-server-memory-changes-per-day-from-wf-commits/done/1 -->
### N-228 · 2026-12-31 · trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits

- **Status:** closed 2026-12-31T12:30:50Z — the CHANGELOG.md conflict is resolved on the task branch at c7c70807, both entries kept; outside docs it is identical to 944561ca, green in gates.yml run 52954646530
- **Kind:** blocked
- **Opened:** 2026-12-31T10:54:42Z
- **Line:** trunk
- **Element:** trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits
- **Reason:** blocked (run task-138-timeline-server-memory-changes-per-day-from-wf-commits/done/1): merge conflict in CHANGELOG.md when merging design/dev-loop_v0.3.3 into the task-138 integration branch
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-228 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository -->
### N-227 · 2026-12-31 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2026-12-31T12:24:02Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-31T10:54:28Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository waits for the approver
- **Ready:** yes
- **Head:** c14a41d0
- **Evidence:** run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/4 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-227 --reason 'Approved backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository at c14a41d0: run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/4 completed'`

<!-- key:merge-trunk-sw-life-cycle-1-plan-backlog-item.green@task:task-142-spike-a-structural-guard-for-the-automatic-update -->
### N-229 · 2026-12-31 · trunk:task-142-spike-a-structural-guard-for-the-automatic-update

- **Status:** closed 2026-12-31T12:23:49Z — the branch was rebuilt on the line at 269d75c8, without the two commits the runner had rewritten, and the probe notes were added again unchanged (ec0a76ad); test/docs and test/governance pass
- **Kind:** merge
- **Opened:** 2026-12-31T11:47:03Z
- **Line:** trunk
- **Element:** trunk:task-142-spike-a-structural-guard-for-the-automatic-update
- **Reason:** backlog-item.green@task:task-142-spike-a-structural-guard-for-the-automatic-update: a check asked to merge design/dev-loop_v0.3.3 into task/task-142-spike-a-structural-guard-for-the-automatic-update, and the merge stopped (Auto-merging docs/04_memory/v0.3.3/task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width.md); the runner undid it: merge it by hand in the worktree, then --resume
- **Unblock:** `cd <trunk worktrees>/task-142-spike-a-structural-guard-for-the-automatic-update && git merge --no-ff design/dev-loop_v0.3.3`

<!-- key:blocked-trunk-task-135-command-palette-web-the-k-dialog/done/1 -->
### N-226 · 2026-12-31 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-31T09:43:45Z — npm test was slowed by the tests of other projects (load 34 to 41 on 12 cores); the same suite passed in gates.yml run 52924848519 at bf1c7256 and only documents changed on the line since; the merge can be tried again
- **Kind:** blocked
- **Opened:** 2026-12-31T08:26:04Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** blocked (run task-135-command-palette-web-the-k-dialog/done/1): npm test on the integration branch produced no result within the background time limit (about 20 minutes) and was stopped, so the merge was not made. The cause is unknown (a hang or a slow suite). The line may need the suite looked at, or a longer limit.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-226 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-135-command-palette-web-the-k-dialog -->
### N-220 · 2026-12-30 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-31T08:02:26Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-30T18:03:45Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** backlog-item.approve@task:task-135-command-palette-web-the-k-dialog waits for the approver
- **Ready:** yes
- **Head:** 222d7b2e
- **Evidence:** run task-135-command-palette-web-the-k-dialog/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-220 --reason 'Approved backlog-item.approve@task:task-135-command-palette-web-the-k-dialog at 222d7b2e: run task-135-command-palette-web-the-k-dialog/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository -->
### N-221 · 2026-12-30 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2026-12-31T08:02:26Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-30T18:11:04Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository waits for the approver
- **Ready:** yes
- **Head:** ca55aab2
- **Evidence:** run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-221 --reason 'Approved backlog-item.approve@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository at ca55aab2: run task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-138-timeline-server-memory-changes-per-day-from-wf-commits -->
### N-222 · 2026-12-30 · trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits

- **Status:** closed 2026-12-31T08:02:26Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-30T18:31:20Z
- **Line:** trunk
- **Element:** trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits
- **Reason:** backlog-item.approve@task:task-138-timeline-server-memory-changes-per-day-from-wf-commits waits for the approver
- **Ready:** yes
- **Head:** 7adff86b
- **Evidence:** run task-138-timeline-server-memory-changes-per-day-from-wf-commits/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-222 --reason 'Approved backlog-item.approve@task:task-138-timeline-server-memory-changes-per-day-from-wf-commits at 7adff86b: run task-138-timeline-server-memory-changes-per-day-from-wf-commits/review/3 completed'`

<!-- key:halt-trunk-submit-task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width-review-3 -->
### N-225 · 2026-12-31 · trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width

- **Status:** closed 2026-12-31T07:49:37Z — false alarm: the reviewer ran memory submit --help, not a submit; task-144 is in-progress and bug-072 in-review, as its review phase asks; the notes of task-144 corrected at 1f975191
- **Kind:** halt
- **Opened:** 2026-12-31T07:44:00Z
- **Line:** trunk
- **Element:** trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width
- **Reason:** backlog-item.review@task:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width ran memory submit (no id), which its phase does not hold: that element may now be past a phase that never ran; look at the state (npx wingfoil memory history task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width) and move it back if needed
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-142-spike-a-structural-guard-for-the-automatic-update/green/1 -->
### N-223 · 2026-12-30 · trunk:task-142-spike-a-structural-guard-for-the-automatic-update

- **Status:** closed 2026-12-31T07:47:24Z — the probe was run outside the runner on the approver's OK; its findings are in the task's Execution Notes at 5b89b909; what is left is the decision-log of AC-3 and the npm test of AC-4
- **Kind:** blocked
- **Opened:** 2026-12-30T18:32:57Z
- **Line:** trunk
- **Element:** trunk:task-142-spike-a-structural-guard-for-the-automatic-update
- **Reason:** blocked (run task-142-spike-a-structural-guard-for-the-automatic-update/green/1): cannot run the spike's probe: bash and git commands on temporary repositories need an approval this headless run cannot get; nothing was committed.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-223 --how "<what solved it>"`

<!-- key:decision-trunk-task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width/review/2 -->
### N-224 · 2026-12-30 · trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width

- **Status:** closed 2026-12-31T07:37:24Z — approved by the approver: AC-3 accepted: the top line was inspected on this repository at eb18b7c6, at 400 and 1360 px, light and dark; the id is whole at 400 px on the current copy and on another copy, nothing overlaps, no sideways scroll; 1360 px and the side panel stay on one row
- **Kind:** decision
- **Opened:** 2026-12-30T19:56:58Z
- **Line:** trunk
- **Element:** trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width
- **Reason:** decision (run task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width/review/2): After inspecting this repository at 400 and 1360 px in light and dark, does the approver accept the AC-3 top-line layout for trunk:task-144-the-element-id-stays-readable-beside-the-branch-chip-at-a-narrow-width?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-224 --reason "<ruling>" [--reject]`

<!-- key:refresh-trunk-task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository -->
### N-216 · 2026-12-30 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2026-12-30T18:03:47Z — task/task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository merged with design/dev-loop_v0.3.3
- **Kind:** refresh
- **Opened:** 2026-12-30T11:00:40Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** task/task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository not updated with design/dev-loop_v0.3.3 before backlog-item.review@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository: merging design/dev-loop_v0.3.3 into it conflicts (Auto-merging CHANGELOG.md), and backlog-item.review@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository would see a stale branch; the step waits
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk worktrees>/task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge refs/heads/design/dev-loop_v0.3.3 (solve the conflict and commit in the task's worktree; the next run brings it level and launches backlog-item.review@task:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository)`

<!-- key:decision-trunk-task-135-command-palette-web-the-k-dialog/start/3 -->
### N-219 · 2026-12-30 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-30T17:55:30Z — approved by the approver: Inspected by the approver on this repository at 592762ae, light and dark, 1360 and 400 px, against ux-reference section 3 (Search / Ctrl+K) and section 5 (Modal dismissal): accepted. The AC-3 inspection is satisfied, not deferred to task-143. It stays valid at 0f11bb07, which changes only test/e2e/command-palette-scroll.spec.ts. Cite this ruling in the AC-3 evidence line and resubmit task-135.
- **Kind:** decision
- **Opened:** 2026-12-30T17:50:04Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** decision (run task-135-command-palette-web-the-k-dialog/start/3): Do you inspect the command palette on this repository against ux-reference §3/§5 and record the result, or rule in writing that AC-3's inspection is deferred to the Wave 2 gate task-143, so task-135 can be resubmitted?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-219 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-135-command-palette-web-the-k-dialog -->
### N-218 · 2026-12-30 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-30T17:47:28Z — Inspected by the approver on this repository at 592762ae, light and dark, 1360 and 400 px, against ux-reference section 3 (Search / Ctrl+K) and section 5 (Modal dismissal): accepted, AC-3 inspection satisfied (R135-4); it stays valid for a rework that changes tests only. R135-5: change only test/e2e/command-palette-scroll.spec.ts, wait for the loaded index and its expected entries before counting the options, no fixed sleep.
- **Kind:** halt
- **Opened:** 2026-12-30T17:15:02Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** trunk:task-135-command-palette-web-the-k-dialog rejected 2 times in review: rule it first (npx wingfoil memory history task-135-command-palette-web-the-k-dialog)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-138-timeline-server-memory-changes-per-day-from-wf-commits -->
### N-217 · 2026-12-30 · trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits

- **Status:** closed 2026-12-30T14:30:29Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-30T13:02:17Z
- **Line:** trunk
- **Element:** trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits
- **Reason:** trunk:task-138-timeline-server-memory-changes-per-day-from-wf-commits rejected 2 times in review: rule it first (npx wingfoil memory history task-138-timeline-server-memory-changes-per-day-from-wf-commits)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-135-command-palette-web-the-k-dialog/refactor/4 -->
### N-215 · 2026-12-30 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-30T14:30:18Z — flaky test today-progress.spec.ts:257, not caused by this branch: same failure in run 51583270391 on another branch; failed job of run 52718152287 re-run
- **Kind:** blocked
- **Opened:** 2026-12-30T10:52:06Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** blocked (run task-135-command-palette-web-the-k-dialog/refactor/4): cannot read the failing CI log (gh run view refused in this headless run) and the failure does not reproduce locally in 321 Chromium e2e tests
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-215 --how "<what solved it>"`

<!-- key:halt-trunk-stalled -->
### N-214 · 2026-12-30 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-30T10:10:04Z — the element's branch or the line moved since the stall: the line tries again (loop.on_halt: wait)
- **Kind:** halt
- **Opened:** 2026-12-30T10:09:49Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** trunk:task-135-command-palette-web-the-k-dialog failed its checks twice for the same reason with the head unchanged (1d53c4c2), line design/dev-loop_v0.3.3 at 32c6125a: tests-green: reject: the CI of 1d53c4c2 failed: gates failure (https://github.com/wingfoil/wingfoil-ui/actions/runs/52718152287); do what the check asks by hand, or fix the check, then --resume (with loop.on_halt: wait the line goes on by itself once the element's branch or the line moves)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-errors -->
### N-213 · 2026-12-29 · trunk:task-135-command-palette-web-the-k-dialog

- **Status:** closed 2026-12-30T07:56:07Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-29T23:48:49Z
- **Line:** trunk
- **Element:** trunk:task-135-command-palette-web-the-k-dialog
- **Reason:** 3 errors in a row, the last: tests-green: reject: the CI of 7369cab1 failed: gates failure (https://github.com/wingfoil/wingfoil-ui/actions/runs/52637477329); fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index -->
### N-211 · 2026-12-29 · trunk:task-134-command-palette-server-the-palette-s-index

- **Status:** closed 2026-12-29T20:34:42Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-29T19:12:41Z
- **Line:** trunk
- **Element:** trunk:task-134-command-palette-server-the-palette-s-index
- **Reason:** backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index waits for the approver
- **Ready:** yes
- **Head:** 969dcc27
- **Evidence:** run task-134-command-palette-server-the-palette-s-index/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-211 --reason 'Approved backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index at 969dcc27: run task-134-command-palette-server-the-palette-s-index/review/3 completed'`

<!-- key:halt-trunk-rejected-task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository -->
### N-212 · 2026-12-29 · trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository

- **Status:** closed 2026-12-29T20:34:21Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-29T20:27:13Z
- **Line:** trunk
- **Element:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository
- **Reason:** trunk:task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository rejected 2 times in review: rule it first (npx wingfoil memory history task-136-files-server-the-working-tree-s-files-api-confined-to-the-repository)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-134-command-palette-server-the-palette-s-index/refactor/5 -->
### N-210 · 2026-12-29 · trunk:task-134-command-palette-server-the-palette-s-index

- **Status:** closed 2026-12-29T18:11:40Z — approved by the approver: Approved: bring the allow-list change of task-136 into this branch, the same one-line edit of test/docs/public-text.allow-list.ts, byte for byte. Do not reword the note of task-136: the same example path is now also in docs/notices.md and in the run record, so rewording alone leaves the test red. Merge the phase branch last, then run npm test -- test/docs/public-text.test.ts and npm test -- test/lint before handing back.
- **Kind:** decision
- **Opened:** 2026-12-29T17:36:44Z
- **Line:** trunk
- **Element:** trunk:task-134-command-palette-server-the-palette-s-index
- **Reason:** decision (run task-134-command-palette-server-the-palette-s-index/refactor/5): coverage fails only on test/docs/public-text.test.ts, because the merged task-136 note names `/home/x` at line 165 and task-136's allow-list entry isn't on this branch. Approve rewording that note in the Memory checkout (or bringing task-136's allow-list change in) so the gates can pass?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-210 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index -->
### N-209 · 2026-12-29 · trunk:task-134-command-palette-server-the-palette-s-index

- **Status:** closed 2026-12-29T16:34:33Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-29T14:15:15Z
- **Line:** trunk
- **Element:** trunk:task-134-command-palette-server-the-palette-s-index
- **Reason:** backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index waits for the approver
- **Ready:** yes
- **Head:** ffa56e3a
- **Evidence:** run task-134-command-palette-server-the-palette-s-index/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-209 --reason 'Approved backlog-item.approve@task:task-134-command-palette-server-the-palette-s-index at ffa56e3a: run task-134-command-palette-server-the-palette-s-index/review/2 completed'`

<!-- key:halt-trunk-environment -->
### N-208 · 2026-12-29 · trunk:task-134-command-palette-server-the-palette-s-index

- **Status:** closed 2026-12-29T09:50:31Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-29T09:48:09Z
- **Line:** trunk
- **Element:** trunk:task-134-command-palette-server-the-palette-s-index
- **Reason:** a check reported a fault of the machine, not of the code (tests-green: environment: the CI of cd518085 still runs after 45 min: gates): fix the environment (for example reinstall what the check needs), then --resume; the step runs again
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-133-wave-1-gate-v0.3.3 -->
### N-207 · 2026-12-28 · trunk:task-133-wave-1-gate-v0.3.3

- **Status:** closed 2026-12-28T18:51:06Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-28T14:41:42Z
- **Line:** trunk
- **Element:** trunk:task-133-wave-1-gate-v0.3.3
- **Reason:** backlog-item.approve@task:task-133-wave-1-gate-v0.3.3 waits for the approver
- **Ready:** yes
- **Head:** 5f9bd7e1
- **Evidence:** run task-133-wave-1-gate-v0.3.3/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-207 --reason 'Approved backlog-item.approve@task:task-133-wave-1-gate-v0.3.3 at 5f9bd7e1: run task-133-wave-1-gate-v0.3.3/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-133-wave-1-gate-v0.3.3/green/3 -->
### N-206 · 2026-12-28 · trunk:task-133-wave-1-gate-v0.3.3

- **Status:** closed 2026-12-28T13:09:24Z — approved by the approver: AC-7 approved and done, do not merge or ask again. Merge edc721424f8e6aa8f7b7bb346886d4b3a351558d on main, --no-ff, parents 621d36ac798ec9ec6d116ce82a2383ef54855a69 (main) and dba116944b2757633eaf920e2daaf2673a35ed1d (the tested wave tip, gates.yml run 52172650404). git diff dba11694 edc72142 changes only the two files main alone carries: .wingfoil/directives/custom/wingfoil-cli.md and config/runner.yaml. main pushed by the approver on 2026-12-28. publish.yml rehearsal by workflow_dispatch on main at edc72142: run 52296071823, success, gate and stage success, promote and release skipped as expected without a tag. Record these in the Execution Notes. Before the review, bump the shared headers once for the wave, naming its tasks (definition-of-done, Shared headers), and end the notes with one line per Acceptance Criterion with its evidence. The gate's later records reach main with a separate merge after done. bug-065 stays planned; the resolved and closed approvals of bug-066, bug-067 and bug-068 are pending with the approver.
- **Kind:** decision
- **Opened:** 2026-12-28T11:26:17Z
- **Line:** trunk
- **Element:** trunk:task-133-wave-1-gate-v0.3.3
- **Reason:** decision (run task-133-wave-1-gate-v0.3.3/green/3): Do you approve AC-7, the merge of `design/dev-loop_v0.3.3` into `main` with `git merge --no-ff`, followed by `git diff <tip> <merge>` to show no file changes except those only `main` carries, with the push of `main` left to you?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-206 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-133-wave-1-gate-v0.3.3/green/2 -->
### N-205 · 2026-12-28 · trunk:task-133-wave-1-gate-v0.3.3

- **Status:** closed 2026-12-28T11:08:20Z — approved by the approver: AC-5 inspection accepted, with one defect to record as a bug. Inspected on 61a18a113c357df4a13c8514358becbf8a7b0877, light and dark, at 1360 and 400 px: Configuration > Identity, the Memory list with the copies filter, the element page with the copy selector on the current copy and on another copy; no console error, no sideways scroll. The project switcher, the header and the home page have no code change in this wave: correct the AC-5 list. Defect (task-131): at 400 px the branch chip in the element page's top line (.drawer-topline) squeezes the element id (.element-id): 34 px wide on the current copy, the line 157 px high instead of 34 px without the chip; with a longer branch name the id is not visible and a blank area is left. Expected: the id stays readable at 400 px, for example with the chip on a line of its own. File it with memory add as a bug found in v0.3.3, severity low, for the approver's triage, and name it in the wave record as a limit; no product code changes in this gate. Then go on with AC-8 (the close notes of bug-065 to bug-068) and AC-7; ask before the merge into main, and the push stays the approver's.
- **Kind:** decision
- **Opened:** 2026-12-28T10:44:05Z
- **Line:** trunk
- **Element:** trunk:task-133-wave-1-gate-v0.3.3
- **Reason:** decision (run task-133-wave-1-gate-v0.3.3/green/2): Do you accept the AC-5 inspection (task-129's *Configuration › Identity*, plus the project list, copy selector, list filter and switcher/header from task-130 and task-131, in both themes, against `docs/00_reference/ux-reference.md`), so I can go on with AC-7 and AC-8?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-205 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-133-wave-1-gate-v0.3.3/green/1 -->
### N-204 · 2026-12-27 · trunk:task-133-wave-1-gate-v0.3.3

- **Status:** closed 2026-12-28T10:43:04Z — approved by the approver: Approved and done by the approver. AC-1: design/dev-loop_v0.3.3 pushed at dba116944b2757633eaf920e2daaf2673a35ed1d; gates.yml run 52172650404 (workflow_dispatch, scope=wave) on that commit: checks, coverage, contract, smoke, publish-smoke, e2e-wave chromium 1 and 2, firefox 1 and 2, webkit 1 and 2 success; e2e-chromium, own-specs and repeat skipped as expected. A first dispatch, run 52169210172, was cancelled by the run of the push (one run per ref), not by a failure. AC-2: npm run test:timing three times in a row on 2026-12-28 through the machine-free slot, on 61a18a113c357df4a13c8514358becbf8a7b0877 (the pushed tip differs from it only in the task file, docs/notices.md and docs/runs), node v24.22.3, no runner loop working and no other test run: run 1 09:44-10:10 exit 0, load at start 1.12, max 5.25, longest render task 153 ms; run 2 10:10-10:35 exit 0, load 1.55, max 3.53, 165 ms; run 3 10:35-11:01 exit 0, load 1.12, max 3.79, 146 ms (bound 200 ms); each run 11 Vitest and 3 + 32 Playwright tests passed. Do not ask for AC-2 again: record these results and go on with AC-5 to AC-8, one question per stop. The merge into main and its push stay the approver's decision.
- **Kind:** decision
- **Opened:** 2026-12-27T20:37:16Z
- **Line:** trunk
- **Element:** trunk:task-133-wave-1-gate-v0.3.3
- **Reason:** decision (run task-133-wave-1-gate-v0.3.3/green/1): Approve pushing design/dev-loop_v0.3.3 and dispatching `gh workflow run gates.yml -f scope=wave` on its tip (AC-1)? Send back the run id.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-204 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-129-configuration-identity-tab -->
### N-203 · 2026-12-27 · trunk:task-129-configuration-identity-tab

- **Status:** closed 2026-12-27T20:14:03Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-27T17:52:06Z
- **Line:** trunk
- **Element:** trunk:task-129-configuration-identity-tab
- **Reason:** backlog-item.approve@task:task-129-configuration-identity-tab waits for the approver
- **Ready:** yes
- **Head:** 5c5d1ef9
- **Evidence:** run task-129-configuration-identity-tab/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-203 --reason 'Approved backlog-item.approve@task:task-129-configuration-identity-tab at 5c5d1ef9: run task-129-configuration-identity-tab/review/3 completed'`

<!-- key:decision-trunk-task-129-configuration-identity-tab/review/2 -->
### N-202 · 2026-12-27 · trunk:task-129-configuration-identity-tab

- **Status:** closed 2026-12-27T17:45:32Z — approved by the approver: AC-3 satisfied: the styled Identity tab at b6c39159e6074ca1be18569803e0386ab18d7e9a was inspected on this repository against ux-reference Identity and N-201: member, not in the team and no git email, light and dark themes, wide and at 400 px, no sideways scroll. The remedy of N-201 is in and the four sources, environment and system included, are accepted. Resubmit task-129 for the review.
- **Kind:** decision
- **Opened:** 2026-12-27T17:42:48Z
- **Line:** trunk
- **Element:** trunk:task-129-configuration-identity-tab
- **Reason:** decision (run task-129-configuration-identity-tab/review/2): Does the styled Identity tab at b6c39159 satisfy AC-3 on this repository against ux-reference and N-201, in both themes and at 400 px?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-202 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-129-configuration-identity-tab/start/2 -->
### N-201 · 2026-12-27 · trunk:task-129-configuration-identity-tab

- **Status:** closed 2026-12-27T16:56:51Z — rejected by the approver: The content is right in the three states inspected (member, not in the team, no git email), also at 400 px. What differs: the tab has no styles. No CSS rule exists for identity-tab, identity-facts, identity-effect and identity-help, so the browser's default definition list shows. Remedy: show the facts in a card like the other Configuration tabs, using the existing tokens and settings-card styles; labels visually distinct from values and aligned with them in two columns, stacked at a narrow width; space between the rows, between the text and the How to join button, and around the help line; light and dark themes; no sideways scroll at 400 px. Keep the four sources, environment and system included. No change to the API or the texts.
- **Kind:** decision
- **Opened:** 2026-12-27T07:42:32Z
- **Line:** trunk
- **Element:** trunk:task-129-configuration-identity-tab
- **Reason:** decision (run task-129-configuration-identity-tab/start/2): Does the Configuration › Identity tab, inspected on this repository against ux-reference *Identity*, satisfy AC-3's approver inspection (approve to record it and resubmit task-129; reject with what differs)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-201 --reason "<ruling>" [--reject]`

<!-- key:failure-trunk-pre-git_stash_push_-u_-q_-m_wingfoil-runner_interrupted_2026-12- -->
### N-200 · 2026-12-27 · trunk:runner

- **Status:** closed 2026-12-27T07:12:57Z — the run got past the point where the line failed before
- **Kind:** failure
- **Opened:** 2026-12-27T01:25:09Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: git stash push -u -q -m wingfoil-runner interrupted 2026-12-27T01:25:09.855Z:  (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:merge-trunk-sw-life-cycle-1-plan-backlog-item.refactor@task:task-129-configuration-identity-tab -->
### N-198 · 2026-12-27 · trunk:task-129-configuration-identity-tab

- **Status:** closed 2026-12-27T07:12:29Z — merged design/dev-loop_v0.3.3 into the branch of task-129 at 1479fa6eb4ac44cc36e3055271a3af5be87aefe8: every CHANGELOG entry kept, ux-reference header 1.48; typecheck, lint and format pass; npm test 5852 passed, its one failure (uncommitted merge files) passes after the commit
- **Kind:** merge
- **Opened:** 2026-12-27T01:04:35Z
- **Line:** trunk
- **Element:** trunk:task-129-configuration-identity-tab
- **Reason:** backlog-item.refactor@task:task-129-configuration-identity-tab: a check asked to merge design/dev-loop_v0.3.3 into task/task-129-configuration-identity-tab, and the merge stopped (Auto-merging CHANGELOG.md); the runner undid it: merge it by hand in the worktree, then --resume
- **Unblock:** `cd <trunk worktrees>/task-129-configuration-identity-tab && git merge --no-ff design/dev-loop_v0.3.3`

<!-- key:failure-trunk-pre-git_stash_push_-u_-q_-m_wingfoil-runner_interrupted_2026-12- -->
### N-199 · 2026-12-27 · trunk:runner

- **Status:** closed 2026-12-27T01:20:21Z — the line ran again without a failure
- **Kind:** failure
- **Opened:** 2026-12-27T01:15:07Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: git stash push -u -q -m wingfoil-runner interrupted 2026-12-27T01:15:07.324Z:  (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter -->
### N-197 · 2026-12-26 · trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter

- **Status:** closed 2026-12-26T21:57:57Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-26T18:30:51Z
- **Line:** trunk
- **Element:** trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter
- **Reason:** backlog-item.approve@task:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter waits for the approver
- **Ready:** yes
- **Head:** a672d062
- **Evidence:** run task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/6 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-197 --reason 'Approved backlog-item.approve@task:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter at a672d062: run task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/6 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 -->
### N-196 · 2026-12-26 · trunk:task-132-product-documents-and-backlog-partitions-after-dl-021

- **Status:** closed 2026-12-26T21:24:32Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-26T17:52:28Z
- **Line:** trunk
- **Element:** trunk:task-132-product-documents-and-backlog-partitions-after-dl-021
- **Reason:** backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 waits for the approver
- **Ready:** yes
- **Head:** bb519e17
- **Evidence:** run task-132-product-documents-and-backlog-partitions-after-dl-021/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a documents and backlog-data task: its checks are the backlog tools, no red-first test: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-196 --reason 'Approved backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 at bb519e17: run task-132-product-documents-and-backlog-partitions-after-dl-021/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a documents and backlog-data task: its checks are the backlog tools, no red-first test: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/4 -->
### N-195 · 2026-12-26 · trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter

- **Status:** closed 2026-12-26T18:08:04Z — rejected by the approver: Inspected on this repository, light and dark: the N-193 points are accepted (worktree icon on every badge, current copy marked, visible Copies label, disclosure button). One regression left: at a 400 px viewport long branch names make the page scroll sideways, which v0.3.1 excludes (task-086, bug-044). Measured scrollWidth 559 on the Memory list (.filter-copies pills) and 592 on the element page with Copies open (.copy-list links); 400 with those hidden. Cause: copies.css sets max-width none on .branch-chip inside .filter-link and .copy-list a. Let the badge shrink within its container with the name truncated by an ellipsis and its full text available as title, or wrapped, with the icon always visible. Add an e2e assertion at 400 px with a long branch name on both screens, both themes. Nothing else changes.
- **Kind:** decision
- **Opened:** 2026-12-26T17:23:01Z
- **Line:** trunk
- **Element:** trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter
- **Reason:** decision (run task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/4): After inspecting the N-193 rework for trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter, do you accept the current-copy markings, shared worktree badges and Copies controls against ux-reference sections 4.2 and 4.4 as satisfying AC-4?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-195 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter -->
### N-194 · 2026-12-26 · trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter

- **Status:** closed 2026-12-26T17:12:23Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-26T17:11:19Z
- **Line:** trunk
- **Element:** trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter
- **Reason:** trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter rejected 2 times in review: rule it first (npx wingfoil memory history task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/2 -->
### N-193 · 2026-12-26 · trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter

- **Status:** closed 2026-12-26T17:08:56Z — rejected by the approver: Inspected on this repository: labels, filter, address, most recent mark and read-only notes accepted. Not accepted: (1) the current copy is not visibly marked. In the Memory list's Copies row the chosen link has aria-current=true but no style (memory.css styles .filter-link only for aria-current=page, or true inside .filter-states), so it looks like the others; the element page's Copies list has no style for it either. Mark the current copy visibly in both, the default copy included, with an e2e assertion. (2) Every badge that stands for a worktree or its branch shows one and the same icon: the branch label on the Memory list's rows and on the element page, each entry of the list's Copies row (an unreadable copy included) and each entry of the element page's Copies list. One shared inline icon in web/src/shell/icons.tsx, decorative (aria-hidden, currentColor), used through one shared component so that a later worktree badge gets it too, with a test that each of these places shows it. (3) Give the list's Copies row a visible label, and make the element page's Copies button look like a disclosure, as Fields does. Update ux-reference 4.2 and 4.4 for the three points.
- **Kind:** decision
- **Opened:** 2026-12-26T16:44:28Z
- **Line:** trunk
- **Element:** trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter
- **Reason:** decision (run task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter/review/2): After inspecting these screens on this repository, does the approver accept their behavior and presentation against ux-reference sections 4.2 and 4.4 as satisfying AC-4 for trunk:task-131-worktrees-web-the-branch-label-the-copy-selector-and-the-list-filter?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-193 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 -->
### N-192 · 2026-12-25 · trunk:task-132-product-documents-and-backlog-partitions-after-dl-021

- **Status:** closed 2026-12-26T06:44:43Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T23:59:44Z
- **Line:** trunk
- **Element:** trunk:task-132-product-documents-and-backlog-partitions-after-dl-021
- **Reason:** backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 waits for the approver
- **Ready:** yes
- **Head:** 4a8dfcf1
- **Evidence:** run task-132-product-documents-and-backlog-partitions-after-dl-021/review/1 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a documents and backlog-data task: its checks are the backlog tools, no red-first test: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-192 --reason 'Approved backlog-item.approve@task:task-132-product-documents-and-backlog-partitions-after-dl-021 at 4a8dfcf1: run task-132-product-documents-and-backlog-partitions-after-dl-021/review/1 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a documents and backlog-data task: its checks are the backlog tools, no red-first test: no red-first criterion, red is skipped'`

<!-- key:blocked-trunk-task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels/done/1 -->
### N-191 · 2026-12-25 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-26T06:40:39Z — not shown to be a hang: the same suite takes 14 minutes on the CI (run 51843693207, coverage) and up to 30 here under load, with no output until it ends. Integrate again: run npm test in the background, wait for its end up to 35 minutes, and do not stop it for missing output
- **Kind:** blocked
- **Opened:** 2026-12-25T22:19:44Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** blocked (run task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels/done/1): `npm test` on the merged integration branch hung with no output for about 15 minutes, so it was stopped and the integration was rolled back
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-191 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels -->
### N-189 · 2026-12-25 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-25T22:02:39Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T18:29:10Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** backlog-item.approve@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels waits for the approver
- **Ready:** yes
- **Head:** 4c7b8acf
- **Evidence:** run task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels/review/5 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-189 --reason 'Approved backlog-item.approve@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels at 4c7b8acf: run task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels/review/5 completed'`

<!-- key:blocked-trunk-task-132-product-documents-and-backlog-partitions-after-dl-021/green/1 -->
### N-190 · 2026-12-25 · trunk:task-132-product-documents-and-backlog-partitions-after-dl-021

- **Status:** closed 2026-12-25T20:44:03Z — the seven Python tools allowed by name in config/runner.yaml at 621d36ac: run the tools and build AC-2 to AC-4
- **Kind:** blocked
- **Opened:** 2026-12-25T18:39:53Z
- **Line:** trunk
- **Element:** trunk:task-132-product-documents-and-backlog-partitions-after-dl-021
- **Reason:** blocked (run task-132-product-documents-and-backlog-partitions-after-dl-021/green/1): cannot run build_backlog.py or the check_*.py tools in a headless run (python3 refused, no npm script wraps them); AC-2 to AC-4 cannot be built or verified. Nothing was changed or committed.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-190 --how "<what solved it>"`

<!-- key:decision-trunk-task-126-move-to-js-yaml-5/design/1 -->
### N-188 · 2026-12-25 · trunk:task-126-move-to-js-yaml-5

- **Status:** closed 2026-12-25T20:43:59Z — task-126 deferred to the release-planning of v0.4: the script runner does not start on js-yaml 5
- **Kind:** decision
- **Opened:** 2026-12-25T18:21:46Z
- **Line:** trunk
- **Element:** trunk:task-126-move-to-js-yaml-5
- **Reason:** decision (run task-126-move-to-js-yaml-5/design/1): Can the task proceed on js-yaml 5.x? The registry check for AC-1 is refused in this headless run, so please run `npm view js-yaml versions --json`, name the stable 5.x to take, and confirm that AC-2 and AC-3 should be reframed. js-yaml is a devDependency used by the key-rule oracle test and by the scripts, and the server parses with `yaml`.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-188 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-124-tt-perf-02-survives-a-host-network-change-during-navigation/done/1 -->
### N-183 · 2026-12-25 · trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation

- **Status:** closed 2026-12-25T20:29:28Z — merged design/dev-loop_v0.3.3 into the branch of task-124 at 46724fc9a5bca3c0360eba8da399970d91a9ed3c: test/README.md header 0.119, the approved code unchanged; format, typecheck and 93 targeted tests passed
- **Kind:** blocked
- **Opened:** 2026-12-25T13:28:56Z
- **Line:** trunk
- **Element:** trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation
- **Reason:** blocked (run task-124-tt-perf-02-survives-a-host-network-change-during-navigation/done/1): merge conflict in test/README.md when merging design/dev-loop_v0.3.3 into the task branch; the task branch needs those changes reconciled first
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-183 --how "<what solved it>"`

<!-- key:halt-trunk-rejected-task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels -->
### N-187 · 2026-12-25 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-25T18:04:51Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-25T14:19:20Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels rejected 2 times in review: rule it first (npx wingfoil memory history task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-123-the-alias-bound-test-passes-under-external-load/done/1 -->
### N-182 · 2026-12-25 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-25T17:49:52Z — merged design/dev-loop_v0.3.3 into the branch of task-123 at 4f7ab5c22f0438f56e9db3137b085d12b2ccbcc3: both CHANGELOG entries kept, test/README.md header 0.118; format, typecheck and 83 targeted tests passed
- **Kind:** blocked
- **Opened:** 2026-12-25T13:28:22Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** blocked (run task-123-the-alias-bound-test-passes-under-external-load/done/1): merge conflict in CHANGELOG.md and test/README.md when merging design/dev-loop_v0.3.3 into the task-123 integration branch
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-182 --how "<what solved it>"`

<!-- key:failure-trunk-pre-git_stash_push_-u_-q_-m_wingfoil-runner_interrupted_2026-12- -->
### N-186 · 2026-12-25 · trunk:runner

- **Status:** closed 2026-12-25T14:13:42Z — the run got past the point where the line failed before
- **Kind:** failure
- **Opened:** 2026-12-25T14:08:32Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: git stash push -u -q -m wingfoil-runner interrupted 2026-12-25T14:08:32.034Z:  (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:refresh-trunk-task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels -->
### N-184 · 2026-12-25 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-25T14:13:42Z — task/task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels merged with design/dev-loop_v0.3.3
- **Kind:** refresh
- **Opened:** 2026-12-25T13:59:19Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** task/task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels not updated with design/dev-loop_v0.3.3 before backlog-item.review@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels: merging design/dev-loop_v0.3.3 into it conflicts (Auto-merging CHANGELOG.md), and backlog-item.review@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels would see a stale branch; the step waits
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk worktrees>/task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge refs/heads/design/dev-loop_v0.3.3 (solve the conflict and commit in the task's worktree; the next run brings it level and launches backlog-item.review@task:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels)`

<!-- key:failure-trunk-pre-git_stash_push_-u_-q_-m_wingfoil-runner_interrupted_2026-12- -->
### N-185 · 2026-12-25 · trunk:runner

- **Status:** closed 2026-12-25T14:05:01Z — the line ran again without a failure
- **Kind:** failure
- **Opened:** 2026-12-25T13:59:51Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: git stash push -u -q -m wingfoil-runner interrupted 2026-12-25T13:59:51.931Z:  (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-123-the-alias-bound-test-passes-under-external-load -->
### N-178 · 2026-12-25 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-25T13:11:41Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T09:51:35Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** backlog-item.approve@task:task-123-the-alias-bound-test-passes-under-external-load waits for the approver
- **Ready:** yes
- **Head:** c01be626
- **Evidence:** run task-123-the-alias-bound-test-passes-under-external-load/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-178 --reason 'Approved backlog-item.approve@task:task-123-the-alias-bound-test-passes-under-external-load at c01be626: run task-123-the-alias-bound-test-passes-under-external-load/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-124-tt-perf-02-survives-a-host-network-change-during-navigation -->
### N-179 · 2026-12-25 · trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation

- **Status:** closed 2026-12-25T13:11:41Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T09:53:40Z
- **Line:** trunk
- **Element:** trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation
- **Reason:** backlog-item.approve@task:task-124-tt-perf-02-survives-a-host-network-change-during-navigation waits for the approver
- **Ready:** yes
- **Head:** 7f2f5781
- **Evidence:** run task-124-tt-perf-02-survives-a-host-network-change-during-navigation/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-179 --reason 'Approved backlog-item.approve@task:task-124-tt-perf-02-survives-a-host-network-change-during-navigation at 7f2f5781: run task-124-tt-perf-02-survives-a-host-network-change-during-navigation/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire -->
### N-180 · 2026-12-25 · trunk:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire

- **Status:** closed 2026-12-25T13:11:41Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T10:07:54Z
- **Line:** trunk
- **Element:** trunk:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire
- **Reason:** backlog-item.approve@task:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire waits for the approver
- **Ready:** yes
- **Head:** 0d431246
- **Evidence:** run task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-180 --reason 'Approved backlog-item.approve@task:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire at 0d431246: run task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing -->
### N-177 · 2026-12-25 · trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing

- **Status:** closed 2026-12-25T12:17:55Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-25T09:49:07Z
- **Line:** trunk
- **Element:** trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing
- **Reason:** backlog-item.approve@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing waits for the approver
- **Ready:** yes
- **Head:** 08645045
- **Evidence:** run task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-177 --reason 'Approved backlog-item.approve@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing at 08645045: run task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing/review/3 completed'`

<!-- key:halt-trunk-rejected-task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels -->
### N-181 · 2026-12-25 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-25T12:17:43Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-25T11:03:48Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels rejected 2 times in review: rule it first (npx wingfoil memory history task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-submit-task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing-review-2 -->
### N-176 · 2026-12-25 · trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing

- **Status:** closed 2026-12-25T09:46:55Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-25T07:15:15Z
- **Line:** trunk
- **Element:** trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing
- **Reason:** backlog-item.review@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing ran memory submit (no id), which its phase does not hold: that element may now be past a phase that never ran; look at the state (npx wingfoil memory history task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing) and move it back if needed
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:refresh-trunk-task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing -->
### N-174 · 2026-12-25 · trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing

- **Status:** closed 2026-12-25T07:12:32Z — task/task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing merged with design/dev-loop_v0.3.3
- **Kind:** refresh
- **Opened:** 2026-12-25T06:57:20Z
- **Line:** trunk
- **Element:** trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing
- **Reason:** task/task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing not updated with design/dev-loop_v0.3.3 before backlog-item.review@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing: merging design/dev-loop_v0.3.3 into it conflicts (Auto-merging CHANGELOG.md), and backlog-item.review@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing would see a stale branch; the step waits
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk worktrees>/task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge refs/heads/design/dev-loop_v0.3.3 (solve the conflict and commit in the task's worktree; the next run brings it level and launches backlog-item.review@task:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing)`

<!-- key:halt-trunk-submit-task-123-the-alias-bound-test-passes-under-external-load-review-2 -->
### N-175 · 2026-12-25 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-25T07:02:53Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-25T07:00:22Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** backlog-item.review@task:task-123-the-alias-bound-test-passes-under-external-load ran memory submit (no id), which its phase does not hold: that element may now be past a phase that never ran; look at the state (npx wingfoil memory history task-123-the-alias-bound-test-passes-under-external-load) and move it back if needed
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire -->
### N-173 · 2026-12-24 · trunk:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire

- **Status:** closed 2026-12-25T06:56:31Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-24T18:59:14Z
- **Line:** trunk
- **Element:** trunk:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire
- **Reason:** trunk:task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire rejected 2 times in review: rule it first (npx wingfoil memory history task-127-a-typed-safetoolmessage-in-place-of-the-source-scanning-tripwire)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-124-tt-perf-02-survives-a-host-network-change-during-navigation/review/2 -->
### N-172 · 2026-12-24 · trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation

- **Status:** closed 2026-12-25T06:56:25Z — The runner added the attribution pair to the bug commit after the step (1f9aa6e1): nothing to amend. The second review accepted the change and bug-067 is already in-review: complete the review
- **Kind:** blocked
- **Opened:** 2026-12-24T17:35:51Z
- **Line:** trunk
- **Element:** trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation
- **Reason:** blocked (run task-124-tt-perf-02-survives-a-host-network-change-during-navigation/review/2): CLI-generated bug commit lacks required citation and trailers; corrective git amendment was refused
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-172 --how "<what solved it>"`

<!-- key:decision-trunk-task-123-the-alias-bound-test-passes-under-external-load/start/2 -->
### N-171 · 2026-12-24 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-25T06:56:20Z — approved by the approver: Accepted: AC-2's bound on the parse's own duration is the 20 s budget of test/timing/alias-bound.timing.test.ts, measured inside the child (2599 ms at load 4.4 on 2026-12-24, on task-122's head 8b4bcf2c). The default suite keeps the refusal, the termination under the 180 s watchdog and the test of the test, with no wall-clock budget, so it does not depend on the machine's load (bug-068). Record this ruling in the Execution Notes and submit task-123.
- **Kind:** decision
- **Opened:** 2026-12-24T17:32:06Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** decision (run task-123-the-alias-bound-test-passes-under-external-load/start/2): Do you accept that AC-2's "bound the parse's own duration" half is satisfied by the existing timing suite (`test/timing/alias-bound.timing.test.ts`, 20 s budget, passed at load 7.7 and 12.8) instead of a default-suite assertion, since task-118 and `determinism` moved wall-clock budgets out of the default gate on purpose? Approve to close AC-2 on that basis. Reject to require a default-suite parse-duration assertion.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-171 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing/start/2 -->
### N-164 · 2026-12-24 · trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing

- **Status:** closed 2026-12-25T06:56:06Z — approved by the approver: Measured by the main session for the approver. The 200 ms bound stays. AC-2 red on dd38218c (2026-12-24 11:36, load 9 at start, about 14 during the shapes): 3 failed, distributed-star 560, 393, 220 ms; on a quiet machine the red is bug-066 run 3 (259, 242, 215 ms). AC-3 on 8b4bcf2c, 2026-12-25, no runner loop active, three full npm run test:timing in a row, all exit 0 (11 vitest, 3 shapes, 32 Playwright passed each): 06:09 load 1.34, longest distributed shape 108 ms; 06:32 load 1.35, 118 ms; 06:56 load 1.09, 107 ms. Under load 4 to 5 (2026-12-24 evening, other loops active) the same head failed 3 of 4 runs, up to 323 ms: record in the Execution Notes and in test/README.md that the bound holds only with the machine free. Then submit task-122.
- **Kind:** decision
- **Opened:** 2026-12-24T10:01:51Z
- **Line:** trunk
- **Element:** trunk:task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing
- **Reason:** decision (run task-122-give-the-distributed-shapes-render-bound-a-margin-under-test-timing/start/2): May the approver run in their own terminal, in the machine-free slot, the strict `WFUI_STRICT_REFRESH=1 npm run test:timing` measurements of AC-2 (red on the phase head, then green on this branch) and AC-3 (three consecutive runs with start time, load and per-shape longest task), so I can record them and submit task-122?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-164 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-environment -->
### N-170 · 2026-12-24 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-24T16:35:27Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-24T16:11:33Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** a check reported a fault of the machine, not of the code (tests-green: environment: check tests-green: the GitHub API cannot be reached (curl exit 6: curl: (6) Could not resolve host: api.github.com)): fix the environment (for example reinstall what the check needs), then --resume; the step runs again
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-124-tt-perf-02-survives-a-host-network-change-during-navigation/start/2 -->
### N-166 · 2026-12-24 · trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation

- **Status:** closed 2026-12-24T16:35:19Z — approved by the approver: AC-3 met: gates.yml run 51619058482 (workflow_dispatch, scope=task, specs=test/e2e/performance.spec.ts, engine chromium, repeat=20) on a0a7dddfe4fe6ead45d45f96d16917d15a6adb6c, job repeat success: 320 passed in 14.7 min, TT-PERF-02 approve and submit 20 times each, no navigation retried. Record it and submit task-124.
- **Kind:** decision
- **Opened:** 2026-12-24T14:05:45Z
- **Line:** trunk
- **Element:** trunk:task-124-tt-perf-02-survives-a-host-network-change-during-navigation
- **Reason:** decision (run task-124-tt-perf-02-survives-a-host-network-change-during-navigation/start/2): Please run `gates.yml` `repeat` (spec `test/e2e/performance.spec.ts`, 20 runs) on the task-124 branch head and record the run id, SHA and outcome, or rule on how AC-3 is evidenced. I cannot push or run `gh`, so I could not obtain it.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-166 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-128-memory-a-note-on-where-the-selected-type-s-elements-come-from/red/1 -->
### N-168 · 2026-12-24 · trunk:task-128-memory-a-note-on-where-the-selected-type-s-elements-come-from

- **Status:** closed 2026-12-24T16:35:11Z — task-128 deferred to the release-planning of v0.4: workflow list carries no phases on WingFoil 0.3.x
- **Kind:** decision
- **Opened:** 2026-12-24T14:09:37Z
- **Line:** trunk
- **Element:** trunk:task-128-memory-a-note-on-where-the-selected-type-s-elements-come-from
- **Reason:** decision (run task-128-memory-a-note-on-where-the-selected-type-s-elements-come-from/red/1): Should task-128's design be amended to add a server and contract change that serves the workflow steps' `actions` per type from `/config` on WingFoil 0.3.x, where `workflow list` carries no phases, or should the scope be reduced?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-168 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-125-move-to-typescript-7/design/1 -->
### N-167 · 2026-12-24 · trunk:task-125-move-to-typescript-7

- **Status:** closed 2026-12-24T16:35:03Z — task-125 deferred to the release-planning of v0.4: typescript-eslint and typedoc do not accept TypeScript 7 yet
- **Kind:** decision
- **Opened:** 2026-12-24T14:07:02Z
- **Line:** trunk
- **Element:** trunk:task-125-move-to-typescript-7
- **Reason:** decision (run task-125-move-to-typescript-7/design/1): Can task-125 be re-run with npm registry read access (`npm view typescript versions --json`, `typescript-eslint` and `typedoc` peer ranges) to settle AC-1? The installed `typescript-eslint` and `typedoc` accept TypeScript only up to 6.0.x.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-167 --reason "<ruling>" [--reject]`

<!-- key:merge-trunk-sw-life-cycle-1-plan-backlog-item.refactor@task:task-123-the-alias-bound-test-passes-under-external-load -->
### N-165 · 2026-12-24 · trunk:task-123-the-alias-bound-test-passes-under-external-load

- **Status:** closed 2026-12-24T16:11:35Z — phase branch merged by hand into the task branch (db10e266), both CHANGELOG entries kept
- **Kind:** merge
- **Opened:** 2026-12-24T13:06:09Z
- **Line:** trunk
- **Element:** trunk:task-123-the-alias-bound-test-passes-under-external-load
- **Reason:** backlog-item.refactor@task:task-123-the-alias-bound-test-passes-under-external-load: a check asked to merge design/dev-loop_v0.3.3 into task/task-123-the-alias-bound-test-passes-under-external-load, and the merge stopped (Auto-merging CHANGELOG.md); the runner undid it: merge it by hand in the worktree, then --resume
- **Unblock:** `cd <trunk worktrees>/task-123-the-alias-bound-test-passes-under-external-load && git merge --no-ff design/dev-loop_v0.3.3`

<!-- key:halt-trunk-environment -->
### N-169 · 2026-12-24 · trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels

- **Status:** closed 2026-12-24T15:53:06Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-24T14:57:30Z
- **Line:** trunk
- **Element:** trunk:task-130-worktrees-server-a-project-reads-its-repository-s-worktrees-with-branch-labels
- **Reason:** a check reported a fault of the machine, not of the code (tests-green: environment: check tests-green: the GitHub API cannot be reached (curl exit 6: curl: (6) Could not resolve host: api.github.com)): fix the environment (for example reinstall what the check needs), then --resume; the step runs again
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it -->
### N-163 · 2026-12-24 · trunk:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it

- **Status:** closed 2026-12-24T11:42:30Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-24T09:57:59Z
- **Line:** trunk
- **Element:** trunk:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it
- **Reason:** backlog-item.approve@task:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it waits for the approver
- **Ready:** yes
- **Head:** 9c54a7bb
- **Evidence:** run task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-163 --reason 'Approved backlog-item.approve@task:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it at 9c54a7bb: run task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it/review/2 completed'`

<!-- key:failure-trunk-pre-git_fetch_-q_origin_Received_disconnect_from_140.82.121.3_p -->
### N-162 · 2026-12-24 · trunk:runner

- **Status:** closed 2026-12-24T09:54:07Z — the run got past the point where the line failed before
- **Kind:** failure
- **Opened:** 2026-12-24T09:48:58Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: git fetch -q origin: Received disconnect from 140.82.121.3 port 22:11: Bye Bye (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:decision-trunk-task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it/design/1 -->
### N-161 · 2026-12-24 · trunk:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it

- **Status:** closed 2026-12-24T07:45:30Z — approved by the approver: Ruling (a), under AC-3, no amend: the unbounded check path is accepted as a located gap, not as the proven cause. AC-2 is replaced by: (1) bound runCheck, cliFoundAgain included, and the watcher start awaited by Snapshots.open, with the existing read bound; red-first test in test/server/snapshot/check-bound.test.ts as designed; (2) the warn entry names the step still pending (status, email, remotes, branch remote, fingerprint, ui mark, discovery, watcher start), so the next occurrence locates the cause; (3) a check dropped at its bound that settles late neither replaces a newer state nor publishes, with a test; (4) a write whose check is dropped releases the lock, and runs no CLI verb when it is the check before the verb, with a test; (5) reads slow for other reasons are unchanged. Record the finding on bug-065 Notes, with this evidence: a console with the task-117 bound, 22 hours and 3 active projects on 2026-12-23 and 24, logged no dropped read. bug-065 stays open: do not submit it at review. CHANGELOG names the bound on the check, not a fix of bug-065.
- **Kind:** decision
- **Opened:** 2026-12-24T06:57:52Z
- **Line:** trunk
- **Element:** trunk:task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it
- **Reason:** decision (run task-121-a-project-s-reads-stall-after-a-write-locate-the-cause-and-fix-it/design/1): Which ruling on AC-1 — (a) accept the unbounded check path (`runCheck`, the write's `check()` under the lock, `open`'s watcher start) as the located gap, bound it with a red test, and keep bug-065 open until an occurrence; (b) require a probe session first; or (c) wait for an occurrence's log line?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-161 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-120-phase-branch-v0.3.3 -->
### N-160 · 2026-12-23 · trunk:task-120-phase-branch-v0.3.3

- **Status:** closed 2026-12-24T06:41:52Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-23T22:27:46Z
- **Line:** trunk
- **Element:** trunk:task-120-phase-branch-v0.3.3
- **Reason:** backlog-item.approve@task:task-120-phase-branch-v0.3.3 waits for the approver
- **Ready:** yes
- **Head:** 00608462
- **Evidence:** run task-120-phase-branch-v0.3.3/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — the phase-branch task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-160 --reason 'Approved backlog-item.approve@task:task-120-phase-branch-v0.3.3 at 00608462: run task-120-phase-branch-v0.3.3/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — the phase-branch task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-120-phase-branch-v0.3.3/review/1 -->
### N-159 · 2026-12-23 · trunk:task-120-phase-branch-v0.3.3

- **Status:** closed 2026-12-23T21:48:26Z — approved by the approver: Approved. AC-3: design/dev-loop_v0.3.3 pushed at d47e74b243b1bf81d57ff990e802346b1608c637; gates.yml run 51385796412 (push, same head SHA) success: checks, coverage, contract, e2e-chromium (1) and (2), own-specs firefox and webkit, smoke, publish-smoke; e2e-wave and repeat skipped (task scope). AC-4: the line trunk is switched with the loop stopped, before the next launch; verify lines.trunk.branch in config/runner.yaml and record its commit.
- **Kind:** decision
- **Opened:** 2026-12-23T16:14:31Z
- **Line:** trunk
- **Element:** trunk:task-120-phase-branch-v0.3.3
- **Reason:** decision (run task-120-phase-branch-v0.3.3/review/1): Will the approver push design/dev-loop_v0.3.3 at d47e74b2 using the recorded commands and provide the gates.yml run ID, SHA and every job result for AC-3?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-159 --reason "<ruling>" [--reject]`

<!-- key:state-trunk-sw-life-cycle-1-plan-backlog-item.start@task:task-120-phase-branch-v0.3.3 -->
### N-158 · 2026-12-23 · trunk:task-120-phase-branch-v0.3.3

- **Status:** closed 2026-12-23T14:55:25Z — dl-043: the start phase uses memory.submit; task-120 started
- **Kind:** state
- **Opened:** 2026-12-23T14:36:02Z
- **Line:** trunk
- **Element:** trunk:task-120-phase-branch-v0.3.3
- **Reason:** backlog-item.start@task:task-120-phase-branch-v0.3.3 must move task:task-120-phase-branch-v0.3.3 out of backlog, and no action of its phase lets its launch do it (an element.set_state that is no plain submit, no memory.submit): the step is not launched
- **Unblock:** `give backlog-item.start a memory.submit action, or turn on hand_records.set_state in config/runner.yaml (cd <runner home> && node scripts/runner/run.mjs --check-config lists such phases); then run the line again`

<!-- key:decision-trunk-sprint-004/sprint-review/1 -->
### N-157 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T11:54:52Z — approved by the approver: Approved: sprint.sprint-review held in launch.stop_before (8cb68059), as 1ab60b13 for sprint-003, until patch-v0.3.2 is released and the v0.3.3 tasks are moved into sprint-004.
- **Kind:** decision
- **Opened:** 2026-12-22T11:38:02Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-review/1): Do you approve holding `sprint.sprint-review@sprint:sprint-004` by adding `sprint.sprint-review` to `launch.stop_before` in `config/runner.yaml`, as `1ab60b13` did for Sprint 3, until `patch-v0.3.2` is released and the v0.3.3 tasks are moved into `sprint-004`, instead of writing the review of a Sprint whose work has not started?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-157 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/11 -->
### N-156 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T11:33:12Z — approved by the approver: Approved: step 9's final OK on sprint-planning-rel-v0.3.3-plan (step 8 round 3 PASS). Submit sprint-004, close the plan, then patch-v0.3.2's pre-release-checks (N-145).
- **Kind:** decision
- **Opened:** 2026-12-22T10:49:10Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/11): Do you give step 9's final OK on `sprint-planning-rel-v0.3.3-plan` (step 8 round 3 PASS, Session 11)? Approve = the next launch runs `memory submit sprint-004` (planned → active), closes the plan by hand (W-04) and checks that `workflow next` names the release slot of `patch-v0.3.2` (N-145); reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-156 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/10 -->
### N-155 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T10:16:39Z — approved by the approver: Approved: task-128 lists US-M-01 (M-01.8) and task-129 lists US-S-12 and US-S-13 (S-12.4, S-13.4), modules back to web, to keep the traceability; task-131 has no @v0.3.3 scenario (item 10 has no story); task-132 AC-3 names these ids. check_bdd.py and check_tasks.py v0.3.3 pass on a simulated task-132. Rerun step 8.
- **Kind:** decision
- **Opened:** 2026-12-22T08:58:52Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/10): Do you approve amending, with `memory amend`, task-128, task-129 and task-131 so that each lists one story (no feature suffix) with a `- **US-…**` block naming the `@v0.3.3` scenarios task-132 writes for it? Suggested stories: `US-M-01` for task-128, an identity story such as `US-S-12` for task-129, `US-S-06` for task-131. The alternative is to amend task-132 AC-3 so that items 8–10 get no `@v0.3.3` scenarios. Approve = after your amendments the next launch reruns step 8 and then asks for step 9's final OK; reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-155 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/9 -->
### N-154 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T08:54:48Z — approved by the approver: Approved: amended task-134, 136, 138 and 140 to governance tasks, task-135, 137, 139 and 141 with story blocks, task-123 AC-3 to the unit-test repeat, and the nine ref GOV tasks to module governance (beyond N-154's list); check_tasks.py v0.3.3 passes on a simulated task-132. Rerun step 8.
- **Kind:** decision
- **Opened:** 2026-12-22T08:20:49Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/9): Do you approve amending, with `memory amend`, task-134, task-136, task-138 and task-140 to `module: governance`, `ref: GOV` with a `**Backlog items:** GOV` line, as v0.3.2 did? This also amends task-135, task-137, task-139 and task-141 to list their stories without the `(S6)`-style suffix, each with a `- **US-…**` block citing the `@v0.3.3` scenarios task-132 writes. It also changes task-123 AC-3 to 20 runs of `npm test -- test/server/reads/alias-bound.test.ts` (`sprint-planning-rel-v0.3.3-plan` Session 9). Approve = after your amendments, the next launch runs step 8 again and then asks for step 9's final OK. Reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-154 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/8 -->
### N-153 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T08:06:10Z — approved by the approver: Approved: the 24 tasks are in backlog and the 4 bugs planned. Submit patch-v0.3.3 and run step 8.
- **Kind:** decision
- **Opened:** 2026-12-22T08:03:42Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/8): Do you approve step 7 (commit-backlog) of `sprint-planning-rel-v0.3.3-plan`, as Session 8 records it? This means approving from your console the 24 tasks task-120 … task-143 from `pending` to `backlog` (`npx --no-install wingfoil memory approve <task id>`), and the four bugs bug-065, bug-066, bug-067 and bug-068 from `triaged` to `planned` (`memory approve <bug id>`, W-26). The tasks stay held until `patch-v0.3.2` is released (N-145). Approve = the next launch runs `memory submit patch-v0.3.3` twice and then step 8 (the independent review); reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-153 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/7 -->
### N-152 · 2026-12-22 · trunk:sprint-004

- **Status:** closed 2026-12-22T08:02:01Z — approved by the approver: Approved: spec-016 approved. Move to step 7.
- **Kind:** decision
- **Opened:** 2026-12-22T07:56:00Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/7): Do you approve `spec-016-command-palette-the-palette-s-index-of-a-project-and-its-search-in-the-page` (pending; spec review PASS in round 2)? It adds `GET /api/p/:pid/palette` (the elements and the actions that require you, capped at 4 MiB, no git or CLI read of its own) and fixes the palette's search, shortcut and dialog, which closes with Close or Escape only. Approve = `npx --no-install wingfoil memory approve spec-016-command-palette-the-palette-s-index-of-a-project-and-its-search-in-the-page` from your console, and the next launch moves to step 7 (your approvals of the tasks and bugs); reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-152 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/6 -->
### N-151 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-22T07:46:54Z — approved by the approver: Approved: spec-015 approved. Draft the command-palette spec next.
- **Kind:** decision
- **Opened:** 2026-12-21T19:48:49Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/6): Do you approve `spec-015-timeline-and-git-tree-memory-events-per-day-and-commits-with-lanes` (pending; spec review PASS in round 2)? It adds `GET /timeline/days` (from the cached spec-002 parse, plus a `skipped` count), `GET /git/commits` (lanes computed on the server, walk capped at 5,000 commits, tags not shown in v0.3.3) and `GET /git/commits/:sha`, with no REQ-INT-06 revision. Approve = `npx --no-install wingfoil memory approve spec-015-timeline-and-git-tree-memory-events-per-day-and-commits-with-lanes` from your console, and the next launch drafts the command-palette spec; reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-151 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/5 -->
### N-150 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-21T19:36:02Z — approved by the approver: Approved: spec-014 approved. Draft the remaining Wave 2 specs (timeline and git tree, command palette).
- **Kind:** decision
- **Opened:** 2026-12-21T19:33:47Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/5): Do you approve `spec-014-files-the-working-tree-read-only-its-tree-and-a-file-s-content-confined-to-the-project` (pending; spec review PASS in round 2)? It widens `/files/tree` and `/files/content` to the project's working tree and adds the `meta` parameter. It keeps `.wingfoil/` and the Memory folders unserved, so REQ-ARC-04 is unchanged. It retires the 404 `too-large` of `/files/content` in favour of `type`. Approve = `npx --no-install wingfoil memory approve spec-014-files-the-working-tree-read-only-its-tree-and-a-file-s-content-confined-to-the-project` from your console, and the next launch drafts the remaining Wave 2 specs (timeline and git tree, command palette); reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-150 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-004/sprint-planning/4 -->
### N-149 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-21T19:26:43Z — approved by the approver: Approved: spec-013 approved, including the REQ-INT-06 revision (merge-base, worktree list only). Draft the Wave 2 specs next.
- **Kind:** decision
- **Opened:** 2026-12-21T18:51:18Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/4): Do you approve `spec-013-worktrees-of-a-repository-copies-branch-labels-and-an-element-across-copies` (pending; spec review PASS in round 2), including its change to REQ-INT-06 that allows `merge-base` and `worktree list` only, so that task-130 and task-131 can reach `backlog`? Approve = `npx --no-install wingfoil memory approve spec-013-worktrees-of-a-repository-copies-branch-labels-and-an-element-across-copies` from your console, and the next launch drafts the Wave 2 specs; reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-149 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-sprint-004/sprint-planning/3 -->
### N-148 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-21T18:39:24Z — Nothing blocked: the launch ran out of its 45 minutes after step 6. Continue from step 5 (the specs).
- **Kind:** blocked
- **Opened:** 2026-12-21T18:34:59Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** blocked (run sprint-004/sprint-planning/3): step 6 (build-backlog) is done and committed; trunk:sprint-004 cannot reach active until step 5's specs are drafted and you approve them and the 24 tasks (step 7), so the next launch continues from step 5
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-148 --how "<what solved it>"`

<!-- key:blocked-trunk-sprint-004/sprint-planning/2 -->
### N-147 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-21T18:23:00Z — Nothing blocked: the launch ran out of its 45 minutes. Continue step 6 from item 2.
- **Kind:** blocked
- **Opened:** 2026-12-21T17:32:20Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** blocked (run sprint-004/sprint-planning/2): step 6 (build-backlog) is unfinished: patch-v0.3.3 is filled and task-120 and task-121 are submitted, but the tasks for items 2–15, steps 5, 7, 8 and 9, and so `memory submit sprint-004` remain for the next launch.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-147 --how "<what solved it>"`

<!-- key:decision-trunk-sprint-004/sprint-planning/1 -->
### N-146 · 2026-12-21 · trunk:sprint-004

- **Status:** closed 2026-12-21T17:24:10Z — approved by the approver: Approved: v0.3.3 scope as proposed in sprint-planning-rel-v0.3.3-plan Session 1 — items 1-15 in that order, budget 22 active days with the deferral to the next Sprint and to v0.4.1 as dl-021 Decision 5 states, the exit criteria as listed, the v0.3.3 tasks held until patch-v0.3.2 is released, patch-v0.3.3 added with sprint: sprint-004.
- **Kind:** decision
- **Opened:** 2026-12-21T17:13:32Z
- **Line:** trunk
- **Element:** trunk:sprint-004
- **Reason:** decision (run sprint-004/sprint-planning/1): Do you approve the v0.3.3 scope in `sprint-planning-rel-v0.3.3-plan` Session 1? That is: items 1–15 in that order, a budget of 22 active days, the exit criteria, the v0.3.3 tasks held until `patch-v0.3.2` is released, and `patch-v0.3.3` added with `sprint: sprint-004`. Approve = the next launch adds the release and continues from step 3; reject = the next launch reworks what your reason names.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-146 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-003/close/1 -->
### N-145 · 2026-12-21 · trunk:sprint-003

- **Status:** closed 2026-12-21T17:08:31Z — approved by the approver: Approved: carry patch-v0.3.2 into Sprint 4 (sprint: sprint-003 → sprint-004), then close sprint-003. Its pre-release-checks run first in Sprint 4, before the v0.3.3 work; bug-066 was already ruled at triage (788a57f5: a known limitation of v0.3.2, fixed in v0.3.3).
- **Kind:** decision
- **Opened:** 2026-12-21T16:58:50Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** decision (run sprint-003/close/1): Carry the open release patch-v0.3.2 into Sprint 4 (rewrite its sprint from sprint-003 to sprint-004) before sprint-003 closes? Approve = carry it, then close; reject = close with it left on sprint-003, reported late.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-145 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-001 -->
### N-142 · 2026-12-21 · trunk:sprint-001

- **Status:** closed 2026-12-21T16:56:54Z — no longer waiting: the step is not on the frontier as a gate any more (re-run, or the workflow moved on), and no ruling of the approver is recorded for it
- **Kind:** gate
- **Opened:** 2026-12-21T16:15:57Z
- **Line:** trunk
- **Element:** trunk:sprint-001
- **Reason:** retrospective.approve@sprint:sprint-001 waits for the approver
- **Ready:** yes
- **Head:** b99e9c52
- **Evidence:** run sprint-001/explore/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-142 --reason 'Approved retrospective.approve@sprint:sprint-001 at b99e9c52: run sprint-001/explore/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-002 -->
### N-143 · 2026-12-21 · trunk:sprint-002

- **Status:** closed 2026-12-21T16:56:54Z — no longer waiting: the step is not on the frontier as a gate any more (re-run, or the workflow moved on), and no ruling of the approver is recorded for it
- **Kind:** gate
- **Opened:** 2026-12-21T16:15:57Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** retrospective.approve@sprint:sprint-002 waits for the approver
- **Ready:** yes
- **Head:** cc408bce
- **Evidence:** run sprint-002/close/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-143 --reason 'Approved retrospective.approve@sprint:sprint-002 at cc408bce: run sprint-002/close/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-003 -->
### N-144 · 2026-12-21 · trunk:sprint-003

- **Status:** closed 2026-12-21T16:56:54Z — no longer waiting: the step is not on the frontier as a gate any more (re-run, or the workflow moved on), and no ruling of the approver is recorded for it
- **Kind:** gate
- **Opened:** 2026-12-21T16:15:57Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** retrospective.approve@sprint:sprint-003 waits for the approver
- **Ready:** yes
- **Head:** 0ccf389d
- **Evidence:** run sprint-003/capture/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-144 --reason 'Approved retrospective.approve@sprint:sprint-003 at 0ccf389d: run sprint-003/capture/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.additional-points@sprint:sprint-003 -->
### N-141 · 2026-12-21 · trunk:sprint-003

- **Status:** closed 2026-12-21T16:14:10Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-21T16:03:53Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** retrospective.additional-points@sprint:sprint-003 waits for the approver
- **Ready:** yes
- **Head:** e1be798a
- **Evidence:** run sprint-003/explore/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-141 --reason 'Approved retrospective.additional-points@sprint:sprint-003 at e1be798a: run sprint-003/explore/1 completed'`

<!-- key:budget-trunk-2026-W51 -->
### N-140 · 2026-12-19 · trunk:runner

- **Status:** closed 2026-12-21T16:00:12Z — the budget allows the line again
- **Kind:** budget
- **Opened:** 2026-12-19T20:46:27Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** the weekly token budget is spent (45024412 of 45000000 weighted tokens, 2026-W51)
- **Unblock:** `wait for the next week, or raise lines.trunk.weekly_token_budget in config/runner.yaml (governance-evolution, on the trunk)`

<!-- key:failure-trunk-run_log_trunk_checkout_docs_runs_task-115-wave-2-gate-v0.3 -->
### N-139 · 2026-12-19 · trunk:runner

- **Status:** closed 2026-12-19T20:46:18Z — the line ran again without a failure
- **Kind:** failure
- **Opened:** 2026-12-19T18:57:05Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: run log <trunk checkout>/docs/runs/task-115-wave-2-gate-v0.3.2.jsonl: run id task-115-wave-2-gate-v0.3.2/green/1 recorded twice (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:blocked-trunk-task-115-wave-2-gate-v0.3.2/done/1 -->
### N-138 · 2026-12-19 · trunk:task-115-wave-2-gate-v0.3.2

- **Status:** closed 2026-12-19T18:25:50Z — main merged into task/task-115-wave-2-gate-v0.3.2 at 26577ca65602095da7514ce2cd509a655cd2fa40 (parents 12e72f72 and c656cae2); the only conflict, task-115's status line, taken from main (approved, set by the verbs); git diff --name-only HEAD...main empty
- **Kind:** blocked
- **Opened:** 2026-12-19T16:06:25Z
- **Line:** trunk
- **Element:** trunk:task-115-wave-2-gate-v0.3.2
- **Reason:** blocked (run task-115-wave-2-gate-v0.3.2/done/1): merge of main into task/task-115-wave-2-gate-v0.3.2 conflicts in docs/04_memory/v0.3.2/task-115-wave-2-gate-v0.3.2.md; the task branch needs a refresh from main with that file resolved before integration
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-138 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-115-wave-2-gate-v0.3.2 -->
### N-137 · 2026-12-19 · trunk:task-115-wave-2-gate-v0.3.2

- **Status:** closed 2026-12-19T16:06:08Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-19T15:19:43Z
- **Line:** trunk
- **Element:** trunk:task-115-wave-2-gate-v0.3.2
- **Reason:** backlog-item.approve@task:task-115-wave-2-gate-v0.3.2 waits for the approver
- **Ready:** yes
- **Head:** c631f79f
- **Evidence:** run task-115-wave-2-gate-v0.3.2/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-137 --reason 'Approved backlog-item.approve@task:task-115-wave-2-gate-v0.3.2 at c631f79f: run task-115-wave-2-gate-v0.3.2/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:refresh-trunk-task-115-wave-2-gate-v0.3.2 -->
### N-136 · 2026-12-19 · trunk:task-115-wave-2-gate-v0.3.2

- **Status:** closed 2026-12-19T15:15:04Z — task/task-115-wave-2-gate-v0.3.2 is level with main
- **Kind:** refresh
- **Opened:** 2026-12-19T13:54:11Z
- **Line:** trunk
- **Element:** trunk:task-115-wave-2-gate-v0.3.2
- **Reason:** task/task-115-wave-2-gate-v0.3.2 not updated with main before backlog-item.review@task:task-115-wave-2-gate-v0.3.2: merging main into it conflicts (Auto-merging docs/04_memory/sprints/sprint-003.md), and backlog-item.review@task:task-115-wave-2-gate-v0.3.2 would see a stale branch; the step waits
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk worktrees>/task-115-wave-2-gate-v0.3.2 && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge refs/heads/main (solve the conflict and commit in the task's worktree; the next run brings it level and launches backlog-item.review@task:task-115-wave-2-gate-v0.3.2)`

<!-- key:halt-trunk-errors -->
### N-135 · 2026-12-19 · trunk:task-115-wave-2-gate-v0.3.2

- **Status:** closed 2026-12-19T13:11:55Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-19T10:51:48Z
- **Line:** trunk
- **Element:** trunk:task-115-wave-2-gate-v0.3.2
- **Reason:** 3 errors in a row, the last: phase-merged-direct: reject: the head lacks the phase branch main: git diff --name-only HEAD...main lists .wingfoil/directives/custom/wingfoil-cli.md, config/runner.yaml, docs/04 memory/sprints/sprint-003.md, docs/05 plans/governance-evolution/governance-evolution-22-plan.md; merge it last (git merge --no-ff main, defi…; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-119-the-configuration-tabs-show-no-scrollbar-beside-them -->
### N-134 · 2026-12-18 · trunk:task-119-the-configuration-tabs-show-no-scrollbar-beside-them

- **Status:** closed 2026-12-18T15:29:26Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-18T14:58:18Z
- **Line:** trunk
- **Element:** trunk:task-119-the-configuration-tabs-show-no-scrollbar-beside-them
- **Reason:** backlog-item.approve@task:task-119-the-configuration-tabs-show-no-scrollbar-beside-them waits for the approver
- **Ready:** yes
- **Head:** 6d9826e9
- **Evidence:** run task-119-the-configuration-tabs-show-no-scrollbar-beside-them/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-134 --reason 'Approved backlog-item.approve@task:task-119-the-configuration-tabs-show-no-scrollbar-beside-them at 6d9826e9: run task-119-the-configuration-tabs-show-no-scrollbar-beside-them/review/2 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-118-the-nested-document-dialog-restores-focus-to-its-opener -->
### N-132 · 2026-12-18 · trunk:task-118-the-nested-document-dialog-restores-focus-to-its-opener

- **Status:** closed 2026-12-18T11:55:37Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-18T10:01:25Z
- **Line:** trunk
- **Element:** trunk:task-118-the-nested-document-dialog-restores-focus-to-its-opener
- **Reason:** backlog-item.approve@task:task-118-the-nested-document-dialog-restores-focus-to-its-opener waits for the approver
- **Ready:** yes
- **Head:** fe9e62f8
- **Evidence:** run task-118-the-nested-document-dialog-restores-focus-to-its-opener/review/4 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-132 --reason 'Approved backlog-item.approve@task:task-118-the-nested-document-dialog-restores-focus-to-its-opener at fe9e62f8: run task-118-the-nested-document-dialog-restores-focus-to-its-opener/review/4 completed'`

<!-- key:halt-trunk-errors -->
### N-133 · 2026-12-18 · trunk:task-119-the-configuration-tabs-show-no-scrollbar-beside-them

- **Status:** closed 2026-12-18T11:55:25Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-18T10:46:28Z
- **Line:** trunk
- **Element:** trunk:task-119-the-configuration-tabs-show-no-scrollbar-beside-them
- **Reason:** 3 errors in a row, the last: phase-merged: reject: the head lacks the phase branch design/dev-loop v0.3.2: git diff --name-only HEAD...design/dev-loop v0.3.2 lists docs/04 memory/bugs/bug-063-the-configuration-tabs-show-a-vertical-scrollbar-beside-them.md; merge it last (git merge --no-ff design/dev-loop v0.3.2, definition-of-done › refacto…; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives -->
### N-130 · 2026-12-18 · trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives

- **Status:** closed 2026-12-18T08:41:08Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-18T01:18:17Z
- **Line:** trunk
- **Element:** trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives
- **Reason:** backlog-item.approve@task:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives waits for the approver
- **Ready:** yes
- **Head:** 731bb584
- **Evidence:** run task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-130 --reason 'Approved backlog-item.approve@task:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives at 731bb584: run task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives/review/1 completed'`

<!-- key:halt-trunk-rejected-task-118-the-nested-document-dialog-restores-focus-to-its-opener -->
### N-131 · 2026-12-18 · trunk:task-118-the-nested-document-dialog-restores-focus-to-its-opener

- **Status:** closed 2026-12-18T07:30:53Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-18T03:01:14Z
- **Line:** trunk
- **Element:** trunk:task-118-the-nested-document-dialog-restores-focus-to-its-opener
- **Reason:** trunk:task-118-the-nested-document-dialog-restores-focus-to-its-opener rejected 2 times in review: rule it first (npx wingfoil memory history task-118-the-nested-document-dialog-restores-focus-to-its-opener)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-errors -->
### N-129 · 2026-12-17 · trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives

- **Status:** closed 2026-12-17T22:47:25Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-17T22:29:10Z
- **Line:** trunk
- **Element:** trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives
- **Reason:** 3 errors in a row, the last: phase-merged: reject: the head lacks the phase branch design/dev-loop v0.3.2: git diff --name-only HEAD...design/dev-loop v0.3.2 lists CHANGELOG.md, docs/00 reference/ux-reference.md, docs/04 memory/design/specs/spec-004-server-http-api-and-event-stream.md, docs/04 memory/v0.3.2/task-109-text-filter-on-the-memor…; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/3 -->
### N-128 · 2026-12-17 · trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel

- **Status:** closed 2026-12-17T22:29:12Z — Merged design/dev-loop_v0.3.2 into task-111 after task-113 (ef0af11d): the only conflict was the Version/Date line of ux-reference.md, task-111 renumbered to 1.45; format:check, typecheck, lint and 357 targeted tests green.
- **Kind:** blocked
- **Opened:** 2026-12-17T20:05:53Z
- **Line:** trunk
- **Element:** trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel
- **Reason:** blocked (run task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/3): merge conflict in docs/00_reference/ux-reference.md when merging design/dev-loop_v0.3.2 into the task-111 integration branch
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-128 --how "<what solved it>"`

<!-- key:blocked-trunk-task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/2 -->
### N-127 · 2026-12-17 · trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel

- **Status:** closed 2026-12-17T20:02:08Z — npm test was killed at the 10-minute limit with no result while the machine load was about 30; no failure was reported. Retry done now that the load is lower.
- **Kind:** blocked
- **Opened:** 2026-12-17T19:38:41Z
- **Line:** trunk
- **Element:** trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel
- **Reason:** blocked (run task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/2): `npm test` on the merged integration branch produced no result and was killed at the 10-minute limit (no pass or fail). The merge into design/dev-loop_v0.3.2 and `memory submit` were not done.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-127 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-113-icons-beside-the-dna-card-titles -->
### N-125 · 2026-12-17 · trunk:task-113-icons-beside-the-dna-card-titles

- **Status:** closed 2026-12-17T16:30:03Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-17T14:35:48Z
- **Line:** trunk
- **Element:** trunk:task-113-icons-beside-the-dna-card-titles
- **Reason:** backlog-item.approve@task:task-113-icons-beside-the-dna-card-titles waits for the approver
- **Ready:** yes
- **Head:** 27ec1318
- **Evidence:** run task-113-icons-beside-the-dna-card-titles/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-125 --reason 'Approved backlog-item.approve@task:task-113-icons-beside-the-dna-card-titles at 27ec1318: run task-113-icons-beside-the-dna-card-titles/review/1 completed'`

<!-- key:halt-trunk-errors -->
### N-126 · 2026-12-17 · trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives

- **Status:** closed 2026-12-17T16:16:17Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-17T15:39:43Z
- **Line:** trunk
- **Element:** trunk:task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives
- **Reason:** 3 errors in a row, the last: tests-green: reject: npm test failed (exit 1); FAIL test/governance/backlog-tools.test.ts > backlog tools and patch releases > the committed generated backlog is up to date with a fresh build; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/1 -->
### N-120 · 2026-12-16 · trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel

- **Status:** closed 2026-12-17T16:16:09Z — Merged design/dev-loop_v0.3.2 into task-111 after task-109, task-110 and task-112: import conflicts in model.ts and ElementView.tsx with both sides kept, CHANGELOG entries kept, headers renumbered to 1.44 and 0.68; checks green (905 tests, 20 e2e). Retry done.
- **Kind:** blocked
- **Opened:** 2026-12-16T15:07:16Z
- **Line:** trunk
- **Element:** trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel
- **Reason:** blocked (run task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/done/1): merge conflict between task-111 and design/dev-loop_v0.3.2 in the Version/Date header lines of docs/00_reference/ux-reference.md and docs/user-guide.md; resolve it on the task branch, re-run the gates and the review, then run done again
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-120 --how "<what solved it>"`

<!-- key:blocked-trunk-task-109-text-filter-on-the-memory-list/done/3 -->
### N-123 · 2026-12-17 · trunk:task-109-text-filter-on-the-memory-list

- **Status:** closed 2026-12-17T13:09:41Z — bug-062's unstable Escape test failed under load (task-109 does not touch it; 15/15 alone); task-109 now also holds the line after task-112 (conflicts only in CHANGELOG and the two version headers). Retry done; task-118 fixes bug-062.
- **Kind:** blocked
- **Opened:** 2026-12-17T10:24:31Z
- **Line:** trunk
- **Element:** trunk:task-109-text-filter-on-the-memory-list
- **Reason:** blocked (run task-109-text-filter-on-the-memory-list/done/3): full `npm test` on the merge of design/dev-loop_v0.3.2 into task-109 fails twice on test/web/element/document.test.tsx ("opens from the side panel too, and Escape closes the dialog only (R2)", about 10.7 s); the file passes alone (15/15) and task-109 does not touch it, so it looks like a load-induced timeout — approver to rule whether it is a flake to retry or merge anyway.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-123 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-112-frontmatter-fields-box-before-the-rendered-element-document -->
### N-121 · 2026-12-16 · trunk:task-112-frontmatter-fields-box-before-the-rendered-element-document

- **Status:** closed 2026-12-17T12:17:07Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-16T16:39:27Z
- **Line:** trunk
- **Element:** trunk:task-112-frontmatter-fields-box-before-the-rendered-element-document
- **Reason:** backlog-item.approve@task:task-112-frontmatter-fields-box-before-the-rendered-element-document waits for the approver
- **Ready:** yes
- **Head:** 027a9a06
- **Evidence:** run task-112-frontmatter-fields-box-before-the-rendered-element-document/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-121 --reason 'Approved backlog-item.approve@task:task-112-frontmatter-fields-box-before-the-rendered-element-document at 027a9a06: run task-112-frontmatter-fields-box-before-the-rendered-element-document/review/1 completed'`

<!-- key:halt-trunk-errors -->
### N-124 · 2026-12-17 · trunk:task-113-icons-beside-the-dna-card-titles

- **Status:** closed 2026-12-17T12:16:50Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-17T11:41:01Z
- **Line:** trunk
- **Element:** trunk:task-113-icons-beside-the-dna-card-titles
- **Reason:** 3 errors in a row, the last: tests-green: reject: npm test failed (exit 1); FAIL test/governance/workflow-diagnostics.test.ts > this repository’s `.wingfoil/` under the pinned CLI (GA3-11 R-4) > `workflow list` exits 0 with no error and exactly the baseline’s diagnostics; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-113-icons-beside-the-dna-card-titles/design/1 -->
### N-122 · 2026-12-16 · trunk:task-113-icons-beside-the-dna-card-titles

- **Status:** closed 2026-12-17T09:59:46Z — approved by the approver: Option A: six decorative icons, beside the four card titles (Modules, Stack, Team and roles, Paths) and the two Stack subtitles (Technologies, Methodologies); it meets both 'each card title' and every name R-05.3 lists, with no change to the task or the scenario.
- **Kind:** decision
- **Opened:** 2026-12-16T16:42:27Z
- **Line:** trunk
- **Element:** trunk:task-113-icons-beside-the-dna-card-titles
- **Reason:** decision (run task-113-icons-beside-the-dna-card-titles/design/1): Approve option A for task-113: six decorative icons, beside the four card titles (Modules, Stack, Team and roles, Paths) and the two Stack subtitles (Technologies, Methodologies)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-122 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-109-text-filter-on-the-memory-list/done/2 -->
### N-119 · 2026-12-16 · trunk:task-109-text-filter-on-the-memory-list

- **Status:** closed 2026-12-17T09:59:36Z — Merged design/dev-loop_v0.3.2 into task-109; the only conflicts were the Version/Date lines of ux-reference.md and user-guide.md, task-109 renumbered to 1.42 and 0.66 above task-110; format:check, typecheck, lint exit 0, the affected suites 602 passed. Retry done.
- **Kind:** blocked
- **Opened:** 2026-12-16T15:06:38Z
- **Line:** trunk
- **Element:** trunk:task-109-text-filter-on-the-memory-list
- **Reason:** blocked (run task-109-text-filter-on-the-memory-list/done/2): merging design/dev-loop_v0.3.2 into task-109 conflicts in docs/00_reference/ux-reference.md and docs/user-guide.md (version headers, both took 1.41 and 0.65 with task-110); resolve on the task branch, re-run the gates and the review check, then retry done
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-119 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel -->
### N-118 · 2026-12-16 · trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel

- **Status:** closed 2026-12-16T15:04:54Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-16T13:58:11Z
- **Line:** trunk
- **Element:** trunk:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel
- **Reason:** backlog-item.approve@task:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel waits for the approver
- **Ready:** yes
- **Head:** a75d5104
- **Evidence:** run task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-118 --reason 'Approved backlog-item.approve@task:task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel at a75d5104: run task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel/review/2 completed'`

<!-- key:blocked-trunk-task-109-text-filter-on-the-memory-list/done/1 -->
### N-117 · 2026-12-16 · trunk:task-109-text-filter-on-the-memory-list

- **Status:** closed 2026-12-16T15:04:46Z — The one failure is bug-062's unstable Escape test in test/web/element/document.test.tsx, which passed 15/15 alone; task-109 does not touch it. Retry the done step.
- **Kind:** blocked
- **Opened:** 2026-12-16T12:26:01Z
- **Line:** trunk
- **Element:** trunk:task-109-text-filter-on-the-memory-list
- **Reason:** blocked (run task-109-text-filter-on-the-memory-list/done/1): npm test failed on the integration branch (1 of 5651: test/web/element/document.test.tsx "opens from the side panel too, and Escape closes the dialog only (R2)", the unstable bug-062 test; the file passed 15/15 alone); nothing merged, task-109 not submitted and still approved
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-117 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-110-count-badge-on-the-today-sidebar-entry -->
### N-116 · 2026-12-16 · trunk:task-110-count-badge-on-the-today-sidebar-entry

- **Status:** closed 2026-12-16T14:54:11Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-16T10:57:37Z
- **Line:** trunk
- **Element:** trunk:task-110-count-badge-on-the-today-sidebar-entry
- **Reason:** backlog-item.approve@task:task-110-count-badge-on-the-today-sidebar-entry waits for the approver
- **Ready:** yes
- **Head:** 73dd77a8
- **Evidence:** run task-110-count-badge-on-the-today-sidebar-entry/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-116 --reason 'Approved backlog-item.approve@task:task-110-count-badge-on-the-today-sidebar-entry at 73dd77a8: run task-110-count-badge-on-the-today-sidebar-entry/review/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-109-text-filter-on-the-memory-list -->
### N-115 · 2026-12-16 · trunk:task-109-text-filter-on-the-memory-list

- **Status:** closed 2026-12-16T12:10:23Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-16T08:55:06Z
- **Line:** trunk
- **Element:** trunk:task-109-text-filter-on-the-memory-list
- **Reason:** backlog-item.approve@task:task-109-text-filter-on-the-memory-list waits for the approver
- **Ready:** yes
- **Head:** 6b5f574a
- **Evidence:** run task-109-text-filter-on-the-memory-list/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-115 --reason 'Approved backlog-item.approve@task:task-109-text-filter-on-the-memory-list at 6b5f574a: run task-109-text-filter-on-the-memory-list/review/1 completed'`

<!-- key:refresh-trunk-task-109-text-filter-on-the-memory-list -->
### N-113 · 2026-12-15 · trunk:task-109-text-filter-on-the-memory-list

- **Status:** closed 2026-12-16T08:52:04Z — task/task-109-text-filter-on-the-memory-list merged with design/dev-loop_v0.3.2
- **Kind:** refresh
- **Opened:** 2026-12-15T15:58:29Z
- **Line:** trunk
- **Element:** trunk:task-109-text-filter-on-the-memory-list
- **Reason:** task/task-109-text-filter-on-the-memory-list not updated with design/dev-loop_v0.3.2 before backlog-item.review@task:task-109-text-filter-on-the-memory-list: merging design/dev-loop_v0.3.2 into it conflicts (Auto-merging CHANGELOG.md), and backlog-item.review@task:task-109-text-filter-on-the-memory-list would see a stale branch; the step waits
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk worktrees>/task-109-text-filter-on-the-memory-list && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge refs/heads/design/dev-loop_v0.3.2 (solve the conflict and commit in the task's worktree; the next run brings it level and launches backlog-item.review@task:task-109-text-filter-on-the-memory-list)`

<!-- key:lock-trunk-2026-12-15T19:11:34.361Z -->
### N-114 · 2026-12-16 · trunk:runner

- **Status:** closed 2026-12-16T08:51:48Z — the lock is gone: this run holds the line's lock
- **Kind:** lock
- **Opened:** 2026-12-16T08:50:56Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** stale lock (pid 3604487, since 2026-12-15T19:11:34.361Z)
- **Unblock:** `check that no runner runs (pgrep -af scripts/runner/run.mjs), then rm <trunk checkout>/.git/wingfoil-runner.lock`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox -->
### N-112 · 2026-12-15 · trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox

- **Status:** closed 2026-12-15T15:45:05Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-15T14:53:38Z
- **Line:** trunk
- **Element:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox
- **Reason:** backlog-item.approve@task:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox waits for the approver
- **Ready:** yes
- **Head:** 74f837c8
- **Evidence:** run task-108-traceability-rows-of-one-height-and-the-bugs-checkbox/review/4 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-112 --reason 'Approved backlog-item.approve@task:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox at 74f837c8: run task-108-traceability-rows-of-one-height-and-the-bugs-checkbox/review/4 completed'`

<!-- key:halt-trunk-rejected-task-108-traceability-rows-of-one-height-and-the-bugs-checkbox -->
### N-111 · 2026-12-15 · trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox

- **Status:** closed 2026-12-15T14:37:05Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-15T14:17:21Z
- **Line:** trunk
- **Element:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox
- **Reason:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox rejected 2 times in review: rule it first (npx wingfoil memory history task-108-traceability-rows-of-one-height-and-the-bugs-checkbox)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:uncommitted-trunk-task-108-traceability-rows-of-one-height-and-the-bugs-checkbox/review/1 -->
### N-110 · 2026-12-15 · trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox

- **Status:** closed 2026-12-15T13:53:45Z — nothing is left uncommitted
- **Kind:** uncommitted
- **Opened:** 2026-12-15T13:20:08Z
- **Line:** trunk
- **Element:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox
- **Reason:** backlog-item.review@task:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox left uncommitted files (it answered error): checkout:docs/04_memory/v0.3.2/task-108-traceability-rows-of-one-height-and-the-bugs-checkbox.md
- **Unblock:** `look at the file (cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk checkout> && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never status --short); commit what belongs to task:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox (a Memory body edit included) or discard it, then run the line again: the step runs again and this notice closes when nothing is left uncommitted`

<!-- key:halt-trunk-errors -->
### N-109 · 2026-12-15 · trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox

- **Status:** closed 2026-12-15T12:17:55Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-15T11:23:26Z
- **Line:** trunk
- **Element:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox
- **Reason:** 3 errors in a row, the last: phase-merged: reject: the head lacks the phase branch design/dev-loop v0.3.2: git diff --name-only HEAD...design/dev-loop v0.3.2 lists CHANGELOG.md, docs/00 reference/ux-reference.md, docs/04 memory/v0.3.2/task-107-home-page-with-one-card-per-project.md, docs/04 memory/v0.3.2/task-109-text-filter-on-the-memory-l…; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-107-home-page-with-one-card-per-project -->
### N-108 · 2026-12-15 · trunk:task-107-home-page-with-one-card-per-project

- **Status:** closed 2026-12-15T09:56:22Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-15T09:03:47Z
- **Line:** trunk
- **Element:** trunk:task-107-home-page-with-one-card-per-project
- **Reason:** backlog-item.approve@task:task-107-home-page-with-one-card-per-project waits for the approver
- **Ready:** yes
- **Head:** 212d84da
- **Evidence:** run task-107-home-page-with-one-card-per-project/review/7 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-108 --reason 'Approved backlog-item.approve@task:task-107-home-page-with-one-card-per-project at 212d84da: run task-107-home-page-with-one-card-per-project/review/7 completed'`

<!-- key:decision-trunk-task-108-traceability-rows-of-one-height-and-the-bugs-checkbox/design/1 -->
### N-107 · 2026-12-14 · trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox

- **Status:** closed 2026-12-14T19:02:17Z — approved by the approver: Approved D108-7: R-01.10's Given gains the line that adds related: task-002-memory-list to task-001-cli-adapter (as R-01.7 adds related), so task-002 has its own reference row where its long title is cut; chips keep their short-id label (ux-reference 4.8). Red applies the text to traceability.feature, backlog.json and by-release/v0.3.json.
- **Kind:** decision
- **Opened:** 2026-12-14T17:18:48Z
- **Line:** trunk
- **Element:** trunk:task-108-traceability-rows-of-one-height-and-the-bugs-checkbox
- **Reason:** decision (run task-108-traceability-rows-of-one-height-and-the-bugs-checkbox/design/1): Approve D108-7: R-01.10's Given gains "And `related: task-002-memory-list` is added to "task-001-cli-adapter" and committed outside the UI", so the long title is cut in `task-002`'s own reference row and chips keep their short-id label (reject = every chip shows "short id title", cut on one line, and the scenario stays as written)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-107 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-errors -->
### N-106 · 2026-12-14 · trunk:task-107-home-page-with-one-card-per-project

- **Status:** closed 2026-12-14T15:51:17Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-14T11:40:14Z
- **Line:** trunk
- **Element:** trunk:task-107-home-page-with-one-card-per-project
- **Reason:** 3 errors in a row, the last: tests-green: reject: red's specs fail on Chromium (exit 1): test/e2e/accessibility.spec.ts, test/e2e/projects.spec.ts; fix the cause first (npx wingfoil agent list)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:lock-trunk-2026-12-14T09:21:39.982Z -->
### N-105 · 2026-12-14 · trunk:runner

- **Status:** closed 2026-12-14T09:35:16Z — the lock is gone: this run holds the line's lock
- **Kind:** lock
- **Opened:** 2026-12-14T09:21:54Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** stale lock (pid 1777718, since 2026-12-14T09:21:39.982Z)
- **Unblock:** `check that no runner runs (pgrep -af scripts/runner/run.mjs), then rm <trunk checkout>/.git/wingfoil-runner.lock`

<!-- key:budget-trunk-2026-W50 -->
### N-104 · 2026-12-12 · trunk:runner

- **Status:** closed 2026-12-14T07:55:55Z — the budget allows the line again
- **Kind:** budget
- **Opened:** 2026-12-12T17:36:42Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** the weekly token budget is spent (45180107 of 45000000 weighted tokens, 2026-W50)
- **Unblock:** `wait for the next week, or raise lines.trunk.weekly_token_budget in config/runner.yaml (governance-evolution, on the trunk)`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-106-wave-1-gate-v0.3.2 -->
### N-103 · 2026-12-12 · trunk:task-106-wave-1-gate-v0.3.2

- **Status:** closed 2026-12-12T17:36:42Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-12T08:34:34Z
- **Line:** trunk
- **Element:** trunk:task-106-wave-1-gate-v0.3.2
- **Reason:** backlog-item.approve@task:task-106-wave-1-gate-v0.3.2 waits for the approver
- **Ready:** yes
- **Head:** 95feec76
- **Evidence:** run task-106-wave-1-gate-v0.3.2/review/4 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-103 --reason 'Approved backlog-item.approve@task:task-106-wave-1-gate-v0.3.2 at 95feec76: run task-106-wave-1-gate-v0.3.2/review/4 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-106-wave-1-gate-v0.3.2/start/3 -->
### N-102 · 2026-12-12 · trunk:task-106-wave-1-gate-v0.3.2

- **Status:** closed 2026-12-12T08:18:22Z — approved by the approver: Approved and done by a session outside the runner. Merge: git merge --no-ff of the tested wave tip 405e4c146afbb9a8cc687985362ad3db21255caa into main at 2bab328b (main equal to origin/main after git fetch origin; the line clone main e5fc713b is an ancestor of the tip). Merge commit db394b31caa24cac08c295cf5d8c0cb81814d319, parents 2bab328b36f71e789b1c043a1fed02217c3c278f and 405e4c146afbb9a8cc687985362ad3db21255caa. git diff 405e4c14 db394b31 is empty: no file differs from the tested tip, no main-only file. Push: git push origin main, 2bab328b..db394b31, with the approver OK. Rehearsal: gh workflow run publish.yml --ref main, run 48946715595 on db394b31, conclusion success: gate success, stage success, promote and release skipped as for every dispatch. Fill the sprint-003 Into main row with these values and submit.
- **Kind:** decision
- **Opened:** 2026-12-12T07:22:09Z
- **Line:** trunk
- **Element:** trunk:task-106-wave-1-gate-v0.3.2
- **Reason:** decision (run task-106-wave-1-gate-v0.3.2/start/3): Do you approve the `--no-ff` merge of the tested wave tip `405e4c14` into `main` (after `git fetch origin main` and a fast-forward of local `main`). If so, please push `main`, run the `publish.yml` rehearsal, and give me the merge SHA and the push and rehearsal results so I can fill the sprint-003 *Into main* row and submit?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-102 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-106-wave-1-gate-v0.3.2 -->
### N-101 · 2026-12-11 · trunk:task-106-wave-1-gate-v0.3.2

- **Status:** closed 2026-12-12T07:21:35Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-11T23:21:04Z
- **Line:** trunk
- **Element:** trunk:task-106-wave-1-gate-v0.3.2
- **Reason:** trunk:task-106-wave-1-gate-v0.3.2 rejected 2 times in review: rule it first (npx wingfoil memory history task-106-wave-1-gate-v0.3.2)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-106-wave-1-gate-v0.3.2/green/1 -->
### N-100 · 2026-12-11 · trunk:task-106-wave-1-gate-v0.3.2

- **Status:** closed 2026-12-11T22:31:28Z — approved by the approver: Approved. Phase branch design/dev-loop_v0.3.2 pushed at 405e4c146afbb9a8cc687985362ad3db21255caa (9fa080a7..405e4c14). AC-1: gates.yml workflow_dispatch scope=wave, run 48784899123 on that SHA, conclusion success: checks, coverage, contract, smoke, publish-smoke success; e2e-wave chromium 1 and 2, firefox 1 and 2, webkit 1 and 2 success; own-specs, repeat and e2e-chromium skipped by the wave scope. Dispatch 48784840192 and push run 48784866531 were cancelled by the workflow concurrency group, not by a failure. AC-3: npm ci then npm audit --omit=dev on the tip: found 0 vulnerabilities; test:smoke green in run 48784899123. AC-4 on the tip: check_tasks.py v0.3.2 OK (21 tasks); check_releases.py OK (5 minor + 2 patch, features 44/44 MVP); check_bdd.py all checks passed (342 scenarios, 111 stories). AC-2: npm run test:timing alone through the machine-free slot on the tip FAILED on three runs, always on task-102 AC-1 shape distributed-star (bound 200 ms, longest main-thread task Documentation / element page / side panel). Run 1 (13:05, load 6.36/15.36/16.45 at start, other projects runner loops active): 4 failed, 31 passed; 293 / 300 / 646 ms; TT-PERF-02 G-10.1 also failed on page.goto net::ERR_NETWORK_CHANGED, an environment error. Run 2 (18:39, load 4.76/3.18/2.79 at start, 12.33/16.89/13.66 at end, one loop of another project active): 3 failed, 32 passed; 498 / 368 / 342 ms; TT-PERF-02 passed. Run 3 (22:55, load 2.87/2.44/1.88 at start, 5.40/5.43/4.40 at end from the suite itself, nothing else running): 3 failed, 32 passed; 259 / 242 / 215 ms. A targeted strict run of render-responsive.spec.ts alone, 3 repeats at load 2 to 3: distributed-star 105 to 154 ms, all under the bound; distributed-underscore 92 to 229 ms, once over (element page 229 ms). Ruling: the strict 200 ms bound of task-102 AC-1 has no margin under test:timing; distributed-star passes alone and fails in the full suite. Record it as a deviation of Wave 1 in the sprint-003 wave record and open a bug for it (task-102 AC-1, the distributed shapes, the values above); open a bug for the intermittent net::ERR_NETWORK_CHANGED of TT-PERF-02 G-10.1 (run 1 only). bug-058 stays resolved, not closed, until the distributed-shape bug is resolved. The gate continues with AC-5 to AC-7.
- **Kind:** decision
- **Opened:** 2026-12-11T12:04:36Z
- **Line:** trunk
- **Element:** trunk:task-106-wave-1-gate-v0.3.2
- **Reason:** decision (run task-106-wave-1-gate-v0.3.2/green/1): Do you approve pushing `design/dev-loop_v0.3.2` and dispatching `gh workflow run gates.yml --ref design/dev-loop_v0.3.2 -f scope=wave` on its tip, and running on that same SHA through the machine-free slot, after `npm ci`, `npm run test:timing` alone, `npm audit --omit=dev` and the three Python checks (`check_tasks.py v0.3.2`, `check_releases.py`, `check_bdd.py`)? If so, please name in the ruling the SHA, the run id with each job's result, the timing result and load, the audit count and the tools' output (task-106 AC-1 to AC-4).
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-100 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart -->
### N-099 · 2026-12-11 · trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart

- **Status:** closed 2026-12-11T11:35:47Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-11T10:49:38Z
- **Line:** trunk
- **Element:** trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart
- **Reason:** backlog-item.approve@task:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart waits for the approver
- **Ready:** yes
- **Head:** da28f580
- **Evidence:** run task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-099 --reason 'Approved backlog-item.approve@task:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart at da28f580: run task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/review/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-105-projects-summary-for-the-home-page-in-the-api -->
### N-097 · 2026-12-11 · trunk:task-105-projects-summary-for-the-home-page-in-the-api

- **Status:** closed 2026-12-11T09:22:51Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-11T07:09:57Z
- **Line:** trunk
- **Element:** trunk:task-105-projects-summary-for-the-home-page-in-the-api
- **Reason:** backlog-item.approve@task:task-105-projects-summary-for-the-home-page-in-the-api waits for the approver
- **Ready:** yes
- **Head:** 3e33705a
- **Evidence:** run task-105-projects-summary-for-the-home-page-in-the-api/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-097 --reason 'Approved backlog-item.approve@task:task-105-projects-summary-for-the-home-page-in-the-api at 3e33705a: run task-105-projects-summary-for-the-home-page-in-the-api/review/1 completed'`

<!-- key:decision-trunk-task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/design/2 -->
### N-098 · 2026-12-11 · trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart

- **Status:** closed 2026-12-11T08:19:14Z — approved by the approver: Approved: ruling (b) is applied by the approver's amend of task-117 (AC-1 a read bound with logging and memo eviction, AC-2 settling by that bound, AC-4 the follow-up bug); design continues on the amended criteria.
- **Kind:** decision
- **Opened:** 2026-12-11T07:29:43Z
- **Line:** trunk
- **Element:** trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart
- **Reason:** decision (run task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/design/2): Do you approve applying ruling (b) by running `memory amend` on task-117 to re-scope AC-1 to a read bound — a read pending longer than its bound is logged with its memo name, kind and state key, and dropped from the memo so the next request reads again — with AC-2's "every read settles" holding by that bound, and the cause moved to a follow-up bug?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-098 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/design/1 -->
### N-096 · 2026-12-10 · trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart

- **Status:** closed 2026-12-11T06:39:40Z — approved by the approver: Ruling (a): one more design session with an HTTP-level reproduction (an approve on the kanban fixture with the real watcher and auto-fetch on, the header, element and /progress reads racing it, repeated for minutes), AC-1 unchanged. If that session does not reproduce the hang either, stop again and the ruling is (b): re-scope AC-1 to a read bound with logging and memo eviction, the cause to a follow-up bug.
- **Kind:** decision
- **Opened:** 2026-12-10T20:44:32Z
- **Line:** trunk
- **Element:** trunk:task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart
- **Reason:** decision (run task-117-a-project-s-reads-answer-after-a-write-without-a-console-restart/design/1): Do you approve option (a), another design session with an HTTP-level reproduction (approve + real watcher + auto-fetch racing the reads), keeping AC-1 unchanged, or do you rule for (b) re-scoping AC-1 to logging plus a read time limit (or (c) deferring the task to v0.3.3)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-096 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-105-projects-summary-for-the-home-page-in-the-api/refactor/3 -->
### N-095 · 2026-12-10 · trunk:task-105-projects-summary-for-the-home-page-in-the-api

- **Status:** closed 2026-12-11T06:00:08Z — red-tests-untouched flags test/server/http/text-sweep.test.ts only for task-104's 5f41dfa1, merged from the phase branch as dl-038 requires; the approver orders a red amendment so red's head records the merged state
- **Kind:** blocked
- **Opened:** 2026-12-10T20:40:30Z
- **Line:** trunk
- **Element:** trunk:task-105-projects-summary-for-the-home-page-in-the-api
- **Reason:** blocked (run task-105-projects-summary-for-the-home-page-in-the-api/refactor/3): red-tests-untouched flags test/server/http/text-sweep.test.ts, but its only change since 41af5b3a is task-104's 5f41dfa1, brought in by the phase-branch merge that phase-merged requires; the two checks cannot both pass without the runner ignoring changes merged from the phase branch, or the approver waiving the check.
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-095 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-104-traceability-percentages-with-and-without-bugs-in-the-api -->
### N-094 · 2026-12-10 · trunk:task-104-traceability-percentages-with-and-without-bugs-in-the-api

- **Status:** closed 2026-12-10T19:52:57Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-10T17:29:54Z
- **Line:** trunk
- **Element:** trunk:task-104-traceability-percentages-with-and-without-bugs-in-the-api
- **Reason:** backlog-item.approve@task:task-104-traceability-percentages-with-and-without-bugs-in-the-api waits for the approver
- **Ready:** yes
- **Head:** ca97bbab
- **Evidence:** run task-104-traceability-percentages-with-and-without-bugs-in-the-api/review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-094 --reason 'Approved backlog-item.approve@task:task-104-traceability-percentages-with-and-without-bugs-in-the-api at ca97bbab: run task-104-traceability-percentages-with-and-without-bugs-in-the-api/review/1 completed'`

<!-- key:blocked-trunk-task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed/done/1 -->
### N-093 · 2026-12-10 · trunk:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed

- **Status:** closed 2026-12-10T18:10:20Z — Integrate with git merge --no-ff of the task branch into design/dev-loop_v0.3.2, as runner.yaml sets (merge: no-ff), without rebasing: a rebase drops the task's merge commit 86899aa5 and replays the CHANGELOG conflict it resolved; the --no-ff merge of the current phase branch and the task branch is clean (checked at 86899aa5 on the line's phase head)
- **Kind:** blocked
- **Opened:** 2026-12-10T17:02:13Z
- **Line:** trunk
- **Element:** trunk:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed
- **Reason:** blocked (run task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed/done/1): rebase of task/task-103-… onto design/dev-loop_v0.3.2 conflicts in CHANGELOG.md at a2ab28a9: the rebase drops merge commit 86899aa5, which held the already-resolved [0.3.2] conflict; the integration needs a --no-ff merge of the task branch or a conflict resolution the step's instructions do not allow
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-093 --how "<what solved it>"`

<!-- key:blocked-trunk-task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/done/1 -->
### N-092 · 2026-12-10 · trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive

- **Status:** closed 2026-12-10T18:10:16Z — Phase branch merged into task-102 with --no-ff (6648ed33): CHANGELOG bug-058 entry under [0.3.2] - unreleased › Fixed, user guide 0.62 after task-101's 0.60-0.61; typecheck, lint, format:check, docs:api and 51 targeted test files (764 tests) pass; gates.yml run 48602977590 on 6648ed33 green. Integrate with git merge --no-ff of the task branch into design/dev-loop_v0.3.2, as runner.yaml sets (merge: no-ff), without rebasing: a rebase drops 6648ed33 and replays the conflicts it resolved
- **Kind:** blocked
- **Opened:** 2026-12-10T17:01:43Z
- **Line:** trunk
- **Element:** trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive
- **Reason:** blocked (run task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/done/1): rebase of task/task-102-… onto design/dev-loop_v0.3.2 conflicts at 66ab29dd in CHANGELOG.md (the bug-058 entry vs the [0.3.2] section of task-100/101) and docs/user-guide.md (version 0.60 vs 0.61); aborted per the step's instructions, task left approved, trunk clean on design/dev-loop_v0.3.2
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-092 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive -->
### N-089 · 2026-12-10 · trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive

- **Status:** closed 2026-12-10T16:49:40Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-10T11:26:57Z
- **Line:** trunk
- **Element:** trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive
- **Reason:** backlog-item.approve@task:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive waits for the approver
- **Ready:** yes
- **Head:** 9cd9cbc8
- **Evidence:** run task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-089 --reason 'Approved backlog-item.approve@task:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive at 9cd9cbc8: run task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/review/2 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed -->
### N-091 · 2026-12-10 · trunk:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed

- **Status:** closed 2026-12-10T16:49:40Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-10T14:39:30Z
- **Line:** trunk
- **Element:** trunk:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed
- **Reason:** backlog-item.approve@task:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed waits for the approver
- **Ready:** yes
- **Head:** 867c9cf8
- **Evidence:** run task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-091 --reason 'Approved backlog-item.approve@task:task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed at 867c9cf8: run task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed/review/2 completed'`

<!-- key:blocked-trunk-task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/done/1 -->
### N-090 · 2026-12-10 · trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity

- **Status:** closed 2026-12-10T16:48:59Z — Phase branch merged into task-101 with --no-ff (d2aaceda); the CHANGELOG conflict resolved by moving the bug-057 entry under [0.3.2] - unreleased › Fixed; typecheck, lint, format:check and 13 targeted test files (315 tests) pass locally; gates.yml run 48578313257 on d2aaceda green
- **Kind:** blocked
- **Opened:** 2026-12-10T14:23:23Z
- **Line:** trunk
- **Element:** trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity
- **Reason:** blocked (run task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/done/1): rebase of task/task-101 onto design/dev-loop_v0.3.2 conflicts in CHANGELOG.md (commit 4831f67b vs task-100's new [0.3.2] section); needs the phase branch merged into the task branch with the bug-057 entry moved under [0.3.2] › Fixed, gates re-run and the reviewer's re-check before done
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-090 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only -->
### N-085 · 2026-12-10 · trunk:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only

- **Status:** closed 2026-12-10T14:09:36Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-10T07:55:41Z
- **Line:** trunk
- **Element:** trunk:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only
- **Reason:** backlog-item.approve@task:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only waits for the approver
- **Ready:** yes
- **Head:** 487700b3
- **Evidence:** run task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-085 --reason 'Approved backlog-item.approve@task:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only at 487700b3: run task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only/review/3 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity -->
### N-088 · 2026-12-10 · trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity

- **Status:** closed 2026-12-10T14:09:36Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-10T09:28:23Z
- **Line:** trunk
- **Element:** trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity
- **Reason:** backlog-item.approve@task:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity waits for the approver
- **Ready:** yes
- **Head:** 18c57de7
- **Evidence:** run task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-088 --reason 'Approved backlog-item.approve@task:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity at 18c57de7: run task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/review/2 completed'`

<!-- key:decision-trunk-task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/design/1 -->
### N-087 · 2026-12-10 · trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive

- **Status:** closed 2026-12-10T08:16:35Z — approved by the approver: Approved option (a): the parse in a module Worker with a 3 s time limit; a rendered-element limit (proposed 5 000, the value fixed by green's measurement, the repository's own documents still rendered), reasons time and elements shown as Source with the notice; DOMPurify stays on the main thread; AC-1 bound no main-thread task over 200 ms; CSP unchanged; one task of about 1.5 active days.
- **Kind:** decision
- **Opened:** 2026-12-10T08:08:49Z
- **Line:** trunk
- **Element:** trunk:task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive
- **Reason:** decision (run task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive/design/1): Approve task-102's design as recorded in its Execution Notes: the parse in a module Worker with a 3 s time limit, a new limit on rendered elements (proposed 5 000, value fixed by green's measurement; reasons `time` and `elements` shown as *Source* with their notice), the AC-1 bound of no main-thread task over 200 ms, the CSP unchanged, kept as one task of about 1.5 active days (option a)? Reject to take option (b), which splits off the element limit and amends AC-1, or to rule otherwise on the element limit.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-087 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/design/1 -->
### N-086 · 2026-12-10 · trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity

- **Status:** closed 2026-12-10T08:16:23Z — approved by the approver: Approved: AC-1 reads as the header route that opens the project. The spec-004 erratum as designed: GET /api/p/:pid answers 200 with no-identity, readOnly not-in-team and repository-unavailable, repository null, X-Repo-State unavailable; the other project read routes keep 500 internal, shown per view (US-S-27); warm failure drops the cached state and publishes repo state unavailable. A 200 on every route (snapshot redesign) is out of this task.
- **Kind:** decision
- **Opened:** 2026-12-10T08:03:33Z
- **Line:** trunk
- **Element:** trunk:task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity
- **Reason:** decision (run task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity/design/1): Do you approve the spec-004 erratum in the task's design — the header alone answers 200 on a repository git cannot read (no identity, read-only reasons `not-in-team` and `repository-unavailable`, `repository: null`, `X-Repo-State: unavailable`, a `repo` event with state `unavailable` on a warm failure) while the other project read routes keep 500 `internal` — as the meaning of AC-1? Reject if every project route must answer 200, which needs a snapshot redesign beyond this task and new planning.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-086 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only -->
### N-084 · 2026-12-09 · trunk:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only

- **Status:** closed 2026-12-10T07:31:13Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-09T20:37:32Z
- **Line:** trunk
- **Element:** trunk:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only
- **Reason:** trunk:task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only rejected 2 times in review: rule it first (npx wingfoil memory history task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features -->
### N-083 · 2026-12-09 · trunk:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features

- **Status:** closed 2026-12-09T19:19:30Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-09T19:18:22Z
- **Line:** trunk
- **Element:** trunk:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features
- **Reason:** backlog-item.approve@task:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features waits for the approver
- **Ready:** yes
- **Head:** f0189edf
- **Evidence:** run task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features/review/3 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a governance task on the repository's own tools and documents: no red-first criterion of the product: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-083 --reason 'Approved backlog-item.approve@task:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features at f0189edf: run task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features/review/3 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a governance task on the repository'\''s own tools and documents: no red-first criterion of the product: no red-first criterion, red is skipped'`

<!-- key:halt-trunk-rejected-task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features -->
### N-082 · 2026-12-09 · trunk:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features

- **Status:** closed 2026-12-09T19:12:51Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-09T18:24:11Z
- **Line:** trunk
- **Element:** trunk:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features
- **Reason:** trunk:task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features rejected 2 times in review: rule it first (npx wingfoil memory history task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-098-phase-branch-v0.3.2 -->
### N-081 · 2026-12-09 · trunk:task-098-phase-branch-v0.3.2

- **Status:** closed 2026-12-09T17:40:32Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-09T14:23:47Z
- **Line:** trunk
- **Element:** trunk:task-098-phase-branch-v0.3.2
- **Reason:** backlog-item.approve@task:task-098-phase-branch-v0.3.2 waits for the approver
- **Ready:** yes
- **Head:** c6db2cf2
- **Evidence:** run task-098-phase-branch-v0.3.2/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — the phase-branch task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-081 --reason 'Approved backlog-item.approve@task:task-098-phase-branch-v0.3.2 at c6db2cf2: run task-098-phase-branch-v0.3.2/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — the phase-branch task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-098-phase-branch-v0.3.2/green/1 -->
### N-080 · 2026-12-09 · trunk:task-098-phase-branch-v0.3.2

- **Status:** closed 2026-12-09T13:29:59Z — approved by the approver: Approved. gates.yml run 48305775506 (push on design/dev-loop_v0.3.2, head 819c14163292cb45e14fd7dfb04e8581b3874c26) success: checks, coverage, contract, e2e-chromium (1) and (2), own-specs firefox and webkit, smoke, publish-smoke; e2e-wave and repeat skipped (task scope). Line trunk switched to design/dev-loop_v0.3.2: lines.trunk.branch committed on main in e5fc713b and pushed, the runner home fast-forwarded to it; the phase branch on origin at feca3db7 (main merged in ad33dae8, the line's green merged in feca3db7).
- **Kind:** decision
- **Opened:** 2026-12-09T13:23:26Z
- **Line:** trunk
- **Element:** trunk:task-098-phase-branch-v0.3.2
- **Reason:** decision (run task-098-phase-branch-v0.3.2/green/1): Is the `gates.yml` run on origin/design/dev-loop_v0.3.2 at 819c1416 green? Please give its run id and each job's result for AC-3, then switch the runner's line `trunk` to the phase branch for AC-4 (wingfoil-cli rule 13).
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-080 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning -->
### N-079 · 2026-12-08 · trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning

- **Status:** closed 2026-12-08T19:29:58Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-08T17:08:27Z
- **Line:** trunk
- **Element:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning
- **Reason:** backlog-item.approve@task:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning waits for the approver
- **Ready:** yes
- **Head:** 1708003e
- **Evidence:** run task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/review/4 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a governance task on the lockfile and the repository's own tools: no red-first criterion of the product; the failing governance tests of bug-061 are its red: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-079 --reason 'Approved backlog-item.approve@task:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning at 1708003e: run task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/review/4 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a governance task on the lockfile and the repository'\''s own tools: no red-first criterion of the product; the failing governance tests of bug-061 are its red: no red-first criterion, red is skipped'`

<!-- key:halt-trunk-rejected-task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning -->
### N-078 · 2026-12-08 · trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning

- **Status:** closed 2026-12-08T17:00:49Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-08T16:07:19Z
- **Line:** trunk
- **Element:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning
- **Reason:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning rejected 2 times in review: rule it first (npx wingfoil memory history task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/review/2 -->
### N-077 · 2026-12-08 · trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning

- **Status:** closed 2026-12-08T15:43:28Z — approved by the approver: Approved: the ancestry exception of N-076 applies to this review; rerun the review and judge the ancestry by it (incoming paths limited to the task's element, its docs/runs/ record and docs/notices.md).
- **Kind:** decision
- **Opened:** 2026-12-08T15:42:12Z
- **Line:** trunk
- **Element:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning
- **Reason:** decision (run task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/review/2): For trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning, do you approve N-076’s ancestry exception when incoming changes contain only its element, its run record and docs/notices.md?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-077 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/start/2 -->
### N-076 · 2026-12-08 · trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning

- **Status:** closed 2026-12-08T15:43:09Z — approved by the approver: Approved for this task only: the head counts as containing the phase branch when git diff --name-only HEAD...main lists nothing but the task's own element file, its docs/runs/ record and docs/notices.md; any other path still rejects. Reason: the runner commits the step's finalize (an empty commit) and its run record on main after each step ends, so the strict git merge-base --is-ancestor main HEAD of definition-of-done 1.12 review fails at every review. The lasting rule goes to a governance-evolution.
- **Kind:** decision
- **Opened:** 2026-12-08T15:37:23Z
- **Line:** trunk
- **Element:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning
- **Reason:** decision (run task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/start/2): For the review of trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning, do you rule that its head contains the phase branch (definition-of-done 1.12 review, dl-035 Decision 2) when `git diff --name-only HEAD...main` lists nothing but the task's own element file, its docs/runs/ record and docs/notices.md, any other path still being a rejection?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-076 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/green/1 -->
### N-075 · 2026-12-08 · trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning

- **Status:** closed 2026-12-08T14:16:49Z — approved by the approver: Run outside the runner on the task branch: 54bd4a35 (npm update minimatch cross-spawn: minimatch 11.0.9 -> 11.0.11, cross-spawn 7.0.6 -> 7.1.2, only these two lockfile entries; npm ci ok; npm audit --omit=dev 0 vulnerabilities; npm audit 18 moderate, the accepted dev-only findings of docs/publishing.md, the critical one gone) and 99eda5b0 (build_backlog.py: by-release/v0.3.2.json added; check_backlog, check_bdd, check_releases, check_tasks v0.3.2 (18 tasks) and check_tasks v0.3.1 (15 tasks) all OK; npm test -- test/governance test/docs/public-text.test.ts 127 passed). Finish green: the CHANGELOG Security line, the record in sprint-planning-rel-v0.3.2-plan, npm test (AC-7) and the merge of main into the task branch.
- **Kind:** decision
- **Opened:** 2026-12-08T14:10:23Z
- **Line:** trunk
- **Element:** trunk:task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning
- **Reason:** decision (run task-116-lockfile-at-the-fixed-versions-npm-audit-names-and-backlog-tools-that-read-the-v0.3.2-planning/green/1): Will you (or a session outside the runner) run the lockfile update, audit and backlog commands listed under "green" in the task's Execution Notes in <worktree>, commit package-lock.json and docs/03_backlog/04_backlog/, and give their outputs in the ruling, so that green can then finish?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-075 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-sprint-003/sprint-planning/3 -->
### N-074 · 2026-12-05 · trunk:sprint-003

- **Status:** closed 2026-12-05T15:28:26Z — approved by the approver: Final OK on the v0.3.2 planning in sprint-planning-rel-v0.3.2-plan (Session 3: step 7 done, independent review PASS), including the corrected bug-054 criterion of 113d3d27 (the repeat input runs the engine it is given, M-02.2 20 times on Firefox). Submit sprint-003 and close the plan; task-098 and the other v0.3.2 tasks stay held until patch-v0.3.1 is released (N-072).
- **Kind:** decision
- **Opened:** 2026-12-05T14:43:00Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** decision (run sprint-003/sprint-planning/3): Do you give the final OK on the v0.3.2 planning in `sprint-planning-rel-v0.3.2-plan` (Session 3: step 7 done, independent review PASS), so the next launch runs `memory submit sprint-003` (`planned → active`) and closes the plan, with task-098 waiting until `patch-v0.3.1` is released?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-074 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-sprint-003/sprint-planning/2 -->
### N-073 · 2026-12-05 · trunk:sprint-003

- **Status:** closed 2026-12-05T14:35:30Z — bug-058 amended to 128 KiB and 2 000 lines; task-098 to task-115 approved to backlog; bug-054, bug-057, bug-058 and bug-059 approved to planned
- **Kind:** blocked
- **Opened:** 2026-12-05T13:48:03Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** blocked (run sprint-003/sprint-planning/2): waiting for the approval of bug-058-a-markdown-body-within-the-render-budget-can-still-block-the-page-for-seconds (memory amend: budget 128 KiB and 2 000 lines, dl-036 Actions), of task-098-phase-branch-v0.3.2, task-099-backlog-and-requirement-tools-read-v0.3.2-and-the-product-documents-take-its-features, task-100-memory-list-scenario-m-02.2-made-deterministic-on-firefox-and-the-repeat-input-on-chromium-only, task-101-an-unreadable-repository-configuration-opens-the-project-read-only-with-no-identity, task-102-markdown-bodies-within-the-corrected-render-budget-keep-the-page-responsive, task-103-a-click-on-a-linked-element-chip-tooltip-leaves-the-reference-row-closed, task-104-traceability-percentages-with-and-without-bugs-in-the-api, task-105-projects-summary-for-the-home-page-in-the-api, task-106-wave-1-gate-v0.3.2, task-107-home-page-with-one-card-per-project, task-108-traceability-rows-of-one-height-and-the-bugs-checkbox, task-109-text-filter-on-the-memory-list, task-110-count-badge-on-the-today-sidebar-entry, task-111-ui-categories-and-the-missing-reference-warning-in-the-element-panel, task-112-frontmatter-fields-box-before-the-rendered-element-document, task-113-icons-beside-the-dna-card-titles, task-114-built-in-and-custom-badges-and-the-overridden-directive-on-directives, task-115-wave-2-gate-v0.3.2 (pending → backlog) and of bug-054-scenario-m-02.2-of-the-memory-list-spec-fails-intermittently-on-firefox, bug-057-a-repository-configuration-git-cannot-read-answers-500-on-the-project-pages, bug-058-a-markdown-body-within-the-render-budget-can-still-block-the-page-for-seconds, bug-059-a-click-on-a-linked-element-chip-s-tooltip-opens-the-reference-row-detail (triaged → planned)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-073 --how "<what solved it>"`

<!-- key:decision-trunk-sprint-003/sprint-planning/1 -->
### N-072 · 2026-12-05 · trunk:sprint-003

- **Status:** closed 2026-12-05T13:30:37Z — approved by the approver: Scope of patch-v0.3.2 approved as proposed in sprint-planning-rel-v0.3.2-plan Session 1 step 2: items 1-13 including item 9 (Directives badge, dl-021 Decision 4), TypeScript 7 and js-yaml 5 moved to v0.3.3, budget 15 active days, the exit criteria as listed, patch-v0.3.2 added with sprint: sprint-003. One change: patch-v0.3.1 is released before the development of v0.3.2 starts. At build-backlog rewrite the sprint of patch-v0.3.1 to sprint-003 (the release carried from sprint-002), and commit the v0.3.2 tasks to backlog with sprint "n/a — held until patch-v0.3.1 is released"; they are rewritten to sprint-003 after that release. Record this in the plan.
- **Kind:** decision
- **Opened:** 2026-12-05T13:23:12Z
- **Line:** trunk
- **Element:** trunk:sprint-003
- **Reason:** decision (run sprint-003/sprint-planning/1): Do you approve the v0.3.2 scope in `sprint-planning-rel-v0.3.2-plan` Session 1, step 2? It covers items 1–13 (including the Directives badge the Sprint Goal leaves out), TypeScript 7 and js-yaml 5 moved to v0.3.3, a budget of 15 active days, the exit criteria as listed, and `patch-v0.3.2` added with `sprint: sprint-003`.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-072 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-001 -->
### N-069 · 2026-12-04 · trunk:sprint-001

- **Status:** closed 2026-12-05T11:04:32Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-04T17:01:44Z
- **Line:** trunk
- **Element:** trunk:sprint-001
- **Reason:** retrospective.approve@sprint:sprint-001 waits for the approver
- **Ready:** yes
- **Head:** dbc92b2f
- **Evidence:** run sprint-001/next-sprint/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-069 --reason 'Approved retrospective.approve@sprint:sprint-001 at dbc92b2f: run sprint-001/next-sprint/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-002 -->
### N-071 · 2026-12-05 · trunk:sprint-002

- **Status:** closed 2026-12-05T11:04:32Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-05T11:03:24Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** retrospective.approve@sprint:sprint-002 waits for the approver
- **Ready:** yes
- **Head:** b3083235
- **Evidence:** run sprint-002/capture/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-071 --reason 'Approved retrospective.approve@sprint:sprint-002 at b3083235: run sprint-002/capture/2 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.approve@sprint:sprint-002 -->
### N-070 · 2026-12-04 · trunk:sprint-002

- **Status:** closed 2026-12-04T17:07:41Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-04T17:01:44Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** retrospective.approve@sprint:sprint-002 waits for the approver
- **Ready:** yes
- **Head:** 8d83d477
- **Evidence:** run sprint-002/capture/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-070 --reason 'Approved retrospective.approve@sprint:sprint-002 at 8d83d477: run sprint-002/capture/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-retrospective.additional-points@sprint:sprint-002 -->
### N-068 · 2026-12-04 · trunk:sprint-002

- **Status:** closed 2026-12-04T16:54:12Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-04T11:52:53Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** retrospective.additional-points@sprint:sprint-002 waits for the approver
- **Ready:** yes
- **Head:** 162eeeca
- **Evidence:** run sprint-002/sprint-review/1 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-068 --reason 'Approved retrospective.additional-points@sprint:sprint-002 at 162eeeca: run sprint-002/sprint-review/1 completed'`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-097-wave-3-gate-v0.3.1 -->
### N-067 · 2026-12-03 · trunk:task-097-wave-3-gate-v0.3.1

- **Status:** closed 2026-12-03T15:21:29Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-03T15:19:36Z
- **Line:** trunk
- **Element:** trunk:task-097-wave-3-gate-v0.3.1
- **Reason:** backlog-item.approve@task:task-097-wave-3-gate-v0.3.1 waits for the approver
- **Ready:** yes
- **Head:** fb1d33b6
- **Evidence:** run task-097-wave-3-gate-v0.3.1/review/1 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-067 --reason 'Approved backlog-item.approve@task:task-097-wave-3-gate-v0.3.1 at fb1d33b6: run task-097-wave-3-gate-v0.3.1/review/1 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-097-wave-3-gate-v0.3.1/green/2 -->
### N-066 · 2026-12-03 · trunk:task-097-wave-3-gate-v0.3.1

- **Status:** closed 2026-12-03T14:49:13Z — approved by the approver: Approved. main pushed at e7069598c82882f5e3e2ddf71a3f6611809963e7 (the --no-ff merge of d2544e13 onto 0d7dd7c7, a fast-forward of origin/main). publish.yml dispatched on main: run 47126065936 (workflow_dispatch, head e7069598) success: gate success, stage success, promote and release skipped (a dispatch never runs them; no npm stage, no GitHub Release). I take the line's move: after task-097 is done I make the last merge of design/dev-loop_v0.3.1 into main, checked to change nothing under server/, web/, contracts/, test/, scripts/ and package*, and move the runner's line back to main before pre-release-checks (AC-7).
- **Kind:** decision
- **Opened:** 2026-12-03T14:21:46Z
- **Line:** trunk
- **Element:** trunk:task-097-wave-3-gate-v0.3.1
- **Reason:** decision (run task-097-wave-3-gate-v0.3.1/green/2): Do you approve pushing `main` at e7069598c82882f5e3e2ddf71a3f6611809963e7 (the --no-ff merge of d2544e13) and dispatching `publish.yml` on `main` for trunk:task-097-wave-3-gate-v0.3.1, and will you run them and, after this task is done, make the last merge of the phase branch into `main` and move the runner's line back to `main` before pre-release-checks (AC-7), naming in the ruling the pushed SHA, the publish.yml run id and job results, and that you take the line's move?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-066 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-097-wave-3-gate-v0.3.1/green/1 -->
### N-065 · 2026-12-03 · trunk:task-097-wave-3-gate-v0.3.1

- **Status:** closed 2026-12-03T14:19:02Z — approved by the approver: Wave 3 gate passed on d2544e13cb458de4f0a8e11e7cb203a1d431fa9b. CI: gates.yml run 47098412753 (workflow_dispatch, scope=wave) success: checks, contract, smoke, publish-smoke success; coverage success (statements 96.83%, lines 98.48%, functions 97.55%, branches 92.14%); e2e-wave chromium 1-2, firefox 1-2, webkit 1-2 success; e2e-chromium, own-specs, repeat skipped by scope. Dispatch 47098303849 and push run 47098323476 on the same SHA were cancelled by the concurrency group and are not evidence. Local, clean clone at the same SHA, Node v24.22.3, npm 11.19.1: npm run test:timing 32 passed (6.8 m) through the machine-free slot, granted 12:10:28 at load 0.97, ended 12:33:52 at load 1.28; npm audit --omit=dev found 0 vulnerabilities (the findings of the full audit are development-only). task-095 AC-3 checked by the approver in Traceability, Whole project, category feature: S1 lists bug-007 (2/2 with minor-v0.1), S2 lists bug-008 and bug-010 (3/3 with minor-v0.1).
- **Kind:** decision
- **Opened:** 2026-12-03T11:09:38Z
- **Line:** trunk
- **Element:** trunk:task-097-wave-3-gate-v0.3.1
- **Reason:** decision (run task-097-wave-3-gate-v0.3.1/green/1): Do you approve the push of design/dev-loop_v0.3.1 and the gates.yml scope=wave dispatch for trunk:task-097-wave-3-gate-v0.3.1, and will you run them with npm audit --omit=dev and test:timing through the machine-free slot on that same SHA, naming in the ruling the SHA, the run id and job results, the timing result with load, the audit output and your task-095 AC-3 inspection?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-065 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids -->
### N-064 · 2026-12-03 · trunk:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids

- **Status:** closed 2026-12-03T10:52:26Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-03T10:30:30Z
- **Line:** trunk
- **Element:** trunk:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids
- **Reason:** backlog-item.approve@task:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids waits for the approver
- **Ready:** yes
- **Head:** b48afa57
- **Evidence:** run task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-064 --reason 'Approved backlog-item.approve@task:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids at b48afa57: run task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids/review/3 completed'`

<!-- key:decision-trunk-task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids/review/2 -->
### N-063 · 2026-12-03 · trunk:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids

- **Status:** closed 2026-12-03T10:25:28Z — approved by the approver: Approved: pushed 546b36d9dbfdf118e1b10b5287a9722e65ca0bcb to task/task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids; gates.yml workflow_dispatch run 47082821232 (scope task, specs test/e2e/traceability.spec.ts test/e2e/today-progress.spec.ts) completed success on head 546b36d9dbfdf118e1b10b5287a9722e65ca0bcb: checks, coverage (statements 96.83%, lines 98.48%, functions 97.55%, branches 92.14%; coverage-totals artifact), contract, smoke, publish-smoke, e2e-chromium shards 1 and 2, own-specs firefox and webkit all success; e2e-wave and repeat skipped for the task scope. Push run 47082819274 was cancelled by the dispatch and is not evidence.
- **Kind:** decision
- **Opened:** 2026-12-03T10:06:37Z
- **Line:** trunk
- **Element:** trunk:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids
- **Reason:** decision (run task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids/review/2): Will you execute the committed push and gates.yml scope=task handoff for trunk:task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids at 546b36d9 and provide the completed run ID, head SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-063 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-090-hoverable-completion-and-chip-tooltips -->
### N-062 · 2026-12-03 · trunk:task-090-hoverable-completion-and-chip-tooltips

- **Status:** closed 2026-12-03T08:40:59Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-03T08:31:15Z
- **Line:** trunk
- **Element:** trunk:task-090-hoverable-completion-and-chip-tooltips
- **Reason:** backlog-item.approve@task:task-090-hoverable-completion-and-chip-tooltips waits for the approver
- **Ready:** yes
- **Head:** eeb93236
- **Evidence:** run task-090-hoverable-completion-and-chip-tooltips/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-062 --reason 'Approved backlog-item.approve@task:task-090-hoverable-completion-and-chip-tooltips at eeb93236: run task-090-hoverable-completion-and-chip-tooltips/review/3 completed'`

<!-- key:decision-trunk-task-090-hoverable-completion-and-chip-tooltips/review/2 -->
### N-061 · 2026-12-03 · trunk:task-090-hoverable-completion-and-chip-tooltips

- **Status:** closed 2026-12-03T08:25:15Z — approved by the approver: Approved: pushed 6861b687787f137daeb0372ff584387e3d89dd1b to task/task-090-hoverable-completion-and-chip-tooltips; gates.yml workflow_dispatch run 47063890286 (scope task, specs test/e2e/traceability.spec.ts test/e2e/today-progress.spec.ts) completed success on head 6861b687787f137daeb0372ff584387e3d89dd1b: checks, coverage (statements 96.83%, lines 98.48%, functions 97.55%, branches 92.14%; coverage-totals artifact), contract, smoke, publish-smoke, e2e-chromium shards 1 and 2, own-specs firefox and webkit all success; e2e-wave and repeat skipped for the task scope. Push run 47063885306 was cancelled by the dispatch and is not evidence.
- **Kind:** decision
- **Opened:** 2026-12-03T00:16:37Z
- **Line:** trunk
- **Element:** trunk:task-090-hoverable-completion-and-chip-tooltips
- **Reason:** decision (run task-090-hoverable-completion-and-chip-tooltips/review/2): Do you approve the recorded push and gates.yml dispatch for trunk:task-090-hoverable-completion-and-chip-tooltips at 6861b687, with traceability.spec.ts and today-progress.spec.ts, and provide the completed run’s ID, head SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-061 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-090-hoverable-completion-and-chip-tooltips/design/1 -->
### N-060 · 2026-12-02 · trunk:task-090-hoverable-completion-and-chip-tooltips

- **Status:** closed 2026-12-02T21:30:36Z — approved by the approver: Approved: AC-1 narrowed as proposed. The completion tooltip was probed as already hoverable on the three engines, so it gets characterization tests and moves onto the shared HoverableTooltip with no behaviour change. Only the chip tooltip gets a red-first web test and e2e. CHANGELOG [0.3.1] and the bug-052 close note say the completion was already hoverable.
- **Kind:** decision
- **Opened:** 2026-12-02T21:15:17Z
- **Line:** trunk
- **Element:** trunk:task-090-hoverable-completion-and-chip-tooltips
- **Reason:** decision (run task-090-hoverable-completion-and-chip-tooltips/design/1): Do you approve narrowing AC-1 so that only the chip tooltip gets a red-first (fails-before-the-fix) test, with the completion tooltip, already hoverable on Chromium, Firefox and WebKit, covered by characterization tests and moved onto the shared tooltip with no behaviour change, and with CHANGELOG [0.3.1] and bug-052 saying so?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-060 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-089-notification-bell-rows-keyed-by-element/done/2 -->
### N-059 · 2026-12-02 · trunk:task-089-notification-bell-rows-keyed-by-element

- **Status:** closed 2026-12-02T20:56:04Z — Machine load dropped from about 29 to about 5; rerun done on the same approved task
- **Kind:** blocked
- **Opened:** 2026-12-02T20:49:59Z
- **Line:** trunk
- **Element:** trunk:task-089-notification-bell-rows-keyed-by-element
- **Reason:** blocked (run task-089-notification-bell-rows-keyed-by-element/done/2): npm test on the integrated head 75980620 failed 1 of 5413 tests (test/server/reads/alias-bound.test.ts, 20 s wall-clock limit, load average about 29; the file passes alone), so nothing was merged and the task stays approved; rerun the step on a less loaded machine
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-059 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-089-notification-bell-rows-keyed-by-element -->
### N-058 · 2026-12-02 · trunk:task-089-notification-bell-rows-keyed-by-element

- **Status:** closed 2026-12-02T19:02:01Z — task-089 already approved by the approver (f83e12a5, memory approve with the gate's reason); the notice was left open
- **Kind:** gate
- **Opened:** 2026-12-02T18:49:22Z
- **Line:** trunk
- **Element:** trunk:task-089-notification-bell-rows-keyed-by-element
- **Reason:** backlog-item.approve@task:task-089-notification-bell-rows-keyed-by-element waits for the approver
- **Ready:** yes
- **Head:** 0903073d
- **Evidence:** run task-089-notification-bell-rows-keyed-by-element/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-058 --reason 'Approved backlog-item.approve@task:task-089-notification-bell-rows-keyed-by-element at 0903073d: run task-089-notification-bell-rows-keyed-by-element/review/3 completed'`

<!-- key:decision-trunk-task-089-notification-bell-rows-keyed-by-element/review/2 -->
### N-057 · 2026-12-02 · trunk:task-089-notification-bell-rows-keyed-by-element

- **Status:** closed 2026-12-02T18:42:58Z — approved by the approver: Pushed and dispatched. gates.yml run 46919258613 (workflow_dispatch, scope=task, specs test/e2e/notification-bell.spec.ts) on head c8914ed8b63a8094965d512f6c540699703d7596: success. Jobs: checks success, coverage success, contract success, smoke success, publish-smoke success, e2e-chromium (1) success, e2e-chromium (2) success, own-specs (firefox) success, own-specs (webkit) success; repeat and e2e-wave skipped by the task scope.
- **Kind:** decision
- **Opened:** 2026-12-02T15:21:45Z
- **Line:** trunk
- **Element:** trunk:task-089-notification-bell-rows-keyed-by-element
- **Reason:** decision (run task-089-notification-bell-rows-keyed-by-element/review/2): Will you execute the committed push and gates.yml scope=task handoff for c8914ed8, then provide the run id, SHA and each job’s result?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-057 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/done/1 -->
### N-056 · 2026-12-02 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-02T14:18:11Z — Task branch replayed linearly onto design/dev-loop_v0.3.1 (rebase -X theirs; old tip kept as refs/archive/task-088-pre-linear = 1192296b); final tree equals the reviewed head 1192296b merged with the line, red's commits unchanged
- **Kind:** blocked
- **Opened:** 2026-12-02T14:09:34Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** blocked (run task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/done/1): rebase of the task branch onto design/dev-loop_v0.3.1 conflicts in CHANGELOG.md (commit 1a1de74d, feat(task-088)); the task branch needs its CHANGELOG entry reconciled with the phase branch
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-056 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes -->
### N-055 · 2026-12-02 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-02T14:09:13Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-02T13:06:34Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** backlog-item.approve@task:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes waits for the approver
- **Ready:** yes
- **Head:** bc9fe5fd
- **Evidence:** run task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/review/15 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-055 --reason 'Approved backlog-item.approve@task:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes at bc9fe5fd: run task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/review/15 completed'`

<!-- key:decision-trunk-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/review/14 -->
### N-054 · 2026-12-02 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-02T13:00:05Z — approved by the approver: Pushed and dispatched. gates.yml run 46883782464 (workflow_dispatch, scope=task, specs documentation, directives, element-page, element-panel) on head 1192296bf28d3003655dc9ee071987dcba6a39f2: success. Jobs: checks success, coverage success, contract success, smoke success, publish-smoke success, e2e-chromium (1) success, e2e-chromium (2) success, own-specs (firefox) success, own-specs (webkit) success; repeat and e2e-wave skipped by the task scope.
- **Kind:** decision
- **Opened:** 2026-12-02T11:19:29Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** decision (run task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/review/14): Will you execute the committed push and gates.yml scope=task handoff for head 1192296bf28d3003655dc9ee071987dcba6a39f2, then provide the run id, SHA and each job’s result?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-054 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/start/7 -->
### N-053 · 2026-12-02 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-02T09:15:08Z — approved by the approver: Keep 64 KiB / 1 000 lines; no red amendment. The measured excess over 0.5 s (up to 763 ms under load 8-12) and the unmatched-emphasis single-line shape (2-3 s, not bounded by any byte or line budget) are accepted residuals of v0.3.1, recorded as a bug for v0.3.2 (parse in a Worker with a timeout); the review does not reject on them. Record the ruling and the residuals in the Execution Notes, CHANGELOG known limitations and the module rationale, then merge the phase branch into the task branch and complete the step.
- **Kind:** decision
- **Opened:** 2026-12-02T08:59:17Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** decision (run task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes/start/7): Rule on the render budget: (a) 32 KiB / 500 lines per N-052's fallback, which needs a red amendment of `render-bound.test.ts` and `render-bound-class.test.ts`; or (b) keep 64 KiB / 1 000 lines. The measurements are in the Execution Notes. The 64 KiB budget crossed 0.5 s under load (up to 763 ms). Also say whether to bound the unmatched-emphasis single-line shape, which takes 1.1–3 s under both budgets.
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-053 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes -->
### N-052 · 2026-12-01 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-02T08:21:01Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-01T19:40:57Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes rejected 2 times in review: rule it first (npx wingfoil memory history task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes -->
### N-051 · 2026-12-01 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-01T15:22:29Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-01T15:20:35Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes rejected 2 times in review: rule it first (npx wingfoil memory history task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes -->
### N-050 · 2026-12-01 · trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes

- **Status:** closed 2026-12-01T14:53:12Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-12-01T14:39:26Z
- **Line:** trunk
- **Element:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes
- **Reason:** trunk:task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes rejected 2 times in review: rule it first (npx wingfoil memory history task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width -->
### N-049 · 2026-12-01 · trunk:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width

- **Status:** closed 2026-12-01T12:53:12Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-01T12:40:35Z
- **Line:** trunk
- **Element:** trunk:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width
- **Reason:** backlog-item.approve@task:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width waits for the approver
- **Ready:** yes
- **Head:** a0ba79a5
- **Evidence:** run task-086-header-user-name-without-sideways-scroll-at-a-narrow-width/review/2 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-049 --reason 'Approved backlog-item.approve@task:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width at a0ba79a5: run task-086-header-user-name-without-sideways-scroll-at-a-narrow-width/review/2 completed'`

<!-- key:decision-trunk-task-086-header-user-name-without-sideways-scroll-at-a-narrow-width/review/1 -->
### N-048 · 2026-12-01 · trunk:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width

- **Status:** closed 2026-12-01T12:35:28Z — approved by the approver: Done: pushed task/task-086-header-user-name-without-sideways-scroll-at-a-narrow-width at 6d6129e874d6031d2a96a6f119b7ee980be4fba3 and dispatched gates.yml scope=task specs=test/e2e/header-narrow.spec.ts: run 46643062759 on 6d6129e874d6031d2a96a6f119b7ee980be4fba3 success — checks, coverage, contract, e2e-chromium (1) and (2), own-specs (firefox) and (webkit), smoke, publish-smoke success; e2e-wave and repeat skipped by the scope. The push-triggered run 46643013950 was cancelled by the concurrency and is not evidence. Record it and continue the review.
- **Kind:** decision
- **Opened:** 2026-12-01T11:41:00Z
- **Line:** trunk
- **Element:** trunk:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width
- **Reason:** decision (run task-086-header-user-name-without-sideways-scroll-at-a-narrow-width/review/1): Will you run the recorded push and gates.yml scope=task dispatch for trunk:task-086-header-user-name-without-sideways-scroll-at-a-narrow-width at 6d6129e874d6031d2a96a6f119b7ee980be4fba3, then record the run id, SHA and each job’s result?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-048 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-096-wave-2-gate-v0.3.1 -->
### N-047 · 2026-12-01 · trunk:task-096-wave-2-gate-v0.3.1

- **Status:** closed 2026-12-01T08:13:54Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-12-01T08:12:51Z
- **Line:** trunk
- **Element:** trunk:task-096-wave-2-gate-v0.3.1
- **Reason:** backlog-item.approve@task:task-096-wave-2-gate-v0.3.1 waits for the approver
- **Ready:** yes
- **Head:** 8702c173
- **Evidence:** run task-096-wave-2-gate-v0.3.1/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-047 --reason 'Approved backlog-item.approve@task:task-096-wave-2-gate-v0.3.1 at 8702c173: run task-096-wave-2-gate-v0.3.1/review/2 completed; red skipped: pre flow-tdd failed — flow-tdd: reject: flow: direct — a wave gate task: no red-first criterion, its checks run in green: no red-first criterion, red is skipped'`

<!-- key:decision-trunk-task-096-wave-2-gate-v0.3.1/review/1 -->
### N-046 · 2026-11-30 · trunk:task-096-wave-2-gate-v0.3.1

- **Status:** closed 2026-12-01T08:09:10Z — approved by the approver: Approved without a new push: task/task-096-wave-2-gate-v0.3.1 has no commits of its own and points at 7d2438e0f3fe195ab66fad0f62ecbe642fb89044, which gates.yml already ran: run 46469417232 (push on design/dev-loop_v0.3.1, head 7d2438e0f3fe195ab66fad0f62ecbe642fb89044) success — checks, coverage, contract, e2e-chromium (1) and (2), own-specs (firefox) and (webkit), smoke, publish-smoke success; e2e-wave and repeat skipped (task scope). The wave run 46478323908 (scope=wave, 8584c033, a descendant of 7d2438e0) is success on every job (N-043). A new push and dispatch would rerun the same SHA. Record these as the task-head CI and continue.
- **Kind:** decision
- **Opened:** 2026-11-30T21:21:53Z
- **Line:** trunk
- **Element:** trunk:task-096-wave-2-gate-v0.3.1
- **Reason:** decision (run task-096-wave-2-gate-v0.3.1/review/1): Will you run the recorded push and gates.yml scope=task dispatch for task/task-096-wave-2-gate-v0.3.1 at 7d2438e0f3fe195ab66fad0f62ecbe642fb89044, then record the run SHA and each job’s result?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-046 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-096-wave-2-gate-v0.3.1/green/3 -->
### N-045 · 2026-11-30 · trunk:task-096-wave-2-gate-v0.3.1

- **Status:** closed 2026-11-30T20:44:47Z — approved by the approver: Done: main pushed at 37a941a68e23d54f09e83794a79bdf2d18b6eda4 (the --no-ff merge of design/dev-loop_v0.3.1 at 8584c033; a fast-forward of origin/main c2ebf037). publish.yml workflow_dispatch on main (dl-011), run 46492553171 on 37a941a6: success — gate and stage passed; promote and release skipped, as for a dispatch on main with no release tag (as run 45574985679). Record it and close AC-5.
- **Kind:** decision
- **Opened:** 2026-11-30T19:04:40Z
- **Line:** trunk
- **Element:** trunk:task-096-wave-2-gate-v0.3.1
- **Reason:** decision (run task-096-wave-2-gate-v0.3.1/green/3): Do you approve pushing `main` at 37a941a68e23d54f09e83794a79bdf2d18b6eda4 (the --no-ff merge of design/dev-loop_v0.3.1 at 8584c033, git diff checked) and dispatching `publish.yml` on `main` (dl-011), so that AC-5 closes?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-045 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-096-wave-2-gate-v0.3.1/green/2 -->
### N-044 · 2026-11-30 · trunk:task-096-wave-2-gate-v0.3.1

- **Status:** closed 2026-11-30T19:03:28Z — approved by the approver: Approved: merge design/dev-loop_v0.3.1 at 8584c033e13d3f15dfe1882382087f8ed8459413 into main with --no-ff; git diff <tip> <merge> is expected to change only docs/05_plans/governance-evolution/governance-evolution-15-plan.md, which only main carries (a6f963b4, c2ebf037): name it in the notes. Then ask for the push of main and the publish.yml dispatch. In the Wave 2 record's deviations also add: task-094 narrowed by N-040 with the header outcome moved to bug-057; the script runner moved to 1.2.9 before the gate (governance-evolution-15-plan, dl-031); a timing assertion of test/web/docs/comment-linear.test.ts failed under machine load above 30 at task-087's done (N-039) and passed on the retry.
- **Kind:** decision
- **Opened:** 2026-11-30T18:31:41Z
- **Line:** trunk
- **Element:** trunk:task-096-wave-2-gate-v0.3.1
- **Reason:** decision (run task-096-wave-2-gate-v0.3.1/green/2): Do you approve the `--no-ff` merge of `design/dev-loop_v0.3.1` (tip `8584c033`) into `main`, with the `git diff <tip> <merge>` check, so that you can then push `main` and dispatch `publish.yml` (AC-5)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-044 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-096-wave-2-gate-v0.3.1/green/1 -->
### N-043 · 2026-11-30 · trunk:task-096-wave-2-gate-v0.3.1

- **Status:** closed 2026-11-30T18:26:26Z — approved by the approver: Done, on tip 8584c033e13d3f15dfe1882382087f8ed8459413 (pushed by the approver). AC-1: gates.yml workflow_dispatch scope=wave, run 46478323908, success at the first attempt: checks, coverage, contract, smoke, publish-smoke, e2e-wave chromium 1-2, firefox 1-2, webkit 1-2; e2e-chromium, own-specs and repeat skipped by the scope; the push run 46478266828 was cancelled by the concurrency and is not evidence. AC-2: npm run test:timing alone through the machine-free slot on a clean checkout of the tip after npm ci (Node 24.22.3), by a session outside the runner, 2026-11-30 17:54-18:24 UTC: Vitest 5 files, 6 tests passed; Playwright 32 passed (12.4 min); load average 2.19 at the start, 6.47 at the end (12 cores). AC-3: npm audit --omit=dev on the same checkout: found 0 vulnerabilities. Record them and continue the build (AC-4, AC-6, then AC-5's blocked decision for the merge into main, its push and publish.yml).
- **Kind:** decision
- **Opened:** 2026-11-30T17:09:37Z
- **Line:** trunk
- **Element:** trunk:task-096-wave-2-gate-v0.3.1
- **Reason:** decision (run task-096-wave-2-gate-v0.3.1/green/1): Do you run (or authorise) `npm audit --omit=dev`, the push of the phase branch with the `gates.yml` `scope=wave` dispatch, and the `test:timing` slot for the Wave 2 gate (AC-1, AC-2, AC-3), so the build can record them?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-043 --reason "<ruling>" [--reject]`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-094-a-broken-git-configuration-read-as-no-identity -->
### N-042 · 2026-11-30 · trunk:task-094-a-broken-git-configuration-read-as-no-identity

- **Status:** closed 2026-11-30T15:45:12Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-30T12:53:11Z
- **Line:** trunk
- **Element:** trunk:task-094-a-broken-git-configuration-read-as-no-identity
- **Reason:** backlog-item.approve@task:task-094-a-broken-git-configuration-read-as-no-identity waits for the approver
- **Ready:** yes
- **Head:** bb6e370d
- **Evidence:** run task-094-a-broken-git-configuration-read-as-no-identity/review/3 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-042 --reason 'Approved backlog-item.approve@task:task-094-a-broken-git-configuration-read-as-no-identity at bb6e370d: run task-094-a-broken-git-configuration-read-as-no-identity/review/3 completed'`

<!-- key:decision-trunk-task-094-a-broken-git-configuration-read-as-no-identity/review/2 -->
### N-041 · 2026-11-30 · trunk:task-094-a-broken-git-configuration-read-as-no-identity

- **Status:** closed 2026-11-30T12:48:34Z — approved by the approver: Push of b899a81b done; gates.yml run 46409044688 (workflow_dispatch, scope=task, specs test/e2e/project-header.spec.ts test/e2e/how-to-join.spec.ts) on head b899a81bc798ebee6775d69df7dd4be7afe44639 concluded success: checks, coverage, contract, e2e-chromium 1-2, own-specs firefox and webkit, smoke, publish-smoke; e2e-wave and repeat skipped by scope. The first dispatch 46407661427 and the push run 46407663843 were cancelled by the concurrency. Resume the review with this evidence.
- **Kind:** decision
- **Opened:** 2026-11-30T11:11:57Z
- **Line:** trunk
- **Element:** trunk:task-094-a-broken-git-configuration-read-as-no-identity
- **Reason:** decision (run task-094-a-broken-git-configuration-read-as-no-identity/review/2): Will you execute the committed push and gates.yml task-scope handoff for trunk:task-094-a-broken-git-configuration-read-as-no-identity at b899a81bc798ebee6775d69df7dd4be7afe44639 and return the run id, head SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-041 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-094-a-broken-git-configuration-read-as-no-identity/start/2 -->
### N-040 · 2026-11-30 · trunk:task-094-a-broken-git-configuration-read-as-no-identity

- **Status:** closed 2026-11-30T11:01:40Z — rejected by the approver: Narrow AC-1 to the identity readers (git.ts email() and git-email.ts readGitEmail answer no identity on exit 128), as delivered and probed at 1f90d0c2. The header-level outcome (200 with a nullable or unavailable repository, a repository-unavailable read-only reason, web handling, warm-cache clearing) is a public contract change, not for a patch release: it moves to a later release with its own spec. Keep the review's cold/warm header tests out of the task's passing set (remove them or mark them as the later release's expected behaviour), keep the documentation stating that project routes still answer 500 internal, and continue to review.
- **Kind:** decision
- **Opened:** 2026-11-30T10:43:47Z
- **Line:** trunk
- **Element:** trunk:task-094-a-broken-git-configuration-read-as-no-identity
- **Reason:** decision (run task-094-a-broken-git-configuration-read-as-no-identity/start/2): Approve widening AC-1 to a header contract change (nullable `repository`, a repository-unavailable read-only reason, web handling, warm-cache clearing) in v0.3.1, or reject and narrow AC-1 to the identity readers with the header outcome moved to a later release?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-040 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-087-zero-width-joiner-between-two-letters-kept-in-display-text/done/1 -->
### N-039 · 2026-11-30 · trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text

- **Status:** closed 2026-11-30T08:02:16Z — Timing flake, not a task-087 defect: test/web/docs/comment-linear.test.ts failed in the full npm test while the machine load was above 30 from other projects' runners; the file passes alone and task-087 changes no file it covers. Retry the done step at normal load.
- **Kind:** blocked
- **Opened:** 2026-11-30T08:01:07Z
- **Line:** trunk
- **Element:** trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text
- **Reason:** blocked (run task-087-zero-width-joiner-between-two-letters-kept-in-display-text/done/1): full `npm test` on the rebased integration branch failed on test/web/docs/comment-linear.test.ts (a timing assertion, run under machine load above 30); the file passes alone
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-039 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-087-zero-width-joiner-between-two-letters-kept-in-display-text -->
### N-038 · 2026-11-29 · trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text

- **Status:** closed 2026-11-30T07:39:38Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-29T20:25:20Z
- **Line:** trunk
- **Element:** trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text
- **Reason:** backlog-item.approve@task:task-087-zero-width-joiner-between-two-letters-kept-in-display-text waits for the approver
- **Ready:** yes
- **Head:** 23f84782
- **Evidence:** run task-087-zero-width-joiner-between-two-letters-kept-in-display-text/review/4 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-038 --reason 'Approved backlog-item.approve@task:task-087-zero-width-joiner-between-two-letters-kept-in-display-text at 23f84782: run task-087-zero-width-joiner-between-two-letters-kept-in-display-text/review/4 completed'`

<!-- key:decision-trunk-task-087-zero-width-joiner-between-two-letters-kept-in-display-text/review/3 -->
### N-037 · 2026-11-28 · trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text

- **Status:** closed 2026-11-29T20:19:24Z — approved by the approver: Push of d8b966a7 done; gates.yml run 46155658335 (workflow_dispatch, scope=task, specs how-to-join, git-status, update-push) on head d8b966a7d4f02836e29166804b57490a17592294 concluded success: checks, coverage, contract, e2e-chromium 1-2, own-specs firefox and webkit, smoke, publish-smoke; e2e-wave and repeat skipped by scope. The push run 46155642757 was cancelled by the concurrency, as expected. Resume the review with this evidence.
- **Kind:** decision
- **Opened:** 2026-11-28T13:49:05Z
- **Line:** trunk
- **Element:** trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text
- **Reason:** decision (run task-087-zero-width-joiner-between-two-letters-kept-in-display-text/review/3): Will you execute the committed push and gates.yml task-scope handoff for trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text at d8b966a7d4f02836e29166804b57490a17592294 and provide the run id, head SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-037 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-087-zero-width-joiner-between-two-letters-kept-in-display-text/start/3 -->
### N-036 · 2026-11-28 · trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text

- **Status:** closed 2026-11-28T13:11:15Z — The four R1 lines (CHANGELOG.md:35, spec-004:613, spec-010:183 and 185) and the same class in CHANGELOG.md:23 written by hand on the task branch: d8b966a7 (written escapes, real em dash and section sign); prettier and test/docs 69/69 pass. Resume the rework: R1 is done, R2 (execution and CI evidence) remains.
- **Kind:** blocked
- **Opened:** 2026-11-28T13:07:01Z
- **Line:** trunk
- **Element:** trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text
- **Reason:** blocked (run task-087-zero-width-joiner-between-two-letters-kept-in-display-text/start/3): the editing tools normalise `\uXXXX` escapes and sed/perl/python need approval, so the four documentation corrections of R1 (CHANGELOG.md:35, spec-004:613, spec-010:183 and 185) cannot be written in a headless run
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-036 --how "<what solved it>"`

<!-- key:halt-trunk-forbidden-task-087-zero-width-joiner-between-two-letters-kept-in-display-text-review-2 -->
### N-035 · 2026-11-28 · trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text

- **Status:** closed 2026-11-28T13:05:42Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-28T12:03:30Z
- **Line:** trunk
- **Element:** trunk:task-087-zero-width-joiner-between-two-letters-kept-in-display-text
- **Reason:** backlog-item.review@task:task-087-zero-width-joiner-between-two-letters-kept-in-display-text ran a command no role may run: /bin/bash -lc "sed -n '1338,1361p' scripts/runner/run.mjs"
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-085-repository-keys-escaped-where-the-page-renders-them/done/1 -->
### N-034 · 2026-11-28 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-28T10:39:17Z — The two absolute local paths that review/5 copied into task-085's Memory body (lines 575, 577) now read <runner home> and <trunk checkout>: line commit 64b0c613; test/docs/public-text.test.ts 68/68 on the line. Re-run the done step.
- **Kind:** blocked
- **Opened:** 2026-11-28T09:59:09Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** blocked (run task-085-repository-keys-escaped-where-the-page-renders-them/done/1): docs test public-text AC-1 fails on the task element's own text (absolute paths at lines 575 and 577 of task-085 document); fix it on the task branch, then re-run the integration
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-034 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-085-repository-keys-escaped-where-the-page-renders-them -->
### N-033 · 2026-11-28 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-28T09:24:03Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-28T09:16:03Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** backlog-item.approve@task:task-085-repository-keys-escaped-where-the-page-renders-them waits for the approver
- **Ready:** yes
- **Head:** fb649831
- **Evidence:** run task-085-repository-keys-escaped-where-the-page-renders-them/review/6 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-033 --reason 'Approved backlog-item.approve@task:task-085-repository-keys-escaped-where-the-page-renders-them at fb649831: run task-085-repository-keys-escaped-where-the-page-renders-them/review/6 completed'`

<!-- key:decision-trunk-task-085-repository-keys-escaped-where-the-page-renders-them/review/5 -->
### N-032 · 2026-11-28 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-28T09:05:57Z — approved by the approver: Push of e68a1174 authorized and done; gates.yml run 46127380128 (workflow_dispatch, scope=task, the 22 recorded specs) on head e68a1174b0dd7e05555731ac39fdaa83e444da43 concluded success: checks, coverage, contract, e2e-chromium 1-2, own-specs firefox and webkit, smoke, publish-smoke. The push run 46127375655 was cancelled by the concurrency, as expected. Resume the review with this evidence.
- **Kind:** decision
- **Opened:** 2026-11-28T07:59:00Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** decision (run task-085-repository-keys-escaped-where-the-page-renders-them/review/5): Authorize pushing e68a1174 for trunk:task-085-repository-keys-escaped-where-the-page-renders-them and running the recorded gates.yml dispatch?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-032 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-085-repository-keys-escaped-where-the-page-renders-them -->
### N-031 · 2026-11-28 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-28T07:40:23Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-28T06:51:36Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them rejected 2 times in review: rule it first (npx wingfoil memory history task-085-repository-keys-escaped-where-the-page-renders-them)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:halt-trunk-rejected-task-085-repository-keys-escaped-where-the-page-renders-them -->
### N-030 · 2026-11-27 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-28T05:44:43Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-27T22:16:31Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them rejected 2 times in review: rule it first (npx wingfoil memory history task-085-repository-keys-escaped-where-the-page-renders-them)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:uncommitted-trunk-task-085-repository-keys-escaped-where-the-page-renders-them/start/2 -->
### N-029 · 2026-11-27 · trunk:task-085-repository-keys-escaped-where-the-page-renders-them

- **Status:** closed 2026-11-27T21:59:23Z — nothing is left uncommitted
- **Kind:** uncommitted
- **Opened:** 2026-11-27T19:34:05Z
- **Line:** trunk
- **Element:** trunk:task-085-repository-keys-escaped-where-the-page-renders-them
- **Reason:** backlog-item.start@task:task-085-repository-keys-escaped-where-the-page-renders-them left uncommitted files (it answered error): checkout:docs/04_memory/v0.3.1/task-085-repository-keys-escaped-where-the-page-renders-them.md
- **Unblock:** `look at the file (cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk checkout> && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never status --short); commit what belongs to task:task-085-repository-keys-escaped-where-the-page-renders-them (a Memory body edit included) or discard it, then run the line again: the step runs again and this notice closes when nothing is left uncommitted`

<!-- key:blocked-trunk-task-084-content-security-policy-on-the-console-pages/done/1 -->
### N-028 · 2026-11-27 · trunk:task-084-content-security-policy-on-the-console-pages

- **Status:** closed 2026-11-27T17:38:50Z — bug-056: the public-text allow-list takes /bin/bash as the runner quotes it (merged into main 0b37b80c and design/dev-loop_v0.3.1 79a71cd7, pushed); the failing test was test/docs/public-text.test.ts on the runner's own N-026 text. Redo done: rebase on the updated line branch and run npm test again.
- **Kind:** blocked
- **Opened:** 2026-11-27T14:59:09Z
- **Line:** trunk
- **Element:** trunk:task-084-content-security-policy-on-the-console-pages
- **Reason:** blocked (run task-084-content-security-policy-on-the-console-pages/done/1): `npm test` on the rebased integration branch failed: 1 test in 1 file (5243 passed); the failing test was not identified
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-028 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-084-content-security-policy-on-the-console-pages -->
### N-027 · 2026-11-27 · trunk:task-084-content-security-policy-on-the-console-pages

- **Status:** closed 2026-11-27T14:39:06Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-27T14:31:09Z
- **Line:** trunk
- **Element:** trunk:task-084-content-security-policy-on-the-console-pages
- **Reason:** backlog-item.approve@task:task-084-content-security-policy-on-the-console-pages waits for the approver
- **Ready:** yes
- **Head:** 399b2afa
- **Evidence:** run task-084-content-security-policy-on-the-console-pages/review/8 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-027 --reason 'Approved backlog-item.approve@task:task-084-content-security-policy-on-the-console-pages at 399b2afa: run task-084-content-security-policy-on-the-console-pages/review/8 completed'`

<!-- key:halt-trunk-forbidden-task-084-content-security-policy-on-the-console-pages-review-3 -->
### N-026 · 2026-11-27 · trunk:task-084-content-security-policy-on-the-console-pages

- **Status:** closed 2026-11-27T12:07:39Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-27T11:25:36Z
- **Line:** trunk
- **Element:** trunk:task-084-content-security-policy-on-the-console-pages
- **Reason:** backlog-item.review@task:task-084-content-security-policy-on-the-console-pages ran a command no role may run: /bin/bash -lc "sed -n '1300,1345p' scripts/runner/run.mjs"
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-084-content-security-policy-on-the-console-pages/review/2 -->
### N-025 · 2026-11-27 · trunk:task-084-content-security-policy-on-the-console-pages

- **Status:** closed 2026-11-27T10:58:10Z — approved by the approver: CI hand-off done by the approver: task/task-084-content-security-policy-on-the-console-pages pushed at b2c4a400b7fc905401753629ec05ddb02ed47e07; gates.yml run 45983473359 (workflow_dispatch, scope=wave) concluded success on that head: e2e-wave Chromium 260+259, Firefox 252+251, WebKit 252+251 passed, no failure or flaky; checks, coverage, contract, smoke and publish-smoke green; e2e-chromium, own-specs and repeat skipped outside the task scope. The push run 45983455868 was cancelled by the workflow concurrency, not failed. Resume the review with this evidence. Before finishing, remove the absolute local paths from the task's review round 2 hand-off block (the cd and git fetch lines): write them as the runner home and the line clone, as committed text carries no local path.
- **Kind:** decision
- **Opened:** 2026-11-27T10:30:57Z
- **Line:** trunk
- **Element:** trunk:task-084-content-security-policy-on-the-console-pages
- **Reason:** decision (run task-084-content-security-policy-on-the-console-pages/review/2): May the approver push task/task-084-content-security-policy-on-the-console-pages and dispatch gates.yml with scope=wave, then provide the run id, head SHA and results so review can finish?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-025 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-084-content-security-policy-on-the-console-pages/red/1 -->
### N-024 · 2026-11-25 · trunk:task-084-content-security-policy-on-the-console-pages

- **Status:** closed 2026-11-26T10:13:26Z — Runner 1.2.7 anchors the source denies at the worktree root (dl-029): test/server/ is writable to qa.
- **Kind:** blocked
- **Opened:** 2026-11-25T19:27:58Z
- **Line:** trunk
- **Element:** trunk:task-084-content-security-policy-on-the-console-pages
- **Reason:** blocked (run task-084-content-security-policy-on-the-console-pages/red/1): write access to `test/server/http/csp.test.ts` in the worktree is denied by the permission settings (Write tool and Bash heredoc both refused), so the red test cannot be created or committed
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-024 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt -->
### N-023 · 2026-11-24 · trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt

- **Status:** closed 2026-11-24T15:11:37Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-24T15:08:50Z
- **Line:** trunk
- **Element:** trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt
- **Reason:** backlog-item.approve@task:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt waits for the approver
- **Ready:** yes
- **Head:** f0f5de40
- **Evidence:** run task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/7 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-023 --reason 'Approved backlog-item.approve@task:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt at f0f5de40: run task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/7 completed'`

<!-- key:decision-trunk-task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/6 -->
### N-022 · 2026-11-24 · trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt

- **Status:** closed 2026-11-24T15:03:03Z — approved by the approver: Pushed task/task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt at a4aa6e8bee5d0d04d305c6f0ba1a0ddc683709a3 and dispatched gates.yml scope=task: run 45414655791. Attempt 1: checks, contract, coverage, smoke, publish-smoke, e2e-chromium 1 and 2, own-specs webkit success; own-specs firefox failed 1 of 59, M-02.2 To approve (memory-list.spec.ts:229, the bucket click did not navigate; that spec and MemoryList.tsx come from task-092, not task-093). Attempt 2 (rerun of the failed job): every job success, own-specs firefox 59 of 59; e2e-wave and repeat skipped by scope. The push-triggered run 45414640636 was cancelled and is not evidence. Ruling: the task-scope gates pass; the intermittent Firefox failure of M-02.2 is not task-093's and is recorded at the Wave 1 gate, not here.
- **Kind:** decision
- **Opened:** 2026-11-24T12:50:30Z
- **Line:** trunk
- **Element:** trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt
- **Reason:** decision (run task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/6): Will you push task/task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt at a4aa6e8bee5d0d04d305c6f0ba1a0ddc683709a3 using the committed handoff commands, dispatch gates.yml with scope=task, and provide the run id, SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-022 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/3 -->
### N-021 · 2026-11-24 · trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt

- **Status:** closed 2026-11-24T11:44:03Z — approved by the approver: Done: pushed task/task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt at 53d18a1d73f0f5aebaff6c4abcc8f7df6a554172, gates.yml scope=task run 45373223189, conclusion failure. Green: checks, contract, smoke, publish-smoke, e2e-chromium 1 and 2, own-specs firefox and webkit. Red: coverage, 2 of 5226 tests, both in the task's new test/governance/backlog-tools.test.ts ('build_backlog.py writes the v0.3.1 partition, empty, and the checks accept it'; 'the committed generated backlog is up to date with a fresh build'): check_backlog.py prints 'python package jsonschema not installed: schema not checked' as an error, so no 'all checks passed'. CI sets up Python 3.12 (gates.yml actions/setup-python) without jsonschema; publish.yml's gate runs the same suite. The push-triggered run 45373218285 was cancelled and is not evidence. The approver's ruling: park the task with this finding; the build installs a pinned jsonschema in the CI jobs that run the default suite (gates.yml and publish.yml), documents it in test/README.md, runs test:publish-smoke for the publish.yml change, and does not weaken the test. Also replace the two absolute local paths in this task's Execution Notes (the review round 3 hand-off commands) with <runner home> and <line checkout>: the repository is public. Then ask again for the task-scope run.
- **Kind:** decision
- **Opened:** 2026-11-24T10:08:57Z
- **Line:** trunk
- **Element:** trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt
- **Reason:** decision (run task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt/review/3): Will you push task/task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt at 53d18a1d73f0f5aebaff6c4abcc8f7df6a554172 using the recorded commands, dispatch gates.yml with scope=task, and provide its run id, head SHA and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-021 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt -->
### N-020 · 2026-11-24 · trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt

- **Status:** closed 2026-11-24T10:01:43Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-24T09:56:49Z
- **Line:** trunk
- **Element:** trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt
- **Reason:** trunk:task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt rejected 2 times in review: rule it first (npx wingfoil memory history task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-092-development-dependencies-refreshed-and-the-node-engine-aligned -->
### N-019 · 2026-11-24 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-24T09:17:30Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-24T09:10:07Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** backlog-item.approve@task:task-092-development-dependencies-refreshed-and-the-node-engine-aligned waits for the approver
- **Ready:** yes
- **Head:** f742d3af
- **Evidence:** run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/8 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-019 --reason 'Approved backlog-item.approve@task:task-092-development-dependencies-refreshed-and-the-node-engine-aligned at f742d3af: run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/8 completed'`

<!-- key:decision-trunk-task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/7 -->
### N-018 · 2026-11-24 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-24T09:04:35Z — approved by the approver: Done: pushed task/task-092-development-dependencies-refreshed-and-the-node-engine-aligned at 19fc88426b60e849badb35b556213cda6f3395a5, gates.yml scope=wave run 45356047825, conclusion success. All green: checks, coverage, contract, smoke, publish-smoke, e2e-wave chromium 1 and 2, firefox 1 and 2, webkit 1 and 2 (repeat, own-specs, e2e-chromium skipped by the wave scope). Both N-017 findings closed: M-02.2 passes on all three engines; no Firefox 'Page crashed' with @playwright/test kept at 1.63.0. The push-triggered run 45356039380 was cancelled and is not evidence.
- **Kind:** decision
- **Opened:** 2026-11-24T07:48:28Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** decision (run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/7): Will you push head 19fc88426b60e849badb35b556213cda6f3395a5 using these commands, dispatch the wave, and provide its run id, commit and job results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-018 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/5 -->
### N-017 · 2026-11-23 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-24T07:36:59Z — approved by the approver: Done: pushed at 1398b53f3ab808b9d4026f14cd86370ef8bff31a, gates.yml scope=wave run 45283632876, conclusion failure. Green: checks, coverage, contract, smoke, publish-smoke, e2e-wave chromium 1 and webkit 1. Red, two findings. (a) M-02.2 on all three engines (4 tests each): test/e2e/memory-list.spec.ts:220 still selects the bucket links with /^<bucket>,/ (the comma the label fix removed), so the click times out at 180 s; fix the selector to the new label. (b) Firefox only: 127 tests fail with 'Page crashed' across every spec (shard 1: 61, shard 2: 66; also in run 45219044794), with @playwright/test 1.65.1 and Firefox 159.0 (playwright firefox v1572); the approver's side kept @playwright/test at 1.63.0 exact in commit 90fba817 on the task branch (node_modules reinstalled): record it in the Execution Notes as a pin kept on purpose for AC-1 (cause inferred from the version change, to be confirmed by the next wave run) and in docs/publishing.md if it lists the kept pins. The approver's ruling: park the task with (a) and (b), then the build fixes (a) and asks again for the wave run.
- **Kind:** decision
- **Opened:** 2026-11-23T22:23:24Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** decision (run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/5): Will you push task/task-092-development-dependencies-refreshed-and-the-node-engine-aligned at 1398b53f3ab808b9d4026f14cd86370ef8bff31a from the runner home, dispatch gates.yml with scope=wave, and provide the run id, commit and results?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-017 --reason "<ruling>" [--reject]`

<!-- key:halt-trunk-rejected-task-092-development-dependencies-refreshed-and-the-node-engine-aligned -->
### N-016 · 2026-11-23 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-23T19:28:28Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-23T19:08:11Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned rejected 2 times in review: rule it first (npx wingfoil memory history task-092-development-dependencies-refreshed-and-the-node-engine-aligned)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:decision-trunk-task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/3 -->
### N-015 · 2026-11-23 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-23T19:04:29Z — approved by the approver: Done: task/task-092-development-dependencies-refreshed-and-the-node-engine-aligned pushed at 81f33c247198a1cfa6d07fc5718e87f3831f9e63 and gates.yml dispatched with scope=wave: run 45219044794, conclusion failure. Green: checks, coverage, contract, smoke, publish-smoke; npm ci on Node 22.22.2 (checks job) added 715 packages, no EBADENGINE. Red: all six e2e-wave jobs (chromium, firefox, webkit x 2 shards), one cause only: axe-core 4.13.0 -> 4.14.1 (through @axe-core/playwright 4.14) reports label-content-name-mismatch (serious, WCAG 2.5.3) in accessibility.spec.ts X-06.4 (memory list, traceability) and X-08.1: the filter links and count buttons whose aria-label does not contain their visible text as is (a[aria-label='task, 4 elements'], 'All types, N elements', 'To approve, N elements', button 'In progress, 1 reference', the trace-toggle buttons). Logs: gh run view 45219044794 --log-failed. The approver's ruling: park the task with this finding; the build fixes the labels so the visible text is part of the accessible name (label in name), updates the tests that assert them, keeps axe-core 4.14, then asks again for the wave run.
- **Kind:** decision
- **Opened:** 2026-11-23T16:38:38Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** decision (run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/3): Will you push task/task-092-development-dependencies-refreshed-and-the-node-engine-aligned at 81f33c247198a1cfa6d07fc5718e87f3831f9e63 from the runner home, dispatch gates.yml with scope=wave, and provide the run id, commit, gate results and Node 22.22.2 install log?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-015 --reason "<ruling>" [--reject]`

<!-- key:decision-trunk-task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/1 -->
### N-013 · 2026-11-23 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-23T16:22:10Z — approved by the approver: Yes, and it is no exception: cli-only-writes covers the states a verb owns, not the body. The approver committed the build's Execution Notes as they were ('docs(tasks): task-092 execution notes — build', status untouched). Now memory park the task with F-1 and its fix in --reason, and answer rejected. The CI evidence for the final head stays the approver's command (push of the task branch and the gates.yml dispatch): ask for it with RESULT: blocked decision when the review needs it.
- **Kind:** decision
- **Opened:** 2026-11-23T13:57:41Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** decision (run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/review/1): May the existing build notes for trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned be committed without changing state, as an exception to CLI-only writes, so memory park can record rejection F-1?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-013 --reason "<ruling>" [--reject]`

<!-- key:diverged-trunk -->
### N-014 · 2026-11-23 · trunk:runner

- **Status:** closed 2026-11-23T16:01:10Z — origin merges again
- **Kind:** diverged
- **Opened:** 2026-11-23T15:57:53Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** origin/design/dev-loop_v0.3.1 does not merge into the checkout: Auto-merging test/README.md
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --check-git && cd <trunk checkout> && git -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.ext.allow=never -c protocol.fd.allow=never merge origin/design/dev-loop_v0.3.1 (solve the conflict, commit; push from the runner home: git -C <runner home> fetch <trunk checkout> design/dev-loop_v0.3.1 && git -C <runner home> push origin FETCH_HEAD:refs/heads/design/dev-loop_v0.3.1)`

<!-- key:failure-trunk-npm_ci_--silent_--ignore-scripts_in_trunk_worktrees_task-0 -->
### N-012 · 2026-11-23 · trunk:runner

- **Status:** closed 2026-11-23T13:24:09Z — the line ran again without a failure
- **Kind:** failure
- **Opened:** 2026-11-23T13:19:23Z
- **Line:** trunk
- **Element:** trunk:runner
- **Reason:** runner failure: npm ci --silent --ignore-scripts in <trunk worktrees>/task-092-development-dependencies-refreshed-and-the-node-engine-aligned:  (the notice closes by itself once the line runs again without a failure)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --dry-run`

<!-- key:decision-trunk-task-092-development-dependencies-refreshed-and-the-node-engine-aligned/build/1 -->
### N-011 · 2026-11-23 · trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned

- **Status:** closed 2026-11-23T13:03:57Z — approved by the approver: No: the runner never queries the registry. The approver's side ran the refresh outside the sandbox: commit 2691f25e on the task branch (npm update within ranges, verdaccio 6.11.3 exact), node_modules reinstalled with npm ci. Its message holds npm outdated, npm audit (0 critical, 0 high, 18 moderate dev-only) and npm audit --omit=dev (0), and the engines data. Continue the build from that commit: Execution Notes with those outputs, the accepted moderate findings in docs/publishing.md, engines.node (decide at design: D29-5 in docs/publishing.md keeps the published floor at the run-time closure's 22.12.0 while the dev toolchain needs 22.22.2; raise it only with that reasoning), docs and CHANGELOG, tests only through npm run. Ask with RESULT: blocked decision if any further registry command is needed.
- **Kind:** decision
- **Opened:** 2026-11-23T10:49:12Z
- **Line:** trunk
- **Element:** trunk:task-092-development-dependencies-refreshed-and-the-node-engine-aligned
- **Reason:** decision (run task-092-development-dependencies-refreshed-and-the-node-engine-aligned/build/1): may the headless runner run the registry-querying npm commands (`npm outdated`, `npm audit`, `npm update`/`install`) that task-092 needs, or will the approver supply their output?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-011 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-091-session-recovery-scenario-made-deterministic/done/1 -->
### N-010 · 2026-11-23 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T10:20:16Z — Resolve the rebase conflict in test/package/gates-workflow.test.ts as the task's own merge b4aca3c6 already did: keep both sides, the phase branch's PHASE_BRANCH pattern /^design\/dev-loop_v\d+\.\d+(?:\.\d+)?$/ and every repeat-input addition of 53e4bdcf (EXPRESSIONS, the inputs check, the 'a repeat that runs by default' and 'a fourth input' cases, the repeat job). Then git rebase --continue, run npm run test -- test/package/gates-workflow.test.ts test/package/gates-repeat-step.test.ts and npm run typecheck, lint, format:check, and integrate as the step says.
- **Kind:** blocked
- **Opened:** 2026-11-23T10:18:37Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** blocked (run task-091-session-recovery-scenario-made-deterministic/done/1): rebase of task/task-091-session-recovery-scenario-made-deterministic onto design/dev-loop_v0.3.1 conflicts in test/package/gates-workflow.test.ts (commit 53e4bdcf); integration aborted, nothing merged, memory submit not run
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-010 --how "<what solved it>"`

<!-- key:gate-trunk-sw-life-cycle-1-plan-backlog-item.approve@task:task-091-session-recovery-scenario-made-deterministic -->
### N-009 · 2026-11-23 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T10:18:15Z — the approver ruled the gate
- **Kind:** gate
- **Opened:** 2026-11-23T10:12:43Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** backlog-item.approve@task:task-091-session-recovery-scenario-made-deterministic waits for the approver
- **Ready:** yes
- **Head:** 45a48609
- **Evidence:** run task-091-session-recovery-scenario-made-deterministic/review/7 completed
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-009 --reason 'Approved backlog-item.approve@task:task-091-session-recovery-scenario-made-deterministic at 45a48609: run task-091-session-recovery-scenario-made-deterministic/review/7 completed'`

<!-- key:decision-trunk-task-091-session-recovery-scenario-made-deterministic/review/6 -->
### N-008 · 2026-11-23 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T10:03:37Z — approved by the approver: CI hand-off done by the approver: task/task-091-session-recovery-scenario-made-deterministic pushed at aaf02ac683264e2e4f02fec2bf300e55e6cec1f8; gates.yml run 45149414803 (workflow_dispatch, scope=task, specs=test/e2e/session-recovery.spec.ts, repeat=20) concluded success: repeat 40 passed with --repeat-each 20 on Chromium, no failure or flaky; e2e-chromium 235+235 passed; own specs Firefox 2 and WebKit 2 passed; checks, coverage, contract, smoke, publish-smoke green; e2e-wave skipped outside the wave scope. Resume the review with this evidence.
- **Kind:** decision
- **Opened:** 2026-11-23T09:28:04Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** decision (run task-091-session-recovery-scenario-made-deterministic/review/6): Do you approve the CI handoff: push task/task-091-session-recovery-scenario-made-deterministic at aaf02ac683264e2e4f02fec2bf300e55e6cec1f8 from the runner home, dispatch gates.yml with scope=task, specs=test/e2e/session-recovery.spec.ts and repeat=20, and provide the run id, commit and results before review resumes?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-008 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-task-091-session-recovery-scenario-made-deterministic/start/3 -->
### N-007 · 2026-11-23 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T08:08:40Z — Run every check through npm run, which the runner allows: npm run test -- test/package/gates-repeat-step.test.ts test/docs/public-text.test.ts test/scripts/e2e-own-specs.test.ts test/package/gates-workflow.test.ts (the test script is vitest run), plus npm run typecheck, lint and format:check. Never npx vitest. Keep the two fixes already in the worktree, commit them once the checks pass, then go on as the step says.
- **Kind:** blocked
- **Opened:** 2026-11-23T08:02:01Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** blocked (run task-091-session-recovery-scenario-made-deterministic/start/3): the two fixes are edited in the worktree but unverified and uncommitted, because the sandbox refused `npx vitest run` (needs approval), so I could not run the checks or `memory submit`
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-007 --how "<what solved it>"`

<!-- key:halt-trunk-rejected-task-091-session-recovery-scenario-made-deterministic -->
### N-006 · 2026-11-23 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T07:54:12Z — resumed by the approver
- **Kind:** halt
- **Opened:** 2026-11-23T07:51:39Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** trunk:task-091-session-recovery-scenario-made-deterministic rejected 2 times in review: rule it first (npx wingfoil memory history task-091-session-recovery-scenario-made-deterministic)
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --resume`

<!-- key:blocked-trunk-task-091-session-recovery-scenario-made-deterministic/review/3 -->
### N-005 · 2026-11-22 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-23T07:46:34Z — Both findings are in this task's own change (e72f9648): they need no bug, as for N-004. Reject the review: memory park the task with each finding and its structural fix in --reason (the repeat count refused as an oversized decimal string before any integer comparison, with boundary tests; the recorder of gates-repeat-step.test.ts on the repository's POSIX-shell pattern, so test/docs/public-text.test.ts passes), and answer rejected. A finding in the task's own change never needs a bug.
- **Kind:** blocked
- **Opened:** 2026-11-22T08:02:25Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** blocked (run task-091-session-recovery-scenario-made-deterministic/review/3): WingFoil refuses the mandatory workflow-linked bug creation needed to record the review rejection
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-005 --how "<what solved it>"`

<!-- key:blocked-trunk-task-091-session-recovery-scenario-made-deterministic/review/1 -->
### N-004 · 2026-11-21 · trunk:task-091-session-recovery-scenario-made-deterministic

- **Status:** closed 2026-11-21T20:51:44Z — The finding is in this task's own change (the repeat job of gates.yml, 53e4bdcf): it needs no bug. Reject the review: memory park the task with the finding and its structural fix (reuse the spec-path validator of scripts/e2e-own-specs.mjs, with a regression test) in --reason, and answer rejected.
- **Kind:** blocked
- **Opened:** 2026-11-21T20:47:30Z
- **Line:** trunk
- **Element:** trunk:task-091-session-recovery-scenario-made-deterministic
- **Reason:** blocked (run task-091-session-recovery-scenario-made-deterministic/review/1): required workflow-linked bug creation is refused because no step of sw-life-cycle-1-plan adds a bug
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-004 --how "<what solved it>"`

<!-- key:decision-trunk-sprint-002/sprint-planning/3 -->
### N-003 · 2026-11-21 · trunk:sprint-002

- **Status:** closed 2026-11-21T13:22:37Z — approved by the approver: Final OK on the planning of v0.3.1 (Session 3): the four amends made (task-091, task-093, task-095, patch-v0.3.1), the waves as listed; the budget risk accepted, task-095, task-089, task-086 moved to v0.3.2 if Wave 2 ends past day 3
- **Kind:** decision
- **Opened:** 2026-11-21T13:02:08Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** decision (run sprint-002/sprint-planning/3): Do you give the final OK on the planning of v0.3.1 as recorded in `sprint-planning-rel-v0.3.1-plan` Session 3 (step 7 done, the review PASS in round 2, the dispositions of its findings including your four amends to task-091, task-093, task-095 and `patch-v0.3.1`, the waves, and the budget risk with task-095, task-089 and task-086 named to move), so the next launch runs `memory submit sprint-002` and closes the plan?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-003 --reason "<ruling>" [--reject]`

<!-- key:blocked-trunk-sprint-002/sprint-planning/2 -->
### N-002 · 2026-11-21 · trunk:sprint-002

- **Status:** closed 2026-11-21T12:52:26Z — The 12 tasks approved to backlog, the 8 bugs to planned, bug-051 closed (N-001 item 14)
- **Kind:** blocked
- **Opened:** 2026-11-21T12:38:05Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** blocked (run sprint-002/sprint-planning/2): waiting for the approval of task-084-content-security-policy-on-the-console-pages, task-085-repository-keys-escaped-where-the-page-renders-them, task-086-header-user-name-without-sideways-scroll-at-a-narrow-width, task-087-zero-width-joiner-between-two-letters-kept-in-display-text, task-088-bounded-rendering-of-markdown-bodies-with-lazy-line-quotes, task-089-notification-bell-rows-keyed-by-element, task-090-hoverable-completion-and-chip-tooltips, task-091-session-recovery-scenario-made-deterministic, task-092-development-dependencies-refreshed-and-the-node-engine-aligned, task-093-backlog-tools-read-patch-releases-and-the-generated-backlog-rebuilt, task-094-a-broken-git-configuration-read-as-no-identity, task-095-feature-pattern-of-the-ui-configuration-matching-this-repository-feature-ids (pending → backlog) and of bug-039-the-console-serves-its-pages-without-a-content-security-policy, bug-041-repository-keys-shown-on-the-page-are-not-escaped, bug-044-the-page-scrolls-sideways-at-a-narrow-width-because-of-the-header-user-name, bug-045-a-name-with-a-zero-width-joiner-between-two-letters-shows-the-joiner-as-an-escape, bug-047-a-markdown-body-of-quotes-with-lazy-lines-blocks-the-page-while-it-is-rendered, bug-048-the-notification-bell-keys-its-rows-by-commit-so-a-grouped-commit-shows-wrong-rows, bug-052-completion-and-chip-tooltips-close-when-the-pointer-moves-onto-them, bug-053-scenario-x-02.3-of-the-session-recovery-spec-fails-intermittently (triaged → planned), and bug-051-closing-the-last-planned-sprint-moves-the-life-cycle-to-end-of-life closed per N-001
- **Unblock:** `cd <runner home> && node scripts/runner/run.mjs --line trunk --close N-002 --how "<what solved it>"`

<!-- key:decision-trunk-sprint-002/sprint-planning/1 -->
### N-001 · 2026-11-21 · trunk:sprint-002

- **Status:** closed 2026-11-21T12:23:09Z — approved by the approver: Scope approved as proposed (items 1-13, 6 active days, the exit criteria, patch-v0.3.1 with sprint: sprint-002), with two additions: (14) bug-051 gets release v0.3.1 and is closed by the approver after verifying the fix in force since ed26e1b4, no code task; (9) the dependency refresh also aligns engines.node with what the refreshed dependencies require, exit criterion: npm ci without EBADENGINE on the supported Node.
- **Kind:** decision
- **Opened:** 2026-11-21T12:18:28Z
- **Line:** trunk
- **Element:** trunk:sprint-002
- **Reason:** decision (run sprint-002/sprint-planning/1): Do you approve the scope of v0.3.1 as written in `sprint-planning-rel-v0.3.1-plan` Session 1, step 2 (content items 1–13, a budget of 6 active days, the listed exit criteria, and adding `patch-v0.3.1` with `sprint: sprint-002` at this step)?
- **Unblock:** `cd <runner home> && node scripts/runner/gate.mjs --line trunk N-001 --reason "<ruling>" [--reject]`
