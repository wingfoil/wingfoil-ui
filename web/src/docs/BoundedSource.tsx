/**
 * A body out of the render bound (task-088, bug-047): the notice and the body as written, as React
 * text (nothing is interpreted), so the page never waits for markdown-it.
 */
import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { RENDER_BYTE_LIMIT, RENDER_LINE_LIMIT } from './render.js';

/** Props of {@link BoundedSource}. */
export interface BoundedSourceProps {
  source: string;
  /** The accessible name of the source region. */
  label: string;
  /** The limit the body crossed ({@link renderBound}): the notice names it and its value. */
  reason: 'lines' | 'size';
}

/** The notice (`role="status"`) and the read-only source of a body markdown-it is not asked to render. */
export function BoundedSource({ source, label, reason }: BoundedSourceProps): ReactNode {
  const intl = useIntl();
  return (
    <>
      <p role="status" className="docs-bound-notice">
        {/* One catalogue string for each limit (N-052); literal ids, for the key check. */}
        {reason === 'lines' ? (
          <FormattedMessage id="docs.bound.notice.lines" values={{ limit: RENDER_LINE_LIMIT }} />
        ) : (
          <FormattedMessage id="docs.bound.notice.size" values={{ limit: RENDER_BYTE_LIMIT / 1024 }} />
        )}
      </p>
      <pre className="element-document-source" role="region" tabIndex={0} aria-label={label || intl.formatMessage({ id: 'element.document.source' })}>
        {source}
      </pre>
    </>
  );
}
