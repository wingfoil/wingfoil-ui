/**
 * The command palette (US-S-20, spec-016 §4–§6): the header's *Search* button, the Ctrl/⌘+K shortcut
 * and the dialog. A modal dialog with a combobox on a listbox; the entries are searched in the page
 * (`rank.ts`). It closes with *Close* or Escape — not with a click outside it, `ux-reference.md` §5
 * *Modal dismissal* — and the focus returns to the opener. Acting on an entry closes it, then
 * navigates; the palette never runs a verb. Every label is rendered as text.
 */
import { useQuery } from '@tanstack/react-query';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { FormattedMessage, useIntl } from 'react-intl';
import { ApiError } from '../api/client.js';
import { paletteQuery, projectsQuery } from '../api/queries.js';
import { navGroups } from '../routes/nav.js';
import { ErrorText } from '../shell/ErrorText.js';
import { HeaderEnd } from '../shell/header-slot.js';
import { SearchIcon } from '../shell/icons.js';
import { buildEntries } from './entries.js';
import { rank, type PaletteItem } from './rank.js';
import './palette.css';

const isMac = (): boolean => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** Whether `target` is a text field other than the palette's own input. */
function isOtherTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement) || target.closest('[data-palette-input]')) return false;
  const editable = target.getAttribute('contenteditable');
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.isContentEditable === true ||
    (editable !== null && editable !== 'false')
  );
}

/** Calls `toggle` on Ctrl+K / ⌘K at the document, unless another text field has the keys. */
function useShortcut(toggle: () => void): void {
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
      if (event.ctrlKey === event.metaKey || isOtherTextField(event.target)) return;
      event.preventDefault();
      toggle();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [toggle]);
}

/** Props of {@link Palette}. */
export interface PaletteProps {
  pid: string;
}

/** The palette of project `pid`: its button in the header and its dialog. */
export function Palette({ pid }: PaletteProps): ReactNode {
  const [open, setOpen] = useState(false);
  const isOpen = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    isOpen.current = open;
  }, [open]);
  const show = useCallback(() => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, []);
  /** Closes; the focus returns to the opener unless the palette closes to navigate (spec-016 §6). */
  const restore = useRef(false);
  const close = useCallback((restoreFocus = true) => {
    restore.current = restoreFocus;
    setOpen(false);
  }, []);
  useEffect(() => {
    if (open || !restore.current) return;
    restore.current = false;
    // Once the dialog is unmounted: at once, and again after the overlay's own focus handling.
    opener.current?.focus();
    const frame = requestAnimationFrame(() => opener.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);
  useShortcut(useCallback(() => (isOpen.current ? close() : show()), [show, close]));
  const mac = isMac();
  return (
    <>
      <HeaderEnd>
        <button
          type="button"
          className="button palette-trigger"
          aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
          onClick={show}
        >
          <SearchIcon />
          <span className="palette-trigger-label">
            <FormattedMessage id="palette.search" />
          </span>
          <kbd className="palette-keys">
            <FormattedMessage id="palette.shortcut" values={{ mac }} />
          </kbd>
        </button>
      </HeaderEnd>
      <ModalOverlay
        className="modal-overlay"
        isOpen={open}
        onOpenChange={(next) => (next ? show() : close())}
        isDismissable={false}
      >
        <Modal className="modal palette-modal">
          <PaletteDialog pid={pid} onClose={close} />
        </Modal>
      </ModalOverlay>
    </>
  );
}

function asApiError(error: Error): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, 'internal', error.message, undefined);
}

