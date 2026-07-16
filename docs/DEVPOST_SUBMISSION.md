# RepoDNA - Devpost Submission Draft

> Copy only after replacing every bold `TBD` field and verifying the claims against the submitted release. The live Devpost form and official rules are the final authority.

## Project identity

- **Project name:** RepoDNA
- **Category:** Developer Tools
- **Tagline:** Version history into tested agent context.
- **One-line pitch:** RepoDNA turns public GitHub evidence into a reviewable `AGENTS.md` and Codex Skill, with every repository rule linked to its source.

## Required links and identifiers

| Field | Final value |
| --- | --- |
| Working demo URL | **[TBD - public HTTPS URL]** |
| Source repository | **[TBD - public GitHub URL]** |
| Public YouTube demo | **[TBD - public YouTube URL under 3:00]** |
| Primary Codex task/session ID | `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc` |
| Devpost project URL | **[TBD - final submitted URL]** |
| Submitted release commit/tag | **[TBD - immutable SHA or tag]** |

## Short description

Mature repositories have important rules that are easy for a coding agent to miss: the required package manager, error contract, test pattern, logging API, or release check may be spread across documentation, workflows, code, and commit history. RepoDNA collects bounded evidence from a public GitHub repository, uses GPT-5.6 to derive concise candidate conventions, requires every rule to cite source evidence, and exports a portable RepoDNA Pack for Codex.

The Pack combines always-on guidance in `AGENTS.md` with a native `.agents/skills/repo-dna/SKILL.md`, an evidence reference, a safe mapping validator, and a manifest. The goal is not to create another opaque repository summary. It is to make agent context inspectable, reviewable, and suitable for verification before adoption.

## Full project description

Coding agents can inspect the current tree, but mature projects also depend on decisions accumulated over time. Those decisions are often fragmented across package files, architecture docs, CI workflows, and historical commits. When the context is missing, an otherwise capable agent can produce a plausible change that violates the repository's actual contract.

RepoDNA is a prototype compiler from repository evidence to agent context. A user submits a public `github.com/owner/repository` URL. The server validates it before fetching, reads a bounded evidence set through GitHub's REST API, and treats every excerpt as untrusted data. When an OpenAI API key is configured, GPT-5.6 returns a structured summary and candidate rules. RepoDNA then rejects any rule that does not cite evidence IDs it collected. If GPT-5.6 is unavailable, a deterministic fallback is used and clearly labeled.

The result is exported as a RepoDNA Pack:

- concise persistent guidance in `AGENTS.md`;
- a native Codex Skill for evidence review and validation;
- source-linked evidence with paths, URLs, SHAs when available, and timestamps;
- a validator that checks the embedded rule-to-evidence mapping without executing repository code;
- a manifest recording the analysis mode, files, rules, and security properties.

RepoDNA also includes a fully synthetic hidden-contract fixture. Its static evaluator compares four checked-in candidate states and shows how a promotion gate can reject context that does not satisfy known repository rules. The current fixture scores are 35.0, 64.1, 84.5, and 100.0. This is a reproducible product demonstration, not a live model benchmark or a general performance claim.

## Inspiration

Agent guidance often begins as a manually maintained instructions file. That works until the file becomes incomplete, stale, or detached from the decisions it is supposed to represent. At the same time, simply generating more instructions is not enough: teams need to know why a rule exists and whether it deserves to be installed.

RepoDNA started with the idea of generating a project-specific Codex Skill from Git history. Research showed that rule generation alone overlaps with existing coding-agent products. The idea therefore evolved into an evidence and verification layer: recover repository decisions, preserve their provenance, package them in native Codex surfaces, and create a path for promoting only guidance that survives an evaluation gate.

## What it does

1. Validates a public GitHub repository URL through a strict server-side parser.
2. Collects bounded, read-only evidence from metadata, README content, selected package/build files, selected docs, workflows, and recent commits.
3. Sends that evidence to GPT-5.6 behind an explicit prompt-injection boundary, with no model tools and strict structured output.
4. Sanitizes the response and requires every rule to reference collected evidence IDs.
5. Displays rules and provenance in an interactive dashboard.
6. Exports `AGENTS.md`, a Codex Skill, its evidence reference, a validator, and a manifest as a ZIP.
7. Demonstrates a deterministic four-arm promotion report through a checked-in synthetic fixture.

## How we built it

The application is written in TypeScript with React, Next.js, vinext, and a Cloudflare Worker-compatible server runtime. The analysis path is split into small modules for URL validation, bounded GitHub collection, GPT-5.6 structured analysis, deterministic fallback logic, evidence validation, and Pack rendering. ZIP generation uses `fflate` and happens entirely in the export route.

The GPT-5.6 call uses the OpenAI Responses API with `store: false`, medium reasoning effort, a strict JSON Schema, no tools, and a system message that treats all repository text as untrusted. RepoDNA post-validates rules against the evidence set; model output alone is never sufficient for export.

The hidden-contract evaluator is intentionally static. It reads bounded candidate files as data and does not import them, run package scripts, install dependencies, spawn a process, or use the network. Generated history and benchmark reports are deterministic for the checked-in fixture.

Codex was the primary Build Week development environment. It accelerated competition and market research, product reframing, application scaffolding, implementation, test construction, review, and submission documentation. The entrant defined the product goal and working-build requirement and retained final authority over release scope, security posture, public claims, credentials, publishing, and submission. The primary task/session ID is `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc`; its accepted format must still be validated in the live Devpost form.

## How Codex and GPT-5.6 contributed

### Codex

