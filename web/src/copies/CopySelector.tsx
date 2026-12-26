/**
 * The copy selector of the element page (task-131, AC-2; spec-013 §6, §7; dl-030 B.1): a disclosure
 * that lists the copies that hold the element, each a link — so every choice is an address and the
 * element URL keeps one form (`?copy=<key>`, none for the default copy) — with its state and a mark
 * on the most recent. The copies are read only once it is open (spec-013 §6): on demand, or at once
 * on a page that already names a copy or shows *Not on `<branch>`*.
 */
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useId, useState, type ReactNode } from 'react';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import { ErrorText } from '../shell/ErrorText.js';
import { ApiError } from '../api/client.js';
import { elementCopiesQuery } from '../element/queries.js';
import { BranchChip } from './BranchChip.js';
import { copyKey, DEFAULT_COPY } from './model.js';
import './copies.css';

const STATES = defineMessages({
  present: { id: 'element.copies.state.present' },
  absent: { id: 'element.copies.state.absent' },
  unreadable: { id: 'element.copies.state.unreadable' },
});

/** Props of {@link CopySelector}. */
export interface CopySelectorProps {
  pid: string;
  /** The full id once known; the selector reads nothing before. */
  eid: string;
  /** The copy the address names; absent for the default copy. */
  copy: string | undefined;
  /** Open at once (the page names a copy, or shows *Not on*). */
  forceOpen: boolean;
}

/** The selector. */
export function CopySelector({ pid, eid, copy, forceOpen }: CopySelectorProps): ReactNode {
  const intl = useIntl();
  const listId = useId();
  const [opened, setOpened] = useState(false);
  // Open at once on a page that names a copy (it cannot be closed there: the list is the page's way out).
  const open = forceOpen || opened;
  const copies = useQuery({ ...elementCopiesQuery(pid, eid), enabled: open });
  const current = copy ?? DEFAULT_COPY;
  return (
    <div className="copy-selector">
      <button
        type="button"
        className="button copy-toggle"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpened((o) => !o)}
      >
        {intl.formatMessage({ id: 'element.copies.button' })}
      </button>
      <div id={listId}>
        {open &&
          (copies.error ? (
            <div role="alert">
              <ErrorText
                error={
                  copies.error instanceof ApiError
                    ? copies.error
                    : new ApiError(0, 'internal', copies.error.message, undefined)
                }
              />
            </div>
          ) : copies.data === undefined ? (
            <p className="muted" role="status">
              <FormattedMessage id="element.copies.loading" />
            </p>
          ) : (
            <ul className="copy-list" aria-label={intl.formatMessage({ id: 'element.copies.label' })}>
              {copies.data.copies.map((c) => (
                <li key={c.key}>
                  <Link
                    to="/p/$pid/e/$eid"
                    params={{ pid, eid }}
                    search={copyKey(c.key)}
                    activeOptions={{ exact: true, includeSearch: true }}
                    aria-current={c.key === current ? 'true' : undefined}
                  >
                    <BranchChip branch={c.label} />
                  </Link>
                  <span className="copy-state">{intl.formatMessage(STATES[c.state])}</span>
                  {c.recent && (
                    <span className="copy-recent">{intl.formatMessage({ id: 'element.copies.recent' })}</span>
                  )}
                </li>
              ))}
            </ul>
          ))}
      </div>
    </div>
  );
}
