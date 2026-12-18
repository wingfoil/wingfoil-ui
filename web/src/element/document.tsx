/**
 * The element's summary and document (task-078; US-G-03, RP3-7 N6; ux-reference §4.2 v0.3;
 * D78-2 … D78-8), loaded on first use with markdown-it, as the Documentation and Directives views
 * are: the summary — the body's first paragraph rendered as Markdown — and *Open document*, a modal
 * dialog with the whole body *Rendered* (default) or as its *Source*. Shown by the element page and
 * the side panel alike (`ElementContent`).
 *
 * Rendering is the Documentation view's (`docs/render.ts`, adr-002: markdown-it with raw HTML shown
 * as text, DOMPurify last; `docs/links.ts`): relative links resolve against the element file's
 * folder, a Memory file opens its element page, an indexed document the Documentation view,
 * `http(s)` a new tab; images are never loaded. HTML comments are left out of the rendered summary
 * and document and kept in *Source* (the approver's Q2 (b)); heading ids are `eldoc-` (D78-5). The
 * body is document content shown as written (D56-2); the title is the server's escaped text (K1).
 */
import type { ElementDetail } from '@wingfoil-ui/contracts';
import { useRouter } from '@tanstack/react-router';
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import { FormattedMessage, useIntl } from 'react-intl';
import { useLinkLookup } from '../docs/link-lookup.js';
import { classifyLink, resolveLink, type LinkLookup } from '../docs/links.js';
import { RenderedArticle, useRenderTexts } from '../docs/RenderedArticle.js';
import { BoundedSource, RenderLoading, SkippedSummary } from '../docs/BoundedSource.js';
import { documentHref, finishDocument, type FinishOptions } from '../docs/render.js';
import { renderedHtml, useRenderedMarkdown } from '../docs/useRenderedMarkdown.js';
import '../docs/docs.css';
import { FrontmatterBox } from './FrontmatterBox.js';

/** The heading ids of an element's document (D78-5). */
const PREFIX = 'eldoc-';
const RENDERED = 'rendered';
const SOURCE = 'source';

/** While the lookup is loading every repository link waits. */
const WAITING: LinkLookup = { documents: new Set(), elements: undefined, probes: new Map() };

/** Props of {@link ElementDocument}. */
export interface ElementDocumentProps {
  pid: string;
  detail: ElementDetail;
}

/**
 * Gives the focus to `to` as the dialog holding it is removed, when `when` says the user closed it
 * (bug-062, task-118): the layout cleanup runs in the commit that removes the dialog, before any
 * frame or timer can see the focus on <body>. A focus that already moved elsewhere is left alone.
 */
function ReturnFocus({ to, when }: { to: { current: HTMLElement | null }; when: { current: boolean } }): null {
  useLayoutEffect(
    () => () => {
      const target = to.current;
      const active = document.activeElement;
      const held = active === null || active === document.body || active.closest('.element-document') !== null;
      if (when.current && target?.isConnected && held) target.focus({ preventScroll: true });
    },
    [to, when],
  );
  return null;
}

