import { pino } from "pino";
import { ShellyRpcClient } from "../../src/clients/rpcClient.js";
import { ShellyError } from "../../src/errors/shellyError.js";
import { ShellySwitch } from "../../src/services/switchService.js";
import { createFakeFetch, rpcResult } from "../helpers/fakeFetch.js";

const logger = pino({ level: "silent" });

/** Switch.GetStatus as reported by a Plus 1PM (with power metering). */
const meteredStatus = {
  id: 0,
  source: "HTTP_in",
  output: true,
  apower: 42.5,
  voltage: 236.1,
  freq: 50,
  current: 0.18,
  pf: 0.98,
  aenergy: { total: 1234.567, by_minute: [700.1, 698.2, 702], minute_ts: 1_764_800_000 },
  temperature: { tC: 45.2, tF: 113.4 },
};

/** Switch.GetStatus as reported by a Plus 1 (no power metering). */
const unmeteredStatus = {
  id: 0,
  source: "init",
  output: false,
  temperature: { tC: 40.1, tF: 104.2 },
};

function switchFor(result: unknown, id = 0) {
  const { fetch, requests } = createFakeFetch(rpcResult(result));
  const client = new ShellyRpcClient({ host: "shelly.local", fetch, logger });
  return { relay: new ShellySwitch(client, id), requests };
}

describe("ShellySwitch", () => {
  it("rejects a negative or fractional switch id", () => {
    const client = new ShellyRpcClient({ host: "shelly.local", logger });
    expect(() => new ShellySwitch(client, -1)).toThrow(ShellyError);
    expect(() => new ShellySwitch(client, 0.5)).toThrow(ShellyError);
  });

  describe.each([
    ["turnOn", true],
    ["turnOff", false],
  ] as const)("%s", (method, on) => {
    it(`sends Switch.Set with on=${on} and returns the previous state`, async () => {
      const { relay, requests } = switchFor({ was_on: !on }, 1);

      await expect(relay[method]()).resolves.toBe(!on);
      expect(requests[0]?.body).toMatchObject({
        method: "Switch.Set",
        params: { id: 1, on },
      });
    });
  });

  describe("set", () => {
    it("sends Switch.Set with the requested state", async () => {
      const { relay, requests } = switchFor({ was_on: true });

      await expect(relay.set(true)).resolves.toBe(true);
      expect(requests[0]?.body.params).toEqual({ id: 0, on: true });
    });
  });

  describe("toggle", () => {
    it("sends Switch.Toggle and returns the previous state", async () => {
      const { relay, requests } = switchFor({ was_on: false });

      await expect(relay.toggle()).resolves.toBe(false);
      expect(requests[0]?.body).toMatchObject({ method: "Switch.Toggle", params: { id: 0 } });
    });
  });

  describe("getStatus", () => {
    it("maps a metered switch's status", async () => {
      const { relay, requests } = switchFor(meteredStatus);

      await expect(relay.getStatus()).resolves.toEqual({
        id: 0,
        on: true,
        source: "HTTP_in",
        temperatureC: 45.2,
        power: { watts: 42.5, volts: 236.1, amps: 0.18, totalWattHours: 1234.567 },
      });
      expect(requests[0]?.body).toMatchObject({ method: "Switch.GetStatus", params: { id: 0 } });
    });

    it("reports null power for a switch without metering", async () => {
      const { relay } = switchFor(unmeteredStatus);

      await expect(relay.getStatus()).resolves.toEqual({
        id: 0,
        on: false,
        source: "init",
        temperatureC: 40.1,
        power: null,
      });
    });

    it("tolerates missing optional readings", async () => {
      const { relay } = switchFor({ id: 0, source: "init", output: true, apower: 3 });

      await expect(relay.getStatus()).resolves.toEqual({
        id: 0,
        on: true,
        source: "init",
        temperatureC: null,
        power: { watts: 3, volts: null, amps: null, totalWattHours: null },
      });
    });

    it("rejects a status without an output state", async () => {
      const { relay } = switchFor({ id: 0, source: "init" });

      await expect(relay.getStatus()).rejects.toMatchObject({ reason: "invalid-response" });
    });
  });

  describe("getPower", () => {
    it("returns the power reading of a metered switch", async () => {
      const { relay } = switchFor(meteredStatus);

      await expect(relay.getPower()).resolves.toEqual({
        watts: 42.5,
        volts: 236.1,
        amps: 0.18,
        totalWattHours: 1234.567,
      });
    });

    it("returns null for a switch without metering", async () => {
      const { relay } = switchFor(unmeteredStatus);

      await expect(relay.getPower()).resolves.toBeNull();
    });
  });
});
