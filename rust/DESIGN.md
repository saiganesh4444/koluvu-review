# Koluvu interface and behaviour

## Candidate and employer controls

- The left navigation stays consistent with the job search workspace. The Teach Twinny page pairs the robot with an explicit Scout opt-in, an inbox and an editable record of approved evidence. The existing Manrope typography, ink, paper, orange and green theme tokens carry through to the new screens.
- Candidates review proposed résumé fields, experience, skills and excerpts before import. Project interviews and hiring conversations stay in the browser until the user approves a story or saves a brief. Optional model prompts send the relevant conversation text to the configured inference endpoint.
- The named public profile, Scout eligibility, anonymous discovery, pending preview and release of an introduction have separate controls. Anonymous cards contain up to six recognised skills and optional broad status. Employers see counts and permitted cards while decisions are pending. Approved reports use the same template that candidates review. The report includes identity, contact email, scoring and answers.
- A change in the screened report invalidates consent and creates a fresh review token. Pausing, exclusion, opt-out or loss of eligibility removes affected introductions. Closing a role removes its invitations. The app reconciles access when loading the database and when saving a write.

## Twinny

The home page, studio, tour, chat and public profile use the same white robot. The model uses procedural geometry, soft studio lighting and a dark glass face. It responds to pointer movement, drag, keyboard rotation and speech amplitude. The transparent WebP provides a fallback while Three.js loads or when WebGL is unavailable. The app pauses rendering off screen and respects reduced motion.

The tour has five chapters, a transcript, captions, playback rates, mute, replay and a seek bar. The MP3 and amplitude data are paired in assets/twinny-tour.mp3 and assets/voiceLevels.js. Changing the recording requires updating the chapter timings in assets/narration.js, the five master cuts in assets/tour, the transcript in src/narration.rs, level data and the duration displayed in the templates.

## Layout and access

- Manrope is the main typeface. DM Mono is used for timestamps. Theme colours are defined at the top of assets/koluvu.css.
- At 700 px and below the assistant moves to the centre of the bottom navigation. The tracker stages stack vertically. Larger screens use a floating shortcut and a horizontally scrollable tracker.
- The studio offers six views. The selected role determines the interview, checklist and résumé target. The recruiter preview and public profile use the same privacy-filtered evidence. Teach Twinny and Scout are separate workspace screens.
- The assistant opens a native dialog, keeps chat history for the current page and clears it on request. Escape closes the dialog. Voice input is opt-in. The text form works without microphone permission.

## How the scores work

| View | Method |
| --- | --- |
| Practice catalogue | Rust weights skill overlap at 50%, job title at 15%, experience at 15%, location at 12% and work mode at 8% |
| Live jobs | Profile evidence and skills 40, title 24, experience 12, location and timing 12, pay 8, work eligibility 4, and listing date 6. Low evidence caps apply. The skipped view explains hard filters and prior applications. |
| Scout | Screening requires at least half the essentials and every non-negotiable. The weights are 55 for essential coverage, 10 for supporting examples, 10 for preferred coverage, 10 for interview evidence and 15 for shared preferences. A refresh fills vacancies in the five available places |
| Pasted role | Recognised terms in the description are compared with profile skills. An em dash indicates insufficient known terms |
| Interview | Five 20-point writing checks cover context, ownership, impact, a measured result and detail. The AI gives advice separately |
| Résumé | Rust checks job terms and résumé structure. It moves only contiguous bullets within a section. Generated advice stays separate from the downloadable draft |
| Salary | Illustrative split of annual CTC, with 82% fixed, 10% variable and 8% benefits |

Live and Scout scores omit unavailable categories and scale to 100. Requirement extraction uses a skill vocabulary, aliases and section headings. Employers can add specialist terms directly. A brief with no recognised skills uses a role question until the employer specifies the essentials. Location, work arrangement, pay, start window and experience depend on which details are available. Review the text evidence and confirm uncertain matches. These scores are preparation aids. They cannot predict an employer's hiring decision. The salary view does not estimate individual tax or deductions.

## Code map

- src/identity.rs parses profile fields and applies visibility rules. src/knowledge.rs handles public page text, optional follow-up prompts and tailored documents. src/twin.rs stores approved evidence and open questions. src/dialogue.rs selects contextual answers and applies writing preferences.
- src/matching.rs extracts requirements and evaluates role fit. src/scout.rs screens eligible profiles, ranks candidates and manages consent. src/twin_tests.rs and scripts/check-scout.py cover the main paths.
- assets/twin.js manages the candidate workspace and brief review. assets/guides.js runs the guided conversations. assets/documents.js prepares editable drafts for saving or download.
- src/main.rs registers Axum routes. src/state.rs provides shared state, cookies, response headers and page context.
- src/storage.rs controls writes and SQLite snapshots. src/store.rs defines accounts and optional sample data. src/auth.rs handles registration and sessions.
- src/studio.rs implements workspace sync, privacy switches, interview checks and résumé tailoring. src/services.rs handles job feeds, AI requests and the transcription worker. src/narration.rs serves only the original voice and rejects unsupported lines.
- assets/core.js reads the selected role, manages local progress and queues signed-in writes. assets/studio.js renders the tools. assets/daily.js powers daily tasks, tracker totals and calendar exports. assets/live.js connects employer openings to the studio.
- assets/assistant.js handles the assistant and tour. assets/narration.js shares playback, cancellation and amplitude sampling across the site. Unrecorded words remain visible as text unless the exact narrator is connected. client/scene.js is the editable Three.js source. assets/scene.js is the shipped bundle.
- templates and assets are read from the working directory. Keep the packaged data directory alongside them.

## Private activity

The dashboard uses public employers for live roles. The practice catalogue and Auto Apply queue remain available through the practice tab. Job identity preserves employer query identifiers. Tracking parameters are ignored. Role, company and location can indicate a repost.

The activity worker uses the same scorer as the live feed. It checks saved settings again before committing a scan. It prepares drafts and never sends them on a timer. Submitted forms require an explicit decision and current draft revision. A durable reservation blocks automatic retries if the connection breaks.

The Google, SMTP, Stripe and authorised Greenhouse adapters run as separate server-side processes with private JSON input. Demo mode prevents these calls. The portfolio reader follows selected project links on the original host, checks public destinations and stages new text for approval.
