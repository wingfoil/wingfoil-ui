/**
 * The home page `/` (task-107, D107-1 … D107-5): one card per listed project, in the list's order,
 * from `GET /api/projects` joined by id with `GET /api/projects/summary`; *Add project…* after the
 * cards; with no project listed, the sentence and *Add project…* only.
 */
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from 'react-aria-components';
import { FormattedMessage } from 'react-intl';
import { projectsQuery, projectsSummaryQuery } from '../api/queries.js';
import { useAddProject } from '../shell/add-project.js';
import { TITLES, usePageTitle } from '../shell/page-title.js';
import { ProjectCard } from './ProjectCard.js';
import './home.css';

/** The body of `/`. */
export function HomePage(): ReactNode {
  usePageTitle(TITLES.projects);
  const addProject = useAddProject();
  const list = useQuery(projectsQuery());
  const projects = list.data?.projects ?? [];
  const summary = useQuery(projectsSummaryQuery(projects.length > 0));
  const byId = new Map(summary.data?.projects.map((item) => [item.id, item]));
  return (
    <main id="main" className="shell-main" tabIndex={-1}>
      <div className="page">
        <h1>
          <FormattedMessage id="projects.start.title" />
        </h1>
        {projects.length === 0 ? (
          <p className="page-intro">
            <FormattedMessage id="projects.start.intro" />
          </p>
        ) : null}
        {summary.isError ? (
          <p className="home-error" role="alert">
            <FormattedMessage id="home.summary.failed" />
          </p>
        ) : null}
        {projects.length > 0 ? (
          <p className="home-reading" role="status">
            {summary.isFetching ? <FormattedMessage id="home.card.reading" /> : null}
          </p>
        ) : null}
        {projects.length > 0 ? (
          <ul className="home-cards">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} summary={byId.get(project.id)} />
              </li>
            ))}
          </ul>
        ) : null}
        <Button className="button button-primary" onPress={addProject.show}>
          <FormattedMessage id="projects.start.add" />
        </Button>
      </div>
    </main>
  );
}
