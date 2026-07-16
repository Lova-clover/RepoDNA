# RepoDNA Market and Product Research

_Research snapshot: 2026-07-17 KST. Official and primary sources are preferred; market-size and win-probability calculations below are explicitly separated from sourced facts._

## Executive decision

**Conditional GO.** RepoDNA addresses a large, current problem: coding agents can read a repository, but they repeatedly miss the unwritten decisions encoded across old pull requests, commits, CI failures, and review feedback. The concept fits the OpenAI Build Week **Developer Tools** track and has a credible buyer in Platform Engineering / Developer Experience teams.

The original framing, “Git history to a generated Codex Skill,” is not defensible enough by itself. Codex `/init`, GitHub Copilot, Claude Code, Qodo, Greptile, CodeRabbit, and Cursor already generate or learn repository guidance. RepoDNA should instead be positioned as:

> **A compiler from version history to tested agent context.**

Its defensible loop is:

> source evidence -> repository decision -> candidate instruction -> held-out Codex evaluation -> measured lift -> verified instruction

Proceed only if the submission demonstrates that loop end to end with real execution rather than a precomputed dashboard.

## Problem and “why now”

The addressable surface is already enormous:

- GitHub reported more than **180 million developers**, **630 million projects**, **518.7 million pull requests in 2025**, and **4.3 million AI projects**. It also reported that more than 1.1 million public repositories imported an LLM SDK, with new AI projects up 178% year over year ([GitHub Octoverse 2025](https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/)).
- GitHub Copilot had **4.7 million paid subscribers**, up 75% year over year, and nearly **140,000 organizations** using it; enterprise subscribers nearly tripled year over year ([Microsoft FY26 Q2](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q2), [Microsoft FY26 Q3](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q3)).
- OpenAI reported more than **5 million weekly Codex users**. In Korea, weekly active Codex users grew nearly **800% from February 1, 2026** ([OpenAI: Codex for every role](https://openai.com/index/codex-for-every-role-tool-workflow/), [OpenAI and Samsung Electronics](https://openai.com/index/samsung-electronics-chatgpt-codex-deployment/)).
- `AGENTS.md`, an open repository-guidance format, is already used by more than **60,000 open-source projects** ([AGENTS.md](https://agents.md/)). Agent Skills are likewise an open, portable format designed for task-specific workflows and progressive disclosure ([Agent Skills overview](https://agentskills.io/home)).

Adoption does not remove the trust problem:

- In Stack Overflow’s 2025 survey, 84% of respondents used or planned to use AI tools, yet 46% distrusted their accuracy versus 33% who trusted it; only 3% highly trusted it ([Stack Overflow 2025 Developer Survey: AI](https://survey.stackoverflow.co/2025/ai)).
- DORA found that more than 90% of technology professionals used AI and more than 80% perceived productivity gains, while higher AI adoption was also associated with delivery instability. DORA’s conclusion is that AI amplifies the surrounding engineering system rather than fixing a weak one ([DORA: Balancing AI tensions](https://dora.dev/insights/balancing-ai-tensions/)).
- OpenAI’s own engineering account describes abandoning a giant, stale `AGENTS.md` in favor of a concise map, structured repository documentation, and mechanically enforced checks. This is direct validation for RepoDNA’s evidence-plus-validator direction ([OpenAI: Harness engineering](https://openai.com/index/harness-engineering/)).

## Target customer and use case

### Beachhead buyer

- **Economic buyer:** Head of Platform Engineering, DevEx, Engineering Productivity, or an engineering leader rolling out Codex/Copilot.
- **Daily user:** staff engineer, tech lead, repository maintainer, or coding-agent operator.
- **Best-fit repository:** at least one year of meaningful history, active PR review and CI, multiple contributors, recurring conventions, and repeated agent mistakes.
- **Trigger:** agent-generated PRs repeatedly choose the wrong package manager, error type, architecture boundary, migration sequence, or required test pattern.
- **Poor fit:** greenfield projects, solo repositories, or repositories without enough review/CI history to infer stable decisions.

### Job to be done

“Before our team lets a coding agent modify a mature repository, recover the decisions hidden in our history, turn them into inspectable guidance, and prove that the guidance improves agent behavior without regressions.”

## TAM, SAM, and initial SOM

These are unit-based market boundaries, not third-party revenue forecasts.

| Layer | Evidence-backed boundary | Interpretation |
|---|---:|---|
| TAM | 180M+ GitHub developers; 630M projects | The global repository-development surface ([GitHub Octoverse 2025](https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/)) |
| Broad SAM | 5M+ weekly Codex users; 4.7M paid Copilot subscribers | Developers already using paid or high-intent coding agents ([OpenAI](https://openai.com/index/codex-for-every-role-tool-workflow/), [Microsoft](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q2)) |
| Organization SAM | ~140,000 Copilot organizations | Organizations with an existing budget and deployment motion for coding agents ([Microsoft FY26 Q3](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q3)) |
| Initial SOM | Mature repositories already maintaining agent guidance; 60K+ public `AGENTS.md` projects are a visible discovery pool | A practical design-partner and open-source adoption segment ([AGENTS.md](https://agents.md/)) |

An illustrative revenue scenario—not a sourced market forecast—is 1% to 5% of 140,000 organizations at $5,000 ARR, or approximately **$7M to $35M ARR**. The hackathon pitch should lead with the sourced user and organization counts, not this hypothetical revenue number.

## Competitive landscape

| Product / substitute | Documented capability | RepoDNA’s required distinction |
|---|---|---|
| Codex `/init` | Scaffolds `AGENTS.md` from the current project; OpenAI recommends keeping it short and grounded in repeated mistakes ([Codex best practices](https://learn.chatgpt.com/guides/best-practices)) | Historical provenance, held-out evaluation, and measured pre-install lift over `/init` |
| GitHub Copilot | Can generate `.github/copilot-instructions.md`; supports repository, path-specific, and `AGENTS.md` guidance ([GitHub repository custom instructions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)) | An open evidence chain and a Codex execution benchmark, not another instruction generator |
| Claude Code | `/init` creates a starting `CLAUDE.md`; project-scoped auto memory records learned build, debug, architecture, and preference context ([Claude Code memory](https://code.claude.com/docs/en/memory)) | Version-controlled, tool-portable artifacts with source citations and counterfactual tests |
| Cursor | Project Rules and generated Rules provide persistent context; Memories are generated from conversations ([Cursor Rules](https://docs.cursor.com/context/rules)) | Learn from pre-existing repository history on day one and verify with executable tests |
| **Qodo** | Its Rule System derives standards from the codebase, PR history, and requirements and can evolve them over time ([Qodo code review](https://docs.qodo.ai/code-review)) | Closest direct threat. “History to rules” is not novel; RepoDNA must win on portable artifacts, provenance, and before/after Codex evaluation |
| **Greptile** | Learns from PR comments, reactions, and commit analysis, and automatically generates custom rules ([Greptile memory and learning](https://www.greptile.com/docs/how-greptile-works/memory-and-learning)) | Immediate learning from existing history, pre-deployment A/B proof, and guidance that acts before a PR is opened |
| CodeRabbit | Stores repository/organization review learnings and uses prior PRs, issues, and instructions as knowledge ([CodeRabbit learnings](https://docs.coderabbit.ai/knowledge-base/learnings), [knowledge base](https://docs.coderabbit.ai/knowledge-base)) | Execute repository tests and hidden validators; CodeRabbit’s custom checks explicitly do not execute a repository test suite ([CodeRabbit custom checks](https://docs.coderabbit.ai/pr-reviews/custom-checks)) |

Where a competitor’s official documentation does not describe portable RepoDNA-style artifacts or a counterfactual Codex benchmark, the safe claim is **“not documented in the reviewed official materials,”** not “the competitor cannot do it.”

## The RepoDNA Pack pivot

OpenAI distinguishes durable repository guidance from reusable workflows: `AGENTS.md` is for persistent build, test, review, and convention guidance, while Skills package repeatable task workflows with references and scripts ([Codex best practices](https://learn.chatgpt.com/guides/best-practices), [Build Skills](https://learn.chatgpt.com/docs/build-skills)). A Skill-only export would place durable conventions on the wrong product surface.

The submission should therefore export a **RepoDNA Pack**:

1. **Concise `AGENTS.md` patch** — always-on build, test, architecture, and review guidance.
2. **`.agents/skills/repo-dna/SKILL.md`** — task-specific evidence lookup, validation, and maintenance workflow.
3. **Evidence document** — source commit/PR/CI references, confidence, competing evidence, and extraction timestamp.
4. **Mechanical validator** — deterministic checks for conventions that can be enforced in CI.
5. **Manifest** — source cutoff, repository revision, model/run settings, evaluation tasks, raw results, and promoted/rejected rules.

This creates a portable, inspectable artifact rather than a closed memory database. The strongest product message is:

> **From commit -> decision -> instruction -> eval -> measured lift.**

## Proof standard for the demo

Synthetic tasks generated and graded by the same model are not sufficient. OpenAI recommends task-specific evals, production or historical data, automated scoring, held-out test sets, and human calibration; it identifies “vibe-based” evaluation and biased datasets as anti-patterns ([OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)). OpenAI also reported that roughly 30% of audited SWE-Bench Pro tasks were broken or unreliable, reinforcing the need to inspect every task rather than trust benchmark labels ([OpenAI: Separating signal from noise in coding evaluations](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)).

Recommended experiment:

1. Mine rules only from commits and PRs up to time **T**.
2. Evaluate on real tasks or merged changes after **T** that were not visible during extraction.
3. Use the same base commit, prompt, GPT-5.6/Codex settings, timeout, permissions, and clean worktree for every arm.
4. Compare at least **bare Codex**, **Codex `/init`**, and **verified RepoDNA Pack**. An unverified candidate-pack arm is useful if time permits.
5. Repeat tasks where feasible because model execution is nondeterministic; publish every raw trial and regression.
6. Grade primarily with deterministic repository tests, hidden structural validators, forbidden-file checks, and diff inspection. Keep LLM judgment secondary.
7. Report tests passed, rule adherence, unintended files, runtime, and tool calls separately rather than hiding them in a single composite score.
8. Promote a candidate instruction only when the held-out results improve or remain non-regressive.

Running arbitrary repository code is a security boundary. The MVP should use curated trusted repositories or execute in an isolated container with no network, sanitized environment variables, strict timeouts, and CPU/memory limits.

## Hackathon fit and conditional win probability

The official rules place RepoDNA directly in **Developer Tools**, including testing, DevOps, agentic workflows, and security. Stage Two scores technological implementation, design, potential impact, and idea quality equally; technological implementation is the first tie-break criterion ([OpenAI Build Week official rules](https://openai.devpost.com/rules)).

### Expected score if executed well

| Criterion | Current concept | With Pack + provenance + held-out A/B |
|---|---:|---:|
| Technological implementation | 7.0/10 | 8.5/10 |
| Design / coherent runnable product | 6.5/10 | 7.5–8.0/10 |
| Potential impact | 8.0/10 | 8.5/10 |
| Quality / novelty of idea | 6.5–7.0/10 | ~8.0/10 |
| Total | ~28/40 | ~32.5–33/40 |

These are analyst judgments, not official thresholds. A static dashboard or precomputed result would likely fall to roughly 22–26/40 because it would not establish a working, non-trivial implementation.

### Conditional odds

The official site displayed approximately **28,000 registered participants** on 2026-07-17, but the number of final submissions and track distribution were not public ([OpenAI Build Week](https://openai.devpost.com/)). Developer Tools has two prize positions.

- Naive registration denominator, assuming four equally sized tracks: approximately **0.03%** for a top-two Developer Tools finish.
- Illustrative funnel, assuming 5–15% of registrants submit and 25% choose Developer Tools: approximately 350–1,050 track entries, implying a **0.19–0.57%** unconditioned top-two base rate.
- Conditional analyst estimate for a working but synthetic or cherry-picked demo: **0.5–2%** top two.
- Conditional analyst estimate for a polished end-to-end product with temporal holdout, `/init` baseline, raw evidence, easy judge access, and a strong sub-three-minute video: **3–8%** top two and **1–4%** first place.

The assumptions above are scenario analysis, not a statistical forecast. They explain why a strong execution can be worth pursuing despite a very low contest-wide base rate.

## Go / no-go gates

Continue toward submission if all of the following are true by feature freeze:

- A judge can run the happy path without rebuilding the project.
- At least one real repository produces a traceable RepoDNA Pack.
- The same held-out task is executed in clean baseline and Pack-enabled worktrees.
- The result is verified by real tests or validators, not only an LLM score.
- The demo exposes the source evidence and at least one rejected or non-improving rule.
- The README and video make the use of Codex and GPT-5.6 explicit.

If the A/B runner remains simulated, pivot the story to an honest evidence-explorer prototype rather than claiming measured performance. The winning thesis depends on credible verification.

_운영 메모: “규칙을 생성한다”가 아니라 “설치 전에 그 규칙의 효과를 검증한다”를 모든 제출 문구와 영상의 중심으로 유지한다._
