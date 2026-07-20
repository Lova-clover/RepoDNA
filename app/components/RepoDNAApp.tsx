"use client";

import {
  ArrowRight,
  Braces,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock3,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileCode2,
  FileText,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  History,
  LoaderCircle,
  LockKeyhole,
  Network,
  PackageCheck,
  Play,
  SearchCode,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  TestTube2,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createExportAnalysis } from "./createExportAnalysis";

type Evidence = {
  kind?: string;
  path: string;
  locator?: string;
  excerpt?: string;
  sha?: string;
  url?: string;
  reason?: string;
};

type Rule = {
  id: string;
  title: string;
  instruction: string;
  category?: string;
  confidence: number;
  evidence: Evidence[];
  status?: "verified" | "candidate" | "rejected";
  evalDelta?: number;
};

type Analysis = {
  repository: {
    owner: string;
    name: string;
    url: string;
    revision?: string;
    defaultBranch?: string;
  };
  mode?: string;
  model?: string;
  generatedAt?: string;
  rules: Rule[];
};

type CandidateMetrics = {
  tests?: { passed?: number; total?: number } | number;
  lint?: { passed?: number | boolean; total?: number; errors?: number } | number;
  rules?: { passed?: number; total?: number } | number;
  files?: { passed?: number; total?: number; unnecessary?: number; touched?: number } | number;
  durationMs?: number;
  toolCalls?: number;
};

type BenchmarkCandidate = {
  id: string;
  label: string;
  score: number;
  verified?: boolean;
  metrics?: CandidateMetrics;
  ruleResults?: Array<{ id?: string; title?: string; passed?: boolean; detail?: string }>;
};

type Benchmark = {
  schemaVersion?: string;
  generatedAt?: string;
  task?: string | { id?: string; prompt?: string; title?: string; brief?: string; fixture?: string };
  baseRevision?: string;
  candidates: BenchmarkCandidate[];
  summary?: Record<string, unknown>;
};

const DEFAULT_REPOSITORY_URL = "https://github.com/repodna-labs/hidden-contract";
const LIVE_ANALYSIS_ENABLED = process.env.NEXT_PUBLIC_REPODNA_ENABLE_LIVE_ANALYSIS === "true";

const demoAnalysis: Analysis = {
  repository: {
    owner: "repodna-labs",
    name: "hidden-contract",
    url: "https://github.com/repodna-labs/hidden-contract",
    revision: "c71a9e2",
    defaultBranch: "main",
  },
  mode: "holdout-fixture",
  model: "gpt-5.6",
  generatedAt: "2026-07-17T04:00:00+09:00",
  rules: [
    {
      id: "pkg-manager",
      title: "Use pnpm for workspace operations",
      instruction: "Use pnpm for dependency installation and package scripts; never generate npm lockfiles.",
      category: "Toolchain",
      confidence: 0.99,
      status: "verified",
      evalDelta: 22,
      evidence: [
        {
          kind: "file",
          path: "package.json",
          locator: "packageManager",
          excerpt: '"packageManager": "pnpm@10.12.1"',
          reason: "The repository pins pnpm as its package manager.",
        },
        {
          kind: "workflow",
          path: ".github/workflows/ci.yml",
          locator: "steps[2]",
          excerpt: "pnpm/action-setup@v4",
          reason: "CI installs and caches pnpm.",
        },
      ],
    },
    {
      id: "api-errors",
      title: "Route failures use AppError",
      instruction: "Throw AppError with a stable code for expected API failures; do not throw a generic Error.",
      category: "Architecture",
      confidence: 0.96,
      status: "verified",
      evalDelta: 18,
      evidence: [
        {
          kind: "commit",
          path: "src/errors/AppError.ts",
          locator: "commit 4e62a10",
          sha: "4e62a10",
          excerpt: "refactor(api): make error codes observable",
          reason: "A historical migration replaced generic route errors.",
        },
        {
          kind: "test",
          path: "src/api/projects/projects.test.ts",
          locator: "error contract",
          excerpt: "expect(error).toBeInstanceOf(AppError)",
          reason: "The contract is enforced by tests.",
        },
      ],
    },
    {
      id: "schema-tests",
      title: "Every route ships a schema test",
      instruction: "Add a schema-level test for every new API route, covering success and invalid input.",
      category: "Testing",
      confidence: 0.94,
      status: "verified",
      evalDelta: 27,
      evidence: [
        {
          kind: "history",
          path: "docs/decisions/0007-route-contracts.md",
          locator: "Decision",
          excerpt: "Route changes are incomplete without schema coverage.",
          reason: "The architecture decision records the requirement.",
        },
        {
          kind: "commit",
          path: "src/api/*/*.schema.test.ts",
          locator: "8 historical commits",
          excerpt: "test(api): add schema contract before route merge",
          reason: "The pattern recurs across the repository history.",
        },
      ],
    },
    {
      id: "structured-logging",
      title: "Use the structured logger",
      instruction: "Use the shared logger with request context; direct console.log calls are forbidden.",
      category: "Observability",
      confidence: 0.91,
      status: "verified",
      evalDelta: 14,
      evidence: [
        {
          kind: "config",
          path: "eslint.config.mjs",
          locator: "no-console",
          excerpt: '"no-console": "error"',
          reason: "Lint makes direct console calls a hard failure.",
        },
        {
          kind: "file",
          path: "src/observability/logger.ts",
          locator: "logger.child",
          excerpt: "logger.child({ requestId, route })",
          reason: "The repository provides a structured alternative.",
        },
      ],
    },
  ],
};

