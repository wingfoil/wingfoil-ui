/**
 * The pure part of Configuration › Identity (task-129): the project header's identity as the tab
 * shows it. Same rules as the header's notices (`project/model.ts`): an unreadable DNA is *team
 * unknown*, whatever the identity says (S-27.1).
 */
import type { IdentitySource, ProjectHeaderResponse } from '@wingfoil-ui/contracts';

export type { IdentitySource };

/** What the tab shows. */
export type IdentityModel =
  | {
      kind: 'member';
      email: string;
      source: IdentitySource | undefined;
      name: string;
      roles: string[];
      roleViews: string[];
      roleView: string | null;
    }
  | { kind: 'notInTeam'; email: string; source: IdentitySource | undefined }
  | { kind: 'ambiguous'; email: string; source: IdentitySource | undefined; members: string[] }
  | { kind: 'noIdentity' }
  | { kind: 'teamUnknown'; email: string; source: IdentitySource | undefined };

/** The model of `header`'s identity. */
export function identityModel(header: ProjectHeaderResponse): IdentityModel {
  const id = header.identity;
  switch (id.kind) {
    case 'member':
      return {
        kind: 'member',
        email: id.email,
        source: id.source,
        name: id.name,
        roles: id.roles,
        roleViews: header.roleViews,
        roleView: header.roleView,
      };
    case 'not-in-team':
      return header.dnaError
        ? { kind: 'teamUnknown', email: id.email, source: id.source }
        : { kind: 'notInTeam', email: id.email, source: id.source };
    case 'ambiguous':
      return { kind: 'ambiguous', email: id.email, source: id.source, members: id.members };
    case 'no-identity':
      return { kind: 'noIdentity' };
  }
}
