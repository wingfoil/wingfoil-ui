// task-121 review rework (N-161 items 2, 3 and 5): the pending `step` named for each stand-in that
// stalls one step of the check, a late discovery after a newer check, the shared state a late
// helper must not overwrite, and a check slower than the process timeout but under the read bound.
// Controlled completion and an injected clock (fake timers): no wall-clock wait, no real process.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CliNotFoundError, type ResolvedCli } from '../../../server/src/cli/discovery.js';
import { GitReads, type StatusEntry, type WorkingTreeStatus } from '../../../server/src/git/git.js';
import { DEFAULT_TIMEOUT_MS } from '../../../server/src/process/runner.js';
import { Fingerprinter } from '../../../server/src/snapshot/fingerprint.js';
import { ProjectSnapshot, ReadStalledError, READ_BOUND_MS } from '../../../server/src/snapshot/snapshot.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';
import { capturingLogger } from './stall.js';

const uiMarkGate = vi.hoisted(() => ({ hold: undefined as Promise<string> | undefined }));
vi.mock('../../../server/src/reads/ui-yaml.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../server/src/reads/ui-yaml.js')>();
  return {
    ...actual,
    uiYamlMark: (...args: Parameters<typeof actual.uiYamlMark>) => uiMarkGate.hold ?? actual.uiYamlMark(...args),
  };
});

afterEach(() => {
  vi.useRealTimers();
  uiMarkGate.hold = undefined;
});

const BOUND = 100;
const DROPPED = 'read pending past its bound: dropped';
const found: ResolvedCli = { source: 'path', projectRoot: '/fictional', file: '/fictional/wingfoil', prefixArgs: [] };
const never = <T>(): Promise<T> => new Promise<T>(() => undefined);

function status(head = 'a', extra: Partial<WorkingTreeStatus> = {}): WorkingTreeStatus {
  return { head: head.repeat(40), hash: '0123456789abcdef', entries: [], ...extra };
}

async function build(options: { readBoundMs?: number; discover?: () => Promise<ResolvedCli> } = {}) {
  const ws = await TempWorkspace.create('wfui-task-121-steps-');
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const git = new GitReads({ git: 'git', cwd: ws.dir, runner: { run: vi.fn() } });
  const spies = {
    status: vi.spyOn(git, 'status').mockResolvedValue(status()),
    email: vi.spyOn(git, 'emailSource').mockResolvedValue(undefined),
    remotes: vi.spyOn(git, 'remotes').mockResolvedValue([]),
    configValue: vi.spyOn(git, 'configValue').mockResolvedValue('origin'),
  };
  const logger = capturingLogger();
  const onChange = vi.fn();
  const discover = vi.fn(options.discover ?? (() => Promise.resolve(found)));
  const snapshot = new ProjectSnapshot({
    pid: 'steps',
    root: ws.dir,
    prefix: '',
    git,
    discover,
    cli: (resolved) => ({ resolved }) as never,
    logger,
    onChange,
    ...(options.readBoundMs !== undefined ? { readBoundMs: options.readBoundMs } : { readBoundMs: BOUND }),
  });
  return { ws, snapshot, git, spies, logger, onChange, discover };
}

/** Run `check()` to the bound with the clock moved by hand and answer the one warn entry. */
async function stalledAtBound(
  snapshot: ProjectSnapshot,
  logger: ReturnType<typeof capturingLogger>,
  entered: Promise<void> = Promise.resolve(),
) {
  const check = snapshot.check();
  const rejected = expect(check).rejects.toBeInstanceOf(ReadStalledError);
  // A step after real file reads is reached on real I/O: only then does the injected clock move.
  await entered;
  await vi.advanceTimersByTimeAsync(0);
  await vi.advanceTimersByTimeAsync(BOUND);
  await rejected;
  const entries = logger.warns.filter((w) => w.message === DROPPED);
  expect(entries).toHaveLength(1);
  return entries[0]!.object;
}