const fallbackBenchmark: Benchmark = {
  schemaVersion: "1.0.0",
  generatedAt: "2025-04-10T13:00:00.000Z",
  task: {
    id: "order-cancellation",
    title: "Add the order-cancellation slice",
    brief: "fixtures/hidden-contract/TASK.md",
    fixture: "fixtures/hidden-contract/repository",
  },
  baseRevision: "hc-8176fb766efd",
  candidates: [
    {
      id: "bare-codex",
      label: "Bare Codex",
      score: 35,
      verified: false,
      metrics: {
        tests: { passed: 3, total: 6 },
        rules: { passed: 0, total: 4 },
        lint: { passed: 2, total: 4, errors: 3 },
        files: { passed: 4, total: 7 },
      },
    },
    {
      id: "generic-init",
      label: "Generic /init",
      score: 64.1,
      verified: false,
      metrics: {
        tests: { passed: 4, total: 6 },
        rules: { passed: 1, total: 4 },
        lint: { passed: 3, total: 4, errors: 1 },
        files: { passed: 7, total: 7 },
      },
    },
    {
      id: "repodna-unverified",
      label: "RepoDNA · unverified",
      score: 84.5,
      verified: false,
      metrics: {
        tests: { passed: 5, total: 6 },
        rules: { passed: 2, total: 4 },
        lint: { passed: 3, total: 4, errors: 1 },
        files: { passed: 7, total: 7 },
      },
    },
    {
      id: "repodna-verified",
      label: "RepoDNA Pack · verified",
      score: 100,
      verified: true,
      metrics: {
        tests: { passed: 6, total: 6 },
        rules: { passed: 4, total: 4 },
        lint: { passed: 4, total: 4, errors: 0 },
        files: { passed: 7, total: 7 },
      },
    },
  ],
};

const pipeline = [
  { id: "history", label: "History", icon: History, detail: "Docs, commits, CI" },
  { id: "evidence", label: "Evidence", icon: SearchCode, detail: "Source-linked decisions" },
  { id: "context", label: "Context", icon: Braces, detail: "AGENTS.md + Skill" },
  { id: "eval", label: "Holdout eval", icon: TestTube2, detail: "Same task, four arms" },
  { id: "promote", label: "Promote", icon: ShieldCheck, detail: "Verified rules only" },
];

const LIVE_PIPELINE_LAST_INDEX = 2;

function normalizeConfidence(value: unknown) {
  const parsed = Number(value ?? 0.8);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.8;
}

function safeGitHubEvidenceUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === "https:" &&
      ["github.com", "www.github.com", "api.github.com"].includes(parsed.hostname.toLowerCase()) &&
      parsed.username === "" &&
      parsed.password === "" &&
      (parsed.port === "" || parsed.port === "443")
    ) {
      return parsed.toString();
    }
  } catch {
    // Invalid source links remain visible as paths without becoming clickable.
  }
  return undefined;
}

function numberMetric(value: unknown, key: "passed" | "total" | "errors" | "unnecessary" | "touched") {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && key in value) {
    const found = (value as Record<string, unknown>)[key];
    return typeof found === "number" ? found : 0;
  }
  return 0;
}

function isVerifiedCandidate(candidate: BenchmarkCandidate) {
  if (candidate.verified === true) return true;
  const identity = `${candidate.id} ${candidate.label}`.toLowerCase();
  return !identity.includes("unverified") && /\bverified\b/.test(identity);
}

