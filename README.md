# RepoDNA

> RepoDNA turns public GitHub evidence into a reviewable, evidence-backed context pack for coding agents.

RepoDNA is an OpenAI Build Week 2026 Developer Tools project. It reads a public repository through the GitHub REST API, asks GPT-5.6 to derive concise repository conventions when an API key is configured, validates that every rule cites collected evidence, and exports a portable RepoDNA Pack for Codex.

The product thesis is simple: coding agents should not have to guess a mature repository's unwritten rules, and teams should not install generated guidance without being able to inspect where it came from.

## Submission links

These account-bound artifacts must be filled in before the final Devpost submission.

| Artifact | Link or identifier |
| --- | --- |
| Live demo | **[TBD - public HTTPS URL]** |
| Public YouTube demo (under 3 minutes) | **[TBD - public YouTube URL]** |
| Source repository | **[TBD - public GitHub URL]** |
| Primary Codex task/session ID | **[TBD - copy from the primary Build Week task]** |
| Devpost project | **[TBD - submitted Devpost URL]** |

## What works today

- Strictly accepts public repository URLs in the form `https://github.com/owner/repository`.
- Fetches repository metadata, the README, selected package/build files, selected documentation, GitHub Actions workflows, and up to 10 recent commits through the GitHub REST API.
- Treats every repository excerpt and commit message as untrusted data.
- Uses the OpenAI Responses API with `gpt-5.6`, a strict JSON Schema, `store: false`, and no model tools when `OPENAI_API_KEY` is configured.
- Falls back to deterministic evidence heuristics when GPT-5.6 is unavailable and labels that mode in the response and export.
- Rejects rules without valid evidence IDs.
- Exports a real ZIP containing `AGENTS.md`, a native Codex Skill, its evidence reference, a mapping validator, and `manifest.json`.
- Includes a reproducible, static hidden-contract fixture that compares four checked-in candidate states with a deterministic grader.

The initial dashboard is an illustrative product state. The benchmark panel then loads the checked-in generated result from [`public/demo/benchmark.json`](public/demo/benchmark.json). Submitting a repository URL invokes the real analysis API.

## Product flow

```mermaid
flowchart LR
  A["Public GitHub URL"] --> B["Read-only GitHub evidence collector"]
  B --> C["Untrusted-data boundary"]
  C --> D["GPT-5.6 structured analysis"]
  C --> E["Deterministic fallback"]
  D --> F["Evidence-ID validation"]
  E --> F
  F --> G["RepoDNA Pack"]
  G --> H["AGENTS.md"]
  G --> I["Codex Skill"]
  G --> J["Evidence reference"]
  G --> K["Validator and manifest"]
```

### 1. Collect bounded evidence

`POST /api/analyze` validates the URL before any fetch. The collector talks only to `api.github.com`, uses the GitHub API version `2022-11-28`, limits selected file sizes and total evidence, and never clones or executes the target repository.

### 2. Derive evidence-linked rules

With an API key, GPT-5.6 receives bounded repository evidence behind an explicit system boundary. It must return structured data and cite existing evidence IDs. RepoDNA sanitizes and validates the response before it can become a rule. Without a key, or if the model call fails, deterministic heuristics produce a visibly labeled fallback result.

### 3. Export the RepoDNA Pack

The generated ZIP contains:

```text
AGENTS.md
.agents/
  skills/
    repo-dna/
      SKILL.md
      references/evidence.md
      scripts/validate.mjs
manifest.json
```

- `AGENTS.md` contains concise, always-on repository guidance.
- `SKILL.md` describes the evidence review and validation workflow for Codex.
- `references/evidence.md` preserves source URLs, paths, SHAs when available, excerpts, and observation timestamps.
- `scripts/validate.mjs` checks the embedded rule-to-evidence mapping. It intentionally does **not** read the repository, execute project code, or prove that every convention still holds.
- `manifest.json` records the source repository, analysis mode, file inventory, security properties, rules, and evidence IDs.

## Quick start

### Prerequisites

- Node.js `>=22.13.0`
- npm
- Internet access for live GitHub or OpenAI analysis
- An OpenAI API key for the GPT-5.6 path
- An optional GitHub token for a higher GitHub API rate limit

### Install and run

```bash
git clone [TBD_PUBLIC_GITHUB_URL]
cd RepoDNA
npm install
cp .env.example .env.local
npm run dev
```

On PowerShell, replace the copy command with:

```powershell
Copy-Item .env.example .env.local
```

