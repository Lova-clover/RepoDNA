# RepoDNA - Build Week Judging Map

This map connects the submitted release to the four equally weighted Stage Two criteria in the [OpenAI Build Week official rules](https://openai.devpost.com/rules). It is an evidence index, not a predicted score. Update every `TBD` before submission.

## Judge path in 90 seconds

1. Open **[TBD - public demo URL]**.
2. Analyze **[TBD - verified public sample repository]**.
3. Confirm the result reports `openai` mode and `gpt-5.6`.
4. Select one rule and follow its evidence source.
5. Download the ZIP and inspect the five-file RepoDNA Pack.
6. Review the synthetic benchmark panel with its limitation label visible.

The full technical path and commands are documented in the [README](../README.md). The narrated path is in the [demo script](DEMO_SCRIPT.md).

## 1. Technological implementation

### Judge thesis

RepoDNA is a working, non-trivial developer tool with explicit input, model, trust, validation, and artifact boundaries. The strongest implementation evidence is not the dashboard; it is the tested path from a strict GitHub URL to an evidence-valid ZIP.

| Proof | Checked-in evidence | Demo evidence | Status |
| --- | --- | --- | --- |
| Strict public GitHub URL and SSRF boundary | `src/lib/repodna/url.ts`; URL rejection test in `tests/repodna-api.test.mjs` | Attempt only the canonical `github.com/owner/repo` path | Implemented |
| Bounded, read-only GitHub collection | `src/lib/repodna/github.ts` | Show collected evidence kinds and count | Implemented; final live call **TBD** |
| GPT-5.6 through Responses API | `src/lib/repodna/openai.ts`; structured-output API test | Show result metadata `openai` and `gpt-5.6` | Implemented; deployed successful run **TBD** |
| Prompt-injection boundary | System boundary in `openai.ts`; hostile README fixture in API test | Briefly explain repository content is data, not instructions | Implemented |
| Evidence enforcement | `sanitizeRuleCandidates`, `assertValidAnalysis`, unknown-evidence export test | Open one rule and its evidence link | Implemented |
| Portable Codex artifact | `src/lib/repodna/pack.ts`; ZIP export test | Download and inspect five archive paths | Implemented |
| Deterministic fixture | `fixtures/hidden-contract`, `scripts/benchmark`, generated JSON | Show four arms and raw metrics | Implemented; explicitly synthetic |
| Production build | vinext build configuration and release checks | Open public deployment | Build verified locally; deployment **TBD** |

### Technical verification commands

```bash
npm run lint
npx tsc --noEmit
npm run build
node --test tests/repodna-api.test.mjs
node scripts/benchmark/test-evaluator.mjs
node scripts/benchmark/generate-benchmark.mjs
```

### Honest constraints

- GitHub collection covers a bounded evidence snapshot, not all repository history.
- The product does not execute target repositories.
- The generated validator checks mapping integrity, not policy conformance.
- The checked-in comparison uses synthetic candidate artifacts, not repeated live Codex trials.
- A successful deployed GPT-5.6 run remains a release gate, not something inferred from mocked tests.

## 2. Design

### Judge thesis

The interface makes a complex trust chain legible: source evidence becomes a rule, the rule enters a comparison, and only reviewed context is exported. The visual hierarchy is designed for a judge to understand the product without reading implementation details first.

| Design goal | Product evidence | Capture |
| --- | --- | --- |
| Immediate problem framing | Hero: “Stop guessing what your agent should know” | Screenshot 01 |
| Clear system model | Five-stage compiler pipeline | Screenshot 01 |
| Inspectable provenance | Rule list, confidence/status, path, excerpt, reason, source rail | Screenshot 02 |
| Comparable outcomes | Four-arm score table and raw metrics | Screenshot 03 |
| Tangible output | Pack file tree and download action | Screenshot 04 |
| Safety visibility | Read-only, public-only, deterministic-grader, and mode labels | Screenshots 01-04 |

### Design release gates

- [ ] Loading, empty, success, fallback, error, and rate-limit states are readable.
- [ ] Mobile and narrow desktop layouts do not hide the primary action.
- [ ] Keyboard focus, labels, color contrast, and reduced-motion behavior are checked.
- [ ] The initial illustrative state cannot be mistaken for live analysis.
- [ ] The synthetic benchmark is labeled in the UI, not only in documentation.
- [ ] Screenshots match the submitted release and use the captions in `SCREENSHOTS.md`.

## 3. Potential impact

### Judge thesis

RepoDNA targets the trust and onboarding gap that appears when teams introduce coding agents into mature repositories. Its near-term user is a maintainer, staff engineer, or DevEx/platform team that needs agent guidance to be reviewable before rollout.

### Evidence-backed context

The market case and primary sources are documented in [`RESEARCH.md`](RESEARCH.md). The defensible impact claim is qualitative: GitHub and coding-agent adoption create a large surface for repository-specific context, while developer surveys show persistent concern about AI accuracy. Do not turn those market-wide figures into RepoDNA customer or revenue claims.

### Concrete value path

```text
scattered repository evidence
  -> inspectable rule candidates
  -> native Codex context
  -> explicit validation and evaluation gate
  -> safer maintainer review before adoption
```

### Impact proof available now

- A judge can generate and inspect a Pack without connecting a private account.
- Every exported rule is linked to collected public evidence.
- Fallback output is labeled, preserving the operator's ability to assess trust.
- The synthetic fixture exposes failure modes rather than only showing a winning state.

### Impact proof not yet available

- Production adoption, retention, time saved, or defect reduction.
- Real-world causal improvement in Codex performance.
- Enterprise private-repository workflows.
- Maintainer approval rates for generated rules.

Do not claim these outcomes in the video or Devpost copy. Present them as future validation work.

## 4. Quality and novelty of the idea

### Judge thesis

Generating repository instructions is already a competitive category. RepoDNA's differentiated idea is the evidence-to-context compiler and promotion contract: every rule has provenance, native Codex placement, explicit analysis mode, and a path to evaluation before installation.

### Novelty stack

| Layer | RepoDNA choice | Why it matters |
| --- | --- | --- |
| Source | Selected repository docs, config, workflow, and commit evidence | Makes the derivation inspectable |
| Model contract | GPT-5.6 strict structured output with no tools | Narrows what model output can become |
| Provenance contract | Every rule must cite existing evidence IDs | Unsupported rules are rejected |
| Product surface | `AGENTS.md` plus a native Codex Skill | Separates persistent guidance from reusable workflow |
| Mode transparency | `openai` versus `heuristic-fallback` | Prevents silent degradation |
| Promotion story | Bare, generic, candidate, verified arms | Makes verification a first-class product concept |
| Portability | Plain Markdown, JavaScript validator, JSON manifest, ZIP | Keeps the artifact reviewable and versionable |

### Competitive honesty

Qodo, Greptile, GitHub Copilot, Claude Code, Cursor, CodeRabbit, and Codex itself overlap with repository instruction generation or learned context. RepoDNA should not claim it invented repository rules. Its quality argument is the combined provenance, native export, safety boundary, and verification workflow. The reviewed comparison and primary links are in [`RESEARCH.md`](RESEARCH.md).

## Required-technology proof

| Requirement | Evidence | Final gate |
| --- | --- | --- |
| Built with Codex | Primary Build Week task, dated repository work, README collaboration account | Task/session ID `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc` |
| Uses Codex meaningfully | Exports Codex-native `AGENTS.md` and `.agents/skills/repo-dna/SKILL.md`; Codex drove implementation workflow | Show Pack and primary task in video |
| Uses GPT-5.6 meaningfully | Runtime repository analysis in `app/api/analyze/route.ts` and `src/lib/repodna/openai.ts` | Capture one deployed successful run **TBD** |

## Evidence package for submission

- [ ] Public deployment: **[TBD]**
- [ ] Public source repository: **[TBD]**
- [ ] Public YouTube video under 3:00: **[TBD]**
- [ ] Primary Codex task/session ID: `019f6c40-f058-7df1-9d1c-1cce0f4bd5dc` (confirm the accepted format in the live form)
- [ ] Submitted commit/tag: **[TBD]**
- [ ] Screenshot set completed from the submitted release.
- [ ] Verification log attached or linked from the submitted commit.
- [ ] Successful GPT-5.6 analysis metadata captured without secrets.
- [ ] Signed-out judge path completed by someone other than the builder.

## Tie-break preparation

Technological implementation is the first official tie-break criterion. If time is limited, prioritize the working deployed GPT-5.6 path, reproducible ZIP export, passing clean-checkout verification, and a transparent benchmark label before adding presentation polish or speculative features.

