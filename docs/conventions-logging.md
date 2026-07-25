# Logging

Every project uses structured logging via [Pino](https://getpino.io).

## Log levels

- `error` — something needs attention.
- `warn` — degraded but still functioning.
- `info` — notable state changes.
- `debug` — verbose detail useful in development.

## Logger instances

Each project has a single root Pino logger. Use `.child()` loggers to attach context (e.g. which device, which subsystem) rather than instantiating new root loggers ad hoc.

## No `console.*`

All output goes through the structured logger — `console.log`/`console.warn`/etc. are banned via a Biome lint rule.

## No secrets or PII

Never log secrets, credentials, tokens, or personal data (e.g. device locations, camera feeds). Biome can't detect this automatically (it has no notion of which values are sensitive) — this is enforced through code review, not linting.

## Output format

Pino emits raw JSON, which is what ships to log aggregation in every environment. Locally, pipe through `pino-pretty` (dev-only) for readability — it never changes what's actually logged.

## Trace IDs

Tag logs with a `traceId` so a single unit of work can be followed through interleaved output from concurrent monitoring.