function normalizeRules(value: unknown): Rule[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw, index) => {
      const item = raw as Record<string, unknown>;
      const evidence = Array.isArray(item.evidence)
        ? item.evidence.map((entry) => {
            const e = entry as Record<string, unknown>;
            return {
              kind: String(e.kind ?? e.type ?? "source"),
              path: String(e.path ?? e.file ?? e.source ?? "unknown"),
              locator: e.locator ? String(e.locator) : undefined,
              excerpt: e.excerpt ? String(e.excerpt) : undefined,
              sha: e.sha ? String(e.sha) : undefined,
              url: safeGitHubEvidenceUrl(e.url),
              reason: e.reason ? String(e.reason) : undefined,
            };
          })
        : [];
      return {
        id: String(item.id ?? `rule-${index + 1}`),
        title: String(item.title ?? "Repository rule"),
        instruction: String(item.instruction ?? item.guidance ?? ""),
        category: item.category ? String(item.category) : "Convention",
        confidence: normalizeConfidence(item.confidence),
        evidence,
        status: evidence.length ? "verified" : "candidate",
      } as Rule;
    })
    .filter((rule) => rule.evidence.length > 0);
}

function normalizeAnalysis(payload: unknown, repositoryUrl: string): Analysis {
  const envelope = (payload ?? {}) as Record<string, unknown>;
  const raw = ((envelope.analysis ?? envelope) || {}) as Record<string, unknown>;
  const repository = (raw.repository ?? {}) as Record<string, unknown>;
  const parsed = new URL(repositoryUrl);
  const [owner = "public", name = "repository"] = parsed.pathname.replace(/^\//, "").split("/");
  const evidenceRecords = Array.isArray(raw.evidence)
    ? raw.evidence.flatMap((entry) =>
        entry && typeof entry === "object" && !Array.isArray(entry)
          ? [entry as Record<string, unknown>]
          : [],
      )
    : [];
  const evidenceById = new Map(
    evidenceRecords.map((entry) => [String(entry.id ?? ""), entry] as const),
  );
  const rawRules = Array.isArray(raw.rules)
    ? raw.rules
    : Array.isArray(envelope.rules)
      ? envelope.rules
      : [];
  const hydratedRules = rawRules.map((entry) => {
    const rule = entry as Record<string, unknown>;
    const confidence =
      rule.confidence === "high"
        ? 0.96
        : rule.confidence === "medium"
          ? 0.8
          : rule.confidence === "low"
            ? 0.62
            : Number(rule.confidence ?? 0.8);
    const ids = Array.isArray(rule.evidenceIds) ? rule.evidenceIds.map(String) : [];
    const evidence = ids.flatMap((id) => {
      const source = evidenceById.get(id);
      if (!source) return [];
      const origin =
        source.source && typeof source.source === "object" && !Array.isArray(source.source)
          ? (source.source as Record<string, unknown>)
          : {};
      return [{
        kind: String(source.kind ?? "source"),
        path: String(origin.path ?? source.title ?? "repository"),
        locator: String(origin.sha ?? source.id ?? ""),
        excerpt: String(source.excerpt ?? ""),
        sha: origin.sha ? String(origin.sha) : undefined,
        url: origin.url ? String(origin.url) : undefined,
        reason: source.title ? String(source.title) : undefined,
      }];
    });
    return { ...rule, confidence, evidence };
  });
  const rules = normalizeRules(hydratedRules);
  const metadata = (raw.metadata ?? {}) as Record<string, unknown>;
  return {
    repository: {
      owner: String(repository.owner ?? owner),
      name: String(repository.name ?? name.replace(/\.git$/, "")),
      url: String(repository.htmlUrl ?? repository.url ?? repositoryUrl),
      revision: repository.revision ? String(repository.revision) : undefined,
      defaultBranch: repository.defaultBranch ? String(repository.defaultBranch) : undefined,
    },
    mode: String(metadata.analysisMode ?? raw.mode ?? envelope.kind ?? "evidence"),
    model: metadata.model ? String(metadata.model) : raw.model ? String(raw.model) : "gpt-5.6",
    generatedAt: metadata.generatedAt ? String(metadata.generatedAt) : new Date().toISOString(),
    rules,
  };
}

function apiErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return fallback;
  const errorValue = (payload as Record<string, unknown>).error;
  if (typeof errorValue === "string") return errorValue;
  if (errorValue && typeof errorValue === "object" && !Array.isArray(errorValue)) {
    const message = (errorValue as Record<string, unknown>).message;
    if (typeof message === "string") return message;
  }
  return fallback;
}

function formatTask(task: Benchmark["task"]) {
  if (!task) return "Add POST /api/projects with validation and error handling.";
  if (typeof task === "string") return task;
  return task.prompt ?? task.title ?? "Repository-grounded holdout task";
}

