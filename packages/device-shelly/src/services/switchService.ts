import type { ShellyRpcClient } from "../clients/rpcClient.js";
import { ShellyError } from "../errors/shellyError.js";
import {
  type PowerReading,
  type SwitchStatus,
  switchSetResultSchema,
  switchStatusResultSchema,
  toSwitchStatus,
} from "../models/switchModel.js";

/** One relay channel (`Switch` component) on a Gen2 device. */
export class ShellySwitch {
  constructor(
    private readonly client: ShellyRpcClient,
    readonly id: number,
  ) {
    if (!Number.isInteger(id) || id < 0) {
      throw new ShellyError(`Invalid switch id: ${id}`, { reason: "invalid-config" });
    }
  }

  /** Turns the relay on. Resolves to whether it was already on. */
  turnOn(): Promise<boolean> {
    return this.set(true);
  }

  /** Turns the relay off. Resolves to whether it was on before. */
  turnOff(): Promise<boolean> {
    return this.set(false);
  }

  /** Sets the relay output. Resolves to whether it was on before. */
  async set(on: boolean): Promise<boolean> {
    const result = await this.client.call("Switch.Set", { id: this.id, on }, switchSetResultSchema);
    return result.was_on;
  }

  /** Flips the relay output. Resolves to whether it was on before. */
  async toggle(): Promise<boolean> {
    const result = await this.client.call("Switch.Toggle", { id: this.id }, switchSetResultSchema);
    return result.was_on;
  }

  async getStatus(): Promise<SwitchStatus> {
    const raw = await this.client.call(
      "Switch.GetStatus",
      { id: this.id },
      switchStatusResultSchema,
    );
    return toSwitchStatus(raw);
  }

  /** Reads current power, or resolves to `null` if this switch has no power metering. */
  async getPower(): Promise<PowerReading | null> {
    return (await this.getStatus()).power;
  }
}
