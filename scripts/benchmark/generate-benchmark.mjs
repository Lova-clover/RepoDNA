import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  CANDIDATES_ROOT,
  FIXTURE_ROOT,
  WORKSPACE_ROOT,
  evaluateCandidate,
  evaluatorMetadata,
} from "./evaluator.mjs";
import { generateFixtureHistory } from "./generate-fixture-history.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.join(WORKSPACE_ROOT, "public", "demo", "benchmark.json");

const ARMS = Object.freeze([
  {
    id: "bare-codex",
    directory: "baseline",
    label: "Bare Codex",
    shortLabel: "Bare",
    treatment: "Task brief only",
    verified: false,
  },
  {
    id: "generic-init",
    directory: "generic-init",
    label: "Generic /init",
    shortLabel: "/init",
    treatment: "Generic AGENTS.md guidance",
    verified: false,
  },
  {
    id: "repodna-unverified",
    directory: "repodna-unverified",
    label: "RepoDNA · unverified",
    shortLabel: "DNA",
    treatment: "Repository-specific rules without verification",
    verified: false,
  },
  {
    id: "repodna-verified",
    directory: "repodna",
    label: "RepoDNA Pack · verified",
    shortLabel: "DNA+V",
    treatment: "Evidence-linked rules plus verification loop",
    verified: true,
  },
]);

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

const round = (value) => Number(value.toFixed(1));

function metricDeltas(from, to) {
  return Object.fromEntries(
    ["tests", "lint", "rules", "files"].map((metric) => [
      metric,
      round(to.metrics[metric].score - from.metrics[metric].score),
    ]),
  );
}

function comparison(from, to, label) {
  return {
    id: `${from.id}--${to.id}`,
    label,
    fromId: from.id,
    toId: to.id,
    scoreDelta: round(to.score - from.score),
    metricScoreDeltas: metricDeltas(from, to),
    rulePassDelta: to.metrics.rules.passed - from.metrics.rules.passed,
  };
}

export async function generateBenchmark() {
  const history = await generateFixtureHistory();
  const evaluated = [];

  for (const arm of ARMS) {
    const result = await evaluateCandidate({
      candidateId: arm.id,
      candidatePath: path.join(CANDIDATES_ROOT, arm.directory),
    });
    evaluated.push({
      ...result,
      label: arm.label,
      shortLabel: arm.shortLabel,
      treatment: arm.treatment,
      verified: arm.verified,
      fixtureDirectory: `candidates/${arm.directory}`,
    });
  }

  const ranked = [...evaluated].sort(
    (left, right) => right.score - left.score || left.id.localeCompare(right.id, "en"),
  );
  const rankById = new Map(ranked.map((candidate, index) => [candidate.id, index + 1]));
  const candidates = evaluated.map((candidate) => ({
    ...candidate,
    rank: rankById.get(candidate.id),
  }));
  const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]));

  const bare = byId.get("bare-codex");
  const generic = byId.get("generic-init");
  const unverified = byId.get("repodna-unverified");
  const verified = byId.get("repodna-verified");

  const evaluatorSource = await readFile(path.join(SCRIPT_DIR, "evaluator.mjs"));
  const manifestSource = await readFile(
    path.join(FIXTURE_ROOT, "history", "evidence-manifest.json"),
  );

  const benchmark = {
    schemaVersion: "1.0.0",
    generatedAt: history.generatedAt,
    task: {
      id: "order-cancellation",
      title: "Add the order-cancellation slice",
      brief: "fixtures/hidden-contract/TASK.md",
      fixture: "fixtures/hidden-contract/repository",
    },
    baseRevision: history.baseRevision,
    command: {
      generate: "node scripts/benchmark/generate-benchmark.mjs",
      evaluateOne: "node scripts/benchmark/evaluator.mjs <candidate-directory>",
      verify: "node scripts/benchmark/test-evaluator.mjs",
      workingDirectory: ".",
    },
    evaluator: {
      ...evaluatorMetadata(),
      source: "scripts/benchmark/evaluator.mjs",
      sourceSha256: sha256(evaluatorSource),
      manifestSha256: sha256(manifestSource),
    },
    summary: {
      candidateCount: candidates.length,
      winnerId: ranked[0].id,
      baselineId: bare.id,
      primaryCandidateId: verified.id,
      hiddenRuleCount: verified.metrics.rules.total,
    },
    comparison: {
      primary: comparison(bare, verified, "Bare Codex → verified RepoDNA Pack"),
      ablations: [
        comparison(bare, generic, "Generic repository instructions"),
        comparison(generic, unverified, "Repository-specific inference"),
        comparison(unverified, verified, "Verification loop"),
      ],
    },
    evidence: {
      manifest: "fixtures/hidden-contract/history/evidence-manifest.json",
      reconstructedHistory: "fixtures/hidden-contract/history/history.generated.json",
      representation: history.representation,
      commitCount: history.commits.length,
      ruleIds: verified.ruleResults.map((rule) => rule.id),
    },
    candidates,
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(benchmark, null, 2)}\n`, "utf8");
  return benchmark;
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  generateBenchmark()
    .then((benchmark) => {
      const primary = benchmark.comparison.primary;
      process.stdout.write(
        `Generated ${benchmark.summary.candidateCount} candidates; primary delta ${primary.scoreDelta}.\n`,
      );
    })
    .catch((error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exitCode = 1;
    });
}
