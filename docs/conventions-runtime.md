# Runtime

Process-lifecycle conventions, drawn from [12factor.net](https://12factor.net), that matter for the long-term containerization strategy.

## Build, release, run

Keep these strictly separate: a build produces an immutable artifact, a release combines that artifact with environment-specific config, and running never mutates code in a live deploy.

## Stateless processes

Processes hold no state that can't be reconstructed. Anything that needs to persist (e.g. device state, polling history) is written to a backing service, not kept only in memory or on local disk — so any instance can restart without losing track of it.

## Disposability

Processes start up fast and shut down gracefully, handling `SIGTERM` to close connections and finish in-flight work cleanly. This matters once deploys are container-orchestrated, where processes are killed and restarted routinely.

## Dev/prod parity

Keep development, staging, and production as similar as possible — same types of backing services, same config mechanism — rather than letting tooling diverge between environments.
