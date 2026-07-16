import { createHash } from "node:crypto";
import { readFile, readdir, realpath, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(SCRIPT_DIR, "..", "..");
const FIXTURE_ROOT = path.join(WORKSPACE_ROOT, "fixtures", "hidden-contract");
const MANIFEST_PATH = path.join(FIXTURE_ROOT, "history", "evidence-manifest.json");
const OUTPUT_PATH = path.join(FIXTURE_ROOT, "history", "history.generated.json");

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value).sort(([left], [right]) =>
      left.localeCompare(right, "en"),
    );
    return `{${entries
      .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function assertRelativeFixturePath(relativePath) {
  if (
    typeof relativePath !== "string" ||
    relativePath.length === 0 ||
    path.isAbsolute(relativePath) ||
    relativePath.split(/[\\/]/u).some((part) => part === ".." || part === ".git")
  ) {
    throw new Error(`Unsafe fixture evidence path: ${relativePath}`);
  }
}

async function readFixtureFile(relativePath) {
  assertRelativeFixturePath(relativePath);
  const fixtureRoot = await realpath(FIXTURE_ROOT);
  const requestedPath = path.resolve(FIXTURE_ROOT, relativePath);
  if (!isInside(fixtureRoot, requestedPath)) {
    throw new Error(`Fixture evidence escapes its root: ${relativePath}`);
  }

  const resolvedPath = await realpath(requestedPath);
  if (!isInside(fixtureRoot, resolvedPath)) {
    throw new Error(`Fixture evidence resolves outside its root: ${relativePath}`);
  }
  const fileStats = await stat(resolvedPath);
  if (!fileStats.isFile()) {
    throw new Error(`Fixture evidence is not a file: ${relativePath}`);
  }
  return readFile(resolvedPath);
}

async function assertNoNestedGit(directory = FIXTURE_ROOT) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === ".git") {
      throw new Error(`Nested .git entry is forbidden: ${path.join(directory, entry.name)}`);
    }
    if (entry.isSymbolicLink()) {
      throw new Error(`Fixture symlink is forbidden: ${path.join(directory, entry.name)}`);
    }
    if (entry.isDirectory()) {
      await assertNoNestedGit(path.join(directory, entry.name));
    }
  }
}

function assertUnique(items, select, label) {
  const values = items.map(select);
  if (new Set(values).size !== values.length) {
    throw new Error(`${label} values must be unique.`);
  }
}

async function validateManifest(manifest) {
  if (manifest.schemaVersion !== "1.0.0") {
    throw new Error(`Unsupported evidence manifest: ${manifest.schemaVersion}`);
  }
  if (!Array.isArray(manifest.rules) || !Array.isArray(manifest.commits)) {
    throw new Error("Evidence manifest must contain rules and commits arrays.");
  }

  assertUnique(manifest.rules, (rule) => rule.id, "Rule id");
  assertUnique(manifest.commits, (commit) => commit.key, "Commit key");
  const ruleIds = new Set(manifest.rules.map((rule) => rule.id));
  const commitKeys = new Set(manifest.commits.map((commit) => commit.key));

  for (const commit of manifest.commits) {
    if (!commit.ruleIds.every((ruleId) => ruleIds.has(ruleId))) {
      throw new Error(`Commit ${commit.key} references an unknown rule.`);
    }
    if (!Array.isArray(commit.changes) || commit.changes.length === 0) {
      throw new Error(`Commit ${commit.key} must reference at least one snapshot.`);
    }
  }

  for (const rule of manifest.rules) {
    if (!Array.isArray(rule.evidence) || rule.evidence.length < 2) {
      throw new Error(`Rule ${rule.id} needs multiple independent evidence signals.`);
    }
    for (const evidence of rule.evidence) {
      if (evidence.kind === "history") {
        if (!commitKeys.has(evidence.commit)) {
          throw new Error(`Rule ${rule.id} references unknown commit ${evidence.commit}.`);
        }
        continue;
      }

      const content = (await readFixtureFile(evidence.path)).toString("utf8");
      if (evidence.locator && !content.includes(evidence.locator)) {
        throw new Error(
          `Evidence locator '${evidence.locator}' was not found in ${evidence.path}.`,
        );
      }
    }
  }
}

export async function generateFixtureHistory() {
  await assertNoNestedGit();
  const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
  await validateManifest(manifest);

  let parent = null;
  const commits = [];

  for (const commit of manifest.commits) {
    const changes = [];
    for (const change of commit.changes) {
      const snapshot = await readFixtureFile(change.path);
      changes.push({
        ...change,
        bytes: snapshot.byteLength,
        blobSha256: sha256(snapshot),
      });
    }

    const payload = {
      key: commit.key,
      authoredAt: commit.authoredAt,
      author: commit.author,
      subject: commit.subject,
      body: commit.body,
      ruleIds: commit.ruleIds,
      parents: parent ? [parent] : [],
      changes,
    };
    const id = `hc-${sha256(stableStringify(payload)).slice(0, 12)}`;
    commits.push({ id, ...payload });
    parent = id;
  }

  const generatedAt = commits.at(-1)?.authoredAt ?? "1970-01-01T00:00:00.000Z";
  const history = {
    schemaVersion: "1.0.0",
    generatedAt,
    sourceManifest: "history/evidence-manifest.json",
    representation: "deterministic-linked-snapshots-no-nested-git",
    repository: manifest.repository,
    baseRevision: parent,
    commits,
  };

  await writeFile(OUTPUT_PATH, `${JSON.stringify(history, null, 2)}\n`, "utf8");
  return history;
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  generateFixtureHistory()
    .then((history) => {
      process.stdout.write(
        `Generated ${history.commits.length} linked fixture commits at ${history.baseRevision}.\n`,
      );
    })
    .catch((error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exitCode = 1;
    });
}
