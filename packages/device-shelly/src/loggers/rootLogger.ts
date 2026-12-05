import { pino } from "pino";

/** The package's root logger, used when a caller does not supply their own. */
export const rootLogger = pino({ name: "@slate/device-shelly" });
