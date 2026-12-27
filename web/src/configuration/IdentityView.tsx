/**
 * Configuration › Identity (US-S-12 S-12.4, US-S-13 S-13.4; ux-reference *Identity*; task-129): how
 * the console recognises the user, read-only. It reads only what the project header already serves
 * (`GET /api/p/:pid`): the git email with its source, the team member it matches and the member's
 * roles with the role views, or "not in the team" with the read-only effect and the link to *How to
 * join*. The email and the names are repository text, shown with visible escapes (`keyText`).
 */
import { useQuery } from '@tanstack/react-query';
import { useId, type ReactNode } from 'react';
import { defineMessages, FormattedMessage, useIntl, type MessageDescriptor } from 'react-intl';
import { Button } from 'react-aria-components';
import { ApiError } from '../api/client.js';
import { projectHeaderQuery } from '../api/queries.js';
import { useHowToJoin } from '../project/HowToJoin.js';
import { identityModel, type IdentityModel, type IdentitySource } from './identity-model.js';
import { ErrorText } from '../shell/ErrorText.js';
import { keyText } from '../text/key-text.js';

const SOURCES = defineMessages({
  environment: { id: 'settings.identity.source.environment' },
  repository: { id: 'settings.identity.source.repository' },
  global: { id: 'settings.identity.source.global' },
  system: { id: 'settings.identity.source.system' },
  unknown: { id: 'settings.identity.source.unknown' },
});

const LISTS = defineMessages({
  roles: { id: 'settings.identity.roles' },
  roleViews: { id: 'settings.identity.roleViews' },
  members: { id: 'settings.identity.members' },
});

/** The effect of an identity that is not a member of the team (S-13.1, S-13.2). */
function ReadOnlyEffect(): ReactNode {
  return (
    <p className="identity-effect">
      <FormattedMessage id="settings.identity.readOnly" />
    </p>
  );
}

/** One labelled fact: a term and its definition. */
function Fact({ term, children }: { term: ReactNode; children: ReactNode }): ReactNode {
  return (
    <>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </>
  );
}

/** The email and where it comes from. */
function EmailFacts({ email, source }: { email: string; source: IdentitySource | undefined }): ReactNode {
  return (
    <>
      <Fact term={<FormattedMessage id="settings.identity.email" />}>{keyText(email)}</Fact>
      <Fact term={<FormattedMessage id="settings.identity.source" />}>
        <FormattedMessage {...SOURCES[source ?? ('unknown' as const)]} />
      </Fact>
    </>
  );
}

/** A list of role chips with an accessible name. */
function ChipList({
  label,
  items,
  current,
  raw,
}: {
  label: MessageDescriptor;
  items: string[];
  current?: string | null;
  /** The items are already escaped. */
  raw?: boolean;
}): ReactNode {
  const intl = useIntl();
  return (
    <ul className="role-chips" aria-label={intl.formatMessage(label)}>
      {items.map((r) => (
        <li key={r} className="role-chip" {...(r === current ? { 'data-current': 'true' } : {})}>
          {raw ? r : keyText(r)}
        </li>
      ))}
    </ul>
  );
}

/** The content for one {@link IdentityModel}. */
function Body({ model }: { model: IdentityModel }): ReactNode {
  const join = useHowToJoin();
  switch (model.kind) {
    case 'member':
      return (
        <dl className="identity-facts">
          <EmailFacts email={model.email} source={model.source} />
          <Fact term={<FormattedMessage id="settings.identity.matched" />}>{keyText(model.name)}</Fact>
          <Fact term={<FormattedMessage id="settings.identity.roles" />}>
            <ChipList label={LISTS.roles} items={model.roles} />
          </Fact>
          <Fact term={<FormattedMessage id="settings.identity.roleViews" />}>
            <ChipList label={LISTS.roleViews} items={model.roleViews} current={model.roleView} />
            <p className="identity-help">
              <FormattedMessage id="settings.identity.roleViewsHelp" />
            </p>
          </Fact>
        </dl>
      );
    case 'notInTeam':
      return (
        <>
          <dl className="identity-facts">
            <EmailFacts email={model.email} source={model.source} />
            <Fact term={<FormattedMessage id="settings.identity.matched" />}>
              <FormattedMessage id="settings.identity.notInTeam" />
            </Fact>
          </dl>
          <ReadOnlyEffect />
          <Button className="button" onPress={join.show}>
            <FormattedMessage id="settings.identity.joinButton" />
          </Button>
        </>
      );
    case 'ambiguous':
      return (
        <>
          <dl className="identity-facts">
            <EmailFacts email={model.email} source={model.source} />
            <Fact term={<FormattedMessage id="settings.identity.members" />}>
              <ChipList label={LISTS.members} items={model.members.map(keyText)} raw />
            </Fact>
          </dl>
          <p>
            <FormattedMessage id="settings.identity.ambiguous" />
          </p>
          <ReadOnlyEffect />
        </>
      );
    case 'noIdentity':
      return (
        <>
          <p>
            <FormattedMessage id="settings.identity.noEmail" />
          </p>
          <ReadOnlyEffect />
        </>
      );
    case 'teamUnknown':
      return (
        <>
          <dl className="identity-facts">
            <EmailFacts email={model.email} source={model.source} />
          </dl>
          <p>
            <FormattedMessage id="settings.identity.teamUnknown" />
          </p>
        </>
      );
  }
}

/** The Identity tab of project `pid`. */
export function IdentityView({ pid }: { pid: string }): ReactNode {
  const headingId = useId();
  const header = useQuery(projectHeaderQuery(pid));
  let content: ReactNode;
  if (header.data !== undefined) content = <Body model={identityModel(header.data)} />;
  else if (header.error) {
    const error =
      header.error instanceof ApiError ? header.error : new ApiError(0, 'internal', header.error.message, undefined);
    content = (
      <div role="alert">
        <ErrorText error={error} />
      </div>
    );
  } else
    content = (
      <p role="status">
        <FormattedMessage id="settings.loading" />
      </p>
    );
  return (
    <section aria-labelledby={headingId} className="identity-tab settings-card">
      <h2 id={headingId} className="settings-card-title">
        <FormattedMessage id="settings.identity.title" />
      </h2>
      <div className="identity-body">
        <p className="identity-intro">
          <FormattedMessage id="settings.identity.intro" />
        </p>
        {content}
      </div>
    </section>
  );
}
