// task-123, bug-068, AC-2 — the test of the alias-bound test's child runner (`runInChild`): the
// watchdog still ends a child whose parse does not terminate, and does not end a child that is only
// slow to start (an injected startup delay), whatever the machine's load.
import { describe, expect, it } from 'vitest';
import { runInChild } from './child.js';

describe('AC-2 task-123 runInChild', () => {
  it('a child that never ends is killed at the watchdog and reported by its signal', () => {
    const run = runInChild('setInterval(() => {}, 1000);', 1_000);
    expect(run.signal).toBe('SIGTERM');
  }, 20_000);

  it('a child slow to start, inside the watchdog, is not killed and its output is returned', () => {
    const script = `
      const end = Date.now() + 2000;
      while (Date.now() < end) {}
      process.stdout.write(JSON.stringify({ ok: true }));
    `;
    const run = runInChild(script, 10_000);
    expect(run.signal).toBeNull();
    expect(JSON.parse(run.stdout)).toEqual({ ok: true });
  }, 20_000);
});
