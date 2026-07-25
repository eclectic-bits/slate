# Linting

Each project uses [Biome](https://biomejs.dev) for linting (and formatting).

## Config files

Each project has a `biome.jsonc` config file (JSONC, not plain JSON), defaulting to Biome's recommended rule set; only deviate with a documented reason.

## Scripts

Each project's `package.json` declares these scripts:

- `lint` — `biome check` (reports issues, does not fix).
- `lint:fix` — `biome check --write` (reports and fixes issues).
- `lint:watch` — same as `lint`, run in watch mode.
