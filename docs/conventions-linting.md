# Linting

Each project uses [Biome](https://biomejs.dev) for linting (and formatting).

- Config file: `biome.jsonc` (JSONC, not plain JSON).
- Default to Biome's recommended rule set; only deviate with a documented reason.

Each project's `package.json` declares these scripts:

- `lint` — `biome check` (reports issues, does not fix).
- `lint:fix` — `biome check --write` (reports and fixes issues).
- `lint:watch` — same as `lint`, run in watch mode.
