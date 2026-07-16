# OpenAI Build Week 2026 Competition Brief

_Verified against the [OpenAI Build Week official rules](https://openai.devpost.com/rules) and [official event page](https://openai.devpost.com/) on 2026-07-17 KST. If this document conflicts with the live rules or submission form, the live official source controls._

## Executive facts

- **Recommended track:** Developer Tools — explicitly covers testing, DevOps, agentic workflows, and security.
- **Required technology:** the project must be built with **Codex and GPT-5.6**.
- **Official deadline:** **July 21, 2026 at 5:00 PM PDT**.
- **Korea deadline:** **July 22, 2026 at 9:00 AM KST**.
- July uses Pacific Daylight Time, UTC-7. KST is UTC+9, so KST is 16 hours ahead. “PST” should not be used in submission operations for this deadline.

## Official schedule: Pacific to Korea conversion

| Milestone | Official Pacific time | Korea time (KST) |
|---|---|---|
| Registration opens | Jul 9, 2026, 10:00 AM PT | Jul 10, 2026, 2:00 AM |
| Submission period opens | Jul 13, 2026, 9:00 AM PT | Jul 14, 2026, 1:00 AM |
| Credit-request deadline | Jul 17, 2026, 12:00 PM PT | **Jul 18, 2026, 4:00 AM** |
| Registration and submission close | **Jul 21, 2026, 5:00 PM PDT** | **Jul 22, 2026, 9:00 AM** |
| Judging begins | Jul 22, 2026, 10:00 AM PT | Jul 23, 2026, 2:00 AM |
| Judging ends | Aug 5, 2026, 5:00 PM PT | Aug 6, 2026, 9:00 AM |
| Winners announced, approximately | Aug 12, 2026, 2:00 PM PT | Aug 13, 2026, 6:00 AM |

The rules offer up to **$100 in free credits**, while supplies last and subject to approval, if an entrant has exhausted free credits. The request must be submitted through the [official credit form](https://forms.gle/Ncu6iGkaHq1SwUmEA) by the deadline above, and the credits expire at the submission deadline ([rules, Section 4](https://openai.devpost.com/rules)).

## Eligibility and entry

- Join through the [official Devpost event](https://openai.devpost.com/) and use a Devpost account.
- Eligible adults, teams, and organizations must be resident or established in an [OpenAI API-supported country or territory](https://platform.openai.com/docs/supported-countries) and must not fall within the exclusions in the rules. South Korea is supported as of this review, subject to all other eligibility conditions.
- A team or organization must authorize one representative to submit on its behalf.
- A person may join more than one team and may submit more than one project, but each submission must be unique and substantially different.
- The optional Devpost plugin is a helper only. The rules explicitly state that it is not the source of truth and is not required to enter or win.

## Project rules

The project must:

- Use Codex and GPT-5.6 and fit one of the four tracks.
- Be installable, run consistently on its intended platform, and function as shown in the video and description.
- Be created during the submission period, or—if it existed earlier—be meaningfully extended with Codex and/or GPT-5.6 after July 13 at 9:00 AM PT. Only the new work is judged.
- Clearly separate pre-existing work from new work with evidence such as timestamped Codex session logs, dated commits, or equivalent records.
- Use third-party SDKs, APIs, data, assets, and integrations only with the required authorization and licenses.

For RepoDNA, preserve a dated baseline commit, the primary Codex task ID/session evidence, and a commit log showing which product, engineering, and design work occurred inside the window.

## Submission package

The submission must include:

1. A working project in the chosen category.
2. An English text description explaining features and functionality. Non-English materials require English translations.
3. A public YouTube demonstration video **under three minutes** with audio, showing what was built and how Codex and GPT-5.6 were used. Judges are not required to watch beyond three minutes.
4. A repository URL. It must be public with relevant licensing, or private and shared with both `testing@devpost.com` and `build-week-event@openai.com`.
5. A README describing Codex collaboration, where Codex accelerated the work, key human product/engineering/design decisions, and the contribution of GPT-5.6 and Codex.
6. The Codex Session ID for the primary project thread where most core functionality was built.
7. For a Developer Tool: installation instructions, supported platforms, and a way to test without rebuilding, such as a live demo, sandbox, or test account.
8. A working URL, functioning demo, or test build available free of charge and without restriction through the judging period. Private demos must include credentials in the testing instructions.

Judges may choose not to run the project and may judge solely from the description, images, and video. The submission assets therefore need to prove the product even when the live test path is skipped.

### Session ID discrepancy to resolve at submission time

The rules currently say “Provide `/feedback` Codex Session ID.” Current Codex documentation says `/feedback` opens a feedback dialog, while `/status` displays the task ID ([Codex IDE slash commands](https://learn.chatgpt.com/docs/developer-commands?surface=ide)). The live Build Week discussion list also contains a topic titled “Use /status and not /feedback for desktop app” ([Build Week discussions](https://openai.devpost.com/forum_topics)).

Operationally, capture the primary task ID from `/status`, save a screenshot, preserve any `/feedback` receipt or ID that appears, and verify the accepted value in the live Devpost form before final submission. Do not invent or transform the ID.

## Judging

### Stage One: viability gate

Pass/fail review determines whether the project fits the event theme and reasonably applies the required featured technology. A non-working mockup or an unclear Codex/GPT-5.6 role risks elimination before scoring.

### Stage Two: equally weighted criteria

| Criterion | Official question | RepoDNA implication |
|---|---|---|
| Technological Implementation | Is Codex used thoroughly and skillfully? Is the implementation working, genuine, and non-trivial? | Show real history mining, Pack generation, clean worktrees, Codex execution, and deterministic grading |
| Design | Is there a complete, coherent, runnable product rather than only a technical proof of concept? | Provide a judge-ready sample flow and polished evidence/results UI |
| Potential Impact | Is a specific real problem and audience credible, and does the demonstrated solution address it? | Target mature repositories and DevEx teams; quantify agent-adoption and trust signals |
| Quality of the Idea | Is it creative, novel, and different from existing concepts? | Lead with evidence-backed held-out verification, not generic rule generation |

Tie-breaking starts with the first listed criterion, **Technological Implementation**, then proceeds in order ([rules, Section 7](https://openai.devpost.com/rules)).

## Developer Tools prizes

| Place | Cash | Other listed benefits | Quantity |
|---|---:|---|---:|
| 1st, Developer Tools | **$15,000** | Up to two DevDay/Exchange passes, OpenAI Developers promotion, meeting with the Codex team, one-year Pro account | 1 |
| 2nd, Developer Tools | **$10,000** | OpenAI Developers promotion, one-year Pro account | 1 |

Each project may receive only one prize. Travel, lodging, visa, taxes, and other expenses not explicitly listed are the recipient’s responsibility. Awards remain subject to identity, eligibility, and contribution verification ([rules, Section 9](https://openai.devpost.com/rules)).

## Intellectual property, licensing, and publicity

The rules require the submission to be original, solely owned by the entrant/team/organization, and free of unlicensed infringement of copyright, trademark, patent, contract, privacy, publicity, or other rights.

Key effects:

- **Ownership stays with the entrant.** All submissions remain the intellectual property of their creators.
- Submission grants the sponsor a **non-exclusive license for judging**.
- The sponsor and Devpost may promote the submission and use contributors’ names, likenesses, voices, and images in hackathon publicity for the hackathon period and three years afterward.
- Open-source dependencies are permitted only when their licenses are followed and the submission meaningfully enhances the underlying work.
- Third-party technical help is permitted only if the submission components remain the entrant’s work product, ideas, and creativity and the entrant owns the resulting rights.
- Video music, logos, screenshots, datasets, code, and other third-party materials need permission or a compatible license.
- A project developed with financial or preferential support from the sponsor or administrator before the end of the submission period may be disqualified under the conflict rule.
- Submitted content must not contain malware or harmful code.

See [Submission Ownership and Intellectual Property, Sections 4 and 8](https://openai.devpost.com/rules). For RepoDNA, include a clear project license, preserve dependency notices, use only authorized demo repositories/data, remove secrets and personal data, and avoid implying ownership of analyzed third-party code.

## Submission freeze and modification rule

Drafts may be edited before the deadline. After the submission period ends, the competition submission cannot be changed, although the project may remain editable in the entrant’s general Devpost portfolio. Post-deadline corrections are only at the sponsor/Devpost’s discretion for narrow issues such as infringement, personal information, or inappropriate material, and cannot substantively change the entry ([rules, Section 6](https://openai.devpost.com/rules)).

**Operational rule:** complete the submission by an internal hard stop of **July 22 at 6:00 AM KST**, leaving three hours for confirmation and emergency recovery.

_운영 메모: 공식 마감은 7월 22일 오전 9시 KST다. 영상·배포·README·세션 ID는 7월 21일 안에 사실상 동결하고, 마지막 세 시간은 업로드/제출 장애 대응용으로 남긴다._
