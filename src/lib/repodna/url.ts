import { RepoDNAError } from "./errors";

export interface ParsedGitHubRepository {
  owner: string;
  repo: string;
  fullName: string;
  canonicalUrl: string;
}

const OWNER_PATTERN = /^(?!-)(?!.*--)[A-Za-z0-9-]{1,39}(?<!-)$/;
const REPO_PATTERN = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/;

/**
 * Parse a GitHub repository URL without accessing browser globals. The strict
 * host/path checks also form the SSRF boundary for the analysis API.
 */
export function parsePublicGitHubUrl(input: unknown): ParsedGitHubRepository {
  if (typeof input !== "string" || input.length > 512) {
    throw invalidUrl();
  }

  const candidate = input.trim();
  if (!candidate || candidate !== input.trim()) {
    throw invalidUrl();
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw invalidUrl();
  }

  const hostname = url.hostname.toLowerCase();
  if (
    url.protocol !== "https:" ||
    (hostname !== "github.com" && hostname !== "www.github.com") ||
    (url.port !== "" && url.port !== "443") ||
    url.username !== "" ||
    url.password !== "" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw invalidUrl();
  }

  const rawSegments = url.pathname.split("/").filter(Boolean);
  if (rawSegments.length !== 2) throw invalidUrl();

  let owner: string;
  let repo: string;
  try {
    owner = decodeURIComponent(rawSegments[0]);
    repo = decodeURIComponent(rawSegments[1]).replace(/\.git$/i, "");
  } catch {
    throw invalidUrl();
  }

  if (!OWNER_PATTERN.test(owner) || !REPO_PATTERN.test(repo)) {
    throw invalidUrl();
  }

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
    canonicalUrl: `https://github.com/${owner}/${repo}`,
  };
}

function invalidUrl(): RepoDNAError {
  return new RepoDNAError(
    "INVALID_GITHUB_URL",
    "Enter a public repository URL in the form https://github.com/owner/repository.",
    400,
  );
}
