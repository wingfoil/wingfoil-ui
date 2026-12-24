// task-124 (bug-067): a navigation of the timing suite that fails with `net::ERR_NETWORK_CHANGED`
// (the host's network changed, not a timing result) is retried once and the retry is logged. Any
// other error, and a second failure, propagate unchanged. No import, so Vitest loads it without
// Playwright. Wrap the navigation only, never the timed part, so the retry is not in a measured time.

const NETWORK_CHANGED = 'net::ERR_NETWORK_CHANGED';

export function isNetworkChanged(error: unknown): boolean {
  return error instanceof Error && error.message.includes(NETWORK_CHANGED);
}

export async function retryNetworkChange<T>(
  navigate: () => Promise<T>,
  log: (line: string) => void = (line) => console.warn(line),
): Promise<T> {
  try {
    return await navigate();
  } catch (error) {
    if (!isNetworkChanged(error)) throw error;
    log(`navigation retried after ${NETWORK_CHANGED}: ${(error as Error).message}`);
    return navigate();
  }
}

/**
 * The timing suite's one setup-navigation boundary (task-124, AC-1): wraps a navigation function so
 * every call retries once on `net::ERR_NETWORK_CHANGED`. Only navigations that precede a measurement
 * go through it; a measurement and a write (`timeNavigation`, `timeWrite`) never do.
 */
export function setupNavigation<A extends unknown[], R>(
  navigate: (...args: A) => Promise<R>,
  log?: (line: string) => void,
): (...args: A) => Promise<R> {
  return (...args) => retryNetworkChange(() => navigate(...args), log);
}
