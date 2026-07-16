import { readBoundedResponseText } from "./bounded";
import { RepoDNAError } from "./errors";
import type {
  Evidence,
  EvidenceKind,
  FetchLike,
  RepositoryIdentity,
} from "./types";
import type { ParsedGitHubRepository } from "./url";

const GITHUB_API_ROOT = "https://api.github.com";
const GITHUB_API_VERSION = "2022-11-28";
const MAX_EXCERPT_CHARS = 10_000;
const MAX_TOTAL_EVIDENCE_CHARS = 120_000;
const MAX_FETCHED_FILE_BYTES = 96_000;
const MAX_REPOSITORY_RESPONSE_BYTES = 256_000;
const MAX_README_RESPONSE_BYTES = 2_000_000;
const MAX_TREE_RESPONSE_BYTES = 12_000_000;
const MAX_COMMITS_RESPONSE_BYTES = 2_000_000;
const FILE_FETCH_CONCURRENCY = 4;

interface GitHubRepositoryResponse {
  full_name: string;
  html_url: string;
  url: string;
  default_branch: string;
  description: string | null;
  language: string | null;
  topics?: unknown;
  license?: { spdx_id?: string | null } | null;
  stargazers_count?: number;
  forks_count?: number;
  updated_at: string;
  private: boolean;
}

interface GitHubTreeEntry {
  path?: string;
  mode?: string;
  type?: string;
  sha?: string;
  size?: number;
}

interface GitHubTreeResponse {
  tree?: GitHubTreeEntry[];
  truncated?: boolean;
}

interface GitHubReadmeResponse {
  name?: string;
  path?: string;
  sha?: string;
  html_url?: string;
  encoding?: string;
  content?: string;
}

interface GitHubCommitResponse {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: { name?: string | null; date?: string | null } | null;
  };
}

interface EvidenceDraft {
  kind: EvidenceKind;
  title: string;
  path: string | null;
  url: string;
  sha: string | null;
  excerpt: string;
}

interface SelectedFile extends GitHubTreeEntry {
  path: string;
  kind: "documentation" | "package" | "workflow";
}

export interface GitHubEvidenceResult {
  repository: RepositoryIdentity;
  evidence: Evidence[];
  warnings: string[];
}

