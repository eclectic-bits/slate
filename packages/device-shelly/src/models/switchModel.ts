import { z } from "zod";

/** Raw `Switch.Set` / `Switch.Toggle` result. */
export const switchSetResultSchema = z.object({ was_on: z.boolean() });

/**
 * Raw `Switch.GetStatus` result. Metering fields (`apower`, `voltage`, …) are only present on
 * devices with power metering, such as the Plus 1PM, Plus 2PM and Plus Plug S.
 */
export const switchStatusResultSchema = z.object({
  id: z.number(),
  source: z.string(),
  output: z.boolean(),
  apower: z.number().optional(),
  voltage: z.number().optional(),
  current: z.number().optional(),
  aenergy: z.object({ total: z.number() }).optional(),
  temperature: z.object({ tC: z.number().nullable() }).optional(),
});

/** A point-in-time power reading from a metered switch. */
export interface PowerReading {
  /** Instantaneous active power, in watts. */
  watts: number;
  /** Supply voltage, in volts, when reported. */
  volts: number | null;
  /** Current, in amps, when reported. */
  amps: number | null;
  /** Total energy consumed since the device's counter last reset, in watt-hours, when reported. */
  totalWattHours: number | null;
}

export interface SwitchStatus {
  id: number;
  /** Whether the relay output is on. */
  on: boolean;
  /** What last changed the output, e.g. `init`, `button`, `HTTP_in`. */
  source: string;
  /** Internal device temperature, in °C, when reported. */
  temperatureC: number | null;
  /** Power reading, or `null` if this switch has no power metering. */
  power: PowerReading | null;
}

export function toSwitchStatus(raw: z.infer<typeof switchStatusResultSchema>): SwitchStatus {
  return {
    id: raw.id,
    on: raw.output,
    source: raw.source,
    temperatureC: raw.temperature?.tC ?? null,
    power:
      raw.apower === undefined
        ? null
        : {
            watts: raw.apower,
            volts: raw.voltage ?? null,
            amps: raw.current ?? null,
            totalWattHours: raw.aenergy?.total ?? null,
          },
  };
}
