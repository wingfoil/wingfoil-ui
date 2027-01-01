/**
 * The tree of the Files page (ux-reference §4.13; task-137): the ARIA tree pattern — `role=tree`,
 * `treeitem`, `group`, a roving tabindex, Up/Down/Home/End move, Right expands or enters, Left
 * collapses or goes to the parent, Enter/Space chooses — one directory level per request, loaded on
 * first expand. A changed file carries its status as text and a letter, never colour alone.
 */
import { useQuery } from '@tanstack/react-query';
import { useCallback, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { filesTreeQuery } from '../routes/files.js';
import type { FileTreeEntry } from './types.js';

/** Props of {@link FilesTree}. */
export interface FilesTreeProps {
  pid: string;
  /** The chosen path (`''` for none). */
  selected: string;
  /** The directories shown open. */
  expanded: ReadonlySet<string>;
  /** The item that takes the Tab stop (`null`: the first of the root). */
  focus: string | null;
  onFocus(path: string): void;
  onToggle(path: string, open: boolean): void;
  onChoose(path: string): void;
}

interface LevelProps extends FilesTreeProps {
  path: string;
  depth: number;
  root: boolean;
}

const LETTER: Record<string, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
  untracked: 'U',
  conflicted: '!',
  changed: '•',
};

/** The id of a directory's child group: the group its treeitem owns (`aria-owns`). */
function groupId(path: string): string {
  return 'files-group-' + encodeURIComponent(path);
}

function Entry(props: LevelProps & { entry: FileTreeEntry; tabStop: boolean }): ReactNode {
  const { entry, depth, expanded, selected, tabStop } = props;
  const isDir = entry.kind === 'directory';
  const open = isDir && expanded.has(entry.path);
  const status = entry.status && LETTER[entry.status] ? entry.status : undefined;
  // An open directory owns its group: its name is its own row, not the names of the items it owns.
  const base = 'files-label-' + encodeURIComponent(entry.path);
  const nameId = base + '-name';
  const statusId = base + '-status';
  const governedId = base + '-governed';
  const labelledby = [nameId, status ? statusId : '', entry.governed ? governedId : ''].filter(Boolean).join(' ');
  return (
    <li role="none">
      <div
        role="treeitem"
        className={`files-item${entry.path === selected ? ' files-item-selected' : ''}`}
        style={{ paddingInlineStart: `${depth * 16 + 8}px` }}
        tabIndex={tabStop ? 0 : -1}
        aria-level={depth + 1}
        aria-selected={entry.path === selected}
        {...(isDir ? { 'aria-expanded': open } : {})}
        {...(open ? { 'aria-owns': groupId(entry.path), 'aria-labelledby': labelledby } : {})}
        data-path={entry.path}
        data-kind={entry.kind}
        onFocus={() => props.onFocus(entry.path)}
        onClick={() => (isDir ? props.onToggle(entry.path, !open) : props.onChoose(entry.path))}
      >
        <span
          className="files-twisty"
          aria-hidden="true"
          data-twisty={isDir ? (open ? 'expanded' : 'collapsed') : 'none'}
        />
        <span className="files-name" id={nameId}>
          {entry.label}
        </span>
        {status && (
          <span className={`files-status files-status-${status}`} id={statusId}>
            <span aria-hidden="true">{LETTER[status]}</span> <FormattedMessage id="files.status" values={{ status }} />
          </span>
        )}
        {entry.governed && (
          <span className="files-status files-status-governed" id={governedId}>
            <FormattedMessage id="files.governed.note" />
          </span>
        )}
      </div>
      {open && <Level {...props} path={entry.path} depth={depth + 1} root={false} />}
    </li>
  );
}

function Level(props: LevelProps): ReactNode {
  const { pid, path, root, focus } = props;
  const id = root ? undefined : groupId(path);
  const answer = useQuery(filesTreeQuery(pid, path));
  const level = answer.data;
  if (!level) {
    return answer.error ? null : (
      <ul id={id} role={root ? 'none' : 'group'} className="files-level">
        <li role="none" className="muted">
          <FormattedMessage id="files.loading" />
        </li>
      </ul>
    );
  }
  const first = level.entries[0]?.path;
  return (
    <ul id={id} role={root ? 'none' : 'group'} className="files-level">
      {level.git === 'unavailable' && root && (
        <li role="none" className="muted">
          <FormattedMessage id="files.tree.gitUnavailable" />
        </li>
      )}
      {level.entries.map((entry) => (
        <Entry
          key={entry.path}
          {...props}
          entry={entry}
          tabStop={focus === null ? root && entry.path === first : focus === entry.path}
        />
      ))}
      {(level.more ?? 0) > 0 && (
        <li role="none" className="muted">
          <FormattedMessage id="files.more" values={{ count: level.more }} />
        </li>
      )}
    </ul>
  );
}

/** The tree. */
export function FilesTree(props: FilesTreeProps): ReactNode {
  const intl = useIntl();
  const tree = useRef<HTMLDivElement>(null);
  const { onToggle, onChoose, expanded } = props;

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const items = [...(tree.current?.querySelectorAll<HTMLElement>('[role=treeitem]') ?? [])];
      const current = (event.target as HTMLElement).closest<HTMLElement>('[role=treeitem]');
      if (!current) return;
      const at = items.indexOf(current);
      const path = current.dataset.path ?? '';
      const isDir = current.dataset.kind === 'directory';
      const open = expanded.has(path);
      const go = (item: HTMLElement | undefined) => {
        event.preventDefault();
        item?.focus();
      };
      switch (event.key) {
        case 'ArrowDown':
          return go(items[at + 1]);
        case 'ArrowUp':
          return go(items[at - 1]);
        case 'Home':
          return go(items[0]);
        case 'End':
          return go(items[items.length - 1]);
        case 'ArrowRight':
          if (isDir && !open) {
            event.preventDefault();
            onToggle(path, true);
          } else if (isDir) {
            // a child belongs to the group this directory owns: none for an empty, loading or failed level
            const next = items[at + 1];
            if (next?.dataset.path?.startsWith(path + '/')) go(next);
          }
          return;
        case 'ArrowLeft':
          if (isDir && open) {
            event.preventDefault();
            onToggle(path, false);
          } else {
            const slash = path.lastIndexOf('/');
            const parent = slash < 0 ? '' : path.slice(0, slash);
            go(items.find((i) => parent !== '' && i.dataset.path === parent));
          }
          return;
        case 'Enter':
        case ' ':
          event.preventDefault();
          if (isDir) onToggle(path, !open);
          else onChoose(path);
          return;
      }
    },
    [expanded, onToggle, onChoose],
  );

  return (
    <div
      ref={tree}
      role="tree"
      className="files-tree"
      aria-label={intl.formatMessage({ id: 'files.tree.label' })}
      onKeyDown={onKeyDown}
    >
      <Level {...props} path="" depth={0} root />
    </div>
  );
}