export async function collectGitHubEvidence(
  parsed: ParsedGitHubRepository,
  options: {
    fetch: FetchLike;
    token?: string;
    observedAt: string;
    signal?: AbortSignal;
  },
): Promise<GitHubEvidenceResult> {
  const client = createGitHubClient(options.fetch, options.token, options.signal);
  const repoPath = `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`;
  const rawRepository = await client.json<GitHubRepositoryResponse>(repoPath, {
    maxBytes: MAX_REPOSITORY_RESPONSE_BYTES,
  });

  if (!rawRepository) {
    throw new RepoDNAError(
      "GITHUB_NOT_FOUND",
      "The public GitHub repository was not found.",
      404,
    );
  }

  if (rawRepository.private) {
    throw new RepoDNAError(
      "GITHUB_NOT_FOUND",
      "The public GitHub repository was not found.",
      404,
    );
  }

  const repository = normalizeRepository(parsed, rawRepository);
  const warnings: string[] = [];
  const drafts: EvidenceDraft[] = [repositoryEvidence(repository)];

  const [readmeResult, treeResult, commitsResult] = await Promise.allSettled([
    client.json<GitHubReadmeResponse>(`${repoPath}/readme`, {
      allow404: true,
      maxBytes: MAX_README_RESPONSE_BYTES,
    }),
    client.json<GitHubTreeResponse>(
      `${repoPath}/git/trees/${encodeURIComponent(repository.defaultBranch)}?recursive=1`,
      { maxBytes: MAX_TREE_RESPONSE_BYTES },
    ),
    client.json<GitHubCommitResponse[]>(
      `${repoPath}/commits?sha=${encodeURIComponent(repository.defaultBranch)}&per_page=10`,
      { maxBytes: MAX_COMMITS_RESPONSE_BYTES },
    ),
  ]);

  if (readmeResult.status === "fulfilled" && readmeResult.value) {
    const readme = readmeResult.value;
    const content = decodeGitHubContent(readme.content, readme.encoding);
    drafts.push({
      kind: "readme",
      title: readme.name ? `README: ${readme.name}` : "Repository README",
      path: readme.path ?? "README",
      url: readme.html_url ?? repository.htmlUrl,
      sha: readme.sha ?? null,
      excerpt: content || "README exists, but no UTF-8 text could be extracted.",
    });
  } else if (readmeResult.status === "rejected") {
    warnings.push("README evidence could not be fetched.");
  }

  let selectedFiles: SelectedFile[] = [];
  if (treeResult.status === "fulfilled" && treeResult.value) {
    selectedFiles = selectEvidenceFiles(treeResult.value.tree ?? []);
    if (treeResult.value.truncated) {
      warnings.push("GitHub returned a truncated recursive tree; file evidence is partial.");
    }
  } else {
    warnings.push("Repository tree evidence could not be fetched.");
  }

  if (selectedFiles.length > 0) {
    const fileResults = await mapSettledWithConcurrency(
      selectedFiles,
      FILE_FETCH_CONCURRENCY,
      async (file): Promise<EvidenceDraft> => {
        const sourceUrl = githubFileUrl(repository, file.path);
        if ((file.size ?? 0) > MAX_FETCHED_FILE_BYTES) {
          return {
            kind: file.kind,
            title: fileTitle(file.kind, file.path),
            path: file.path,
            url: sourceUrl,
            sha: file.sha ?? null,
            excerpt: `File exists at ${file.path}; content omitted because it exceeds ${MAX_FETCHED_FILE_BYTES} bytes.`,
          };
        }

        if (!file.sha) {
          return {
            kind: file.kind,
            title: fileTitle(file.kind, file.path),
            path: file.path,
            url: sourceUrl,
            sha: null,
            excerpt: `File exists at ${file.path}; content omitted because GitHub did not provide an immutable blob SHA.`,
          };
        }

        const content = await client.text(
          `${repoPath}/git/blobs/${encodeURIComponent(file.sha)}`,
          "application/vnd.github.raw+json",
          MAX_FETCHED_FILE_BYTES,
        );
        return {
          kind: file.kind,
          title: fileTitle(file.kind, file.path),
          path: file.path,
          url: sourceUrl,
          sha: file.sha ?? null,
          excerpt: content,
        };
      },
    );

    for (let index = 0; index < fileResults.length; index += 1) {
      const result = fileResults[index];
      if (result.status === "fulfilled") drafts.push(result.value);
      else warnings.push(`File evidence could not be fetched: ${selectedFiles[index].path}`);
    }
  }

  if (commitsResult.status === "fulfilled" && commitsResult.value) {
    for (const commit of commitsResult.value.slice(0, 10)) {
      if (!commit.sha || !commit.commit?.message) continue;
      const firstLine = commit.commit.message.split(/\r?\n/, 1)[0].trim();
      const author = commit.commit.author?.name?.trim() || "unknown author";
      const date = commit.commit.author?.date?.trim() || "unknown date";
      drafts.push({
        kind: "commit",
        title: `Commit ${commit.sha.slice(0, 7)}: ${firstLine.slice(0, 100)}`,
        path: null,
        url: commit.html_url ?? `${repository.htmlUrl}/commit/${commit.sha}`,
        sha: commit.sha,
        excerpt: `${commit.commit.message.trim()}\n\nAuthor: ${author}\nDate: ${date}`,
      });
    }
  } else {
    warnings.push("Recent commit evidence could not be fetched.");
  }

  const evidence = finalizeEvidence(drafts, options.observedAt);
  return { repository, evidence, warnings };
}

