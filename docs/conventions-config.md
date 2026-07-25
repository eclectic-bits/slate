# Configuration & environment

All config settings are injected via environment variables. This also aligns with the long-term containerization strategy — env-var-based config is what lets the same container image run unmodified across environments.

## Validation

Each project validates its environment variables against a schema (using `zod`) once at startup. If a required variable is missing or malformed, the app fails fast with a clear error rather than surfacing a confusing failure later at runtime.

## Config module

Each project has a single config module, under its `configs/` folder, that reads `process.env` and exports a typed config object. No other code in the project reads `process.env` directly — this keeps config usage greppable and easy to mock in tests.

## `.env.example`

Each project checks in a `.env.example` file documenting every environment variable it needs (names only, no real values), so local setup is copy-and-fill-in rather than guesswork. Actual `.env` files are gitignored and never committed.

## Naming

Environment variable names are prefixed per project/service (e.g. `MONITOR_PORT`, `AUTOMATION_DB_URL`) to avoid collisions if multiple projects share a runtime or `.env` file.

## Secrets

Real secrets are never committed. They're supplied via local `.env` files in development and injected at deploy time in other environments.

## Backing services

Databases, message brokers, and other backing services are referenced purely through config (e.g. a connection URL) — never hardcoded — so one can be swapped for another (or pointed at a different environment) without a code change.
