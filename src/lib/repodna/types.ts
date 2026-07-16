export type EvidenceKind =
  | "repository"
  | "readme"
  | "documentation"
  | "package"
  | "workflow"
  | "commit";

export type RuleCategory =
  | "workflow"
  | "architecture"
  | "commands"
  | "testing"
  | "style"
  | "delivery";

export type RuleConfidence = "high" | "medium" | "low";

export interface RepositoryIdentity {
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  apiUrl: string;
  defaultBranch: string;
  description: string | null;
  language: string | null;
  topics: string[];
  license: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface EvidenceSource {
  path: string | null;
  url: string;
  sha: string | null;
}

/** A read-only observation fetched from the GitHub REST API. */
export interface Evidence {
  id: string;
  kind: EvidenceKind;
  title: string;
  source: EvidenceSource;
  excerpt: string;
  observedAt: string;
  provenance: "github-rest";
}

/** A repository instruction that must cite one or more Evidence records. */
export interface Rule {
  id: string;
  category: RuleCategory;
  title: string;
  instruction: string;
  rationale: string;
  confidence: RuleConfidence;
  evidenceIds: string[];
}

export interface AnalysisMetadata {
  analysisMode: "openai" | "heuristic-fallback";
  fallback: boolean;
  fallbackReason: string | null;
  model: string | null;
  responseId: string | null;
  generatedAt: string;
  evidenceCount: number;
  githubApiVersion: "2022-11-28";
  promptInjectionBoundary: "repository-content-is-untrusted-data";
  warnings: string[];
}

export interface Analysis {
  version: "repodna-analysis/v1";
  repository: RepositoryIdentity;
  summary: string;
  rules: Rule[];
  evidence: Evidence[];
  metadata: AnalysisMetadata;
}

export interface RepoDNAPackFile {
  path: string;
  content: string;
  mediaType: "text/markdown" | "text/javascript";
}

export interface RepoDNAPack {
  format: "repodna-pack/v1";
  repository: Pick<RepositoryIdentity, "fullName" | "htmlUrl" | "defaultBranch">;
  generatedAt: string;
  analysisMode: AnalysisMetadata["analysisMode"];
  files: RepoDNAPackFile[];
}

export type FetchLike = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export interface AnalyzeOptions {
  fetch?: FetchLike;
  githubToken?: string;
  openaiApiKey?: string;
  openaiModel?: string;
  now?: () => Date;
  signal?: AbortSignal;
}
