import { pino } from "pino";
import { z } from "zod";
import { ShellyRpcClient } from "../../src/clients/rpcClient.js";
import { ShellyError } from "../../src/errors/shellyError.js";
import { createFakeFetch, rpcResult } from "../helpers/fakeFetch.js";

const anyResult = z.unknown();
const logger = pino({ level: "silent" });

async function captureError(promise: Promise<unknown>): Promise<ShellyError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ShellyError);
    return error as ShellyError;
  }
  throw new Error("expected promise to reject");
}

describe("ShellyRpcClient", () => {
  describe("constructor", () => {
    it("rejects an empty host", () => {
      expect(() => new ShellyRpcClient({ host: "" })).toThrow(ShellyError);
    });

    it("rejects a host that is not a valid URL authority", () => {
      expect(() => new ShellyRpcClient({ host: "bad host" })).toThrow(ShellyError);
    });

    it.each(["shelly.local/extra", "user@shelly.local", "shelly.local?x=1", "shelly.local#x"])(
      "rejects %s, which is more than a host",
      (host) => {
        expect(() => new ShellyRpcClient({ host })).toThrow(ShellyError);
      },
    );

    it.each(["192.168.1.50", "shelly.local", "shelly.local:8080", "[fe80::1]"])(
      "accepts %s",
      (host) => {
        expect(() => new ShellyRpcClient({ host })).not.toThrow();
      },
    );

    it("works with the default fetch and logger", () => {
      expect(new ShellyRpcClient({ host: "192.168.1.50" }).host).toBe("192.168.1.50");
    });
  });

  describe("call", () => {
    it("posts the method and params to /rpc and returns the parsed result", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult({ was_on: false }));
      const client = new ShellyRpcClient({ host: "192.168.1.50", fetch, logger });

      const result = await client.call(
        "Switch.Set",
        { id: 0, on: true },
        z.object({ was_on: z.boolean() }),
      );

      expect(result).toEqual({ was_on: false });
      expect(requests).toEqual([
        {
          url: "http://192.168.1.50/rpc",
          body: { id: 1, method: "Switch.Set", params: { id: 0, on: true } },
        },
      ]);
    });

    it("omits params when none are given", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult({}));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      await client.call("Shelly.GetDeviceInfo", undefined, anyResult);

      expect(requests[0]?.body).toEqual({ id: 1, method: "Shelly.GetDeviceInfo" });
    });

    it("gives each request a new id", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult({}));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      for (let i = 0; i < 100; i++) {
        await client.call("Sys.GetStatus", undefined, anyResult);
      }

      expect(requests.map((r) => r.body.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    });

    it("wraps network failures", async () => {
      const cause = new TypeError("fetch failed");
      const { fetch } = createFakeFetch(() => Promise.reject(cause));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Sys.GetStatus", undefined, anyResult));

      expect(error.reason).toBe("network");
      expect(error.cause).toBe(cause);
    });

    it("reports that digest auth is not supported on HTTP 401", async () => {
      const { fetch } = createFakeFetch(() => new Response(null, { status: 401 }));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Sys.GetStatus", undefined, anyResult));

      expect(error.reason).toBe("auth");
    });

    it("reports other HTTP failures with their status", async () => {
      const { fetch } = createFakeFetch(() => new Response("nope", { status: 500 }));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Sys.GetStatus", undefined, anyResult));

      expect(error.reason).toBe("http");
      expect(error.message).toContain("500");
    });

    it("rejects a body that is not JSON", async () => {
      const { fetch } = createFakeFetch(() => new Response("<html>", { status: 200 }));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Sys.GetStatus", undefined, anyResult));

      expect(error.reason).toBe("invalid-response");
    });

    it("rejects a body that is not an RPC envelope", async () => {
      const { fetch } = createFakeFetch(() => Response.json({ hello: "world" }));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Sys.GetStatus", undefined, anyResult));

      expect(error.reason).toBe("invalid-response");
    });

    it("surfaces RPC errors with the device's code and message", async () => {
      const { fetch } = createFakeFetch((request) =>
        Response.json({
          id: request.body.id,
          src: "shellyplus1pm-test",
          error: { code: -105, message: "Argument 'id', value 3 not found!" },
        }),
      );
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(client.call("Switch.GetStatus", { id: 3 }, anyResult));

      expect(error.reason).toBe("rpc");
      expect(error.rpcCode).toBe(-105);
      expect(error.message).toContain("not found");
    });

    it("rejects a result that does not match the expected shape", async () => {
      const { fetch } = createFakeFetch(rpcResult({ was_on: "yes" }));
      const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });

      const error = await captureError(
        client.call("Switch.Toggle", { id: 0 }, z.object({ was_on: z.boolean() })),
      );

      expect(error.reason).toBe("invalid-response");
    });
  });
});
