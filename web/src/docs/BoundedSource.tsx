/**
 * A body out of the render bound (task-088, bug-047): the notice and the body as written, as React
 * text (nothing is interpreted), so the page never waits for markdown-it.
 */
import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { LAZY_QUOTE_LIMIT } from './render.js';

/** Props of {@link BoundedSource}. */
export interface BoundedSourceProps {
  source: string;
  /** The accessible name of the source region. */
  label: string;
}

/** The notice (`role="status"`) and the read-only source of a body markdown-it is not asked to render. */
export function BoundedSource({ source, label }: BoundedSourceProps): ReactNode {
  const intl = useIntl();
  return (
    <>
      <p role="status" className="docs-bound-notice">
        <FormattedMessage id="docs.bound.notice" values={{ limit: LAZY_QUOTE_LIMIT }} />
      </p>
      <pre className="element-document-source" role="region" tabIndex={0} aria-label={label || intl.formatMessage({ id: 'element.document.source' })}>
        {source}
      </pre>
    </>
  );
}