/** The summary and the document dialog of an element. */
export function ElementDocument({ pid, detail }: ElementDocumentProps): ReactNode {
  const intl = useIntl();
  const router = useRouter();
  const texts = useRenderTexts();
  const { body } = detail;
  const path = detail.element.path;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  // Set when the user closes the dialog (Escape, Close, a click outside), not when a link navigates.
  const closedByUser = useRef(false);
  // The nested modal's unmount leaves the focus on <body> until React Aria's frame-queued restore.
  // The side panel's `Dialog` refocuses itself when a 500 ms timer set at its mount finds <body>
  // focused (react-aria `useDialog`): under load the timer can fire in that gap and take the focus
  // to the panel's root (bug-062, task-118). The focus goes back to the trigger as the dialog is
  // removed (`ReturnFocus`), in the same commit, so no frame or timer sees <body>.
  const [mode, setMode] = useState<string>(RENDERED);
  /** The heading the dialog opens on (an anchor of the summary), else `''`. */
  const [target, setTarget] = useState('');
  const empty = body.trim() === '';
  // One parse by the render Worker gives the document and the summary (task-102), comments left out.
  const rendered = useRenderedMarkdown(empty ? undefined : body, {
    comments: 'drop',
    summary: true,
    page: { pid, id: detail.element.id },
  });
  const loading = rendered?.status === 'loading';
  const sourceReason = rendered?.status === 'source' ? rendered.reason : undefined;
  const outOfBound = sourceReason !== undefined;
  // Not rendered, the document is Source and Rendered is unavailable, whatever mode was chosen.
  const effectiveMode = outOfBound ? SOURCE : mode;

  const documentHtml = renderedHtml(rendered);
  const summary = (rendered?.status === 'rendered' && rendered.summary) || '';
  // One lookup for the whole body (the summary's links are some of them): nothing is read when no
  // link names a repository path (D78-6).
  const lookup = useLinkLookup(pid, path, documentHtml, { onlyWithRepositoryLinks: true });
  const options = useMemo<FinishOptions>(() => {
    const current = lookup ?? WAITING;
    return {
      pid,
      documentPath: path,
      classify: (href) => classifyLink(resolveLink(href, path), current),
      // An anchor of the element's own file stays in the article (`#fragment`, D78-5); another
      // document opens in the Documentation view.
      hrefOf: (to, fragment) => (to === path ? `#${encodeURIComponent(fragment)}` : documentHref(pid, to, fragment)),
      headingPrefix: PREFIX,
      ...texts,
    };
  }, [pid, path, lookup, texts]);
  const finishedSummary = useMemo(() => (summary === '' ? '' : finishDocument(summary, options)), [summary, options]);
  const finishedDocument = useMemo(
    () => (documentHtml === '' ? '' : finishDocument(documentHtml, options)),
    [documentHtml, options],
  );

  // A link selected inside the summary or the dialog navigates (the dialog goes with the old
  // address; from the side panel the address loses `panel=`, G-03.4).
  const navigate = useCallback(
    (href: string) => {
      setOpen(false);
      void router.navigate({ href });
    },
    [router],
  );
  const hrefOfAnchor = useCallback((fragment: string) => `#${encodeURIComponent(fragment)}`, []);
  const openOn = useCallback((fragment: string) => {
    setMode(RENDERED);
    setTarget(fragment);
    setOpen(true);
  }, []);

  return (
    <>
      {loading ? (
        // The Worker is parsing the body (task-102).
        <p className="element-summary muted" role="status">
          <FormattedMessage id="element.summary.loading" />
        </p>
      ) : finishedSummary === '' ? (
        // A summary not rendered (the render budget, task-088 N-050; the Worker's limits, task-102)
        // is not an absent one: the body may well begin with a paragraph, which *Open document*
        // shows as Source.
        <p className="element-summary">
          {sourceReason !== undefined ? (
            <SkippedSummary reason={sourceReason} />
          ) : (
            <FormattedMessage id="element.summary.none" />
          )}
        </p>
      ) : (
        <RenderedArticle
          as="div"
          className="element-summary"
          html={finishedSummary}
          focusOnShow={false}
          headingPrefix={PREFIX}
          onAnchor={openOn}
          pageKey={detail.element.id}
          hash=""
          hrefOf={hrefOfAnchor}
          onNavigate={navigate}
        />
      )}
      <DialogTrigger
        isOpen={open}
        onOpenChange={(next) => {
          closedByUser.current = !next;
          setOpen(next);
          if (!next) setTarget('');
        }}
      >
        <Button ref={trigger} className="button element-document-open">
          <FormattedMessage id="element.document.open" />
        </Button>
        <ModalOverlay className="modal-overlay">
          <Modal className="modal element-document-modal">
            <Dialog className="dialog element-document">
              {({ close }) => (
                <>
                  <ReturnFocus to={trigger} when={closedByUser} />
                  <div className="dialog-header">
                    <Heading slot="title" className="dialog-title">
                      {detail.element.title}
                    </Heading>
                    <Button className="button button-quiet" onPress={close}>
                      <FormattedMessage id="common.action.close" />
                    </Button>
                  </div>
                  <ToggleButtonGroup
                    className="segmented element-document-mode"
                    selectionMode="single"
                    disallowEmptySelection
                    selectedKeys={[effectiveMode]}
                    onSelectionChange={(keys) => {
                      const [next] = [...keys];
                      if (typeof next === 'string') setMode(next);
                    }}
                    aria-label={intl.formatMessage({ id: 'element.document.view' })}
                  >
                    <ToggleButton id={RENDERED} className="segmented-option" isDisabled={outOfBound}>
                      <FormattedMessage id="element.document.rendered" />
                    </ToggleButton>
                    <ToggleButton id={SOURCE} className="segmented-option">
                      <FormattedMessage id="element.document.source" />
                    </ToggleButton>
                  </ToggleButtonGroup>
                  <FrontmatterBox frontmatter={detail.frontmatter} />
                  {empty ? (
                    <p className="muted">
                      <FormattedMessage id="element.document.empty" />
                    </p>
                  ) : sourceReason !== undefined ? (
                    <BoundedSource
                      source={body}
                      reason={sourceReason}
                      label={intl.formatMessage({ id: 'element.document.source' })}
                    />
                  ) : effectiveMode === SOURCE ? (
                    // The body as written (comments included), as React text: nothing is interpreted.
                    <pre
                      className="element-document-source"
                      role="region"
                      tabIndex={0}
                      aria-label={intl.formatMessage({ id: 'element.document.source' })}
                    >
                      {body}
                    </pre>
                  ) : loading ? (
                    <RenderLoading />
                  ) : (
                    <RenderedArticle
                      className="element-document-body"
                      html={finishedDocument}
                      label={detail.element.title}
                      focusOnShow={false}
                      headingPrefix={PREFIX}
                      onAnchor="focus"
                      pageKey={detail.element.id}
                      hash={target}
                      hrefOf={hrefOfAnchor}
                      onNavigate={navigate}
                    />
                  )}
                </>
              )}
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    </>
  );
}

export default ElementDocument;
