# RepoDNA - Submission Screenshot Plan

Capture every image from the final deployed release and submitted commit. The screenshots should explain the product even when viewed without the video or README.

## Capture standard

- Recommended working canvas: 1600 x 900 PNG (16:9). Confirm the live Devpost form's accepted dimensions and crop before final upload.
- Use a clean browser profile with no bookmarks bar, extensions, personal avatar, notifications, or unrelated tabs.
- Keep browser zoom and operating-system scaling consistent across the set.
- Prefer real rendered text over composited text. Do not edit metrics after capture.
- Ensure small paths, scores, and labels remain readable at gallery size.
- Keep the primary subject inside the central safe area in case the gallery crops edges.
- Use the same submitted release, repository, analysis timestamp, and terminology in every image.
- Never expose tokens, API keys, response IDs, private repositories, personal information, or local filesystem paths.
- Keep the `openai`/`heuristic-fallback` mode and `synthetic fixture` distinction visible wherever relevant.

## Required image set

### 01 - Product promise and pipeline

- **Filename:** `01-repodna-hero.png`
- **State:** Fresh signed-out visit to the public deployment.
- **Crop:** Header, headline, repository input, primary action, and full five-stage pipeline.
- **Caption:** `RepoDNA compiles public repository evidence into reviewable context for Codex.`
- **Alt text:** `RepoDNA dashboard with a public GitHub URL field and a pipeline from history to evidence, context, holdout evaluation, and promotion.`
- **Must show:** product name, public/read-only framing, primary action.
- **Must not imply:** that the preloaded illustrative evidence is a completed live analysis.

### 02 - Evidence-linked rule

- **Filename:** `02-evidence-provenance.png`
- **State:** Completed analysis of **[TBD - verified public sample repository]** using deployed GPT-5.6.
- **Crop:** Selected rule, instruction, confidence/category if present, and at least two evidence sources with path and excerpt.
- **Caption:** `Every accepted repository rule links back to collected source evidence.`
- **Alt text:** `A RepoDNA rule with source paths, excerpts, and a provenance rail connecting repository evidence to agent guidance.`
- **Must show:** a real repository name, `openai` analysis mode, `gpt-5.6`, evidence path or URL.
- **Privacy step:** hide the OpenAI response ID if the UI exposes it.

### 03 - Deterministic promotion fixture

- **Filename:** `03-promotion-fixture.png`
- **State:** Generated checked-in hidden-contract report.
- **Crop:** Holdout task strip, all four candidate rows, selected verified candidate metrics, and grader label.
- **Caption:** `A synthetic static fixture demonstrates the promotion gate across bare, generic, candidate, and verified context states.`
- **Alt text:** `Four benchmark rows scored 35.0, 64.1, 84.5, and 100.0 by a deterministic hidden-contract static evaluator.`
- **Must show:** exact scores 35.0, 64.1, 84.5, 100.0 and a visible `SYNTHETIC STATIC FIXTURE` label.
- **Must not say:** `Codex improved by 65%`, `proven uplift`, or any general performance claim.

### 04 - Portable RepoDNA Pack

- **Filename:** `04-repodna-pack.png`
- **State:** Completed real analysis with export ready.
- **Crop:** Download action and the complete Pack file tree.
- **Caption:** `The portable Pack combines concise AGENTS.md guidance with a native Codex Skill, evidence, validator, and manifest.`
- **Alt text:** `RepoDNA Pack file tree containing AGENTS.md, SKILL.md, an evidence reference, a JavaScript validator, and manifest.json.`
- **Must show:** all five archive paths or an unambiguous tree representing them.
- **Accuracy note:** describe the validator as a mapping-integrity check, not a full repository policy test.

### 05 - Technical proof

- **Filename:** `05-verification.png`
- **State:** Clean terminal after verification against the submitted commit.
- **Crop:** Commit SHA or tag, build result, API test summary, and evaluator test summary.
- **Caption:** `The submitted release is backed by API boundary tests, archive validation, a production build, and deterministic fixture checks.`
- **Alt text:** `Terminal showing passing RepoDNA lint, type check, production build, API tests, and deterministic benchmark evaluator checks.`
- **Must show:** only commands that actually passed on the submitted release.
- **Must not show:** environment values, home directory, user name, or unrelated process output.

## Optional images

### 06 - Archive inspection

- **Filename:** `06-archive-inspection.png`
- **Caption:** `A generated archive preserves both repository guidance and the evidence needed to review it.`
- Open a ZIP from the final public sample and show `manifest.json` beside one evidence citation.

### 07 - Security boundary

- **Filename:** `07-security-boundary.png`
- **Caption:** `Repository text is untrusted data: RepoDNA gives the model no tools and validates every evidence reference before export.`
- Use a simple architecture crop from the README or product UI. Do not use an unrelated stock security illustration.

## Devpost gallery order

1. Product promise and pipeline
2. Evidence-linked rule
3. Portable RepoDNA Pack
4. Deterministic promotion fixture
5. Technical proof

This order communicates problem -> mechanism -> output -> verification -> implementation evidence.

## Video thumbnail

- Suggested text: `REPOSITORY EVIDENCE -> TESTED AGENT CONTEXT`
- Secondary text: `RepoDNA | OpenAI Build Week`
- Use the product UI or Pack tree as the background, not a generic AI image.
- Do not put the 65-point fixture delta on the thumbnail.
- Keep the title readable at mobile size and within the central crop.

## Capture inventory

Fill this table after final capture.

| Image | Final file | Deployed URL | Commit SHA | Captured at | Reviewed |
| --- | --- | --- | --- | --- | --- |
| 01 Hero | **[TBD]** | **[TBD]** | **[TBD]** | **[TBD]** | [ ] |
| 02 Provenance | **[TBD]** | **[TBD]** | **[TBD]** | **[TBD]** | [ ] |
| 03 Fixture | **[TBD]** | **[TBD]** | **[TBD]** | **[TBD]** | [ ] |
| 04 Pack | **[TBD]** | **[TBD]** | **[TBD]** | **[TBD]** | [ ] |
| 05 Verification | **[TBD]** | not applicable | **[TBD]** | **[TBD]** | [ ] |

## Final visual QA

- [ ] Each screenshot opens at full resolution and remains legible at 50% scale.
- [ ] Product name, capitalization, paths, model name, and scores are consistent.
- [ ] No screenshot uses localhost or a stale deployment URL.
- [ ] No image shows a fallback response while describing GPT-5.6 output.
- [ ] No image turns the synthetic fixture into a live benchmark claim.
- [ ] Repository and source content are public and appropriate to display.
- [ ] All captions and alt text match the pixels.
- [ ] The set was checked in the actual Devpost preview before final submission.

