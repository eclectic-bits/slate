import { ShellyRpcClient, type ShellyRpcClientOptions } from "../clients/rpcClient.js";
import { type DeviceInfo, deviceInfoResultSchema, toDeviceInfo } from "../models/deviceModel.js";
import { ShellySwitch } from "./switchService.js";

export type ShellyDeviceOptions = ShellyRpcClientOptions;

/**
 * A Shelly Gen2 (Plus/Pro) device on the local network.
 *
 * @example
 * const device = new ShellyDevice({ host: "192.168.1.50" });
 * await device.switch().toggle();
 * const power = await device.switch().getPower();
 */
export class ShellyDevice {
  private readonly client: ShellyRpcClient;

  constructor(options: ShellyDeviceOptions) {
    this.client = new ShellyRpcClient(options);
  }

  get host(): string {
    return this.client.host;
  }

  async getInfo(): Promise<DeviceInfo> {
    const raw = await this.client.call("Shelly.GetDeviceInfo", undefined, deviceInfoResultSchema);
    return toDeviceInfo(raw);
  }

  /** The relay channel with the given id. Single-relay devices only have switch `0`. */
  switch(id = 0): ShellySwitch {
    return new ShellySwitch(this.client, id);
  }
}
