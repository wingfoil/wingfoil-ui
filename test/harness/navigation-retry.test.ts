// task-124 (bug-067, AC-1, AC-2): a navigation of the timing suite that fails with
// `net::ERR_NETWORK_CHANGED` is retried once and the retry is logged; any other error, and a
// second failure, propagate unchanged. The helper has no Playwright import.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { isNetworkChanged, retryNetworkChange, setupNavigation } from '../e2e/support/navigation-retry.js';

const NETWORK_CHANGED = 'page.goto: net::ERR_NETWORK_CHANGED at http://127.0.0.1:1/';

describe('isNetworkChanged', () => {
  it('is true for an error whose message names net::ERR_NETWORK_CHANGED', () => {
    expect(isNetworkChanged(new Error(NETWORK_CHANGED))).toBe(true);
  });

  it('is false for another error and for a non-error', () => {
    expect(isNetworkChanged(new Error('page.goto: net::ERR_CONNECTION_REFUSED'))).toBe(false);
    expect(isNetworkChanged('net::ERR_NETWORK_CHANGED')).toBe(false);
    expect(isNetworkChanged(undefined)).toBe(false);
  });
});

describe('retryNetworkChange', () => {
  it('runs a navigation that succeeds once, with no log', async () => {
    const navigate = vi.fn().mockResolvedValue('ok');
    const log = vi.fn();
    await expect(retryNetworkChange(navigate, log)).resolves.toBe('ok');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(log).not.toHaveBeenCalled();
  });

  it('retries once after net::ERR_NETWORK_CHANGED and logs the error', async () => {
    const navigate = vi.fn().mockRejectedValueOnce(new Error(NETWORK_CHANGED)).mockResolvedValueOnce('ok');
    const log = vi.fn();
    await expect(retryNetworkChange(navigate, log)).resolves.toBe('ok');
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0]?.[0])).toBe(
      `navigation retried after net::ERR_NETWORK_CHANGED: ${NETWORK_CHANGED}`,
    );
  });

  it('fails when the error is raised twice, after one retry', async () => {
    const navigate = vi.fn().mockRejectedValue(new Error(NETWORK_CHANGED));
    const log = vi.fn();
    await expect(retryNetworkChange(navigate, log)).rejects.toThrow(NETWORK_CHANGED);
    expect(navigate).toHaveBeenCalledTimes(2);
  });

  it('does not retry another error, and logs nothing', async () => {
    const navigate = vi.fn().mockRejectedValue(new Error('page.goto: net::ERR_CONNECTION_REFUSED'));
    const log = vi.fn();
    await expect(retryNetworkChange(navigate, log)).rejects.toThrow('ERR_CONNECTION_REFUSED');
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(log).not.toHaveBeenCalled();
  });

  it('does not retry a second error that differs from the first', async () => {
    const navigate = vi
      .fn()
      .mockRejectedValueOnce(new Error(NETWORK_CHANGED))
      .mockRejectedValueOnce(new Error('page.goto: Timeout 30000ms exceeded'));
    await expect(retryNetworkChange(navigate, vi.fn())).rejects.toThrow('Timeout');
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});

describe('setupNavigation', () => {
  it('retries a wrapped navigation once with its arguments and logs the error', async () => {
    const open = vi.fn().mockRejectedValueOnce(new Error(NETWORK_CHANGED)).mockResolvedValue('ok');
    const log = vi.fn();
    await expect(setupNavigation(open, log)('page', 'path')).resolves.toBe('ok');
    expect(open).toHaveBeenCalledTimes(2);
    expect(open).toHaveBeenLastCalledWith('page', 'path');
    expect(log).toHaveBeenCalledTimes(1);
  });

  it('does not retry another error', async () => {
    const open = vi.fn().mockRejectedValue(new Error('page.goto: net::ERR_CONNECTION_REFUSED'));
    await expect(setupNavigation(open, vi.fn())()).rejects.toThrow('ERR_CONNECTION_REFUSED');
    expect(open).toHaveBeenCalledTimes(1);
  });
});

describe('the timing suite call sites (AC-1)', () => {
  const source = readFileSync(path.join(import.meta.dirname, '../e2e/performance.spec.ts'), 'utf8');
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  it('reaches openConsole and page.goto only through the setup-navigation boundary', () => {
    const raw = code
      .split('\n')
      .filter((l) => /\bopenConsole\(|\bpage\.goto\(/.test(l) && !l.includes('setupNavigation('));
    expect(raw).toEqual([]);
    expect(code).toContain('setupNavigation(openConsole)');
    expect(code).toContain('page.goto(url, { timeout })');
  });

  it('never wraps a measurement or a write in the boundary', () => {
    expect(code).not.toMatch(/(?:setupNavigation|openSetupConsole|gotoSetup)\([^\n]*(?:timeWrite|timeNavigation)/);
  });
});
