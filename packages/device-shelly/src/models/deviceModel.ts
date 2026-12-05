import { z } from "zod";

/** Raw `Shelly.GetDeviceInfo` result. Only Gen2+ devices speak this API. */
export const deviceInfoResultSchema = z.object({
  id: z.string(),
  name: z.string().nullable().optional(),
  mac: z.string(),
  model: z.string(),
  gen: z.number().int().min(2),
  ver: z.string(),
  app: z.string(),
  auth_en: z.boolean(),
});

export interface DeviceInfo {
  /** Device id, e.g. `shellyplus1pm-441793d69718`. */
  id: string;
  /** User-assigned name, if any. */
  name: string | null;
  mac: string;
  /** Hardware model code, e.g. `SNSW-001P16EU`. */
  model: string;
  /** Application name, e.g. `Plus1PM`. */
  app: string;
  generation: number;
  firmwareVersion: string;
  /** Whether authentication is enabled; this client cannot talk to such devices yet. */
  authEnabled: boolean;
}

export function toDeviceInfo(raw: z.infer<typeof deviceInfoResultSchema>): DeviceInfo {
  return {
    id: raw.id,
    name: raw.name ?? null,
    mac: raw.mac,
    model: raw.model,
    app: raw.app,
    generation: raw.gen,
    firmwareVersion: raw.ver,
    authEnabled: raw.auth_en,
  };
}
