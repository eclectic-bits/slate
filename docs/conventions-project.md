# Project settings

## Language

Individual projects (packages under `packages/`) are written in Node.js, using TypeScript. Plain JavaScript should only be used when TypeScript is not viable.

## Node version

Each project's `package.json` must declare an `engines.node` field matching the Node version pinned via `volta.node` in the root `package.json` (currently `26.5.0`).

## Folder structure

Each project has a top-level `src/` folder for source code and a top-level `tests/` folder for tests.

## File naming

Files are named in camelCase (e.g. `userService.ts`, not `user-service.ts` or `user_service.ts`).
