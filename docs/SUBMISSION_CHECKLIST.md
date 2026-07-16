# OpenAI Build Week Submission Checklist — RepoDNA

**Official deadline:** July 21, 2026 at 5:00 PM PDT = **July 22, 2026 at 9:00 AM KST**.  
**Internal hard stop:** **July 22 at 6:00 AM KST**.  
**Source of truth:** [Official rules](https://openai.devpost.com/rules) and [event page](https://openai.devpost.com/). The optional Devpost plugin is not authoritative.

Use this as a release gate. A checked box must have evidence: a URL, screenshot, file, commit, or confirmation message.

## 1. Join, account, representative, and credits

- [ ] Join the [OpenAI Build Week event on Devpost](https://openai.devpost.com/) while signed into the submitting account.
- [ ] Confirm the Devpost account name, email, country, and eligibility are correct.
- [ ] If submitting as a team or organization, identify and authorize the representative who will submit and receive any prize.
- [ ] Add every contributor to the project/team entry and verify name spelling before publication.
- [ ] If needed, request up to $100 in credits through the [official form](https://forms.gle/Ncu6iGkaHq1SwUmEA) **before July 18 at 4:00 AM KST**; approval and availability are not guaranteed.
- [ ] Save the credit-request receipt/screenshot and monitor the requesting email account.
- [ ] Set usage limits/alerts. Credits expire at **July 22 at 9:00 AM KST**, and excess charges are the entrant’s responsibility.
- [ ] Create a Devpost draft immediately; do not wait for the project to be finished.

## 2. Eligibility and development-window evidence

- [ ] Select **Developer Tools** as the category.
- [ ] Confirm the project uses both **Codex and GPT-5.6** and that the README/video explicitly show how.
- [ ] Record the baseline commit that existed at the submission-period start, if any.
- [ ] Preserve dated commits and Codex task/session evidence showing meaningful work after July 13, 2026 at 9:00 AM PT.
- [ ] Clearly label pre-existing code/assets and the Build Week extension in the README.
- [ ] Confirm every SDK, API, model, dataset, sample repository, logo, screenshot, font, and media asset is authorized and license-compatible.
- [ ] Confirm the project did not receive disqualifying financial or preferential development support from the sponsor/administrator.

## 3. Product release gate

- [ ] The complete golden path works: repository/sample selection -> evidence extraction -> RepoDNA Pack generation -> baseline/Pack Codex run -> deterministic comparison -> verified export.
- [ ] At least one real repository and one deterministic fixture can be demonstrated.
- [ ] `AGENTS.md`, `.agents/skills/repo-dna/SKILL.md`, evidence, validator, and manifest export correctly as the **RepoDNA Pack**.
- [ ] The same held-out task runs from the same base commit and settings in clean baseline and Pack-enabled worktrees.
- [ ] Results come from real tests/validators; no UI number is hard-coded or represented as live when it is precomputed.
- [ ] Raw trials, failures, and regressions remain inspectable.
- [ ] Arbitrary repository execution is isolated, or the demo is explicitly limited to trusted fixtures.
- [ ] No secret, token, local path, personal information, private repository content, or production credential appears in logs or UI.
- [ ] Empty, loading, error, timeout, and retry states are coherent.
- [ ] A fresh user can reach the main result without undocumented setup.

## 4. Working URL / judge test path

The rules require a website, functioning demo, or test build that judges can use without rebuilding; Developer Tools must also provide installation instructions, supported platforms, and a direct test method ([official rules](https://openai.devpost.com/rules)).

- [ ] Provide a stable HTTPS working URL, downloadable test build, or sandbox.
- [ ] Confirm the URL works in an incognito browser with no developer account/session.
- [ ] If login is required, provide a dedicated judge account and exact credentials in testing instructions.
- [ ] The test path is free of charge and unrestricted through **August 6 at 9:00 AM KST**, the converted judging-period end.
- [ ] Seed a safe sample repository/dataset so a judge never needs to connect a private GitHub account.
- [ ] Add a one-click “Try sample” path that reaches value in under 60 seconds.
- [ ] Document supported browsers, operating systems, repository sizes/languages, and known limitations.
- [ ] Verify deployment environment variables, database migrations, worker/queue behavior, rate limits, and timeout handling.
- [ ] Add uptime monitoring and a recovery owner for the judging period.
- [ ] Keep a fallback recorded demo path if the live service fails; do not claim it replaces the required working access.

## 5. Repository

- [ ] Choose one:
  - [ ] Public repository with a clear relevant license; or
  - [ ] Private repository shared with both `testing@devpost.com` and `build-week-event@openai.com`.
- [ ] Open the repository link in an incognito browser and confirm the expected access.
- [ ] Add a project license and preserve all required open-source notices/attributions.
- [ ] Remove secrets, `.env` files, tokens, private URLs, personal data, generated credentials, and large irrelevant artifacts.
- [ ] Include `.env.example` or equivalent with safe placeholder values.
- [ ] Ensure the default branch is runnable and matches the video/demo release.
- [ ] Tag the submitted build, record its commit SHA, and avoid force-pushing afterward.
- [ ] Confirm tests, type checks, lint, production build, and any submission/readiness script pass from a clean checkout.
- [ ] Keep installation and sample execution deterministic; pin dependencies and document required versions.
- [ ] Verify repository links, badges, screenshots, and demo URLs do not point to localhost.

## 6. README

The README is part of technical judging. The rules explicitly require an account of collaboration with Codex, acceleration, key human decisions, and GPT-5.6/Codex contributions ([official rules](https://openai.devpost.com/rules)).

- [ ] One-sentence value proposition: “RepoDNA turns version history into evidence-backed, benchmarked agent instructions.”
- [ ] Real audience and problem: mature repositories and DevEx/platform teams deploying coding agents.
- [ ] Product flow and architecture diagram.
- [ ] “Try the live sample” link and judge credentials/instructions, if required.
- [ ] Installation instructions and supported platforms.
- [ ] Quick start that works from a clean machine, including sample data.
- [ ] Required environment variables and safe setup steps.
- [ ] Exact use of Codex and GPT-5.6 during development and inside the product.
- [ ] Where Codex accelerated implementation and where humans made product, engineering, evaluation, security, and design decisions.
- [ ] Primary Codex task/session ID and dated development evidence, if appropriate to publish.
- [ ] RepoDNA Pack contents and install/use instructions.
- [ ] Evaluation methodology: temporal cutoff, held-out tasks, baseline arms, fixed settings, repetitions, graders, and raw metrics.
- [ ] Honest limitations, security boundary, supported repository scope, and failure cases.
- [ ] License, third-party notices, data handling, and privacy statement.
- [ ] Link to the public 2:59 YouTube video after upload.
- [ ] Verify every command by copy/pasting it into a clean environment.

## 7. Public YouTube video — target 2:59

The official requirement is **under three minutes**, public on YouTube, with audio, and it must explain both what was built and how Codex and GPT-5.6 were used. Judges need not watch past three minutes ([official rules](https://openai.devpost.com/rules)).

- [ ] Final runtime is **2:59 or shorter**, including title/end cards and platform-added content.
- [ ] Upload to YouTube and set visibility to **Public**, not Private or Unlisted.
- [ ] Verify playback while signed out and on a mobile connection.
- [ ] Use clear spoken English or provide complete, accurate English subtitles/translation.
- [ ] Audio is intelligible, level-balanced, and free of copyrighted/unlicensed music.
- [ ] Do not use third-party trademarks, footage, code, or assets without permission.
- [ ] Show the working product, not only slides or architecture.
- [ ] Show the same task failing or underperforming in the baseline and succeeding with the verified Pack.
- [ ] Show one clickable evidence chain: commit/PR/CI -> decision -> instruction -> held-out result.
- [ ] Explicitly name Codex and GPT-5.6 and show how each was used.
- [ ] Show raw tests/results and avoid unsupported performance claims.
- [ ] End with the working URL, repository, and concise value proposition.
- [ ] Add the working URL and repository to the YouTube description.
- [ ] Watch the uploaded encoding from beginning to end before placing its URL in Devpost.

### Recommended 2:59 cut

| Time | Content |
|---|---|
| 0:00–0:20 | Problem and target user; one concrete agent failure |
| 0:20–0:55 | Connect/open sample repository and extract historical evidence |
| 0:55–1:25 | Generate the RepoDNA Pack and inspect source citations |
| 1:25–2:15 | Side-by-side held-out Codex run: baseline or `/init` vs verified Pack |
| 2:15–2:40 | Deterministic tests, raw metrics, rejected rule / limitation |
| 2:40–2:59 | Codex + GPT-5.6 build story, impact, judge URL, closing line |

## 8. Codex Session ID / task ID

The rules currently label this requirement “`/feedback` Codex Session ID,” but current Codex documentation states that `/feedback` opens the feedback dialog and `/status` displays the task ID ([Codex IDE slash commands](https://learn.chatgpt.com/docs/developer-commands?surface=ide)). The event forum also lists “Use /status and not /feedback for desktop app” ([Build Week discussions](https://openai.devpost.com/forum_topics)). Treat the live submission form and official rules as controlling.

- [ ] Keep the primary Codex task—the one where most core functionality was built—available and unarchived through submission.
- [ ] Run `/status` in that primary task and copy the full task ID exactly.
- [ ] Save a screenshot showing the task ID and task context.
- [ ] Open `/feedback` and preserve any receipt or identifier it provides; do not send sensitive logs unnecessarily.
- [ ] Verify the required format and accepted value in the live Devpost form before the internal hard stop.
- [ ] Paste the ID without spaces, truncation, markdown, or manual transformation.
- [ ] Reopen/edit the Devpost draft and confirm the saved value is still complete.
- [ ] Keep dated commits/transcript evidence that connects the primary task to the submitted build.

## 9. Devpost form

- [ ] Project name: RepoDNA.
- [ ] Tagline communicates tested, evidence-backed agent context—not generic repository summarization.
- [ ] Category is Developer Tools.
- [ ] English project description covers problem, audience, working flow, differentiation, impact, and limitations.
- [ ] “How it was built” explains Codex, GPT-5.6, architecture, evaluation, and major decisions.
- [ ] Add high-resolution screenshots that remain legible in the gallery crop.
- [ ] Paste and test the public YouTube URL.
- [ ] Paste and test the repository URL.
- [ ] Paste and test the working demo/test-build URL.
- [ ] Include installation instructions, supported platforms, test credentials, and sample path.
- [ ] Enter the verified primary Codex task/session ID.
- [ ] Add all team members and confirm the representative.
- [ ] Review every checkbox, certification, privacy term, and rule acknowledgment.
- [ ] Save the draft, reload the page, and verify no field or formatting disappeared.

## 10. Final Submit verification

- [ ] Ask one person who did not build RepoDNA to follow the judge path from an incognito browser.
- [ ] Ask that person to watch only the video and read only the Devpost copy; confirm they can explain the problem, proof, and Codex/GPT-5.6 role.
- [ ] Capture the final demo, repository, README, video, and Devpost form as screenshots/PDF for evidence.
- [ ] Click **Submit Project** / final submit; **Save Draft is not submission**.
- [ ] Confirm the project shows a submitted state in Devpost, not draft or incomplete.
- [ ] Save the submission confirmation page, timestamp, project URL, and confirmation email.
- [ ] Reopen the project from the event’s “My projects” area and verify it is entered in OpenAI Build Week.
- [ ] Verify all public links one final time while signed out.
- [ ] Do not make risky deployments or force-pushes after the internal hard stop.
- [ ] Keep the live service and judge credentials operational through August 6 at 9:00 AM KST.

## 11. KST execution timeline: July 17–22

| KST window | Must finish | Exit evidence |
|---|---|---|
| **Jul 17** | Join event; request credits before the next morning’s 04:00 cutoff; create Devpost draft; lock Developer Tools positioning; preserve baseline commit and primary task ID; freeze the golden demo and evaluation contract | Devpost joined/draft screenshot, credit receipt, baseline SHA, `/status` screenshot, one-page scope |
| **Jul 18** | Complete the end-to-end backend path and deterministic fixture; generate a real RepoDNA Pack; run baseline and Pack arms from clean worktrees; deploy the first judge-accessible build | Passing fixture, raw A/B run, exported Pack, live preview URL |
| **Jul 19** | Add temporal holdout or real post-cutoff task; finish provenance/evidence UI; isolate execution; record all raw trials; draft README and licensing/privacy notes | Reproducible eval bundle, evidence chain, security boundary, README draft |
| **Jul 20** | **Feature freeze.** Run regression/build/type/lint checks; test clean installation and incognito demo; finalize submission copy, screenshots, repo license, and video storyboard | Release candidate SHA, readiness log, working public URLs, locked script/storyboard |
| **Jul 21, 00:00–18:00** | Record/edit the 2:59 demo; upload public YouTube video; complete every Devpost field; obtain outside judge-path review | Public video URL, completed draft, external review notes |
| **Jul 21, 18:00–23:59** | Fix only submission-blocking issues; rerun readiness; verify repo/demo/video/task ID; make a soft submission if the form permits resubmission before deadline | Submission candidate, full screenshot archive, rollback-ready release |
| **Jul 22, 00:00–04:00** | Final cross-device/incognito QA; confirm public video encoding and judge credentials; prepare emergency alternate network/browser | Signed-off checklist, all links green |
| **Jul 22, 04:00–06:00** | **Internal hard stop:** final submit and save proof | Devpost submitted state, timestamp, URL, email/screenshot |
| **Jul 22, 06:00–08:00** | Recovery buffer only: resolve upload/form/account failures and reconfirm submission | Second confirmation check |
| **Jul 22, 08:00–09:00** | No feature changes. Verify submitted state and links. Official deadline at **09:00 KST** | Final confirmation captured before deadline |

_운영 메모: 7월 22일 오전 9시는 개발 마감이 아니라 제출 서버 장애까지 감안한 절대 마감이다. 내부 마감 06:00 이후에는 새 기능을 넣지 않는다._
