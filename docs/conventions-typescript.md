# TypeScript

Every project uses TypeScript by default (see [conventions-project.md](conventions-project.md)).

Projects extend the [`@tsconfig/node<N>`](https://github.com/tsconfig/bases) base package matching the project's pinned Node major version, to standardize compiler options across the monorepo.

## Config files

Each project has two tsconfig files:

- `tsconfig.json` — used for local dev and typechecking. Includes both `src/` and `tests/`.
- `tsconfig.build.json` — used for compiling TypeScript to JavaScript for deployment. Extends `tsconfig.json` but excludes `tests/`, so test files are never emitted to the build output.

## Scripts

Each project's `package.json` declares these scripts:

- `typecheck` — `tsc --noEmit -p tsconfig.json`
- `typecheck:watch` — same as `typecheck`, run in watch mode.
- `build` — `tsc -p tsconfig.build.json`
- `build:watch` — same as `build`, run in watch mode.

## Style

Prefer classes over standalone functions where possible.
