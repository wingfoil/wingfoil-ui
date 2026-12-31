/**
 * The entries of the command palette (spec-016 §4): the pages of the sidebar, the other projects,
 * the coming ingestion, and the elements and pending actions of the project's index. Every key is a
 * client path built from keys with each segment through `encodeURIComponent` (REQ-SEC-04): a typed
 * query never becomes a path.
 */
import type { PaletteResponse, ProjectListItem } from '@wingfoil-ui/contracts';
import { switchTarget } from '../shell/switch-target.js';
import type { PaletteItem } from './rank.js';

/** A view of the sidebar: its text and its route path (`/p/$pid/<view>`). */
export interface PalettePage {
  label: string;
  to: string;
}

/** What {@link buildEntries} reads. */
export interface EntryInputs {
  pid: string;
  pages: readonly PalettePage[];
  projects: readonly ProjectListItem[];
  pathname: string;
  viewPaths: readonly string[];
  index: PaletteResponse | undefined;
  /** The texts of the catalogue. */
  text: {
    project(name: string): string;
    action(action: string, ref: string, title: string): string;
    ingestion: string;
  };
}

/** The element panel's address (spec-011 §2). */
export function elementPath(pid: string, id: string): string {
  return `/p/${encodeURIComponent(pid)}/e/${encodeURIComponent(id)}`;
}

/** Every entry of the palette, in the order the ranking breaks ties by. */
export function buildEntries(input: EntryInputs): PaletteItem[] {
  const { pid, index, text } = input;
  const root = `/p/${encodeURIComponent(pid)}`;
  const pages = input.pages.map((p): PaletteItem => ({
    kind: 'page',
    key: p.to.replace('$pid', encodeURIComponent(pid)) || root,
    label: p.label,
  }));
  const actions = (index?.actions ?? []).map((a): PaletteItem => ({
    kind: 'action',
    key: elementPath(pid, a.id),
    label: text.action(a.action, a.shortId ?? a.id, a.title),
    id: a.id,
    title: a.title,
    ...(a.shortId !== undefined ? { shortId: a.shortId } : {}),
  }));
  const elements = (index?.elements ?? []).map((e): PaletteItem => ({
    kind: 'element',
    key: elementPath(pid, e.id),
    label: `${e.shortId ?? e.id} · ${e.title}`,
    id: e.id,
    title: e.title,
    ...(e.shortId !== undefined ? { shortId: e.shortId } : {}),
  }));
  const projects = input.projects
    .filter((p) => p.id !== pid && p.availability === 'ok')
    .map((p): PaletteItem => ({
      kind: 'project',
      key: switchTarget(p.id, input.pathname, input.viewPaths),
      label: text.project(p.name),
    }));
  const ingestion: PaletteItem = { kind: 'ingestion', key: '', label: text.ingestion, disabled: true };
  return [...pages, ...actions, ...elements, ...projects, ingestion];
}
