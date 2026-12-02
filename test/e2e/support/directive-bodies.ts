/**
 * Controlled directive bodies for the e2e scenarios (task-088, review round 7, R7-1). The custom
 * fixture imports this repository's `.wingfoil/`, whose `wingfoil-cli` grows with every release and
 * is within the render budget today (128 KiB / 2 000 lines, approver ruling after review round 7) but
 * would be shown as *Source* under a notice once it crosses it. A scenario that exercises the *rendered* directive page therefore commits a body of its
 * own, small enough to stay rendered whatever the repository's directive becomes; a scenario that
 * exercises the fallback commits a body above the budget on purpose.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Fixture } from '../../harness/fixtures/index.js';
import { commitFile } from './events.js';

/** The id, title and file of the directive the scenarios open. */
export const CLI_DIRECTIVE = {
  id: 'wingfoil-cli',
  title: 'Using the pinned WingFoil CLI',
  file: '.wingfoil/directives/custom/wingfoil-cli.md',
} as const;

/** The heading the controlled body opens with (the page's only level-1 heading). */
export const CONTROLLED_H1 = `Directive — ${CLI_DIRECTIVE.title}`;

/** The second-level heading of the controlled body (the one with the table). */
export const CONTROLLED_H2 = 'Known behaviours (0.3.2)';

/** The frontmatter of the fixture's own file, so the id, title, kind and tags stay the CLI's. */
async function frontmatterOf(fx: Fixture): Promise<string> {
  const text = await readFile(path.join(fx.dir, CLI_DIRECTIVE.file), 'utf8');
  const end = text.indexOf('\n---\n', 4);
  if (!text.startsWith('---\n') || end < 0) throw new Error(`${CLI_DIRECTIVE.file}: no frontmatter`);
  return text.slice(0, end + 5);
}

/** A body within the budget: a title, a section, a table wide enough to scroll, and a link. */
const CONTROLLED_BODY = [
  `# ${CONTROLLED_H1}`,
  '',
  '**Version:** 1.0 · a controlled body of the e2e scenarios.',
  '',
  `## ${CONTROLLED_H2}`,
  '',
  '| ID | Behaviour | Note |',
  '|----|-----------|------|',
  `| W-01 | ${'A behaviour of the pinned CLI, described at length so the table is wide. '.repeat(6).trim()} | ${'A note. '.repeat(30).trim()} |`,
  `| W-02 | Another behaviour. | A short note. |`,
  '',
  'See [the testing directive](../built-in/testing.md).',
  '',
].join('\n');

/** Replace the body of the fixture's `wingfoil-cli` with {@link CONTROLLED_BODY} (within the render budget). */
export async function commitControlledCliDirective(fx: Fixture): Promise<void> {
  await commitFile(
    fx,
    CLI_DIRECTIVE.file,
    `${await frontmatterOf(fx)}\n${CONTROLLED_BODY}`,
    'chore(wingfoil): a controlled wingfoil-cli directive body, within the render budget',
  );
}

/** The directive the above-budget scenarios open (an id of its own, so the list stays one row each). */
export const OVERSIZE_DIRECTIVE = { id: 'oversize', title: 'An oversize directive' } as const;

/** Commit a directive of more than 2 000 lines (the budget's line limit) as a custom directive. */
export async function commitOversizeDirective(fx: Fixture): Promise<void> {
  const frontmatter = [
    '---',
    `id: ${OVERSIZE_DIRECTIVE.id}`,
    `name: "${OVERSIZE_DIRECTIVE.title}"`,
    'type: directive',
    'kind: custom',
    `title: "${OVERSIZE_DIRECTIVE.title}"`,
    'tags: [custom, e2e]',
    '---',
    '',
  ].join('\n');
  const body = `# Directive — ${OVERSIZE_DIRECTIVE.title}\n\n${'A line of an oversize body.\n\n'.repeat(1100)}`;
  await commitFile(
    fx,
    `.wingfoil/directives/custom/${OVERSIZE_DIRECTIVE.id}.md`,
    `${frontmatter}${body}`,
    'chore(wingfoil): an oversize directive, above the render budget',
  );
}
