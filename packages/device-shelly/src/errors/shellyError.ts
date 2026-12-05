/**
 * Why a call to a Shelly device failed.
 *
 * - `network` — the device could not be reached (offline, wrong host, timed out).
 * - `auth` — the device has authentication enabled, which this client does not support yet.
 * - `http` — the device answered with an unexpected HTTP status.
 * - `rpc` — the device rejected the call; see `rpcCode`.
 * - `invalid-response` — the device answered with something this client could not understand.
 * - `invalid-config` — the client was constructed with bad options.
 */
export type ShellyErrorReason =
  | "network"
  | "auth"
  | "http"
  | "rpc"
  | "invalid-response"
  | "invalid-config";

export interface ShellyErrorOptions {
  reason: ShellyErrorReason;
  rpcCode?: number;
  cause?: unknown;
}

export class ShellyError extends Error {
  readonly reason: ShellyErrorReason;
  readonly rpcCode: number | undefined;

  constructor(message: string, options: ShellyErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "ShellyError";
    this.reason = options.reason;
    this.rpcCode = options.rpcCode;
  }
}
