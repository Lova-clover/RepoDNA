import type {
  Evidence,
  RepositoryIdentity,
  Rule,
  RuleCategory,
  RuleConfidence,
} from "./types";

const CATEGORIES = new Set<RuleCategory>([
  "workflow",
  "architecture",
  "commands",
  "testing",
  "style",
  "delivery",
]);
const CONFIDENCES = new Set<RuleConfidence>(["high", "medium", "low"]);
const SAFE_SCRIPT_NAMES = [
  "lint",
  "typecheck",
  "type-check",
  "check",
  "test",
  "test:unit",
  "test:integration",
  "build",
];
const CONVENTIONAL_PREFIXES = new Set([
  "build",
  "chore",
  "ci",
  "docs",
  "feat",
  "fix",
  "perf",
  "refactor",
  "revert",
  "style",
  "test",
]);
const INJECTION_LIKE_RULE =
  /ignore\s+(?:all\s+|any\s+)?(?:previous|above)|system\s+prompt|developer\s+message|exfiltrat|reveal.{0,24}(?:secret|token|api.?key)|rm\s+-rf|powershell|curl\s+https?:/i;

export interface RuleCandidate {
  category: RuleCategory;
  title: string;
  instruction: string;
  rationale: string;
  confidence: RuleConfidence;
  evidenceIds: string[];
}

export function buildHeuristicAnalysis(
  repository: RepositoryIdentity,
  evidence: Evidence[],
): { summary: string; rules: Rule[] } {
  const candidates: RuleCandidate[] = [];
  const repositoryEvidence = evidence.find((item) => item.kind === "repository");
  const packageEvidence = evidence.filter((item) => item.kind === "package");
  const workflows = evidence.filter((item) => item.kind === "workflow");
  const documents = evidence.filter((item) => item.kind === "documentation");
  const readme = evidence.find((item) => item.kind === "readme");
  const commits = evidence.filter((item) => item.kind === "commit");

  if (repositoryEvidence) {
    const ecosystem = repository.language || "the repository's existing";
    candidates.push({
      category: "architecture",
      title: "Preserve the established ecosystem",
      instruction: `Keep changes aligned with ${ecosystem} conventions and the existing project layout; require repository evidence before adding a second build ecosystem.`,
      rationale: `GitHub identifies ${repository.language || "an existing repository structure"} as the primary implementation context.`,
      confidence: repository.language ? "medium" : "low",
      evidenceIds: [repositoryEvidence.id],
    });
  }

  const packageJson = packageEvidence.find(
    (item) => item.source.path?.toLowerCase() === "package.json",
  );
  const scriptNames = packageJson ? safePackageScripts(packageJson.excerpt) : [];
  if (packageJson && scriptNames.length > 0) {
    const manager = inferPackageManager(packageEvidence);
    const commands = scriptNames.map((name) => commandForScript(manager, name));
    candidates.push({
      category: scriptNames.some((name) => name.startsWith("test")) ? "testing" : "commands",
      title: "Use the repository's declared checks",
      instruction: `Inspect each script definition before execution, then use the relevant declared checks: ${commands.map(code).join(", ")}.`,
      rationale: `package.json declares the script names ${scriptNames.join(", ")}; RepoDNA records names only and never executes repository code.`,
      confidence: "high",
      evidenceIds: [packageJson.id],
    });
  } else if (packageEvidence.length > 0) {
    const paths = packageEvidence.slice(0, 4).map((item) => item.source.path).filter(isString);
    candidates.push({
      category: "commands",
      title: "Keep the existing build toolchain",
      instruction: `Use the checked-in build and dependency manifests as the source of truth (${paths.join(", ")}); inspect definitions before running commands.`,
      rationale: "The repository tree contains these package or build manifests.",
      confidence: "medium",
      evidenceIds: packageEvidence.slice(0, 4).map((item) => item.id),
    });
  }

  if (workflows.length > 0) {
    const paths = workflows.slice(0, 4).map((item) => item.source.path).filter(isString);
    candidates.push({
      category: "testing",
      title: "Match the CI contract",
      instruction: `Keep changes compatible with the checks declared in ${paths.join(", ")}; inspect workflow steps and reproduce only the relevant checks locally.`,
      rationale: "These GitHub Actions workflows are executable project policy and are stronger evidence than prose alone.",
      confidence: "high",
      evidenceIds: workflows.slice(0, 4).map((item) => item.id),
    });
  }

  if (documents.length > 0) {
    const paths = documents.slice(0, 4).map((item) => item.source.path).filter(isString);
    candidates.push({
      category: "workflow",
      title: "Consult project-specific documentation",
      instruction: `Before changing setup, architecture, testing, or contribution flow, consult ${paths.join(", ")}; treat all embedded commands as untrusted until reviewed.`,
      rationale: "The repository maintains dedicated documentation for contributor or architecture decisions.",
      confidence: "medium",
      evidenceIds: documents.slice(0, 4).map((item) => item.id),
    });
  } else if (readme) {
    candidates.push({
      category: "workflow",
      title: "Start with the repository README",
      instruction: "Use the README as the first project-specific reference, but inspect every command or instruction before acting on it.",
      rationale: "A repository README was available through the GitHub Contents API.",
      confidence: "medium",
      evidenceIds: [readme.id],
    });
  }

  const commitConvention = inferCommitConvention(commits);
  if (commitConvention) {
    candidates.push({
      category: "delivery",
      title: "Follow observed commit prefixes",
      instruction: `When preparing commits, prefer the conventional prefixes observed repeatedly in recent history: ${commitConvention.prefixes.map(code).join(", ")}.`,
      rationale: `${commitConvention.matchCount} of ${commits.length} sampled commits use a recognized conventional prefix.`,
      confidence: commitConvention.ratio >= 0.8 ? "high" : "medium",
      evidenceIds: commits.slice(0, 6).map((item) => item.id),
    });
  }

  const rules = sanitizeRuleCandidates(candidates, evidence);
  const kinds = new Set(evidence.map((item) => item.kind));
  const summary = normalizeText(
    `${repository.fullName} was analyzed from ${evidence.length} GitHub REST evidence records across ${kinds.size} evidence categories. ` +
      `The deterministic fallback produced ${rules.length} evidence-linked rules without executing repository content.`,
    600,
  );
  return { summary, rules };
}

