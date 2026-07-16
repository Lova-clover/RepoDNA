import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  CANDIDATES_ROOT,
  FIXTURE_ROOT,
  evaluateCandidate,
  evaluatorMetadata,
} from "./evaluator.mjs";
import { generateBenchmark } from "./generate-benchmark.mjs";
import { generateFixtureHistory } from "./generate-fixture-history.mjs";

let checks = 0;

function verify(value, message) {
  assert.ok(value, message);
  checks += 1;
}

const firstHistory = await generateFixtureHistory();
const firstHistoryBytes = await readFile(
  path.join(FIXTURE_ROOT, "history", "history.generated.json"),
  "utf8",
);
const secondHistory = await generateFixtureHistory();
const secondHistoryBytes = await readFile(
  path.join(FIXTURE_ROOT, "history", "history.generated.json"),
  "utf8",
);

assert.equal(firstHistoryBytes, secondHistoryBytes, "fixture history must be deterministic");
checks += 1;
verify(firstHistory.baseRevision === secondHistory.baseRevision, "history head must be stable");
verify(firstHistory.commits.length > 0, "history must contain commits");
verify(
  firstHistory.commits.every((commit, index) =>
    index === 0
      ? commit.parents.length === 0
      : commit.parents[0] === firstHistory.commits[index - 1].id,
  ),
  "history commits must form a linked chain",
);

const firstBenchmark = await generateBenchmark();
const firstBenchmarkBytes = await readFile(
  path.join(path.dirname(FIXTURE_ROOT), "..", "public", "demo", "benchmark.json"),
  "utf8",
);
await generateBenchmark();
const secondBenchmarkBytes = await readFile(
  path.join(path.dirname(FIXTURE_ROOT), "..", "public", "demo", "benchmark.json"),
  "utf8",
);

assert.equal(firstBenchmarkBytes, secondBenchmarkBytes, "benchmark JSON must be deterministic");
checks += 1;
verify(firstBenchmark.schemaVersion === "1.0.0", "benchmark schema must be versioned");
verify(firstBenchmark.candidates.length === 4, "benchmark must include all four arms");

const candidates = new Map(
  firstBenchmark.candidates.map((candidate) => [candidate.id, candidate]),
);
const bare = candidates.get("bare-codex");
const generic = candidates.get("generic-init");
const unverified = candidates.get("repodna-unverified");
const verified = candidates.get("repodna-verified");

verify(Boolean(bare && generic && unverified && verified), "all named arms must be present");
verify(
  verified.ruleResults.every((rule) => rule.passed),
  "verified RepoDNA arm must satisfy every inferred rule",
);
verify(
  bare.ruleResults.some((rule) => !rule.passed),
  "bare arm must expose hidden-contract misses",
);
verify(verified.score > bare.score, "verified arm must outperform the bare baseline");
verify(unverified.score > generic.score, "repository-specific inference must add signal");
verify(
  verified.ruleResults.every((rule) => rule.repositoryEvidence.length >= 2),
  "raw rule results must retain repository evidence",
);
verify(
  ["tests", "lint", "rules", "files"].every(
    (metric) => typeof verified.metrics[metric].score === "number",
  ),
  "all required metric groups must contain evaluator-produced scores",
);

const metadata = evaluatorMetadata();
verify(metadata.candidateCodeExecuted === false, "candidate code execution must stay disabled");
verify(metadata.networkAccess === false, "network access must stay disabled");

await assert.rejects(
  evaluateCandidate({
    candidateId: "escape",
    candidatePath: FIXTURE_ROOT,
  }),
  /inside fixtures\/hidden-contract\/candidates/u,
);
checks += 1;

await assert.rejects(
  evaluateCandidate({
    candidateId: "../escape",
    candidatePath: path.join(CANDIDATES_ROOT, "baseline"),
  }),
  /Invalid candidate id/u,
);
checks += 1;

process.stdout.write(`benchmark evaluator checks: ${checks} passed\n`);
