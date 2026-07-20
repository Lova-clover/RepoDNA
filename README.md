# RepoDNA

> **Turn repository history into reviewable, evidence-backed context for coding agents.**

[![OpenAI Build Week 2026](https://img.shields.io/badge/OpenAI-Build%20Week%202026-10A37F?logo=openai&logoColor=white)](https://openai.devpost.com/)
[![Track: Developer Tools](https://img.shields.io/badge/Track-Developer%20Tools-2563EB)](https://openai.devpost.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg)](LICENSE)

RepoDNA compiles bounded, read-only evidence from a public GitHub repository into a portable context pack for Codex. Instead of asking maintainers to trust a generated instructions file, it requires every exported convention to point back to evidence that was actually collected from the repository.

The result is a **RepoDNA Pack**: concise `AGENTS.md` guidance, a native Codex Skill, source-linked evidence, an integrity validator, and a manifest. RepoDNA is deliberately a provenance and verification layer, not another opaque repository summary.

## Project links

| Resource | Status |
| --- | --- |
| Source code | [github.com/Lova-clover/RepoDNA](https://github.com/Lova-clover/RepoDNA) |
| Live demo | Pending final public deployment |
| Public demo video | Pending final YouTube upload |
| Competition track | [OpenAI Build Week 2026 - Developer Tools](https://openai.devpost.com/) |
| Primary Codex task ID | `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc` |

> **Submission note:** live-demo and video links remain pending until they are publicly reachable and verified. Do not replace them with private, localhost, or fallback-only URLs.

## Why RepoDNA

Coding agents can inspect the files that exist today, yet mature repositories also rely on decisions accumulated over time: package-manager conventions, error contracts, testing patterns, logging boundaries, and release constraints. Those decisions are often scattered across documentation, workflows, source files, and commit history.

RepoDNA addresses a specific trust problem:

1. **Recover** bounded evidence from a public repository without cloning or executing it.
2. **Derive** candidate conventions with GPT-5.6 when configured, or an explicitly labeled deterministic fallback when it is not.
3. **Validate** that every accepted rule cites evidence identifiers that RepoDNA actually collected.
4. **Package** the result into native Codex repository surfaces.
5. **Verify before promotion** rather than treating generated context as automatically trustworthy.

```mermaid
flowchart LR
    A[Public GitHub URL] --> B[Bounded read-only evidence]
    B --> C[Untrusted-data boundary]
    C --> D[GPT-5.6 structured analysis]
    C --> E[Deterministic fallback]
    D --> F[Evidence-ID validation]
    E --> F
    F --> G[RepoDNA Pack]
    G --> H[AGENTS.md]
    G --> I[Codex Skill]
    G --> J[Evidence reference]
    G --> K[Validator + manifest]
```

## What it does

- Validates public repository URLs strictly as `https://github.com/<owner>/<repository>`.
- Reads bounded evidence through the GitHub REST API: metadata, README content, selected package and build files, documentation, workflows, and recent commits.
- Treats all repository content, including commit messages, as untrusted data.
- Uses the OpenAI Responses API with `gpt-5.6`, strict structured output, `store: false`, and no model tools when `OPENAI_API_KEY` is available.
- Rejects unsupported rules: every accepted rule must cite valid collected evidence IDs.
- Clearly labels deterministic fallback output when live model analysis is unavailable.
- Exports a ZIP containing an `AGENTS.md`, a native Codex Skill, source-linked evidence, a mapping validator, and a manifest.
- Includes a reproducible synthetic fixture that demonstrates a promotion gate without executing candidate repository code.

## The RepoDNA Pack

```text
AGENTS.md
.agents/
  skills/
    repo-dna/
      SKILL.md
      references/
        evidence.md
      scripts/
        validate.mjs
manifest.json
```

| Artifact | Purpose |
| --- | --- |
| `AGENTS.md` | Concise, always-on guidance for agent work in the repository. |
| `SKILL.md` | A reusable Codex workflow for inspecting evidence and maintaining the Pack. |
| `references/evidence.md` | Paths, URLs, SHAs when available, excerpts, and observation timestamps. |
| `scripts/validate.mjs` | Verifies the embedded rule-to-evidence mapping without executing target code. |
| `manifest.json` | Records source metadata, analysis mode, evidence inventory, rules, and security properties. |

The validator checks **mapping integrity**, not full repository conformance. A generated rule remains a reviewable hypothesis, not a substitute for maintainer judgment.

## Quick start

### Requirements

- Node.js `>=22.13.0`
- npm
- Internet access for live GitHub analysis
- An OpenAI API key for the GPT-5.6 path
- Optional: a least-privilege GitHub token to raise public REST API limits

### Install and run

```bash
git clone https://github.com/Lova-clover/RepoDNA.git
cd RepoDNA
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
npm run dev
```

The dashboard can be explored without credentials. A real GPT-5.6 analysis requires a server-side API key.

### Environment variables

```dotenv
# Enables GPT-5.6 structured analysis. Keep this server-side.
OPENAI_API_KEY=your_openai_api_key

# Optional: raises the public GitHub REST API rate limit.
# Use a least-privilege token; do not grant private-repository access for this prototype.
GITHUB_TOKEN=your_optional_github_token
```

Never commit `.env.local`, expose keys in screenshots, or prefix either secret with `NEXT_PUBLIC_`.

## Live API

Submit a public GitHub repository URL through the UI, or call the endpoint directly:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "content-type: application/json" \
  -d '{"repositoryUrl":"https://github.com/openai/openai-node"}'
```

The response identifies its mode explicitly:

- `analysisMode: "openai"` with `model: "gpt-5.6"` for successful model-backed analysis.
- `analysisMode: "heuristic-fallback"` when model analysis is unavailable.

To export a Pack, send the returned analysis object to `POST /api/export`:

```bash
curl -X POST http://localhost:3000/api/export \
  -H "content-type: application/json" \
  --data-binary @analysis-request.json \
  --output repository-repodna.zip
```

The export endpoint validates evidence references again before it creates the ZIP.

## Development and verification

```bash
# Static checks and production build
npm run verify

# Individual checks
npm run lint
npm run typecheck
npm run build

# Deterministic fixture workflow
npm run benchmark
npm run test:benchmark
```

The automated suite covers strict URL rejection, bounded request and upstream responses, GitHub evidence collection, OpenAI structured-output configuration, fallback labeling, archive contents, source-link integrity, and rendered UI output.

## Reproducible promotion fixture

[`fixtures/hidden-contract`](fixtures/hidden-contract) is a fully synthetic TypeScript repository that models four conventions intentionally omitted from its task brief:

1. Use `pnpm` and keep only `pnpm-lock.yaml`.
2. Represent expected operational failures with `AppError`.
3. Add positive and negative schema contract tests.
4. Use the shared structured logger instead of `console.log`.

The static evaluator compares four checked-in candidate states:

| Candidate | Fixture score |
| --- | ---: |
| Bare Codex | 35.0 |
| Generic `/init` | 64.1 |
| Unverified RepoDNA context | 84.5 |
| Verified RepoDNA Pack | 100.0 |

These values are **reproducible synthetic fixture artifacts**. They are not live Codex trials, a general performance claim, or evidence of a causal model improvement. The evaluator reads bounded files as data; it does not import candidate code, run package scripts, install dependencies, spawn processes, or access the network.

## Security model and data handling

RepoDNA narrows the attack surface deliberately.

- **Public repositories only:** private repository support, OAuth, pull-request review threads, and CI logs are out of scope for this prototype.
- **Strict URL boundary:** unsupported hosts, URL credentials, query strings, fragments, ambiguous paths, and non-default ports are rejected before any upstream fetch.
- **Read-only collection:** target repositories are not cloned, installed, built, or executed.
- **Prompt-injection boundary:** repository text is treated as untrusted data; the model receives no tools, and output cannot create a rule without collected evidence IDs.
- **Bounded resources:** request bodies, GitHub/OpenAI responses, evidence length, file count, rule count, and export fields are constrained.
- **Safe export:** the Pack has a fixed layout and every rule-to-evidence relationship is post-validated.
- **No application database:** the prototype does not persist API secrets or repository data in an application-owned database.

Public visibility does not automatically make repository content appropriate to send to service providers. Do not analyze repositories containing confidential, personal, export-controlled, or otherwise restricted material.

## Architecture

```text
app/                         UI and API routes
src/lib/repodna/             URL, GitHub, GPT-5.6, validation, and pack logic
fixtures/hidden-contract/    Synthetic repository and candidate states
scripts/benchmark/           Deterministic history generator and evaluator
tests/                       API, security, and rendered-output tests
public/demo/benchmark.json   Generated benchmark report used by the UI
docs/                        Competition, submission, video, and judging material
```

## Scope and limitations

- Evidence is a bounded snapshot, not complete repository history.
- Generated rules are evidence-grounded hypotheses, not a guarantee of current maintainer intent.
- The initial dashboard state is illustrative; live repository results appear only after a successful analysis request.
- Fallback results are intentionally labeled and must not be presented as GPT-5.6 output.
- The Pack validator verifies its internal mapping, not every repository convention.
- The project currently supports public GitHub repositories only.
- The final hosted demo must be configured with a server-side API key and appropriate rate limits before public judging.

## Built with Codex and GPT-5.6

RepoDNA was developed for OpenAI Build Week 2026 with Codex as the primary implementation environment. Codex accelerated competition research, product reframing, UI and API implementation, Pack generation, test design, security review, and submission preparation.

Inside the product, GPT-5.6 transforms bounded public-repository evidence into structured candidate rules. Human review remains the release gate: the entrant retained final authority over product positioning, security boundaries, benchmark claims, publishing, and submission.

The primary Codex task ID is `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc`.

## Build Week submission materials

| Document | Use |
| --- | --- |
| [Devpost submission draft](docs/DEVPOST_SUBMISSION.md) | Paste-ready project copy and final-field checklist. |
| [Demo script](docs/DEMO_SCRIPT.md) | A truthful 2:55 product-video storyboard and voiceover. |
| [Judging map](docs/JUDGING_MAP.md) | Evidence mapped to the official judging criteria. |
| [Screenshot plan](docs/SCREENSHOTS.md) | Capture plan and accurate media captions. |
| [Competition brief](docs/COMPETITION.md) | Official requirements and KST deadline conversion. |
| [Submission checklist](docs/SUBMISSION_CHECKLIST.md) | Release gate for the final Devpost entry. |

## License

RepoDNA is distributed under the [MIT License](LICENSE). Third-party dependencies retain their own licenses. Repositories analyzed through RepoDNA remain the property of their respective owners; this project does not grant rights to reuse their content.
