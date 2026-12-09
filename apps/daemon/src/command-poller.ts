/**
 * Cloud-to-device command poller for the Linux daemon.
 *
 * Polls the control-plane API for allowlisted commands using the device's remote-client
 * credential (must include `commands.pull` scope). Executes each command exclusively through
 * the canonical ResilienceRuntime composition (no parallel control plane).
 *
 * Fail-closed: missing config, auth failure, or unknown command type is logged and ignored;
 * the daemon continues local operation.
 *
 * Non-goals: does not invent credentials, does not bypass safety, does not claim production
 * metering or full orchestration.
 */

import { setInterval, clearInterval } from 'node:timers';

export interface CommandPollerOptions {
  readonly apiBaseUrl: string;
  readonly deviceToken: string;
  readonly pollIntervalMs: number;
  readonly execute: (command: LeasedCommand) => Promise<{ status: 'succeeded' | 'failed'; result?: Record<string, unknown> }>;
  readonly logger?: { info: (msg: string, meta?: unknown) => void; warn: (msg: string, meta?: unknown) => void; error: (msg: string, meta?: unknown) => void };
}

export interface LeasedCommand {
  readonly id: string;
  readonly type: 'report-status' | 'refresh-probes' | 'revert-gateway';
  readonly payload?: Record<string, unknown>;
}

export class CommandPoller {
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(private readonly options: CommandPollerOptions) {}

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.pollOnce(), this.options.pollIntervalMs);
    // Immediate first poll
    void this.pollOnce();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async pollOnce(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const response = await fetch(`${this.options.apiBaseUrl}/api/v1/remote/commands/pull`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.options.deviceToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.status === 204 || response.status === 404) {
        // No command available
        return;
      }
      if (!response.ok) {
        this.options.logger?.warn('command pull failed', { status: response.status });
        return;
      }
      const body = (await response.json()) as { success?: boolean; data?: LeasedCommand };
      const command = body.data;
      if (!command || !command.id) return;

      const outcome = await this.options.execute(command);
      await this.acknowledge(command.id, outcome);
    } catch (error) {
      this.options.logger?.error('command poll error', { error: String(error) });
    } finally {
      this.running = false;
    }
  }

  private async acknowledge(commandId: string, outcome: { status: 'succeeded' | 'failed'; result?: Record<string, unknown> }): Promise<void> {
    try {
      await fetch(`${this.options.apiBaseUrl}/api/v1/remote/commands/${commandId}/result`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.options.deviceToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(outcome),
      });
    } catch (error) {
      this.options.logger?.warn('command ack failed', { commandId, error: String(error) });
    }
  }
}