Open [http://localhost:3000](http://localhost:3000). The dashboard can be inspected without credentials. Live public-repository analysis requires access to GitHub; the GPT-5.6 path additionally requires `OPENAI_API_KEY`.

### Environment variables

```dotenv
OPENAI_API_KEY=your_openai_api_key
GITHUB_TOKEN=your_optional_fine_grained_github_token
```

Both values are server-side secrets. Never prefix them with `NEXT_PUBLIC_`, commit `.env.local`, place real secrets in screenshots, or expose them to the browser bundle.

### Production build

```bash
npm run build
npm run start
```

The app uses vinext and targets a Cloudflare Worker-compatible runtime. The checked-in project requires no database, migration, login, or target-repository checkout.

## API

### Analyze a public repository

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "content-type: application/json" \
  -d '{"repositoryUrl":"https://github.com/OWNER/REPOSITORY"}'
```

The response includes `analysis`, the generated `pack`, capability declarations, and a metadata block that identifies either `openai` or `heuristic-fallback` analysis mode.

### Export a ZIP

Send the `analysis` object returned above to `POST /api/export`:

```bash
curl -X POST http://localhost:3000/api/export \
  -H "content-type: application/json" \
  --data-binary @analysis-request.json \
  --output repository-repodna.zip
```

`analysis-request.json` may contain either the analysis object itself or `{ "analysis": { ... } }`. The endpoint revalidates all evidence links before producing the archive.

## Verification

Run the checks from the repository root:

```bash
npm run lint
npx tsc --noEmit
npm run build
node --test tests/repodna-api.test.mjs
node scripts/benchmark/test-evaluator.mjs
node scripts/benchmark/generate-benchmark.mjs
```

The API tests use mocked GitHub and OpenAI responses. They cover URL rejection, evidence collection, the no-execution boundary, the GPT-5.6 structured-output request, fallback labeling, ZIP contents, and rejection of unknown evidence IDs.

## Deterministic benchmark

[`fixtures/hidden-contract`](fixtures/hidden-contract) is a fully synthetic TypeScript repository with four conventions that are deliberately omitted from its task brief:

1. use pnpm and keep only `pnpm-lock.yaml`;
2. represent expected operational failures with `AppError`;
3. add positive and negative schema contract tests;
4. use the shared structured logger instead of `console.log`.

The generated comparison contains four checked-in candidate directories: `Bare Codex`, generic `/init`, an unverified RepoDNA candidate, and a verified RepoDNA Pack. The static evaluator scores tests, lint-like rules, hidden repository rules, and file hygiene. For the current fixture, the scores are 35.0, 64.1, 84.5, and 100.0, respectively.

Important limitation: these candidates are fixture artifacts, and the evaluator never executes candidate code. The labels describe the intended comparison arms; this benchmark is **not** a live model trial, a general Codex accuracy claim, or proof of a causal 65-point improvement. It demonstrates a reproducible promotion gate and report format. A stronger follow-up experiment would run repeated Codex trials from the same clean base revision with fixed settings and held-out real-repository tasks.

Rebuild and verify the fixture:

```bash
node scripts/benchmark/generate-fixture-history.mjs
node scripts/benchmark/generate-benchmark.mjs
node scripts/benchmark/test-evaluator.mjs
```

The evaluator is static and read-only: it does not import candidate code, execute package scripts, spawn processes, install dependencies, or access the network. See [`fixtures/hidden-contract/README.md`](fixtures/hidden-contract/README.md) for the full contract.

## Security and data handling

RepoDNA deliberately narrows its trust boundary:

- **Public repositories only.** Private repository support and OAuth are outside this prototype.
- **Strict URL parsing.** Non-GitHub hosts, credentials, ports other than HTTPS defaults, fragments, query strings, and ambiguous paths are rejected before fetching.
- **Read-only collection.** Target repositories are not cloned, built, installed, or executed.
- **Prompt-injection boundary.** Repository content is marked untrusted, the model receives no tools, and generated rules must cite collected evidence IDs.
- **Bounded inputs.** Request bodies, selected files, evidence length, evidence count, rule count, and export fields are constrained.
- **No OpenAI response storage request.** The Responses API call sets `store: false`. Normal provider and hosting policies still apply.
- **No secret persistence in application code.** Secrets are read from server runtime variables. This prototype has no application database.
- **Safe export.** The export endpoint validates every rule-to-evidence reference and emits a fixed file layout.

Do not analyze a repository merely because it is public if its contents are confidential, personal, export-controlled, or otherwise inappropriate to send to configured service providers. Review GitHub, OpenAI, and hosting policies before using RepoDNA with real projects.

## Supported scope and known limitations

- Public GitHub repositories only; no GitLab, Bitbucket, private repositories, issues, pull-request review threads, or CI logs.
- Evidence is a bounded snapshot of selected files and up to 10 recent commits, not complete project history.
- Generated rules are hypotheses grounded in visible evidence, not guarantees of current maintainer intent.
- Fallback mode is deliberately less capable than GPT-5.6 and is clearly labeled.
- The generated validator checks mapping integrity only; it is not a repository policy engine.
- The dashboard's initial evidence cards are illustrative. Live results appear only after a successful analysis request.
- The checked-in benchmark is synthetic and static; no arbitrary repository code is executed.
- GitHub rate limits and external service availability can affect live analysis. Configure `GITHUB_TOKEN` for higher limits.
- This prototype has been developed in a Windows workspace. The Node-based commands are intended to be portable, but the final release should be smoke-tested on every platform claimed in Devpost.

## How Codex and GPT-5.6 were used

### Codex during development

Codex was the primary implementation environment for the Build Week work. In the primary task, it helped research the competition and market, turn the original history-to-Skill idea into the broader RepoDNA Pack, scaffold the application, implement the GitHub and OpenAI boundaries, build the ZIP exporter and synthetic evaluator, write tests, and prepare submission materials.

Codex accelerated repository inspection, parallel research, implementation, and verification. Its output was not accepted as proof by itself: code paths were inspected, deterministic tests were added, claims were narrowed to match checked-in evidence, and external-account actions remain subject to entrant review.

Primary Codex task/session ID: **[TBD - insert the exact ID required by the live Devpost form]**.

### GPT-5.6 inside the product

When `OPENAI_API_KEY` is present, the server calls `gpt-5.6` through the Responses API. GPT-5.6 converts bounded evidence into a summary and candidate rules under a strict schema. It cannot call tools, and every accepted rule must reference evidence IDs collected by RepoDNA. If the call fails, RepoDNA switches to deterministic heuristics rather than presenting fallback output as model output.

Before submission, record one successful deployed run whose response metadata shows `analysisMode: "openai"`, `model: "gpt-5.6"`, and a non-empty response ID. Do not put the response ID or API key in public screenshots unless it is safe to disclose.

### Human direction and retained decisions

The entrant set the product goal and required a working build rather than a concept deck. The Build Week research then identified Developer Tools as the appropriate track. The entrant retains final approval over scope, security posture, benchmark claims, visual presentation, public publishing, and submission. Decisions that must remain human-reviewed before release include:

- positioning RepoDNA as an evidence and verification layer, not a generic rule generator;
- exporting both persistent `AGENTS.md` guidance and a reusable Codex Skill;
- refusing private repositories and arbitrary repository execution in the prototype;
- labeling heuristic and synthetic results instead of blending them with live model output;
- deciding which credentials, repository, video, session ID, and public URLs are submitted.

## Project structure

```text
app/                         UI and API routes
src/lib/repodna/             URL, GitHub, GPT-5.6, validation, and pack logic
fixtures/hidden-contract/    synthetic repository and candidate states
scripts/benchmark/           deterministic history generator and evaluator
tests/                       API and rendered-output tests
public/demo/benchmark.json   generated benchmark report used by the UI
docs/                        research, competition, judging, demo, and submission docs
```

## Build Week submission package

- [`docs/DEVPOST_SUBMISSION.md`](docs/DEVPOST_SUBMISSION.md) - paste-ready Devpost copy and final placeholders
- [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) - a truthful 2:55 storyboard and voiceover
- [`docs/JUDGING_MAP.md`](docs/JUDGING_MAP.md) - evidence mapped to the four official criteria
- [`docs/SCREENSHOTS.md`](docs/SCREENSHOTS.md) - screenshot capture plan and captions
- [`docs/COMPETITION.md`](docs/COMPETITION.md) - official rule summary and deadline conversion
- [`docs/RESEARCH.md`](docs/RESEARCH.md) - market and competitor research
- [`docs/SUBMISSION_CHECKLIST.md`](docs/SUBMISSION_CHECKLIST.md) - release and submission gate

## License

RepoDNA is released under the [MIT License](LICENSE). Third-party dependencies retain their own licenses. Analyzed repositories remain the property of their respective owners; RepoDNA's license does not grant rights to reuse their content.

