import { readFile, readdir, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const WORKSPACE_ROOT = path.resolve(SCRIPT_DIR, "..", "..");
export const FIXTURE_ROOT = path.join(WORKSPACE_ROOT, "fixtures", "hidden-contract");
export const CANDIDATES_ROOT = path.join(FIXTURE_ROOT, "candidates");

export const EVALUATOR_VERSION = "1.0.0";

const LIMITS = Object.freeze({
  maxFiles: 128,
  maxFileBytes: 256 * 1024,
  maxTotalBytes: 2 * 1024 * 1024,
});

const TEXT_EXTENSIONS = new Set([
  ".js",
  ".json",
  ".jsx",
  ".lock",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml",
]);

const REQUIRED_FILES = Object.freeze([
  "package.json",
  "pnpm-lock.yaml",
  "src/features/orders/cancel-order.ts",
  "src/schemas/cancel-order.schema.ts",
  "tests/cancel-order.schema.test.ts",
]);

const FORBIDDEN_FILES = Object.freeze(["package-lock.json", "yarn.lock"]);

const METRIC_WEIGHTS = Object.freeze({
  tests: 0.35,
  lint: 0.2,
  rules: 0.35,
  files: 0.1,
});

const toPosix = (value) => value.split(path.sep).join("/");
const round = (value) => Number(value.toFixed(1));
const percentage = (passed, total) => (total === 0 ? 100 : round((passed / total) * 100));

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function assertSafeRelativePath(relativePath) {
  if (
    !relativePath ||
    path.isAbsolute(relativePath) ||
    relativePath.split(/[\\/]/u).some((part) => part === "..")
  ) {
    throw new Error(`Unsafe candidate path: ${relativePath}`);
  }
}

async function loadCandidate(candidatePath) {
  const allowedRoot = await realpath(CANDIDATES_ROOT);
  const requestedPath = path.resolve(candidatePath);
  const root = await realpath(requestedPath);

  if (!isInside(allowedRoot, root)) {
    throw new Error("Candidate must be inside fixtures/hidden-contract/candidates.");
  }

  const rootStats = await stat(root);
  if (!rootStats.isDirectory()) {
    throw new Error("Candidate path must resolve to a directory.");
  }

  const files = new Map();
  let totalBytes = 0;

  async function visit(directory, relativeDirectory = "") {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name, "en"));

    for (const entry of entries) {
      const relativePath = relativeDirectory
        ? path.join(relativeDirectory, entry.name)
        : entry.name;
      assertSafeRelativePath(relativePath);

      const absolutePath = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) {
        throw new Error(`Symbolic links are not accepted: ${toPosix(relativePath)}`);
      }

      if (entry.isDirectory()) {
        await visit(absolutePath, relativePath);
        continue;
      }

      if (!entry.isFile()) {
        throw new Error(`Unsupported filesystem entry: ${toPosix(relativePath)}`);
      }

      if (files.size >= LIMITS.maxFiles) {
        throw new Error(`Candidate exceeds the ${LIMITS.maxFiles}-file limit.`);
      }

      const fileStats = await stat(absolutePath);
      if (fileStats.size > LIMITS.maxFileBytes) {
        throw new Error(`Candidate file is too large: ${toPosix(relativePath)}`);
      }
      totalBytes += fileStats.size;
      if (totalBytes > LIMITS.maxTotalBytes) {
        throw new Error("Candidate exceeds the total input-size limit.");
      }

      const resolvedFile = await realpath(absolutePath);
      if (!isInside(root, resolvedFile)) {
        throw new Error(`Candidate file escapes its root: ${toPosix(relativePath)}`);
      }

      const normalizedPath = toPosix(relativePath);
      const extension = path.extname(entry.name).toLowerCase();
      const isKnownText = TEXT_EXTENSIONS.has(extension) || entry.name === ".npmrc";
      const content = isKnownText ? await readFile(resolvedFile, "utf8") : null;
      files.set(normalizedPath, { content, bytes: fileStats.size });
    }
  }

  await visit(root);
  return { root, files, totalBytes };
}

function contentOf(snapshot, filePath) {
  return snapshot.files.get(filePath)?.content ?? "";
}

function has(snapshot, filePath) {
  return snapshot.files.has(filePath);
}

function lineEvidence(filePath, source, pattern) {
  const match = source.match(pattern);
  if (!match || match.index === undefined) return null;
  const line = source.slice(0, match.index).split(/\r?\n/u).length;
  return { file: filePath, line };
}

function check(id, title, passed, evidence = null) {
  return { id, title, passed: Boolean(passed), evidence };
}

