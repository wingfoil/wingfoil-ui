/**
 * The *Fields* box before an element's rendered body (task-112; US-G-03, G-03.5; ux-reference §4.2):
 * a disclosure, collapsed by default, listing every frontmatter field with its value as React text,
 * nothing interpreted. No box for a file with no field. Its class names are not the References'
 * (`field-name`), which the strings check reads (D37-13).
 */
import { useId, useState, type ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { frontmatterFields, type FieldValue, type NamedValue } from './model.js';
import './element.css';

function Value({ value }: { value: FieldValue }): ReactNode {
  switch (value.kind) {
    case 'empty':
      return <FormattedMessage id="element.fields.empty" />;
    case 'text':
      return value.text;
    case 'list':
      return (
        <ul className="frontmatter-list">
          {value.items.map((item, i) => (
            <li key={i}>
              <Value value={item} />
            </li>
          ))}
        </ul>
      );
    case 'map':
      return <Rows entries={value.entries} />;
  }
}

function Rows({ entries, id }: { entries: NamedValue[]; id?: string }): ReactNode {
  return (
    <dl id={id} className="frontmatter-rows">
      {entries.map((e, i) => (
        <div key={i} className="frontmatter-row">
          <dt>{e.name}</dt>
          <dd>
            <Value value={e.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The disclosure for one element's `frontmatter`; key it by element so that another opens collapsed. */
export function FrontmatterBox({ frontmatter }: { frontmatter: Readonly<Record<string, unknown>> }): ReactNode {
  const id = useId();
  const [open, setOpen] = useState(false);
  if (Object.keys(frontmatter).length === 0) return null;
  return (
    <div className="frontmatter-box">
      <button
        type="button"
        className="button frontmatter-toggle"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <FormattedMessage id="element.frontmatter.title" />
      </button>
      {open && <Rows id={id} entries={frontmatterFields(frontmatter)} />}
    </div>
  );
}