- Researched official contest requirements and current developer-tool competition.
- Helped evolve the initial Skill-only concept into the evidence-backed RepoDNA Pack.
- Implemented and reviewed the UI, API boundaries, Pack generator, deterministic fixture, and tests.
- Helped verify that submission language matches checked-in behavior and does not turn synthetic results into live performance claims.

### GPT-5.6

- Runs inside the product when `OPENAI_API_KEY` is configured.
- Receives bounded public-repository evidence as untrusted data.
- Produces a structured summary and candidate rules under a strict schema.
- Must cite evidence IDs; RepoDNA drops unusable or unsupported rules before export.

Before submission, attach evidence from one successful deployed GPT-5.6 run whose metadata reports `analysisMode: "openai"`, `model: "gpt-5.6"`, and a non-empty response ID. Keep the API key private.

## Challenges

- **Provenance versus prompt injection:** repository files and commit messages are both evidence and potentially hostile input. The product needed an explicit untrusted-data boundary, no model tools, strict URL and response validation, and source-linked rules.
- **Durable rules versus reusable workflow:** always-on conventions belong in `AGENTS.md`, while evidence review and maintenance are better represented as a Codex Skill. The export therefore combines both surfaces.
- **Credible evaluation:** a polished dashboard can make precomputed numbers look stronger than they are. The checked-in evaluator is deterministic and reproducible, but the submission explicitly labels its candidates as synthetic artifacts and avoids claiming a live Codex uplift.
- **Safe execution:** running arbitrary repository scripts would create a much larger security boundary. The prototype reads public evidence only, and its benchmark evaluator never executes candidate code.

## Accomplishments

- A working public-repository analysis and evidence collection API.
- GPT-5.6 structured output with a tested prompt-injection boundary and deterministic fallback.
- Enforced evidence IDs for every exported rule.
- A portable ZIP that uses native Codex repository conventions and Skill structure.
- A no-execution, deterministic hidden-contract fixture with inspectable raw results.
- End-to-end API tests that cover input rejection, analysis modes, structured-output configuration, archive contents, and invalid evidence links.

## What we learned

- Generating repository rules is not the defensible part; provenance and verification are.
- A concise repository map and a reusable Skill serve different jobs and should not be collapsed into one large prompt file.
- Fallback behavior must be visible. A user should always know whether a result came from GPT-5.6 or deterministic heuristics.
- Evaluation labels must describe the actual experiment. A synthetic promotion fixture is useful product evidence, but it is not a substitute for repeated clean-worktree model trials.

## What's next

- Add authenticated private-repository support with explicit consent and least-privilege access.
- Mine pull-request review threads and CI failure history while retaining source-level provenance.
- Run repeated Codex trials on temporal holdout tasks from real repositories with fixed settings and publish raw trials.
- Add isolated, resource-limited execution for trusted repository checks.
- Support rule aging, conflicting evidence, maintainers' approval, and Pack updates when the repository changes.
- Add additional hosts only after equivalent URL, permission, and data-handling boundaries are designed.

## Judge testing instructions

1. Open **[TBD - public HTTPS URL]** in a current desktop browser.
2. Inspect the preloaded illustrative evidence cards and generated hidden-contract benchmark.
3. Submit **[TBD - verified public sample repository URL]**.
4. Confirm the result metadata says `openai` and `gpt-5.6`. If it says `heuristic-fallback`, use the recorded fallback path and report the deployment issue; do not describe that run as GPT-5.6 output.
5. Open a rule and follow at least one evidence link.
6. Download the RepoDNA Pack and verify the five archive paths listed in the README.
7. Run `node .agents/skills/repo-dna/scripts/validate.mjs` inside the extracted archive. This checks mapping integrity only and does not execute target-repository code.

No account, private repository, database, payment, or target-repository checkout should be required for the judge path.

## Supported platform

- Web: current desktop browser with JavaScript enabled.
- Local build: Node.js `>=22.13.0` and npm.
- Server target: vinext on a Cloudflare Worker-compatible runtime.
- Repository scope: public GitHub repositories accessible through the GitHub REST API.

The final release must be smoke-tested on every platform claimed in the live form. The current development workspace is Windows; avoid claiming broader test coverage until it is performed.

## Technologies

Codex, GPT-5.6, OpenAI Responses API, TypeScript, React, Next.js, vinext, Cloudflare Workers, GitHub REST API, `fflate`, Node.js test runner, ESLint.

## Truthful disclosure and limitations

- The landing dashboard begins with illustrative evidence cards.
- Live repository results are produced only after a successful `/api/analyze` request.
- The checked-in benchmark is a synthetic, static fixture; it is not a live Codex trial.
- Public GitHub repositories only; no PR review history, CI logs, private repositories, or arbitrary repository execution.
- The generated validator verifies its embedded mapping, not full repository conformance.
- GPT-5.6 requires a configured API key. Otherwise RepoDNA labels and uses deterministic fallback rules.

## Media captions

Use the final images described in [`SCREENSHOTS.md`](SCREENSHOTS.md). Do not upload a screenshot until its displayed mode, repository, benchmark type, and URL are accurate.

## Final paste checklist

- [ ] Replace every `TBD`.
- [ ] Confirm Developer Tools is selected.
- [ ] Confirm the video is public, has audible English narration or an English translation, and is under 3:00.
- [ ] Confirm the working demo and source links open while signed out.
- [ ] Confirm the source release matches the deployed release and video.
- [ ] Confirm one real deployed GPT-5.6 run is documented.
- [ ] Confirm the exact Codex task/session ID format against the live form.
- [ ] Confirm the entrant/team wording accurately reflects the actual contributors.
- [ ] Submit the project; saving a draft is not final submission.

