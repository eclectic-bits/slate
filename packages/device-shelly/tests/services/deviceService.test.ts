import { pino } from "pino";
import { ShellyError } from "../../src/errors/shellyError.js";
import { ShellyDevice } from "../../src/services/deviceService.js";
import { ShellySwitch } from "../../src/services/switchService.js";
import { createFakeFetch, rpcResult } from "../helpers/fakeFetch.js";

const logger = pino({ level: "silent" });

/** Shelly.GetDeviceInfo as reported by a Plus 1PM. */
const plus1pmInfo = {
  name: "Kitchen lights",
  id: "shellyplus1pm-441793d69718",
  mac: "441793D69718",
  slot: 0,
  model: "SNSW-001P16EU",
  gen: 2,
  fw_id: "20241011-114455/1.4.4-g6d2a586",
  ver: "1.4.4",
  app: "Plus1PM",
  auth_en: false,
  auth_domain: null,
};

describe("ShellyDevice", () => {
  it("exposes its host", () => {
    expect(new ShellyDevice({ host: "192.168.1.50", logger }).host).toBe("192.168.1.50");
  });

  it("rejects an invalid host", () => {
    expect(() => new ShellyDevice({ host: "" })).toThrow(ShellyError);
  });

  describe("getInfo", () => {
    it("maps Shelly.GetDeviceInfo", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult(plus1pmInfo));
      const device = new ShellyDevice({ host: "shelly.local", fetch, logger });

      await expect(device.getInfo()).resolves.toEqual({
        id: "shellyplus1pm-441793d69718",
        name: "Kitchen lights",
        mac: "441793D69718",
        model: "SNSW-001P16EU",
        app: "Plus1PM",
        generation: 2,
        firmwareVersion: "1.4.4",
        authEnabled: false,
      });
      expect(requests[0]?.body.method).toBe("Shelly.GetDeviceInfo");
    });

    it("maps an unnamed device to a null name", async () => {
      const { fetch } = createFakeFetch(rpcResult({ ...plus1pmInfo, name: null }));
      const device = new ShellyDevice({ host: "shelly.local", fetch, logger });

      await expect(device.getInfo()).resolves.toMatchObject({ name: null });
    });

    it("rejects a Gen1 device, which does not speak this API", async () => {
      const { fetch } = createFakeFetch(rpcResult({ ...plus1pmInfo, gen: 1 }));
      const device = new ShellyDevice({ host: "shelly.local", fetch, logger });

      await expect(device.getInfo()).rejects.toMatchObject({ reason: "invalid-response" });
    });
  });

  describe("switch", () => {
    it("defaults to switch 0", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult({ was_on: false }));
      const device = new ShellyDevice({ host: "shelly.local", fetch, logger });

      const relay = device.switch();
      await relay.toggle();

      expect(relay).toBeInstanceOf(ShellySwitch);
      expect(relay.id).toBe(0);
      expect(requests[0]?.body.params).toEqual({ id: 0 });
    });

    it("addresses each channel of a multi-relay device", async () => {
      const { fetch, requests } = createFakeFetch(rpcResult({ was_on: false }));
      const device = new ShellyDevice({ host: "shelly.local", fetch, logger });

      await device.switch(0).turnOn();
      await device.switch(1).turnOn();

      expect(requests.map((r) => r.body.params?.id)).toEqual([0, 1]);
    });
  });
});
