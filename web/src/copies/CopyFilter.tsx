/**
 * The Memory list's copy filter (task-131, AC-3; spec-013 §5, §6; dl-013): one row of links, the
 * default copy first, then each copy by label; an unreadable copy is plain text. Shown only when the
 * project has more than one copy, and the base branch's missing reason (dl-030 A.2) with it. The list
 * shows one copy at a time; choosing one sets `?copy=` (none for the default copy).
 */
import type { CopyList } from '@wingfoil-ui/contracts';
import { useId, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { BranchChip } from './BranchChip.js';
import './copies.css';
import { copyKey, DEFAULT_COPY } from './model.js';

/** Props of {@link CopyFilter}. */
export interface CopyFilterProps {
  copies: CopyList;
  /** The copy the list shows; absent for the default copy. */
  current: string | undefined;
  /** A link to the list with the copy's search part; `current` is its `aria-current`. */
  link(copy: { copy?: string }, current: 'true' | undefined, label: ReactNode): ReactNode;
}

/** The filter row and the base branch notice; nothing for a single copy. */
export function CopyFilter({ copies, current, link }: CopyFilterProps): ReactNode {
  const intl = useIntl();
  const labelId = useId();
  if (copies.copies.length < 2) return null;
  const shown = current ?? DEFAULT_COPY;
  return (
    <>
      {copies.base === null && (
        <p
          className="memory-notice"
          role="status"
          aria-label={intl.formatMessage({ id: 'memory.copies.noBase.label' })}
        >
          <FormattedMessage
            id="memory.copies.noBase"
            values={{ reason: copies.baseReason === 'base-branch-missing' ? 'missing' : 'none' }}
          />
        </p>
      )}
      <div className="filter-copies-group">
        <span className="filter-copies-label" id={labelId}>
          {intl.formatMessage({ id: 'memory.copies.label' })}
        </span>
        <ul className="filter-row filter-copies" aria-labelledby={labelId}>
          {copies.copies.map((c) => (
            <li key={c.key}>
              {c.readable ? (
                link(copyKey(c.key), c.key === shown ? 'true' : undefined, <BranchChip branch={c.label} />)
              ) : (
                <span className="filter-link">
                  <BranchChip
                    branch={c.label}
                    suffix={
                      <span className="copy-unreadable">
                        {intl.formatMessage({ id: 'memory.copies.unreadableMark' })}
                      </span>
                    }
                  />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