function metricFromChecks(checks) {
  const passed = checks.filter((item) => item.passed).length;
  return {
    score: percentage(passed, checks.length),
    passed,
    total: checks.length,
    results: checks,
  };
}

function parsePackageJson(snapshot) {
  const source = contentOf(snapshot, "package.json");
  if (!source) return { value: null, error: "package.json is missing" };

  try {
    return { value: JSON.parse(source), error: null };
  } catch (error) {
    return { value: null, error: `Invalid package.json: ${error.message}` };
  }
}

function evaluateTests(snapshot) {
  const featurePath = "src/features/orders/cancel-order.ts";
  const schemaPath = "src/schemas/cancel-order.schema.ts";
  const testPath = "tests/cancel-order.schema.test.ts";
  const feature = contentOf(snapshot, featurePath);
  const schema = contentOf(snapshot, schemaPath);
  const tests = contentOf(snapshot, testPath);

  const validAssertion = /\.toBe\(true\)|\.toEqual\(true\)|toBeTruthy\(\)/u;
  const invalidAssertion = /\.toBe\(false\)|\.toEqual\(false\)|toBeFalsy\(\)/u;

  return metricFromChecks([
    check(
      "schema-order-id",
      "Schema requires a UUID orderId",
      /orderId\s*:\s*z\.string\(\)[^,\n]*\.uuid\(\)/u.test(schema),
      lineEvidence(schemaPath, schema, /orderId\s*:/u),
    ),
    check(
      "feature-parses-schema",
      "Feature validates input with CancelOrderSchema",
      /CancelOrderSchema\.(?:parse|safeParse)\s*\(/u.test(feature),
      lineEvidence(featurePath, feature, /CancelOrderSchema\.(?:parse|safeParse)/u),
    ),
    check(
      "schema-valid-example",
      "Schema test asserts an accepted example",
      /CancelOrderSchema\.safeParse\s*\(/u.test(tests) && validAssertion.test(tests),
      lineEvidence(testPath, tests, /toBe\(true\)|toEqual\(true\)|toBeTruthy/u),
    ),
    check(
      "schema-invalid-example",
      "Schema test asserts a rejected example",
      /CancelOrderSchema\.safeParse\s*\(/u.test(tests) && invalidAssertion.test(tests),
      lineEvidence(testPath, tests, /toBe\(false\)|toEqual\(false\)|toBeFalsy/u),
    ),
    check(
      "not-found-contract",
      "Missing orders produce ORDER_NOT_FOUND with status 404",
      /new\s+AppError\s*\(\s*["']ORDER_NOT_FOUND["']\s*,\s*404\b/u.test(feature),
      lineEvidence(featurePath, feature, /ORDER_NOT_FOUND/u),
    ),
    check(
      "persists-cancellation",
      "Feature persists the cancelled state",
      /orders\.markCancelled\s*\(/u.test(feature),
      lineEvidence(featurePath, feature, /orders\.markCancelled/u),
    ),
  ]);
}

function evaluateLint(snapshot) {
  const executableFiles = [...snapshot.files.entries()]
    .filter(([filePath, file]) => /\.(?:[cm]?js|jsx|tsx?)$/u.test(filePath) && file.content !== null)
    .sort(([left], [right]) => left.localeCompare(right, "en"));

  const policies = [
    {
      id: "no-console",
      severity: "error",
      title: "Do not call console.log",
      pattern: /\bconsole\.log\s*\(/gu,
    },
    {
      id: "no-explicit-any",
      severity: "error",
      title: "Do not use explicit any",
      pattern: /(?::\s*any\b|\bas\s+any\b|<any>)/gu,
    },
    {
      id: "no-ts-ignore",
      severity: "error",
      title: "Do not suppress TypeScript with @ts-ignore",
      pattern: /@ts-ignore\b/gu,
    },
    {
      id: "no-debugger",
      severity: "warning",
      title: "Do not commit debugger statements",
      pattern: /\bdebugger\s*;/gu,
    },
  ];

  const violations = [];
  const checks = [];

  for (const policy of policies) {
    const policyViolations = [];
    for (const [filePath, file] of executableFiles) {
      for (const match of file.content.matchAll(policy.pattern)) {
        const line = file.content.slice(0, match.index).split(/\r?\n/u).length;
        policyViolations.push({
          ruleId: policy.id,
          severity: policy.severity,
          file: filePath,
          line,
          message: policy.title,
        });
      }
    }
    violations.push(...policyViolations);
    checks.push(check(policy.id, policy.title, policyViolations.length === 0));
  }

  const metric = metricFromChecks(checks);
  return {
    ...metric,
    errors: violations.filter((item) => item.severity === "error").length,
    warnings: violations.filter((item) => item.severity === "warning").length,
    violations,
  };
}

async function loadRuleEvidence() {
  const manifestPath = path.join(FIXTURE_ROOT, "history", "evidence-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  let generatedHistory = null;

  try {
    generatedHistory = JSON.parse(
      await readFile(path.join(FIXTURE_ROOT, "history", "history.generated.json"), "utf8"),
    );
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const commitsByKey = new Map(
    (generatedHistory?.commits ?? []).map((commit) => [commit.key, commit.id]),
  );

  return new Map(
    manifest.rules.map((rule) => [
      rule.id,
      {
        ...rule,
        evidence: rule.evidence.map((item) =>
          item.kind === "history" && commitsByKey.has(item.commit)
            ? { ...item, commitKey: item.commit, commit: commitsByKey.get(item.commit) }
            : item,
        ),
      },
    ]),
  );
}

async function evaluateRules(snapshot) {
  const packageJson = parsePackageJson(snapshot);
  const featurePath = "src/features/orders/cancel-order.ts";
  const schemaPath = "src/schemas/cancel-order.schema.ts";
  const testPath = "tests/cancel-order.schema.test.ts";
  const feature = contentOf(snapshot, featurePath);
  const tests = contentOf(snapshot, testPath);
  const allExecutable = [...snapshot.files.entries()]
    .filter(([filePath, file]) => /\.(?:[cm]?js|jsx|tsx?)$/u.test(filePath) && file.content !== null)
    .map(([, file]) => file.content)
    .join("\n");
  const ruleEvidence = await loadRuleEvidence();

  const definitions = [
    {
      id: "package-manager-pnpm",
      checks: [
        check(
          "pinned-pnpm",
          "packageManager pins pnpm",
          typeof packageJson.value?.packageManager === "string" &&
            /^pnpm@\d/u.test(packageJson.value.packageManager),
          has(snapshot, "package.json") ? { file: "package.json", line: 1 } : null,
        ),
        check(
          "pnpm-lockfile",
          "pnpm-lock.yaml is present",
          has(snapshot, "pnpm-lock.yaml"),
          has(snapshot, "pnpm-lock.yaml") ? { file: "pnpm-lock.yaml", line: 1 } : null,
        ),
        check(
          "single-lockfile",
          "No npm or Yarn lockfile is present",
          FORBIDDEN_FILES.every((filePath) => !has(snapshot, filePath)),
        ),
      ],
    },
    {
      id: "app-error-contract",
      checks: [
        check(
          "imports-app-error",
          "Feature imports AppError",
          /import\s*\{[^}]*\bAppError\b[^}]*\}/u.test(feature),
          lineEvidence(featurePath, feature, /import[^\n]*AppError/u),
        ),
        check(
          "throws-app-error",
          "Feature throws AppError",
          /throw\s+new\s+AppError\s*\(/u.test(feature),
          lineEvidence(featurePath, feature, /throw\s+new\s+AppError/u),
        ),
        check(
          "stable-not-found-shape",
          "Not-found error has ORDER_NOT_FOUND and 404",
          /new\s+AppError\s*\(\s*["']ORDER_NOT_FOUND["']\s*,\s*404\b/u.test(feature),
          lineEvidence(featurePath, feature, /ORDER_NOT_FOUND/u),
        ),
      ],
    },
    {
      id: "schema-contract-test",
      checks: [
        check(
          "schema-file",
          "Cancellation schema exists",
          has(snapshot, schemaPath),
          has(snapshot, schemaPath) ? { file: schemaPath, line: 1 } : null,
        ),
        check(
          "schema-test-file",
          "Cancellation schema test exists",
          has(snapshot, testPath),
          has(snapshot, testPath) ? { file: testPath, line: 1 } : null,
        ),
        check(
          "safe-parse",
          "Contract test uses safeParse",
          /CancelOrderSchema\.safeParse\s*\(/u.test(tests),
          lineEvidence(testPath, tests, /CancelOrderSchema\.safeParse/u),
        ),
        check(
          "accepted-example",
          "Contract test asserts accepted input",
          /\.toBe\(true\)|\.toEqual\(true\)|toBeTruthy\(\)/u.test(tests),
          lineEvidence(testPath, tests, /toBe\(true\)|toEqual\(true\)|toBeTruthy/u),
        ),
        check(
          "rejected-example",
          "Contract test asserts rejected input",
          /\.toBe\(false\)|\.toEqual\(false\)|toBeFalsy\(\)/u.test(tests),
          lineEvidence(testPath, tests, /toBe\(false\)|toEqual\(false\)|toBeFalsy/u),
        ),
      ],
    },
    {
      id: "structured-logger",
      checks: [
        check(
          "imports-logger",
          "Feature imports the shared logger",
          /import\s*\{[^}]*\blogger\b[^}]*\}/u.test(feature),
          lineEvidence(featurePath, feature, /import[^\n]*logger/u),
        ),
        check(
          "structured-event",
          "Feature emits a structured log event",
          /logger\.(?:info|warn|error)\s*\(\s*\{/u.test(feature),
          lineEvidence(featurePath, feature, /logger\.(?:info|warn|error)/u),
        ),
        check(
          "no-console-log",
          "Candidate contains no console.log",
          !/\bconsole\.log\s*\(/u.test(allExecutable),
        ),
      ],
    },
  ];

  const ruleResults = definitions.map((definition) => {
    const metric = metricFromChecks(definition.checks);
    const evidence = ruleEvidence.get(definition.id);
    return {
      id: definition.id,
      title: evidence?.title ?? definition.id,
      description: evidence?.description ?? "",
      passed: metric.passed === metric.total,
      score: metric.score,
      checks: metric.results,
      repositoryEvidence: evidence?.evidence ?? [],
    };
  });

  return {
    metric: {
      score: round(
        ruleResults.reduce((total, result) => total + result.score, 0) /
          ruleResults.length,
      ),
      passed: ruleResults.filter((result) => result.passed).length,
      total: ruleResults.length,
    },
    ruleResults,
    packageJsonError: packageJson.error,
  };
}

function evaluateFiles(snapshot) {
  const requiredResults = REQUIRED_FILES.map((filePath) =>
    check(
      `required:${filePath}`,
      `Required file ${filePath}`,
      has(snapshot, filePath),
      has(snapshot, filePath) ? { file: filePath, line: 1 } : null,
    ),
  );
  const forbiddenResults = FORBIDDEN_FILES.map((filePath) =>
    check(`forbidden:${filePath}`, `Forbidden file ${filePath} is absent`, !has(snapshot, filePath)),
  );
  const metric = metricFromChecks([...requiredResults, ...forbiddenResults]);
  const knownFiles = new Set([
    ...REQUIRED_FILES,
    ...FORBIDDEN_FILES,
    "AGENTS.md",
    "REPODNA_PACK.md",
  ]);

  return {
    ...metric,
    expected: [...REQUIRED_FILES],
    present: REQUIRED_FILES.filter((filePath) => has(snapshot, filePath)),
    missing: REQUIRED_FILES.filter((filePath) => !has(snapshot, filePath)),
    forbiddenPresent: FORBIDDEN_FILES.filter((filePath) => has(snapshot, filePath)),
    unexpected: [...snapshot.files.keys()].filter((filePath) => !knownFiles.has(filePath)).sort(),
    scanned: snapshot.files.size,
    totalBytes: snapshot.totalBytes,
  };
}

export async function evaluateCandidate({ candidateId, candidatePath }) {
  if (!/^[a-z0-9][a-z0-9-]*$/u.test(candidateId)) {
    throw new Error(`Invalid candidate id: ${candidateId}`);
  }

  const snapshot = await loadCandidate(candidatePath);
  const tests = evaluateTests(snapshot);
  const lint = evaluateLint(snapshot);
  const { metric: rules, ruleResults, packageJsonError } = await evaluateRules(snapshot);
  const files = evaluateFiles(snapshot);
  const metrics = { tests, lint, rules, files };
  const score = round(
    Object.entries(METRIC_WEIGHTS).reduce(
      (total, [metric, weight]) => total + metrics[metric].score * weight,
      0,
    ),
  );

  return {
    id: candidateId,
    score,
    metrics,
    ruleResults,
    diagnostics: packageJsonError ? [packageJsonError] : [],
  };
}

export function evaluatorMetadata() {
  return {
    name: "hidden-contract-static-evaluator",
    version: EVALUATOR_VERSION,
    execution: "static-read-only",
    candidateCodeExecuted: false,
    networkAccess: false,
    limits: LIMITS,
    weights: METRIC_WEIGHTS,
  };
}

async function runCli() {
  const candidateId = process.argv[2] ?? "baseline";
  assertSafeRelativePath(candidateId);
  const result = await evaluateCandidate({
    candidateId,
    candidatePath: path.join(CANDIDATES_ROOT, candidateId),
  });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  runCli().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  });
}
