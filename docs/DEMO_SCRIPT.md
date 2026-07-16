# RepoDNA - 2:55 Demo Script

Target runtime: **2:55 maximum**, leaving five seconds below the official three-minute limit. Record the final public deployment and submitted release only. Use spoken English or provide a complete English translation.

## Recording preflight

- [ ] Public deployment works in a signed-out browser.
- [ ] A verified public sample repository completes successfully.
- [ ] The live result visibly reports `analysisMode: openai` and `model: gpt-5.6`.
- [ ] No API key, token, response ID, personal information, local path, notification, or unrelated browser tab is visible.
- [ ] The exported ZIP opens and contains the five documented paths.
- [ ] The benchmark is visibly labeled **synthetic static fixture**.
- [ ] Browser zoom is readable at 1080p; pointer movement is deliberate.
- [ ] The final source, demo, and Devpost URLs are ready for the end card.
- [ ] Music is omitted unless its license is documented.
- [ ] The uploaded YouTube result is Public and remains under 3:00 after encoding.

If the deployed GPT-5.6 path is not working, do not record fallback output as a model result. Fix the deployment or explicitly narrate the limitation and show separate evidence of the product's required GPT-5.6 use.

## Timed storyboard and voiceover

### 0:00-0:15 - Hook

**Visual:** Full-screen RepoDNA hero. Move from the headline to the pipeline: History -> Evidence -> Context -> Holdout -> Promote.

**Voiceover:**

> A coding agent can read today's files and still miss the decisions that make a mature repository work. RepoDNA turns public GitHub evidence into reviewable, evidence-backed context for Codex.

**On-screen text:** `Version history -> tested agent context`

### 0:15-0:36 - The input and trust boundary

**Visual:** Paste **[TBD - verified public sample repository URL]** and start analysis. Briefly show the read-only and public-repository labels while the request runs.

**Voiceover:**

> I give RepoDNA a public repository URL. It validates the address, then reads a bounded set of metadata, docs, package files, workflows, and recent commits through GitHub's API. It never clones or executes the target repository.

### 0:36-1:01 - GPT-5.6 result

**Visual:** Show the completed analysis status. Zoom or highlight the mode and model fields. Avoid exposing a response ID. Select one strong rule.

**Voiceover:**

> GPT-5.6 receives that evidence behind an explicit untrusted-data boundary, with no tools and strict structured output. Every accepted rule must cite evidence IDs that RepoDNA actually collected. If the model is unavailable, the app switches to a clearly labeled deterministic fallback instead of hiding the failure.

**Required evidence on screen:** `openai`, `gpt-5.6`, a nonzero evidence count, and a rule with at least one source.

### 1:01-1:25 - Clickable provenance

**Visual:** Open the selected rule's evidence drawer. Point to the path, excerpt, and source link. If safe, open the GitHub source in a new tab and return immediately.

**Voiceover:**

> This is the core difference from another generated instructions file. A maintainer can inspect the path, excerpt, source URL, and commit SHA when available. No evidence means no rule, and current repository state still wins if the guidance becomes stale.

### 1:25-1:47 - The RepoDNA Pack

**Visual:** Click Download RepoDNA Pack. Open the ZIP file list or a prepared extracted folder showing all five paths.

**Voiceover:**

> RepoDNA exports a portable Pack: concise always-on guidance in AGENTS dot md, a native Codex Skill, the evidence reference, a safe mapping validator, and a manifest. The validator checks evidence integrity; it does not execute project code or pretend to prove every convention.

**Required paths on screen:**

```text
AGENTS.md
.agents/skills/repo-dna/SKILL.md
.agents/skills/repo-dna/references/evidence.md
.agents/skills/repo-dna/scripts/validate.mjs
manifest.json
```

### 1:47-2:14 - Promotion fixture

**Visual:** Return to the benchmark panel. Keep a `SYNTHETIC STATIC FIXTURE` label visible. Click through Bare, `/init`, unverified, and verified states. Show the exact scores 35.0, 64.1, 84.5, and 100.0.

**Voiceover:**

> The checked-in hidden-contract fixture demonstrates the promotion gate. Four candidate states face the same static grader for tests, lint-like rules, hidden conventions, and file hygiene. The scores rise from 35 to 100 as repository-specific context is verified. These are reproducible fixture artifacts, not live Codex trials or a general performance claim.

### 2:14-2:34 - Technical proof

**Visual:** Show a terminal with the concise verification output already run from the submitted commit. Highlight passed API tests and evaluator checks; do not spend time typing commands.

**Voiceover:**

> The server revalidates every export. Tests cover hostile repository text, strict URL rejection, GPT-5.6 structured output, fallback labeling, ZIP contents, and unknown evidence IDs. The benchmark evaluator is static, bounded, offline, and never imports candidate code.

**Suggested terminal commands prepared before recording:**

```bash
npm run lint
npx tsc --noEmit
npm run build
node --test tests/repodna-api.test.mjs
node scripts/benchmark/test-evaluator.mjs
```

### 2:34-2:48 - Build Week story

**Visual:** Show a clean architecture slide or the README diagram, then a short shot of the primary Codex task without sensitive content.

**Voiceover:**

> I built RepoDNA with Codex as my primary implementation environment, from research and product reframing through the UI, APIs, exporter, fixture, and tests. GPT-5.6 is the repository analyst inside the working product; human review remains the release gate.

### 2:48-2:55 - Close

**Visual:** End card with RepoDNA logo/name, working URL, and source repository.

**Voiceover:**

> RepoDNA: stop guessing what your agent should know. Inspect the evidence, test the context, then install it.

## End card placeholders

- Demo: **[TBD - public HTTPS URL]**
- Source: **[TBD - public GitHub URL]**
- Devpost: **[TBD - Devpost project URL, optional before final upload]**

## Edit notes

- Prefer one continuous product story over a feature montage.
- Cut network waiting time; do not fake the completed result. A short speed ramp is acceptable if the request is clearly shown before and after.
- Keep the cursor away from the rule text while narrating so captions remain readable.
- Use hard cuts instead of decorative transitions.
- Burn in short labels for `READ-ONLY`, `GPT-5.6`, `EVIDENCE REQUIRED`, and `SYNTHETIC FIXTURE`.
- Include accurate English captions and manually correct product names, code paths, and `GPT-5.6`.
- Do not say "proves Codex is 65 points better." Say the fixture demonstrates the promotion mechanism.

## Upload verification

- [ ] Final local file is 2:55 or shorter.
- [ ] YouTube visibility is Public, not Private or Unlisted.
- [ ] Playback works while signed out and on a second network/device.
- [ ] Captions are synchronized and technically accurate.
- [ ] Description includes the working demo and source links.
- [ ] Thumbnail text is readable on mobile and contains no unsupported metric.
- [ ] The uploaded encoding was watched from beginning to end.

