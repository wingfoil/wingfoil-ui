/** The command palette's index (spec-016 §2, `contracts/api/palette.schema.json`) — v0.3.3. */
import type { TodayAction } from './today.js';

/** One element of the index. */
export interface PaletteEntry {
  id: string;
  /** The short id (spec-011 §1); absent when the element has none. */
  shortId?: string;
  title: string;
  type: string;
  status: string;
}

/** A pending action of the index: the element and what its row asks of the user. */
export interface PaletteAction extends PaletteEntry {
  action: TodayAction;
}

/** `GET /api/p/:pid/palette`. */
export interface PaletteResponse {
  elements: PaletteEntry[];
  /** The elements left out (cap, size, over-long fields). */
  elementsMore: number;
  actions: PaletteAction[];
  actionsState: 'shown' | 'not-in-team' | 'unavailable';
  actionsMore: number;
}