/** The dialog's content, mounted while the palette is open (its state is the query and the highlight). */
function PaletteDialog({ pid, onClose }: PaletteProps & { onClose(restoreFocus?: boolean): void }): ReactNode {
  const intl = useIntl();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [announced, setAnnounced] = useState('');
  const index = useQuery(paletteQuery(pid));
  const projects = useQuery(projectsQuery());

  const groups = useMemo(() => navGroups(Object.values(router.routesById)), [router]);
  const viewPaths = useMemo(() => groups.flatMap((g) => g.items.map((i) => i.to as string)), [groups]);
  const entries = useMemo(
    () =>
      buildEntries({
        pid,
        pages: groups.flatMap((g) => g.items.map((i) => ({ label: intl.formatMessage(i.label), to: i.to as string }))),
        projects: projects.data?.projects ?? [],
        pathname,
        viewPaths,
        index: index.data,
        text: {
          project: (name) => intl.formatMessage({ id: 'palette.project' }, { name }),
          action: (action, ref, title) => `${intl.formatMessage({ id: 'today.action' }, { action })} ${ref} · ${title}`,
          ingestion: intl.formatMessage({ id: 'palette.ingestion' }),
        },
      }),
    [pid, groups, intl, projects.data, pathname, viewPaths, index.data],
  );
  const { results, total } = useMemo(() => rank(entries, query), [entries, query]);
  const current = results.length === 0 ? -1 : Math.min(active, results.length - 1);
  const optionId = (i: number): string => `${listId}-${i}`;

  // The active option stays visible in the scrolling list whenever the highlight or the results
  // change; the focus stays on the input (the list is scrolled, not focused).
  const activeId = current >= 0 ? optionId(current) : undefined;
  useEffect(() => {
    if (activeId === undefined) return;
    const option = document.getElementById(activeId);
    if (option !== null && typeof option.scrollIntoView === 'function') option.scrollIntoView({ block: 'nearest' });
  }, [activeId, results]);

  // The count is announced once typing settles (200 ms).
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(intl.formatMessage({ id: 'palette.count' }, { count: total })), 200);
    return () => clearTimeout(timer);
  }, [intl, total, query]);

  // The dialog is modal for assistive technology (React Aria's Dialog does not pass `aria-modal`).
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => dialogRef.current?.setAttribute('aria-modal', 'true'), []);
  // Escape closes it even when a click outside has moved the focus to the page (S-20.5).
  useEffect(() => {
    const onEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [onClose]);

  const act = (item: PaletteItem | undefined): void => {
    if (item === undefined || item.disabled === true) return;
    onClose(false);
    void router.navigate({ href: item.key });
  };

  // An Enter pressed while the index is still loading acts on the first result once it arrives.
  const enterPending = useRef(false);
  useEffect(() => {
    if (!enterPending.current || index.isPending) return;
    enterPending.current = false;
    act(results[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index.isPending, results]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((Math.max(current, 0) + step + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (results.length === 0 && index.isPending) enterPending.current = true;
      else act(results[current]);
    }
  };

  const empty = query.trim() === '';
  const state = index.data?.actionsState;
  return (
    <Dialog ref={dialogRef} className="dialog palette" aria-label={intl.formatMessage({ id: 'palette.dialog.label' })}>
      <div className="palette-head">
        <input
          data-palette-input=""
          className="palette-input"
          role="combobox"
          aria-label={intl.formatMessage({ id: 'palette.input.label' })}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listId}
          {...(current >= 0 ? { 'aria-activedescendant': optionId(current) } : {})}
          placeholder={intl.formatMessage({ id: 'palette.input.placeholder' })}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            enterPending.current = false;
          }}
          onKeyDown={onKeyDown}
        />
        <Button className="button button-quiet" onPress={() => onClose()}>
          <FormattedMessage id="common.action.close" />
        </Button>
      </div>
      <div className="visually-hidden" aria-live="polite">
        {announced}
      </div>
      <div className="palette-notes">
        {index.isPending && (
          <p>
            <FormattedMessage id="palette.loading" />
          </p>
        )}
        {index.isError && index.data === undefined && (
          <div role="alert">
            <ErrorText error={asApiError(index.error)} />
          </div>
        )}
        {empty && state === 'not-in-team' && (
          <p>
            <FormattedMessage id="palette.actions.notInTeam" />
          </p>
        )}
        {empty && state === 'unavailable' && (
          <p>
            <FormattedMessage id="palette.actions.unavailable" />
          </p>
        )}
        {index.data !== undefined && index.data.elementsMore > 0 && (
          <p>
            <FormattedMessage id="palette.elementsMore" values={{ count: index.data.elementsMore }} />
          </p>
        )}
      </div>
      <div
        className="palette-list"
        role="listbox"
        id={listId}
        aria-label={intl.formatMessage({ id: 'palette.listbox.label' })}
      >
        {results.map((item, i) => (
          <div
            key={`${item.kind}:${item.key}:${i}`}
            id={optionId(i)}
            role="option"
            className="palette-option"
            aria-selected={i === current}
            {...(item.disabled === true ? { 'aria-disabled': true } : {})}
            onMouseMove={() => setActive(i)}
            onClick={() => act(item)}
          >
            <span>{item.label}</span>
            {item.kind === 'ingestion' && (
              <span className="muted palette-soon">
                <FormattedMessage id="palette.ingestion.soon" />
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="palette-notes">
        {results.length === 0 && !empty && (
          <>
            <p>
              <FormattedMessage id="palette.noMatch" />
            </p>
            <p className="muted">
              <FormattedMessage id="palette.archived" />
            </p>
          </>
        )}
        {total > results.length && (
          <p>
            <FormattedMessage id="palette.showing" values={{ shown: results.length, total }} />
          </p>
        )}
      </div>
    </Dialog>
  );
}
