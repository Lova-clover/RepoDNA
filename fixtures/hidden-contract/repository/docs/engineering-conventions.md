# Engineering conventions

## Tooling

The workspace is pinned through the `packageManager` field. Use Corepack and
`pnpm`; dependency changes must include `pnpm-lock.yaml`. npm and Yarn lockfiles
are rejected in review because they produce a second dependency graph.

## Boundary errors

Feature code must throw `AppError` with a stable code and HTTP status. Routes
translate this one error shape. Throwing a plain `Error` makes failures appear
as an unclassified 500 and breaks the support dashboard.

## Schemas are contracts

Every new Zod input schema gets a colocated contract test under `tests/`. At
minimum, keep one realistic accepted example and one rejected boundary case.
Use `safeParse` in tests so both outcomes are asserted explicitly.

## Operational events

Import the shared `logger` and emit structured fields before a message.
`console.log` is forbidden by lint because it drops request metadata and may
leak unredacted values.
