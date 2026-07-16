import { collectGitHubEvidence } from "./github";
import {
  buildHeuristicAnalysis,
  sanitizeRuleCandidates,
  sanitizeSummary,
} from "./heuristic";
import { requestStructuredAnalysis } from "./openai";
import type { Analysis, AnalyzeOptions, FetchLike } from "./types";
import { parsePublicGitHubUrl } from "./url";

export const DEFAULT_OPENAI_MODEL = "gpt-5.6";

export async function analyzeRepositoryUrl(
  repositoryUrl: unknown,
  options: AnalyzeOptions = {},
): Promise<Analysis> {
  const parsed = parsePublicGitHubUrl(repositoryUrl);
  const fetcher: FetchLike = options.fetch ?? globalThis.fetch.bind(globalThis);
  const generatedAt = (options.now ?? (() => new Date()))().toISOString();
  const collected = await collectGitHubEvidence(parsed, {
    fetch: fetcher,
    token: cleanSecret(options.githubToken),
    observedAt: generatedAt,
    signal: options.signal,
  });

  const model = options.openaiModel?.trim() || DEFAULT_OPENAI_MODEL;
  const apiKey = cleanSecret(options.openaiApiKey);
  const heuristic = () => buildHeuristicAnalysis(collected.repository, collected.evidence);
  let summary: string;
  let rules: Analysis["rules"];
  let analysisMode: Analysis["metadata"]["analysisMode"];
  let fallbackReason: string | null;
  let responseId: string | null = null;

  if (!apiKey) {
    const fallback = heuristic();
    summary = fallback.summary;
    rules = fallback.rules;
    analysisMode = "heuristic-fallback";
    fallbackReason = "OPENAI_API_KEY is not configured.";
  } else {
    try {
      const modelResult = await requestStructuredAnalysis({
        fetch: fetcher,
        apiKey,
        model,
        repository: collected.repository,
        evidence: collected.evidence,
        signal: options.signal,
      });
      summary = sanitizeSummary(modelResult.summary);
      rules = sanitizeRuleCandidates(modelResult.rules, collected.evidence);
      responseId = modelResult.responseId;
      if (!summary || rules.length === 0) {
        throw new Error("OpenAI output contained no usable evidence-linked rules.");
      }
      analysisMode = "openai";
      fallbackReason = null;
    } catch (error) {
      if (options.signal?.aborted) throw error;
      const fallback = heuristic();
      summary = fallback.summary;
      rules = fallback.rules;
      analysisMode = "heuristic-fallback";
      fallbackReason = safeFallbackReason(error);
      responseId = null;
      collected.warnings.push("GPT-5.6 analysis was unavailable; deterministic evidence heuristics were used.");
    }
  }

  return {
    version: "repodna-analysis/v1",
    repository: collected.repository,
    summary,
    rules,
    evidence: collected.evidence,
    metadata: {
      analysisMode,
      fallback: analysisMode === "heuristic-fallback",
      fallbackReason,
      model: analysisMode === "openai" ? model : null,
      responseId,
      generatedAt,
      evidenceCount: collected.evidence.length,
      githubApiVersion: "2022-11-28",
      promptInjectionBoundary: "repository-content-is-untrusted-data",
      warnings: [...new Set(collected.warnings)],
    },
  };
}

function cleanSecret(value: string | undefined): string | undefined {
  const cleaned = value?.trim();
  return cleaned || undefined;
}

function safeFallbackReason(error: unknown): string {
  const message = error instanceof Error ? error.message : "OpenAI analysis was unavailable.";
  return message
    .replace(
      /\bauthorization\s*[:=]\s*(?:bearer\s+)?[^\s,;]+/gi,
      "Authorization: [redacted]",
    )
    .replace(/\bbearer\s+[A-Za-z0-9._~-]{4,}/gi, "Bearer [redacted]")
    .replace(
      /\b(api[_ -]?key|access[_ -]?token|github[_ -]?token)\s*[:=]\s*[^\s,;]+/gi,
      "$1: [redacted]",
    )
    .replace(
      /\b(?:sk-[A-Za-z0-9_-]{8,}|gh[pousr]_[A-Za-z0-9_]{8,}|github_pat_[A-Za-z0-9_]{8,})\b/gi,
      "[redacted]",
    )
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, " ")
    .slice(0, 240);
}