describe('task-121 item 2 — the warn entry names the step still pending', () => {
  it('email', async () => {
    const { ws, snapshot, spies, logger } = await build();
    try {
      spies.email.mockImplementation(() => never());
      expect(await stalledAtBound(snapshot, logger)).toMatchObject({ memo: 'check', kind: 'check', step: 'email' });
    } finally {
      await ws.dispose();
    }
  });

  it('branchRemote', async () => {
    const { ws, snapshot, spies, logger } = await build();
    try {
      spies.status.mockResolvedValue(status('a', { branch: 'main', upstream: 'origin/main' }));
      spies.configValue.mockImplementation(() => never());
      expect(await stalledAtBound(snapshot, logger)).toMatchObject({ memo: 'check', step: 'branchRemote' });
    } finally {
      await ws.dispose();
    }
  });

  it('fingerprint', async () => {
    const { ws, snapshot, logger } = await build();
    try {
      vi.spyOn(Fingerprinter.prototype, 'measure').mockImplementation(() => never());
      expect(await stalledAtBound(snapshot, logger)).toMatchObject({ memo: 'check', step: 'fingerprint' });
    } finally {
      vi.restoreAllMocks();
      await ws.dispose();
    }
  });

  it('uiMark', async () => {
    const { ws, snapshot, logger } = await build();
    try {
      uiMarkGate.hold = never<string>();
      expect(await stalledAtBound(snapshot, logger)).toMatchObject({ memo: 'check', step: 'uiMark' });
    } finally {
      await ws.dispose();
    }
  });

  it('discovery', async () => {
    let enter!: () => void;
    const entered = new Promise<void>((resolve) => (enter = resolve));
    const calls: (() => Promise<ResolvedCli>)[] = [
      () => Promise.reject(new CliNotFoundError('/fictional')),
      () => {
        enter();
        return never();
      },
    ];
    const { ws, snapshot, logger } = await build({
      discover: () => (calls.shift() ?? (() => Promise.resolve(found)))(),
    });
    try {
      await snapshot.check();
      await expect(snapshot.cli()).rejects.toBeInstanceOf(CliNotFoundError);
      expect(await stalledAtBound(snapshot, logger, entered)).toMatchObject({ memo: 'check', step: 'discovery' });
    } finally {
      await ws.dispose();
    }
  });
});

describe('task-121 item 3 — a dropped check that settles late changes nothing shared', () => {
  it('a late discovery after a newer check neither bumps the generation nor publishes', async () => {
    let release!: (cli: ResolvedCli) => void;
    let enter!: () => void;
    const entered = new Promise<void>((resolve) => (enter = resolve));
    const late = new Promise<ResolvedCli>((resolve) => {
      release = resolve;
    });
    const calls: (() => Promise<ResolvedCli>)[] = [
      () => Promise.reject(new CliNotFoundError('/fictional')), // the first generation: no CLI
      () => {
        enter();
        return late;
      }, // check 1's look: stalls
      () => Promise.resolve(found), // check 2's look: finds it
    ];
    const { ws, snapshot, spies, onChange, discover, logger } = await build({
      discover: () => (calls.shift() ?? (() => Promise.resolve(found)))(),
    });
    try {
      await snapshot.check();
      await expect(snapshot.cli()).rejects.toBeInstanceOf(CliNotFoundError);
      spies.status.mockResolvedValue(status('b'));
      await stalledAtBound(snapshot, logger, entered);
      spies.status.mockResolvedValue(status('c'));
      const newer = await snapshot.check();
      const cli = await snapshot.cli();
      const calledBefore = discover.mock.calls.length;
      const changesBefore = onChange.mock.calls.length;

      release(found);
      await vi.advanceTimersByTimeAsync(0);

      expect(snapshot.current()).toBe(newer);
      expect(onChange).toHaveBeenCalledTimes(changesBefore);
      expect(await snapshot.cli(), 'the newer generation is still the current one').toBe(cli);
      expect(discover).toHaveBeenCalledTimes(calledBefore);
    } finally {
      await ws.dispose();
    }
  });

  it('a late fingerprint leaves the cache and the marks of the newer check alone', async () => {
    const ws = await TempWorkspace.create('wfui-task-121-fp-');
    try {
      await writeFile(path.join(ws.dir, 'a.txt'), 'one');
      const entries: StatusEntry[] = [{ code: '??', path: 'a.txt' }];
      const fingerprinter = new Fingerprinter(ws.dir);
      const stale = await fingerprinter.measure(entries, () => false);
      expect(stale.marks.size, 'the late call still answers its own marks').toBe(1);
      expect(fingerprinter.lastMarks.size, 'but stores none').toBe(0);
      expect(fingerprinter.lastReads).toBe(0);
      await fingerprinter.measure(entries);
      expect(fingerprinter.lastMarks.size).toBe(1);
    } finally {
      await ws.dispose();
    }
  });
});

describe('task-121 item 5 — a check slower than the process timeout, under the read bound, is not cut', () => {
  it('a status read of twice the process timeout ends with the state, nothing logged', async () => {
    const slow = DEFAULT_TIMEOUT_MS * 2;
    expect(slow).toBeLessThan(READ_BOUND_MS);
    const { ws, snapshot, spies, logger } = await build({ readBoundMs: READ_BOUND_MS });
    try {
      spies.status.mockImplementation(
        () => new Promise<WorkingTreeStatus>((resolve) => setTimeout(() => resolve(status()), slow)),
      );
      const check = snapshot.check();
      await vi.advanceTimersByTimeAsync(slow);
      const state = await check;
      expect(state.key).toBeTruthy();
      expect(logger.warns.filter((w) => w.message === DROPPED)).toEqual([]);
    } finally {
      await ws.dispose();
    }
  });
});
