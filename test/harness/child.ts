// task-123, bug-068 — runs a script in a child Node process under a watchdog: a child that does not
// end is killed (`signal` `SIGTERM`); a child that is only slow to start, inside the watchdog, is not.
import { spawnSync } from 'node:child_process';

export interface ChildRun {
  signal: NodeJS.Signals | null;
  stdout: string;
}

export function runInChild(script: string, watchdogMs: number): ChildRun {
  const run = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: watchdogMs });
  return { signal: run.signal, stdout: run.stdout };
}
