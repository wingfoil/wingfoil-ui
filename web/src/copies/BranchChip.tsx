import type { ReactNode } from 'react';
import { WorktreeIcon } from '../shell/icons.js';
import './copies.css';

/**
 * The one badge of a worktree or branch (task-131, N-193): a decorative worktree icon and the name.
 * Every place that names a copy — the branch label of a Memory row and of the element page, each entry
 * of the Memory list's *Copies* filter (unreadable ones included) and of the element page's selector —
 * renders it, so a new place inherits the same identity.
 *
 * The name is a repository text the server already escaped once (spec-013 §4), shown as served inside
 * `<bdi>` — never through `keyText` again (no double escape). `suffix` is plain text after the name
 * (the unreadable mark), inside the badge.
 */
export function BranchChip({ branch, suffix }: { branch: string; suffix?: ReactNode }): ReactNode {
  return (
    <span className="branch-chip">
      <WorktreeIcon />
      <bdi title={branch}>{branch}</bdi>
      {suffix}
    </span>
  );
}
