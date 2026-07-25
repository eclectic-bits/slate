# Dependencies

## Explicit declaration

Every package under `packages/<name>` must declare, in its own `package.json`, every module its source code directly imports — even if the module is already installed because another workspace package (or the root) declared it.

npm workspaces hoist dependencies to the root `node_modules`, so an undeclared import can still resolve locally. This is a phantom dependency: it works until the package that actually declared it drops the dependency, or this package is ever extracted/published standalone, at which point it breaks with no local warning.

Shared tooling that isn't application code — Biome, Jest, TypeScript, `@tsconfig/node*` — is exempt and can stay at the root, since every package uses it identically and it's never imported by a package's own runtime code.

Enforcement isn't automated yet — Biome has no cross-package dependency graph, so this currently relies on code review. A dedicated check (e.g. `manypkg check` or `syncpack list-mismatches`) could be added in CI later.
