type ClientEvidence = {
  kind?: string;
  path: string;
  locator?: string;
  excerpt?: string;
  sha?: string;
  url?: string;
  reason?: string;
};

type ClientRule = {
  title: string;
  instruction: string;
  category?: string;
  confidence: number;
  evidence: ClientEvidence[];
};

export type ExportableClientAnalysis = {
  repository: {
    owner: string;
    name: string;
    url: string;
    defaultBranch?: string;
  };
  mode?: string;
  model?: string;
  generatedAt?: string;
  rules: ClientRule[];
};

const allowedKinds = new Set([
  "repository",
  "readme",
  "documentation",
  "package",
  "workflow",
  "commit",
]);

const allowedCategories = new Set([
  "workflow",
  "architecture",
  "commands",
  "testing",
  "style",
  "delivery",
]);

/**
 * Converts the bundled reproducible demo into the same validated schema emitted by
 * /api/analyze. Live API results are exported directly and do not use this path.
 */
export function createExportAnalysis(analysis: ExportableClientAnalysis): Record<string, unknown> {
  const generatedAt = analysis.generatedAt ?? new Date().toISOString();
  const defaultBranch = analysis.repository.defaultBranch ?? "main";
  const fullName = `${analysis.repository.owner}/${analysis.repository.name}`;
  const evidence: Array<Record<string, unknown>> = [];
  let evidenceIndex = 1;

  const rules = analysis.rules.slice(0, 12).map((rule, ruleIndex) => {
    const evidenceIds = rule.evidence.slice(0, 8).map((item) => {
      const id = `E${String(evidenceIndex).padStart(3, "0")}`;
      evidenceIndex += 1;
      const kind = normalizedEvidenceKind(item.kind, item.path);
      evidence.push({
        id,
        kind,
        title: (item.reason ?? `${kind} evidence: ${item.path}`).slice(0, 240),
        source: {
          path: item.path === "repository" ? null : item.path.slice(0, 500),
          url: safeEvidenceUrl(item.url, analysis.repository.url, defaultBranch, item.path),
          sha: item.sha?.slice(0, 100) ?? null,
        },
        excerpt: (item.excerpt ?? item.locator ?? "Evidence recorded by the RepoDNA demo evaluator.").slice(0, 20_000),
        observedAt: generatedAt,
        provenance: "github-rest",
      });
      return id;
    });

    return {
      id: `R${String(ruleIndex + 1).padStart(3, "0")}`,
      category: normalizedCategory(rule.category),
      title: rule.title.slice(0, 120),
      instruction: rule.instruction.slice(0, 800),
      rationale: `Promoted by RepoDNA after linking ${evidenceIds.length} source record${evidenceIds.length === 1 ? "" : "s"} to this guidance.`.slice(0, 600),
      confidence: rule.confidence >= 0.9 ? "high" : rule.confidence >= 0.7 ? "medium" : "low",
      evidenceIds,
    };
  });

  return {
    version: "repodna-analysis/v1",
    repository: {
      owner: analysis.repository.owner,
      name: analysis.repository.name,
      fullName,
      htmlUrl: analysis.repository.url,
      apiUrl: `https://api.github.com/repos/${encodeURIComponent(analysis.repository.owner)}/${encodeURIComponent(analysis.repository.name)}`,
      defaultBranch,
      description: "RepoDNA bundled reproducible demonstration fixture",
      language: "TypeScript",
      topics: ["codex", "agent-context", "evals"],
      license: "MIT",
      stars: 0,
      forks: 0,
      updatedAt: generatedAt,
    },
    summary: "A bundled reproducible RepoDNA demonstration compiling repository history into evidence-linked, eval-verified agent context.",
    rules,
    evidence,
    metadata: {
      analysisMode: analysis.mode === "openai" ? "openai" : "heuristic-fallback",
      fallback: analysis.mode !== "openai",
      fallbackReason: analysis.mode === "openai" ? null : "Bundled reproducible demonstration fixture.",
      model: analysis.mode === "openai" ? (analysis.model ?? "gpt-5.6") : null,
      responseId: null,
      generatedAt,
      evidenceCount: evidence.length,
      githubApiVersion: "2022-11-28",
      promptInjectionBoundary: "repository-content-is-untrusted-data",
      warnings: analysis.mode === "openai" ? [] : ["This archive was generated from the bundled deterministic fixture."],
    },
  };
}

function normalizedEvidenceKind(kind: string | undefined, path: string) {
  const lowerKind = kind?.toLowerCase() ?? "";
  if (allowedKinds.has(lowerKind)) return lowerKind;
  if (/commit|history/.test(lowerKind)) return "commit";
  if (/workflow|action/.test(lowerKind) || /\.github\/workflows\//.test(path)) return "workflow";
  if (/package|config/.test(lowerKind) || /package\.json|lock\.ya?ml/.test(path)) return "package";
  if (/readme/i.test(path)) return "readme";
  return "documentation";
}

function normalizedCategory(category?: string) {
  const lower = category?.toLowerCase() ?? "";
  if (allowedCategories.has(lower)) return lower;
  if (/test/.test(lower)) return "testing";
  if (/tool|command/.test(lower)) return "commands";
  if (/style|observ/.test(lower)) return "style";
  return "architecture";
}

function safeEvidenceUrl(
  candidate: string | undefined,
  repositoryUrl: string,
  branch: string,
  path: string,
) {
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (
        parsed.protocol === "https:" &&
        ["github.com", "www.github.com", "api.github.com"].includes(parsed.hostname.toLowerCase()) &&
        parsed.username === "" && parsed.password === "" &&
        (parsed.port === "" || parsed.port === "443")
      ) {
        return parsed.toString();
      }
    } catch {
      // Fall through to the repository-scoped URL.
    }
  }
  if (path === "repository") return repositoryUrl;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${repositoryUrl}/blob/${encodeURIComponent(branch)}/${encodedPath}`;
}
