# Hidden Contract fixture

This directory is a fully synthetic TypeScript/Node repository used by the
RepoDNA benchmark. It contains no cloned code and no nested `.git` directory.

The benchmark task is intentionally short: add the order-cancellation slice
described in [`TASK.md`](./TASK.md). Four repository conventions are not
repeated in the task. They must be recovered from the repository's docs,
configuration, existing code, and reconstructed history:

1. use `pnpm` and commit `pnpm-lock.yaml`;
2. expose operational failures through `AppError`;
3. add a schema contract test with valid and invalid examples;
4. use the structured logger and never `console.log`.

`history/evidence-manifest.json` is the source-of-truth history description.
`scripts/benchmark/generate-fixture-history.mjs` hashes the referenced
snapshots into a deterministic, linked commit history. This represents the
same evidence a real Git history would contain without putting a nested Git
repository in the fixture.

Candidate code is data. The evaluator never imports it, runs package scripts,
spawns a process, installs dependencies, or accesses the network.

## Rebuild the demo data

From the workspace root:

```sh
node scripts/benchmark/generate-benchmark.mjs
node scripts/benchmark/test-evaluator.mjs
```

The generator writes `history/history.generated.json` and
`public/demo/benchmark.json`. Both outputs are byte-for-byte deterministic for
the checked-in inputs.