function createGitHubClient(fetcher: FetchLike, token?: string, signal?: AbortSignal) {
  const request = async (
    path: string,
    accept = "application/vnd.github+json",
    allow404 = false,
  ): Promise<Response | null> => {
    const response = await fetcher(`${GITHUB_API_ROOT}${path}`, {
      method: "GET",
      headers: {
        Accept: accept,
        "X-GitHub-Api-Version": GITHUB_API_VERSION,
        "User-Agent": "RepoDNA-Build-Week",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      redirect: "manual",
      signal,
    });

    if (allow404 && response.status === 404) return null;
    if (!response.ok) throw githubResponseError(response);
    return response;
  };

  return {
    async json<T>(
      path: string,
      options: { allow404?: boolean; maxBytes: number },
    ): Promise<T | null> {
      const response = await request(
        path,
        "application/vnd.github+json",
        options.allow404 ?? false,
      );
      if (!response) return null;
      try {
        return JSON.parse(await readBoundedResponseText(response, options.maxBytes)) as T;
      } catch {
        throw new RepoDNAError(
          "GITHUB_UNAVAILABLE",
          "GitHub returned an unreadable API response.",
          502,
        );
      }
    },
    async text(path: string, accept: string, maxBytes: number): Promise<string> {
      const response = await request(path, accept);
      return response ? readBoundedResponseText(response, maxBytes) : "";
    },
  };
}

function githubResponseError(response: Response): RepoDNAError {
  if (response.status === 404) {
    return new RepoDNAError(
      "GITHUB_NOT_FOUND",
      "The public GitHub repository was not found.",
      404,
    );
  }
  if (
    response.status === 429 ||
    (response.status === 403 &&
      (response.headers.get("x-ratelimit-remaining") === "0" ||
        response.headers.has("retry-after")))
  ) {
    return new RepoDNAError(
      "GITHUB_RATE_LIMITED",
      "GitHub's API rate limit was reached. Add GITHUB_TOKEN or try again later.",
      429,
    );
  }
  return new RepoDNAError(
    "GITHUB_UNAVAILABLE",
    `GitHub API request failed with status ${response.status}.`,
    502,
  );
}

function normalizeRepository(
  parsed: ParsedGitHubRepository,
  raw: GitHubRepositoryResponse,
): RepositoryIdentity {
  const topics = Array.isArray(raw.topics)
    ? raw.topics.filter((topic): topic is string => typeof topic === "string").slice(0, 30)
    : [];
  return {
    owner: parsed.owner,
    name: parsed.repo,
    fullName: raw.full_name || parsed.fullName,
    htmlUrl: raw.html_url || parsed.canonicalUrl,
    apiUrl: raw.url || `${GITHUB_API_ROOT}/repos/${parsed.fullName}`,
    defaultBranch: raw.default_branch || "main",
    description: typeof raw.description === "string" ? raw.description : null,
    language: typeof raw.language === "string" ? raw.language : null,
    topics,
    license: raw.license?.spdx_id || null,
    stars: finiteNonNegative(raw.stargazers_count),
    forks: finiteNonNegative(raw.forks_count),
    updatedAt: raw.updated_at || "",
  };
}

function repositoryEvidence(repository: RepositoryIdentity): EvidenceDraft {
  return {
    kind: "repository",
    title: "GitHub repository metadata",
    path: null,
    url: repository.htmlUrl,
    sha: null,
    excerpt: JSON.stringify(
      {
        fullName: repository.fullName,
        defaultBranch: repository.defaultBranch,
        description: repository.description,
        language: repository.language,
        topics: repository.topics,
        license: repository.license,
        updatedAt: repository.updatedAt,
      },
      null,
      2,
    ),
  };
}

function decodeGitHubContent(content?: string, encoding?: string): string {
  if (!content || encoding !== "base64") return "";
  try {
    const binary = atob(content.replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  } catch {
    return "";
  }
}

function selectEvidenceFiles(tree: GitHubTreeEntry[]): SelectedFile[] {
  const candidates: SelectedFile[] = [];
  for (const entry of tree) {
    if (entry.type !== "blob" || !entry.path) continue;
    const kind = classifyPath(entry.path);
    if (kind) candidates.push({ ...entry, path: entry.path, kind });
  }

  const select = (kind: SelectedFile["kind"], limit: number) =>
    candidates
      .filter((entry) => entry.kind === kind)
      .sort((left, right) => fileScore(right.path) - fileScore(left.path) || left.path.localeCompare(right.path))
      .slice(0, limit);

  return [
    ...select("package", 6),
    ...select("documentation", 6),
    ...select("workflow", 6),
  ];
}

function classifyPath(path: string): SelectedFile["kind"] | null {
  const normalized = path.replace(/\\/g, "/");
  const lower = normalized.toLowerCase();
  if (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(lower)) return "workflow";

  const basename = lower.split("/").at(-1) ?? lower;
  const packageFiles = new Set([
    "package.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "yarn.lock",
    "bun.lock",
    "bun.lockb",
    "deno.json",
    "deno.jsonc",
    "pyproject.toml",
    "requirements.txt",
    "poetry.lock",
    "uv.lock",
    "cargo.toml",
    "cargo.lock",
    "go.mod",
    "go.sum",
    "gemfile",
    "pom.xml",
    "build.gradle",
    "build.gradle.kts",
    "makefile",
    "justfile",
    "taskfile.yml",
    "taskfile.yaml",
  ]);
  if (packageFiles.has(basename) && normalized.split("/").length <= 3) return "package";

  const rootDocument = /^(agents|contributing|architecture|development|testing|security|code_of_conduct)\.(md|mdx|rst|adoc)$/i;
  if (rootDocument.test(normalized)) return "documentation";
  if (/^(docs?|documentation)\/.*\.(md|mdx|rst|adoc)$/i.test(normalized)) {
    if (!/(^|\/)(node_modules|vendor|dist|build|\.next)(\/|$)/i.test(normalized)) {
      return "documentation";
    }
  }
  return null;
}

function fileScore(path: string): number {
  const lower = path.toLowerCase();
  let score = 0;
  if (lower === "package.json" || lower === "pyproject.toml" || lower === "cargo.toml" || lower === "go.mod") score += 100;
  if (/(contributing|architecture|development|testing|getting-started|setup)/.test(lower)) score += 80;
  if (/lock|workspace/.test(lower)) score += 50;
  if (/ci|test|build|release/.test(lower)) score += 30;
  score -= lower.split("/").length;
  return score;
}

function githubFileUrl(repository: RepositoryIdentity, path: string): string {
  const branch = encodeURIComponent(repository.defaultBranch);
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${repository.htmlUrl}/blob/${branch}/${encodedPath}`;
}

function fileTitle(kind: SelectedFile["kind"], path: string): string {
  if (kind === "package") return `Package/build evidence: ${path}`;
  if (kind === "workflow") return `GitHub Actions workflow: ${path}`;
  return `Project documentation: ${path}`;
}

function finalizeEvidence(drafts: EvidenceDraft[], observedAt: string): Evidence[] {
  let remaining = MAX_TOTAL_EVIDENCE_CHARS;
  return drafts.map((draft, index) => {
    const normalized = normalizeExcerpt(draft.excerpt);
    const limit = Math.max(256, Math.min(MAX_EXCERPT_CHARS, remaining));
    const excerpt = truncate(normalized, limit);
    remaining = Math.max(0, remaining - excerpt.length);
    return {
      id: `E${String(index + 1).padStart(3, "0")}`,
      kind: draft.kind,
      title: truncate(normalizeInline(draft.title), 180),
      source: {
        path: draft.path,
        url: draft.url,
        sha: draft.sha,
      },
      excerpt,
      observedAt,
      provenance: "github-rest" as const,
    };
  });
}

function normalizeExcerpt(value: string): string {
  const normalized = value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  return normalized || "[No textual content was available.]";
}

function normalizeInline(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, Math.max(0, maxLength - 24)).trimEnd()}\n[excerpt truncated]`;
}

function finiteNonNegative(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
}

async function mapSettledWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  operation: (item: T) => Promise<R>,
): Promise<PromiseSettledResult<R>[]> {
  const results = new Array<PromiseSettledResult<R>>(items.length);
  let cursor = 0;

  const worker = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      try {
        results[index] = {
          status: "fulfilled",
          value: await operation(items[index]),
        };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => worker()),
  );
  return results;
}
