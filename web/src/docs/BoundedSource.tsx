/**
 * A body not rendered (task-088, bug-047; task-102, bug-058): the notice and the body as written, as
 * React text (nothing is interpreted). The reasons: above the render budget (`lines`, `size`: never
 * sent to markdown-it), or the render Worker's limits (`time`: no answer within
 * `RENDER_TIME_LIMIT_MS` or a worker that failed; `elements`: more than `RENDER_ELEMENT_LIMIT`
 * elements, whose DOM work would block the page).
 */
import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { RENDER_BYTE_LIMIT, RENDER_LINE_LIMIT } from './render.js';
import { RENDER_TIME_LIMIT_MS, type SourceReason } from './render-client.js';
import { RENDER_ELEMENT_LIMIT } from './render-work.js';

/** Props of {@link BoundedSource}. */
export interface BoundedSourceProps {
  source: string;
  /** The accessible name of the source region. */
  label: string;
  /** Why the body is not rendered: the notice names the limit and its value. */
  reason: SourceReason;
}

/** The notice of `reason`: one catalogue string for each limit (N-052); literal ids, for the key check. */
function Notice({ reason }: { reason: SourceReason }): ReactNode {
  switch (reason) {
    case 'lines':
      return <FormattedMessage id="docs.bound.notice.lines" values={{ limit: RENDER_LINE_LIMIT }} />;
    case 'size':
      return <FormattedMessage id="docs.bound.notice.size" values={{ limit: RENDER_BYTE_LIMIT / 1024 }} />;
    case 'time':
      return <FormattedMessage id="docs.bound.notice.time" values={{ limit: RENDER_TIME_LIMIT_MS / 1000 }} />;
    case 'elements':
      return <FormattedMessage id="docs.bound.notice.elements" values={{ limit: RENDER_ELEMENT_LIMIT }} />;
  }
}

/** The notice (`role="status"`) and the read-only source of a body that is not rendered. */
export function BoundedSource({ source, label, reason }: BoundedSourceProps): ReactNode {
  const intl = useIntl();
  return (
    <>
      <p role="status" className="docs-bound-notice">
        <Notice reason={reason} />
      </p>
      <pre className="element-document-source" role="region" tabIndex={0} aria-label={label || intl.formatMessage({ id: 'element.document.source' })}>
        {source}
      </pre>
    </>
  );
}

/** The line of a summary not shown (task-088, task-102): one catalogue string for each reason. */
export function SkippedSummary({ reason }: { reason: SourceReason }): ReactNode {
  switch (reason) {
    case 'lines':
      return <FormattedMessage id="element.summary.skipped.lines" values={{ limit: RENDER_LINE_LIMIT }} />;
    case 'size':
      return <FormattedMessage id="element.summary.skipped.size" values={{ limit: RENDER_BYTE_LIMIT / 1024 }} />;
    case 'time':
      return <FormattedMessage id="element.summary.skipped.time" values={{ limit: RENDER_TIME_LIMIT_MS / 1000 }} />;
    case 'elements':
      return <FormattedMessage id="element.summary.skipped.elements" values={{ limit: RENDER_ELEMENT_LIMIT }} />;
  }
}

/** The status line of a body the Worker is parsing (task-102). */
export function RenderLoading(): ReactNode {
  return (
    <p className="muted" role="status">
      <FormattedMessage id="docs.render.loading" />
    </p>
  );
}
