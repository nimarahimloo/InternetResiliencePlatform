import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CommandPoller, type LeasedCommand } from './command-poller.js';

describe('CommandPoller', () => {
  const originalFetch = globalThis.fetch;
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    globalThis.fetch = originalFetch;
  });

  it('polls and executes a leased command then acknowledges', async () => {
    const execute = vi.fn(async (cmd: LeasedCommand) => ({ status: 'succeeded' as const, result: { ok: true } }));
    let pullCount = 0;
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url).endsWith('/pull')) {
        pullCount++;
        if (pullCount === 1) {
          return new Response(JSON.stringify({ success: true, data: { id: 'cmd-1', type: 'report-status' } }), { status: 200 });
        }
        return new Response(null, { status: 204 });
      }
      if (String(url).includes('/result')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(null, { status: 404 });
    }) as typeof fetch;

    const poller = new CommandPoller({
      apiBaseUrl: 'https://example.test',
      deviceToken: 'token',
      pollIntervalMs: 1000,
      execute,
    });
    poller.start();
    await vi.runOnlyPendingTimersAsync();
    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ id: 'cmd-1', type: 'report-status' }));
    poller.stop();
  });

  it('does nothing when no command is available', async () => {
    const execute = vi.fn();
    globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as typeof fetch;
    const poller = new CommandPoller({
      apiBaseUrl: 'https://example.test',
      deviceToken: 'token',
      pollIntervalMs: 1000,
      execute,
    });
    poller.start();
    await vi.runOnlyPendingTimersAsync();
    expect(execute).not.toHaveBeenCalled();
    poller.stop();
  });
});
