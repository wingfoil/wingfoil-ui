/** Decorative icons of the shell and of the DNA cards: hidden from assistive technology, coloured by `currentColor`. */
import type { ReactNode } from 'react';

/** The ▾ of a menu button. */
export function Chevron(): ReactNode {
  return (
    <svg className="chevron" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The × of a dismiss or close button. */
export function Cross(): ReactNode {
  return (
    <svg className="chevron" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M2 2 8 8M8 2 2 8" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The warning sign of a read-only notice (the text says it all: the icon is not the only signal). */
export function WarningSign(): ReactNode {
  return (
    <svg className="notice-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 1.5 15 14H1z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 6v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="12" r="0.9" fill="currentColor" />
    </svg>
  );
}

/** The bell of the notifications button (its accessible name says what it is). */
export function Bell(): ReactNode {
  return (
    <svg className="bell-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M4 11.5V7a4 4 0 0 1 8 0v4.5l1.2 1.2H2.8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M6.5 14a1.6 1.6 0 0 0 3 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** The ⓘ of a button that shows more about a line (its accessible name says what it shows). */
export function InfoSign(): ReactNode {
  return (
    <svg className="info-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.9" fill="currentColor" />
    </svg>
  );
}

/** The shared look of a card icon: a decorative 16 × 16 drawing, coloured by `currentColor`. */
const CARD_ICON = {
  className: 'card-icon',
  viewBox: '0 0 16 16',
  'aria-hidden': true,
  focusable: false,
} as const;

/** Four squares: the Modules card. */
export function ModulesIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <path
        d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Three layers: the Stack card. */
export function StackIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <path
        d="M8 2 14 5 8 8 2 5zM2 8l6 3 6-3M2 11l6 3 6-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A chip: the Technologies subtitle. */
export function TechnologiesIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <path
        d="M4.5 4.5h7v7h-7zM6 1.5v3M10 1.5v3M6 11.5v3M10 11.5v3M1.5 6h3M1.5 10h3M11.5 6h3M11.5 10h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cycle arrows: the Methodologies subtitle. */
export function MethodologiesIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <path
        d="M13 6A5 5 0 0 0 3.5 5M3 2.5V5.5H6M3 10a5 5 0 0 0 9.5 1M13 13.5V10.5H10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Two people: the Team and roles card. */
export function TeamIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <circle cx="5.5" cy="5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.5 13.5c0-2.4 1.8-4 4-4s4 1.6 4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10.5 3a2.2 2.2 0 0 1 0 4.2M12 9.8c1.5.5 2.5 1.8 2.5 3.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A branch fork: the badge of a worktree or branch (task-131); decorative, coloured by `currentColor`. */
export function WorktreeIcon(): ReactNode {
  return (
    <svg className="worktree-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <circle cx="4.5" cy="3.5" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="4.5" cy="12.5" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11.5" cy="5.5" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M4.5 5.2v5.6M11.5 7.2c0 2.6-3.5 2.2-6.2 4.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A folder: the Paths card. */
export function FolderIcon(): ReactNode {
  return (
    <svg {...CARD_ICON}>
      <path
        d="M1.5 3.5h4.5l1.5 1.8h7v7.7h-13z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The magnifier of the header's Search button at a narrow width (task-135). */
export function SearchIcon(): ReactNode {
  return (
    <svg className="search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm3.3 7.8 3.2 3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
