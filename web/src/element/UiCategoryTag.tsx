/**
 * The UI category of an element or of a reference (task-111 D111-4, G-01.9): the category code as
 * *Traceability* writes it, with a visually hidden "UI category:" before it for a screen reader.
 */
import type { ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { keyText } from '../text/key-text.js';

/** One category tag. */
export function UiCategoryTag({ category }: { category: string }): ReactNode {
  // The space separates the code from the hidden prefix when both are read out.
  const code = ` ${keyText(category)}`;
  return (
    <span className="category-tag">
      <span className="visually-hidden">
        <FormattedMessage id="element.category.prefix" />
      </span>
      {code}
    </span>
  );
}
