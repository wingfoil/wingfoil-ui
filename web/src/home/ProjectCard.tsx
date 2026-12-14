/**
 * One project's card on the home page (task-107, D107-4): an available project is one link to its
 * Today whose accessible name carries the project and its figures; an unavailable one is text with
 * its reason and no figure (S-16.4). The figures are rendered as served: nothing is computed here.
 */
import type { ProjectListItem, ProjectSummaryItem } from '@wingfoil-ui/contracts';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useIntl } from 'react-intl';
import { AVAILABILITY_REASONS } from '../shell/availability.js';
import './home.css';

/** A reason code as the select argument of the catalogue (`no-linked-elements` → `noLinkedElements`). */
const camel = (code: string): string => code.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Props of {@link ProjectCard}. */
export interface ProjectCardProps {
  project: ProjectListItem;
  /** The project's summary item; `undefined` until the summary is read, or when it failed. */
  summary: ProjectSummaryItem | undefined;
  /** Whether the summary request is still running. */
  reading: boolean;
}

/** The card of `project`. */
export function ProjectCard({ project, summary, reading }: ProjectCardProps): ReactNode {
  const intl = useIntl();
  const unavailableReason =
    project.availability !== 'ok'
      ? AVAILABILITY_REASONS[project.availability]
      : summary?.state === 'unavailable'
        ? camel(summary.reason.code)
        : undefined;
  if (unavailableReason !== undefined) {
    return (
      <div className="home-card home-card-unavailable">
        <span className="home-card-name">{project.name}</span>
        <span className="home-card-line">
          {intl.formatMessage({ id: 'home.card.unavailable' }, { reason: unavailableReason })}
        </span>
      </div>
    );
  }
  const completion = summary?.state === 'shown' ? summary.completion : undefined;
  const requiresYou = summary?.state === 'shown' ? summary.requiresYou : undefined;
  // The two figure lines, as shown; the accessible name is the name and these same words
  // (label-in-name, WCAG 2.5.3, D107-4). Without figures the name comes from the content.
  const lines =
    completion === undefined || requiresYou === undefined
      ? null
      : {
          completion:
            completion.state === 'shown'
              ? intl.formatMessage({ id: 'home.card.completion' }, { percent: completion.percent })
              : intl.formatMessage({ id: 'home.card.completionReason' }, { code: camel(completion.reason.code) }),
          count:
            requiresYou.state === 'shown'
              ? intl.formatMessage({ id: 'home.card.count' }, { count: requiresYou.count, view: requiresYou.view })
              : intl.formatMessage({ id: 'home.card.countReason' }, { code: camel(requiresYou.reason.code) }),
        };
  // One message, so that the key build names every select option it renders (X-09.1).
  const label =
    lines && completion && requiresYou
      ? intl.formatMessage(
          { id: 'home.card.name' },
          {
            name: project.name,
            completion: completion.state === 'shown' ? 'shown' : camel(completion.reason.code),
            percent: completion.state === 'shown' ? completion.percent : 0,
            requires: requiresYou.state === 'shown' ? 'shown' : camel(requiresYou.reason.code),
            count: requiresYou.state === 'shown' ? requiresYou.count : 0,
            view: requiresYou.state === 'shown' ? requiresYou.view : 0,
          },
        )
      : undefined;
  return (
    <Link to="/p/$pid" params={{ pid: project.id }} className="home-card home-card-link" aria-label={label}>
      <span className="home-card-name">{project.name}</span>
      {lines === null ? (
        reading ? (
          <>
            {' '}
            <span className="home-card-line">{intl.formatMessage({ id: 'home.card.reading' })}</span>
          </>
        ) : null
      ) : (
        <>
          {' '}
          <span className="home-card-line">{lines.completion}</span>{' '}
          <span className="home-card-line">{lines.count}</span>
        </>
      )}
    </Link>
  );
}