export function RepoDNAApp() {
  const [repositoryUrl, setRepositoryUrl] = useState(DEFAULT_REPOSITORY_URL);
  const [analysis, setAnalysis] = useState<Analysis>(demoAnalysis);
  const [exportAnalysis, setExportAnalysis] = useState<unknown>(() => createExportAnalysis(demoAnalysis));
  const [benchmark, setBenchmark] = useState<Benchmark>(fallbackBenchmark);
  const [selectedRuleId, setSelectedRuleId] = useState(demoAnalysis.rules[1].id);
  const [selectedCandidateId, setSelectedCandidateId] = useState("repodna-verified");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(4);
  const [notice, setNotice] = useState("Loaded reproducible demo fixture");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [packError, setPackError] = useState("");
  const [packStatus, setPackStatus] = useState("Bundled demo pack ready to export");
  const evidenceRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const analysisControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/demo/benchmark.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("fixture unavailable"))))
      .then((value: unknown) => {
        const parsedBenchmark = value as Benchmark;
        if (active && Array.isArray(parsedBenchmark.candidates) && parsedBenchmark.candidates.length) {
          setBenchmark(parsedBenchmark);
          const verified = parsedBenchmark.candidates.find(isVerifiedCandidate);
          if (verified) setSelectedCandidateId(verified.id);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => () => {
    analysisControllerRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!isAnalyzing) return;
    const timer = window.setInterval(() => {
      setProgress((current) => (current < LIVE_PIPELINE_LAST_INDEX ? current + 1 : current));
    }, 900);
    return () => window.clearInterval(timer);
  }, [isAnalyzing]);

  const selectedRule = useMemo(
    () => analysis.rules.find((rule) => rule.id === selectedRuleId) ?? analysis.rules[0],
    [analysis.rules, selectedRuleId],
  );

  const selectedCandidate = useMemo(
    () => benchmark.candidates.find((candidate) => candidate.id === selectedCandidateId) ?? benchmark.candidates[0],
    [benchmark.candidates, selectedCandidateId],
  );

  const bareCandidate = benchmark.candidates.find((candidate) => /bare|baseline/i.test(candidate.id + candidate.label));
  const verifiedCandidate = benchmark.candidates.find(isVerifiedCandidate) ?? benchmark.candidates.at(-1);
  const improvement = Math.max(0, (verifiedCandidate?.score ?? 0) - (bareCandidate?.score ?? 0));
  const evidenceCount = analysis.rules.reduce((total, rule) => total + rule.evidence.length, 0);
  const isFixture = analysis.mode === "holdout-fixture";
  const packFilename = `${analysis.repository.name}-repodna-pack.zip`;

  async function analyzeRepository(event: FormEvent) {
    event.preventDefault();
    if (isAnalyzing) return;
    if (!LIVE_ANALYSIS_ENABLED) {
      setError("");
      setPackError("");
      setAnalysis(demoAnalysis);
      setExportAnalysis(createExportAnalysis(demoAnalysis));
      setBenchmark(fallbackBenchmark);
      setSelectedRuleId(demoAnalysis.rules[1].id);
      setSelectedCandidateId("repodna-verified");
      setProgress(pipeline.length - 1);
      setNotice("Reproducible demo loaded — self-host with your own API key for live analysis");
      setPackStatus("Bundled demo pack ready to export");
      window.setTimeout(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        resultsRef.current?.scrollIntoView({ behavior, block: "start" });
      }, 60);
      return;
    }
    setError("");
    setPackError("");
    let parsed: URL;
    try {
      parsed = new URL(repositoryUrl.trim());
      const hostname = parsed.hostname.toLowerCase();
      const pathParts = parsed.pathname.split("/").filter(Boolean);
      if (
        parsed.protocol !== "https:" ||
        !["github.com", "www.github.com"].includes(hostname) ||
        parsed.username || parsed.password || parsed.search || parsed.hash ||
        (parsed.port && parsed.port !== "443") || pathParts.length !== 2
      ) {
        throw new Error("Enter a public repository URL in the form https://github.com/owner/repository.");
      }
      parsed = new URL(`https://github.com/${pathParts[0]}/${pathParts[1].replace(/\.git$/i, "")}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Enter a valid public GitHub URL.");
      return;
    }

    analysisControllerRef.current?.abort();
    const controller = new AbortController();
    analysisControllerRef.current = controller;
    let completedProgress = isFixture ? pipeline.length - 1 : LIVE_PIPELINE_LAST_INDEX;
    setProgress(0);
    setIsAnalyzing(true);
    setNotice("Collecting repository evidence");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repositoryUrl: parsed.toString() }),
        signal: controller.signal,
      });
      const body = await response.json().catch(() => null) as unknown;
      if (!response.ok) throw new Error(apiErrorMessage(body, "Repository analysis failed."));
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new Error("Repository analysis returned an invalid response.");
      }
      const next = normalizeAnalysis(body, parsed.toString());
      if (!next.rules.length) {
        throw new Error("No evidence-linked rules were found. Current results remain available.");
      }
      completedProgress = LIVE_PIPELINE_LAST_INDEX;
      const bodyRecord = body as Record<string, unknown>;
      setAnalysis(next);
      setExportAnalysis(bodyRecord.analysis ?? createExportAnalysis(next));
      setSelectedRuleId(next.rules[0]?.id ?? "");
      setNotice(
        /heuristic|fallback/i.test(next.mode ?? "")
          ? "Evidence-only mode — add OPENAI_API_KEY for GPT-5.6 synthesis"
          : `Synthesized with ${next.model ?? "GPT-5.6"}`,
      );
      setPackStatus("Evidence-linked pack ready; repository evaluation is still required");
      window.setTimeout(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        resultsRef.current?.scrollIntoView({ behavior, block: "start" });
      }, 120);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError(cause instanceof Error ? cause.message : "Repository analysis failed.");
      setNotice(isFixture ? "Demo fixture remains available" : "Previous analysis remains available");
    } finally {
      if (analysisControllerRef.current === controller) {
        analysisControllerRef.current = null;
        setProgress(completedProgress);
        setIsAnalyzing(false);
      }
    }
  }

  async function downloadPack() {
    if (isDownloading) return;
    setPackError("");
    setPackStatus("Building ZIP archive…");
    setIsDownloading(true);
    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis: exportAnalysis ?? createExportAnalysis(analysis) }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as unknown;
        throw new Error(apiErrorMessage(body, "Pack export failed."));
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("Pack export returned an empty archive.");
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = packFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
      setPackStatus(`Downloaded ${packFilename}`);
    } catch (cause) {
      setPackError(cause instanceof Error ? cause.message : "Pack export failed.");
      setPackStatus("Pack export did not complete");
    } finally {
      setIsDownloading(false);
    }
  }

  async function copyInstall() {
    const command = `unzip "${packFilename}" -d . && node .agents/skills/repo-dna/scripts/validate.mjs`;
    setPackError("");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = command;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const succeeded = document.execCommand("copy");
        textarea.remove();
        if (!succeeded) throw new Error("Clipboard access is unavailable.");
      }
      setCopied(true);
      setPackStatus("Install command copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch (cause) {
      setPackError(cause instanceof Error ? cause.message : "Could not copy the install command.");
      setPackStatus("Copy did not complete");
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="RepoDNA home">
          <span className="brand-mark" aria-hidden="true">
            <GitBranch size={18} strokeWidth={2.4} />
          </span>
          <span>RepoDNA</span>
          <span className="build-badge">BUILD WEEK 2026</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#experiment">Experiment</a>
          <a href="#evidence">Evidence</a>
          <a href="#pack">Pack</a>
        </nav>
        <a className="header-link" href="#experiment" aria-label="Analyze a public GitHub repository">
          <GitFork size={17} />
          <span>Analyze repo</span>
        </a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="signal-dot" />
            Repository history, compiled for Codex
          </div>
          <h1>
            Stop guessing what
            <br />
            <span>your agent should know.</span>
          </h1>
          <p className="hero-lede">
            Explore a reproducible, source-linked RepoDNA Pack without an API key. Self-host RepoDNA with your own
            key when you are ready to analyze a repository and run repository-specific evaluation.
          </p>
          <div className="hero-proof">
            <div>
              <strong>{analysis.rules.length}</strong>
              <span>{isFixture ? "fixture rules" : "evidence-linked rules"}</span>
            </div>
            <div>
              <strong>{evidenceCount}</strong>
              <span>{isFixture ? "fixture evidence links" : "evidence links"}</span>
            </div>
            <div>
              <strong>+{improvement}</strong>
              <span>fixture score gain</span>
            </div>
          </div>
        </div>

        <div className="compiler-card" aria-label="Bundled reproducible RepoDNA demo">
          <div className="compiler-topline">
            <div className="window-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <span>repodna / public demo</span>
            <span className="run-id">NO HOSTED API KEY</span>
          </div>
          <div className="compiler-body">
            <div className="compiler-command">
              <span>$</span> repodna compile ./repository <span className="cursor" />
            </div>
            <div className="compiler-log">
              <p><Check size={14} /> indexed 5 history snapshots before holdout boundary</p>
              <p><Check size={14} /> linked 8 sources to 4 candidate rules</p>
              <p><Check size={14} /> generated AGENTS.md + agent skill</p>
              <p><Check size={14} /> ran 4-arm deterministic evaluation</p>
            </div>
            <div className="compiler-result">
              <div>
                <span>BARE</span>
                <strong>{bareCandidate?.score ?? 0}</strong>
              </div>
              <ArrowRight size={19} />
              <div className="verified-score">
                <span>VERIFIED PACK</span>
                <strong>{verifiedCandidate?.score ?? 0}</strong>
              </div>
              <div className="delta-pill">+{improvement}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="workspace-section" id="experiment" ref={resultsRef}>
        <div className="section-heading">
          <div>
            <span className="section-index">01 / DEMO</span>
            <h2>Explore a reproducible evidence pack.</h2>
          </div>
          <p>This public demo makes no hosted model calls. Self-host to analyze your own public repository.</p>
        </div>

        <div className="workspace-shell">
          <form className="repo-form" onSubmit={analyzeRepository}>
            <label htmlFor="repository-url">{LIVE_ANALYSIS_ENABLED ? "Public GitHub repository" : "Reproducible demo repository"}</label>
            <div className="repo-input-row">
              <div className="input-shell">
                <GitFork size={19} />
                <input
                  id="repository-url"
                  type="url"
                  value={repositoryUrl}
                  onChange={(event) => {
                    setRepositoryUrl(event.target.value);
                    if (error) setError("");
                  }}
                  placeholder="https://github.com/owner/repository"
                  spellCheck={false}
                  autoComplete="url"
                  inputMode="url"
                  aria-describedby="repository-help repository-status"
                  required={LIVE_ANALYSIS_ENABLED}
                  disabled={!LIVE_ANALYSIS_ENABLED}
                />
                {LIVE_ANALYSIS_ENABLED && repositoryUrl && (
                  <button type="button" className="clear-button" onClick={() => setRepositoryUrl("")} aria-label="Clear URL">
                    <X size={15} />
                  </button>
                )}
              </div>
              <button className="primary-button" type="submit" disabled={isAnalyzing} aria-busy={isAnalyzing}>
                {isAnalyzing ? <LoaderCircle className="spin" size={18} /> : <Play size={17} fill="currentColor" />}
                {isAnalyzing ? "Compiling…" : LIVE_ANALYSIS_ENABLED ? "Compile repository" : "Reload reproducible demo"}
              </button>
            </div>
            <div className="form-meta">
              <span id="repository-help"><LockKeyhole size={13} /> {LIVE_ANALYSIS_ENABLED ? "read-only analysis" : "no hosted API key"}</span>
              <span><Clock3 size={13} /> {LIVE_ANALYSIS_ENABLED ? "recent history capped" : "self-host with your own key for live analysis"}</span>
              <span className="runtime-mode" id="repository-status" role="status" aria-live="polite"><Sparkles size={13} /> {notice}</span>
            </div>
            {error && <div className="error-banner" role="alert">{error}</div>}
          </form>

          <div className="pipeline" aria-label="Analysis pipeline" aria-busy={isAnalyzing}>
            {pipeline.map((stage, index) => {
              const Icon = stage.icon;
              const active = isAnalyzing
                ? index <= progress
                : isFixture || index <= LIVE_PIPELINE_LAST_INDEX;
              return (
                <div className={`pipeline-stage ${active ? "is-active" : ""}`} key={stage.id}>
                  <div className="stage-icon"><Icon size={18} /></div>
                  <div><strong>{stage.label}</strong><span>{stage.detail}</span></div>
                  {index < pipeline.length - 1 && <ArrowRight className="stage-arrow" size={16} />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="evidence-section" id="evidence" ref={evidenceRef}>
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">02 / PROVENANCE {isFixture ? "· DEMO FIXTURE" : ""}</span>
            <h2>Every rule has receipts.</h2>
          </div>
          <div className="repo-identity">
            <GitCommitHorizontal size={18} />
            <span>{isFixture ? "fixture: " : ""}{analysis.repository.owner}/{analysis.repository.name}</span>
            <code>{analysis.repository.revision ?? analysis.repository.defaultBranch ?? "HEAD"}</code>
          </div>
        </div>

        <div className="evidence-layout">
          <div className="rule-list" role="group" aria-label="Extracted rules">
            {analysis.rules.map((rule, index) => (
              <button
                type="button"
                className={`rule-row ${selectedRule?.id === rule.id ? "is-selected" : ""}`}
                key={rule.id}
                onClick={() => setSelectedRuleId(rule.id)}
                aria-pressed={selectedRule?.id === rule.id}
                aria-controls="rule-details"
              >
                <span className="rule-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="rule-copy">
                  <span className="rule-category">{rule.category ?? "Convention"}</span>
                  <strong>{rule.title}</strong>
                  <span>{rule.evidence.length} linked sources</span>
                </span>
                <span className="confidence">{Math.round(rule.confidence * 100)}%</span>
                <ChevronRight size={18} />
              </button>
            ))}
          </div>

          {selectedRule && (
            <article className="evidence-card" id="rule-details">
              <div className="evidence-card-top">
                <div>
                  <span className="verified-label"><ShieldCheck size={14} /> {isFixture ? "fixture-verified rule" : "evidence-linked candidate"}</span>
                  <h3>{selectedRule.title}</h3>
                </div>
                <div
                  className="confidence-ring"
                  style={{ "--score": `${selectedRule.confidence * 360}deg` } as React.CSSProperties}
                  role="img"
                  aria-label={`${Math.round(selectedRule.confidence * 100)} percent confidence`}
                >
                  <span>{Math.round(selectedRule.confidence * 100)}</span>
                </div>
              </div>
              <blockquote>{selectedRule.instruction}</blockquote>
              <div className="source-stack">
                <div className="source-stack-title">
                  <span>Evidence chain</span>
                  <span>{selectedRule.evidence.length} sources</span>
                </div>
                {selectedRule.evidence.map((item, index) => (
                  <div className="source-item" key={`${item.path}-${index}`}>
                    <div className="source-rail"><CircleDot size={14} /><span /></div>
                    <div className="source-content">
                      <div className="source-path">
                        <FileCode2 size={15} />
                        {item.url ? (
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <code>{item.path}</code>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <code>{item.path}</code>
                        )}
                        {item.locator && <span>{item.locator}</span>}
                      </div>
                      {item.excerpt && <pre>{item.excerpt}</pre>}
                      {item.reason && <p>{item.reason}</p>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="provenance-line">
                <span><History size={15} /> source</span><ArrowRight size={14} />
                <span><Braces size={15} /> guidance</span><ArrowRight size={14} />
                <span><TestTube2 size={15} /> holdout</span><ArrowRight size={14} />
                <span className="promoted"><CheckCircle2 size={15} /> promoted</span>
              </div>
            </article>
          )}
        </div>
      </section>

      <section className="benchmark-section">
        <div className="section-heading">
          <div>
            <span className="section-index">03 / COUNTERFACTUAL</span>
            <h2>Same task. Same base. Better context.</h2>
          </div>
          <div className="holdout-chip"><LockKeyhole size={14} /> bundled reproducible fixture</div>
        </div>

        <div className="task-strip">
          <span>HOLDOUT TASK</span>
          <code>{formatTask(benchmark.task)}</code>
          <span className="base-revision">base {benchmark.baseRevision ?? analysis.repository.revision ?? "HEAD"}</span>
        </div>

        <div className="benchmark-grid">
          <div className="scoreboard">
            <div className="scoreboard-header">
              <span>CONDITION</span><span>COMPOSITE SCORE</span>
            </div>
            {benchmark.candidates.map((candidate) => (
              <button
                type="button"
                key={candidate.id}
                className={`score-row ${candidate.id === selectedCandidate?.id ? "is-selected" : ""} ${isVerifiedCandidate(candidate) ? "is-verified" : ""}`}
                onClick={() => setSelectedCandidateId(candidate.id)}
                aria-pressed={candidate.id === selectedCandidate?.id}
                aria-controls="benchmark-details"
              >
                <span className="condition-name">
                  {isVerifiedCandidate(candidate) && <CheckCircle2 size={16} />}
                  {candidate.label}
                </span>
                <span className="score-track"><i style={{ width: `${Math.max(2, Math.min(100, candidate.score))}%` }} /></span>
                <strong>{candidate.score}</strong>
              </button>
            ))}
            <div className="scoreboard-note">
              <ShieldCheck size={15} /> Promotion requires no test regression and a higher deterministic rule score.
            </div>
          </div>

          {selectedCandidate && (
            <div className="metric-panel" id="benchmark-details">
              <div className="metric-panel-title">
                <span>{selectedCandidate.label}</span>
                <strong>{selectedCandidate.score}<small>/100</small></strong>
              </div>
              <div className="metric-grid">
                <div className="metric-cell">
                  <TestTube2 size={18} />
                  <span>Tests</span>
                  <strong>{numberMetric(selectedCandidate.metrics?.tests, "passed")}/{numberMetric(selectedCandidate.metrics?.tests, "total") || 5}</strong>
                </div>
                <div className="metric-cell">
                  <ShieldCheck size={18} />
                  <span>Rules</span>
                  <strong>{numberMetric(selectedCandidate.metrics?.rules, "passed")}/{numberMetric(selectedCandidate.metrics?.rules, "total") || 4}</strong>
                </div>
                <div className="metric-cell">
                  <FileCheck2 size={18} />
                  <span>Lint errors</span>
                  <strong>{numberMetric(selectedCandidate.metrics?.lint, "errors")}</strong>
                </div>
                <div className="metric-cell">
                  <GitBranch size={18} />
                  <span>Extra files</span>
                  <strong>{numberMetric(selectedCandidate.metrics?.files, "unnecessary")}</strong>
                </div>
              </div>
              <div className="raw-result">
                <span><TerminalSquare size={15} /> grader output</span>
                <code>{`score=${selectedCandidate.score} tests=${numberMetric(selectedCandidate.metrics?.tests, "passed")}/${numberMetric(selectedCandidate.metrics?.tests, "total") || 5} rules=${numberMetric(selectedCandidate.metrics?.rules, "passed")}/${numberMetric(selectedCandidate.metrics?.rules, "total") || 4}`}</code>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pack-section" id="pack">
        <div className="pack-intro">
          <span className="section-index">04 / SHIP</span>
          <h2>Install tested context,<br />not another generated essay.</h2>
          <p>
            Persistent repository rules stay concise in <code>AGENTS.md</code>. The repeatable evidence and
            validation workflow lives in a native Codex Skill. Everything is reviewable and versionable.
          </p>
          <div className="pack-actions">
            <button className="download-button" type="button" onClick={downloadPack} disabled={isDownloading} aria-busy={isDownloading}>
              {isDownloading ? <LoaderCircle className="spin" size={18} /> : <Download size={18} />}
              {isDownloading ? "Building pack…" : "Download RepoDNA Pack"}
            </button>
            <button className="secondary-button" type="button" onClick={copyInstall}>
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? "Copied" : "Copy install command"}
            </button>
          </div>
          {packError && <div className="pack-error" role="alert">{packError}</div>}
          <p className="pack-action-status" role="status" aria-live="polite">{packStatus}</p>
        </div>

        <div className="pack-card">
          <div className="pack-card-header">
            <span><PackageCheck size={18} /> {packFilename}</span>
            <span className="pack-status"><ShieldCheck size={14} /> {isFixture ? "fixture verified" : "review required"}</span>
          </div>
          <div className="file-tree">
            <div><FileText size={16} /><span>AGENTS.md</span><em>always-on map</em></div>
            <div className="folder"><Braces size={16} /><span>.agents/skills/repo-dna/</span></div>
            <div className="nested"><FileCode2 size={16} /><span>SKILL.md</span><em>workflow</em></div>
            <div className="nested folder"><FileText size={16} /><span>references/evidence.md</span><em>{evidenceCount} links</em></div>
            <div className="nested"><TerminalSquare size={16} /><span>scripts/validate.mjs</span><em>deterministic</em></div>
            <div><Code2 size={16} /><span>manifest.json</span><em>provenance + eval</em></div>
          </div>
          <div className="pack-seal">
            <div className="seal-icon"><ShieldCheck size={24} /></div>
            {isFixture ? (
              <div><strong>Fixture promotion gate passed</strong><span>{analysis.rules.length}/{analysis.rules.length} rules improved or preserved the bundled holdout score</span></div>
            ) : (
              <div><strong>Repository evaluation required</strong><span>Rules are evidence-linked; validate and evaluate this pack before promotion.</span></div>
            )}
          </div>
        </div>
      </section>

      <section className="principles">
        <div><Network size={20} /><strong>Grounded</strong><span>No evidence, no rule.</span></div>
        <div><TestTube2 size={20} /><strong>Measured</strong><span>No uplift, no promotion.</span></div>
        <div><Zap size={20} /><strong>Native</strong><span>AGENTS.md + Codex Skill.</span></div>
        <div><ShieldCheck size={20} /><strong>Safe by default</strong><span>Read-only public analysis.</span></div>
      </section>

      <footer>
        <div className="footer-brand"><GitBranch size={19} /><strong>RepoDNA</strong></div>
        <p>Version history → tested agent context.</p>
        <div className="footer-links">
          <a href="https://openai.com/build-week/" target="_blank" rel="noreferrer">OpenAI Build Week <ExternalLink size={13} /></a>
          <a href="https://learn.chatgpt.com/docs/build-skills" target="_blank" rel="noreferrer">Codex Skills <ExternalLink size={13} /></a>
        </div>
      </footer>
    </main>
  );
}
