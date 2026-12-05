# @slate/device-shelly

Proof-of-concept client for Shelly **Gen2 Plus/Pro** devices over their local HTTP RPC API
(`POST http://<host>/rpc`). It can toggle relays and read power.

## Usage

```ts
import { ShellyDevice } from "@slate/device-shelly";

const device = new ShellyDevice({ host: "192.168.1.50" });

await device.getInfo(); // { id, name, model, app, firmwareVersion, … }

const relay = device.switch(); // switch 0; use switch(1) for the second relay on a Plus 2PM
await relay.turnOn(); // resolves to whether it was already on
await relay.toggle();
await relay.getPower(); // { watts, volts, amps, totalWattHours }, or null without metering
```

`getStatus()` returns the on/off state, temperature and power together in one call.

## Options

| Option      | Default        | Notes                                                    |
| ----------- | -------------- | -------------------------------------------------------- |
| `host`      | —              | IP or hostname, optionally with a port.                  |
| `timeoutMs` | `5000`         | Per-request timeout.                                     |
| `logger`    | package logger | A Pino logger. The client derives a child logger tagged with the device. |
| `fetch`     | global `fetch` | Swap in a fake for tests.                                |

The client logs each RPC call at `debug` level with a `traceId`.

This is a library, so it reads no environment variables. The consuming app owns config.

## Errors

Every failure throws a `ShellyError`. Its `reason` field tells you what went wrong:
`network`, `auth`, `http`, `rpc` (see `rpcCode`), `invalid-response` or `invalid-config`.

## Limitations

- **No authentication.** A device with a password set returns `reason: "auth"`.
- **No Gen1 devices.** They use a different API.
- **No discovery.** You pass in the device's host.
- **No notifications.** Status is polled on request; there is no WebSocket subscription.
