import { randomUUID } from "node:crypto";
import type { Logger } from "pino";
import type { z } from "zod";
import { ShellyError } from "../errors/shellyError.js";
import { rootLogger } from "../loggers/rootLogger.js";
import { rpcResponseSchema } from "../models/rpcModel.js";

export interface ShellyRpcClientOptions {
  /** Device hostname or IP address, optionally with a port, e.g. `192.168.1.50` or `shelly.local`. */
  host: string;
  /** Per-request timeout in milliseconds. Defaults to 5000. */
  timeoutMs?: number;
  /** Logger to use; a child with the device host is derived from it. Defaults to the package root logger. */
  logger?: Logger;
  /** Fetch implementation; defaults to the global `fetch`. Mainly for tests. */
  fetch?: typeof globalThis.fetch;
}

const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Low-level client for the Shelly Gen2 JSON-RPC API over HTTP (`POST http://<host>/rpc`).
 *
 * Every failure is thrown as a {@link ShellyError}. Digest authentication is not supported.
 */
export class ShellyRpcClient {
  readonly host: string;
  private readonly url: string;
  private readonly timeoutMs: number;
  private readonly logger: Logger;
  private readonly fetch: typeof globalThis.fetch;
  private nextId = 1;

  constructor(options: ShellyRpcClientOptions) {
    this.host = options.host;
    this.url = ShellyRpcClient.buildUrl(options.host);
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.logger = (options.logger ?? rootLogger).child({ device: options.host });
    this.fetch = options.fetch ?? globalThis.fetch;
  }

  /** Calls an RPC method and validates its result against `schema`. */
  async call<T>(
    method: string,
    params: Record<string, unknown> | undefined,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const id = this.nextId++;
    const log = this.logger.child({ traceId: randomUUID(), method, rpcId: id });
    log.debug({ params }, "rpc request");

    try {
      const body = await this.post({ id, method, ...(params ? { params } : {}) });
      const result = ShellyRpcClient.unwrap(body, method);
      const parsed = schema.safeParse(result);
      if (!parsed.success) {
        throw new ShellyError(`Unexpected result shape from ${method}`, {
          reason: "invalid-response",
          cause: parsed.error,
        });
      }
      log.debug("rpc response");
      return parsed.data;
    } catch (error) {
      log.debug({ err: error }, "rpc failed");
      throw error;
    }
  }

  private async post(payload: unknown): Promise<unknown> {
    let response: Response;
    try {
      response = await this.fetch(this.url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (cause) {
      throw new ShellyError(`Could not reach Shelly device at ${this.host}`, {
        reason: "network",
        cause,
      });
    }

    if (response.status === 401) {
      throw new ShellyError(
        `Shelly device at ${this.host} requires authentication, which is not supported yet`,
        { reason: "auth" },
      );
    }
    if (!response.ok) {
      throw new ShellyError(`Shelly device at ${this.host} returned HTTP ${response.status}`, {
        reason: "http",
      });
    }

    try {
      return await response.json();
    } catch (cause) {
      throw new ShellyError(`Shelly device at ${this.host} returned a non-JSON body`, {
        reason: "invalid-response",
        cause,
      });
    }
  }

  private static unwrap(body: unknown, method: string): unknown {
    const envelope = rpcResponseSchema.safeParse(body);
    if (!envelope.success) {
      throw new ShellyError(`Malformed RPC response to ${method}`, {
        reason: "invalid-response",
        cause: envelope.error,
      });
    }
    if ("error" in envelope.data) {
      const { code, message } = envelope.data.error;
      throw new ShellyError(`${method} failed: ${message}`, { reason: "rpc", rpcCode: code });
    }
    return envelope.data.result;
  }

  private static buildUrl(host: string): string {
    try {
      const url = new URL(`http://${host}/rpc`);
      if (!host || url.pathname !== "/rpc" || url.username || url.search || url.hash) {
        throw new TypeError(`"${host}" is not a plain host`);
      }
      return url.href;
    } catch (cause) {
      throw new ShellyError(`Invalid Shelly host: "${host}"`, { reason: "invalid-config", cause });
    }
  }
}
