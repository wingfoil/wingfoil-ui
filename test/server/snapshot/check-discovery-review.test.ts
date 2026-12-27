// task-121 review: a dropped discovery must not commit state or invalidate the CLI generation
// when it settles late (N-161 item 3, spec-012 Process Notes, 2026-12-24).
import { afterEach, expect, it, vi } from 'vitest';
import { CliNotFoundError, type ResolvedCli } from '../../../server/src/cli/discovery.js';
import { GitReads, type WorkingTreeStatus } from '../../../server/src/git/git.js';
import { ProjectSnapshot, ReadStalledError } from '../../../server/src/snapshot/snapshot.js';
import { TempWorkspace } from '../../harness/temp-workspace.js';

afterEach(() => vi.useRealTimers());

it('a check stalled in discovery keeps the previous state and a late discovery cannot revive its generation', async () => {
  const ws = await TempWorkspace.create('wfui-task-121-review-');
  try {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let status: WorkingTreeStatus = { head: 'a'.repeat(40), hash: '0123456789abcdef', entries: [] };
    const git = new GitReads({
      git: 'git',
      cwd: ws.dir,
      runner: { run: vi.fn() },
    });
    vi.spyOn(git, 'status').mockImplementation(async () => status);
    vi.spyOn(git, 'emailSource').mockResolvedValue(undefined);
    vi.spyOn(git, 'remotes').mockResolvedValue([]);
    const missing = new CliNotFoundError(ws.dir);
    let release!: (cli: ResolvedCli) => void;
    let entered!: () => void;
    const pending = new Promise<ResolvedCli>((resolve) => {
      release = resolve;
    });
    const started = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const discover = vi
      .fn<() => Promise<ResolvedCli>>()
      .mockResolvedValue({ source: 'path', projectRoot: ws.dir, file: '/fictional/wingfoil', prefixArgs: [] })
      .mockRejectedValueOnce(missing)
      .mockImplementationOnce(() => {
        entered();
        return pending;
      });
    const snapshot = new ProjectSnapshot({
      pid: 'review',
      root: ws.dir,
      prefix: '',
      git,
      discover,
      readBoundMs: 100,
      cli: () => {
        throw new Error('a dropped discovery invalidated the CLI generation');
      },
    });
    const previous = await snapshot.check();
    await expect(snapshot.cli()).rejects.toBe(missing);
    status = { ...status, head: 'b'.repeat(40) };
    const check = snapshot.check();
    const rejected = expect(check).rejects.toBeInstanceOf(ReadStalledError);
    await started;
    await vi.advanceTimersByTimeAsync(100);
    await rejected;
    expect.soft(snapshot.current(), 'the dropped check must not store its state').toBe(previous);
    release({ source: 'path', projectRoot: ws.dir, file: '/fictional/wingfoil', prefixArgs: [] });
    await vi.advanceTimersByTimeAsync(0);
    await expect
      .soft(snapshot.cli(), 'late discovery must not invalidate the missing generation')
      .rejects.toBe(missing);
    expect.soft(discover).toHaveBeenCalledTimes(2);
  } finally {
    await ws.dispose();
  }
});