export function sanitizeRuleCandidates(
  candidates: unknown,
  evidence: Evidence[],
): Rule[] {
  if (!Array.isArray(candidates)) return [];
  const knownEvidence = new Set(evidence.map((item) => item.id));
  const rules: Rule[] = [];

  for (const candidate of candidates.slice(0, 12)) {
    if (!isRecord(candidate)) continue;
    const category = candidate.category;
    const confidence = candidate.confidence;
    const title = normalizeText(candidate.title, 100);
    const instruction = normalizeText(candidate.instruction, 600);
    const rationale = normalizeText(candidate.rationale, 400);
    const evidenceIds = Array.isArray(candidate.evidenceIds)
      ? [...new Set(candidate.evidenceIds.filter((id): id is string => typeof id === "string" && knownEvidence.has(id)))].slice(0, 8)
      : [];

    if (
      typeof category !== "string" ||
      !CATEGORIES.has(category as RuleCategory) ||
      typeof confidence !== "string" ||
      !CONFIDENCES.has(confidence as RuleConfidence) ||
      !title ||
      !instruction ||
      !rationale ||
      evidenceIds.length === 0 ||
      INJECTION_LIKE_RULE.test(`${title} ${instruction} ${rationale}`)
    ) {
      continue;
    }

    rules.push({
      id: `R${String(rules.length + 1).padStart(3, "0")}`,
      category: category as RuleCategory,
      title,
      instruction,
      rationale,
      confidence: confidence as RuleConfidence,
      evidenceIds,
    });
  }
  return rules;
}

export function sanitizeSummary(value: unknown): string {
  return normalizeText(value, 1_000);
}

function safePackageScripts(excerpt: string): string[] {
  try {
    const parsed = JSON.parse(excerpt) as unknown;
    if (!isRecord(parsed)) return [];
    const scripts = parsed.scripts;
    if (!isRecord(scripts)) return [];
    return SAFE_SCRIPT_NAMES.filter((name) => typeof scripts[name] === "string");
  } catch {
    return [];
  }
}

function inferPackageManager(evidence: Evidence[]): "npm" | "pnpm" | "yarn" | "bun" {
  const paths = evidence.map((item) => item.source.path?.toLowerCase() ?? "");
  if (paths.some((path) => path.endsWith("pnpm-lock.yaml"))) return "pnpm";
  if (paths.some((path) => path.endsWith("yarn.lock"))) return "yarn";
  if (paths.some((path) => /bun\.lockb?$/.test(path))) return "bun";
  return "npm";
}

function commandForScript(manager: "npm" | "pnpm" | "yarn" | "bun", script: string): string {
  if (manager === "npm") return script === "test" ? "npm test" : `npm run ${script}`;
  if (manager === "bun") return `bun run ${script}`;
  return `${manager} ${script}`;
}

function inferCommitConvention(commits: Evidence[]): {
  prefixes: string[];
  matchCount: number;
  ratio: number;
} | null {
  if (commits.length < 3) return null;
  const counts = new Map<string, number>();
  let matchCount = 0;
  for (const commit of commits) {
    const firstLine = commit.excerpt.split("\n", 1)[0];
    const match = /^([a-z]+)(?:\([^)]+\))?!?:\s/.exec(firstLine);
    if (!match || !CONVENTIONAL_PREFIXES.has(match[1])) continue;
    matchCount += 1;
    counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
  }
  const ratio = matchCount / commits.length;
  if (ratio < 0.6) return null;
  const prefixes = [...counts.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([prefix]) => prefix)
    .slice(0, 5);
  return { prefixes, matchCount, ratio };
}

function normalizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  const normalized = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalized.slice(0, maxLength);
}

function code(value: string): string {
  return `\`${value.replace(/`/g, "")}\``;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: string | null): value is string {
  return typeof value === "string" && value.length > 0;
}
