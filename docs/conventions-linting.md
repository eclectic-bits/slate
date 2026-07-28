# Linting

Each project uses [Biome](https://biomejs.dev) for linting (and formatting).

## Config files

Each project has a `biome.jsonc` config file (JSONC, not plain JSON), defaulting to Biome's recommended rule set; only deviate with a documented reason.

Linting is scoped to `src/` and `tests/` only, via `files.includes` — Biome doesn't ignore build/coverage output by default, and scoping to just those two folders is simpler and more robust than maintaining an ignore list of generated directories.

## Scripts

Each project's `package.json` declares these scripts:

- `lint` — `biome check` (reports issues, does not fix).
- `lint:fix` — `biome check --write` (reports and fixes issues).
- `lint:watch` — same as `lint`, run in watch mode.
