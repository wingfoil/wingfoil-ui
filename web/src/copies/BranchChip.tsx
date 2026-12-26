import type { ReactNode } from 'react';
import './copies.css';

/**
 * An element's branch label (spec-013 §4): a repository text the server already escaped once, shown
 * as served inside `<bdi>` — never through `keyText` again (no double escape).
 */
export function BranchChip({ branch }: { branch: string }): ReactNode {
  return (
    <span className="branch-chip">
      <bdi>{branch}</bdi>
    </span>
  );
}
