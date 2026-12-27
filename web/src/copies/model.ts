/**
 * The pure parts of the worktree surface (task-131; spec-013 §5, §7): the `copy` address parameter
 * and the refusal of an element read from a copy that does not hold it.
 */
import { ApiError } from '../api/client.js';

/** The key of the default copy: absent from the address, the same as no `copy` (spec-013 §5). */
export const DEFAULT_COPY = 'default';

/**
 * The `copy` search parameter: a text only. `default` and an empty or other value are no copy; the
 * server decides whether a key is known (a 400 `unknown-copy` is shown as such).
 */
export function copySearch(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' && value !== DEFAULT_COPY ? value : undefined;
}

/** The search part of a link to a copy: none for the default copy. */
export function copyKey(key: string): { copy?: string } {
  const copy = copySearch(key);
  return copy !== undefined ? { copy } : {};
}

/**
 * The copy a 404 `not-found` names in its `detail.copy` (spec-013 §7): the element is not on it.
 * `undefined` for any other error, which stays the generic answer.
 */
export function notOnCopy(error: unknown): { key: string; label: string } | undefined {
  if (!(error instanceof ApiError) || error.status !== 404 || error.code !== 'not-found') return undefined;
  const detail = error.detail;
  if (typeof detail !== 'object' || detail === null) return undefined;
  const copy = (detail as Record<string, unknown>)['copy'];
  if (typeof copy !== 'object' || copy === null) return undefined;
  const { key, label } = copy as Record<string, unknown>;
  return typeof key === 'string' && typeof label === 'string' ? { key, label } : undefined;
}
