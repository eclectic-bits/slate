# Project settings

Conventions individual projects (packages under `packages/`) follow.

## Language

Individual projects (packages under `packages/`) are written in Node.js, using TypeScript. Plain JavaScript should only be used when TypeScript is not viable.

## Node version

Each project's `package.json` must declare an `engines.node` field matching the Node version pinned via `volta.node` in the root `package.json` (currently `26.5.0`).

## Folder structure

Each project has a top-level `src/` folder for source code and a top-level `tests/` folder for tests. All source code lives under `src/` — no source files outside it.

Within `src/`, top-level folders are named for what the files are, and are pluralized: `controllers/`, `configs/`, `services/`, `models/`, etc.

Use barrel files (`index.ts`) to re-export a folder's contents, to keep imports clean.

## File naming

Files are named in camelCase (e.g. `userService.ts`, not `user-service.ts` or `user_service.ts`).

Files within a folder are named after that folder's singular form. For example, `services/userService.ts`, `models/userModel.ts`.
