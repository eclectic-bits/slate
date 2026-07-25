# Testing

Each project uses [Jest](https://jestjs.io) with [`@swc/jest`](https://github.com/swc-project/jest) as the core testing libraries.

## Config files

Each project has a `jest.config.json` config file.

Since projects default to ESM (see [conventions-typescript.md](conventions-typescript.md)), relative imports use explicit `.js` extensions even though the source is `.ts`. Jest's resolver doesn't understand this rewrite on its own, so `jest.config.json` maps it back with `moduleNameMapper`: `{ "^(\\.{1,2}/.*)\\.js$": "$1" }`.

## Scripts

Each project's `package.json` declares these scripts:

- `test` — runs the test suite once, with code coverage.
- `test:watch` — same as `test`, run in watch mode.

## Test file naming

`tests/` mirrors `src/`'s folder structure. Each test file is named after the source file it tests, with a `.test.ts` suffix — e.g. `src/services/userService.ts` is tested by `tests/services/userService.test.ts`.

## Coverage

Target 100% code coverage, but not at the cost of awkwardly mocking things that don't need it — favor a well-tested, sensible design over hitting the number.

Exclude `configs/` and `index` (barrel) files from coverage.

## Test design

For any input that varies in size (collections, lists, strings, etc.), test with **none, one, many, and a ton**: zero items, a single item, several items, and a large volume. This surfaces off-by-one and scaling issues that a single "happy path" case would miss.

## Development flow

Follow red-green-refactor: write a failing test first (red), write the minimum code to pass it (green), then refactor with the safety net of passing tests.
