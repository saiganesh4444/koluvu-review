# Koluvu, Twinny and Scout

[Teach Twinny](http://127.0.0.1:8787/dashboard/twinny) builds a professional profile from your résumé and the work you approve. [Scout](http://127.0.0.1:8787/dashboard/scout) checks a hiring brief against opted-in profiles on the same installation. Both run on your computer. This implementation follows the requested workflows independently of the public Koluvu service.

## Run the demo

From the repository root on Linux or WSL, install a Rust toolchain and a C build toolchain for bundled SQLite. The release was tested on Debian x86-64 with Rust 1.101.0.

~~~bash
cd rust
cargo test --locked
cargo build --release --locked
KOLUVU_DEMO=1 ./target/release/koluvu
~~~

Open [the workspace](http://127.0.0.1:8787/dashboard/twinny). Use separate browser sessions for the candidate and employer. Stop the server with Ctrl+C. Account data stays in SQLite. Sign in again after restarting.

Run the binary from this directory so it can load the included templates and assets. Start it without the demo flag for a separate empty database. Live boards and URL import need internet access. Install curl and CA certificates for URL import.

| Demo account | Email | Password |
| --- | --- | --- |
| Candidate | demo@koluvu.ai | koluvu-demo |
| Employer | scout@example.test | koluvu-demo |

Use fictional examples in these shared accounts. Keep a separate, private installation for personal information.

## Build your Twinny

1. Select **Import résumé**. Upload a text-based PDF, DOCX, Markdown or text file up to 5 MB, paste text, or choose an existing résumé. Check the proposed headline, primary role, city, summary, education, experience estimate and work timeline. Select the fields to update, correct the skills list and tick the excerpts to keep. Choose **Approve selected facts**. A matching role, company and date range updates that entry. A new combination adds an entry. Review date estimates, especially for partial years and overlapping jobs. Image-only scans need text extraction first.
2. Choose **Read a portfolio**. Provide a public HTTPS page you have permission to use, upload saved HTML or paste project text. URL import uses curl and a public IPv4 host on port 443. Optionally include up to four related project links on the same site. Script-dependent and private pages need pasted text. Select only the passages you want to teach Twinny.
3. Choose **Interview me**. Explain the problem, your contribution, the outcome and a trade-off. Turn on adaptive AI questions for more specific follow-ups, or use the standard prompts. Edit the proposed story and select **Approve project**. You can also use the project form or approve a copy of a private profile note.
4. In [Preferences](http://127.0.0.1:8787/dashboard/twinny#preferences), select My own words, Brief, Friendly, Formal or Results first. Add your introduction, three optional reply openers and a letter sign-off. These settings shape written answers. Try [Recruiter view](http://127.0.0.1:8787/twinny?mode=recruiter) with “How did you improve checkout?” and then “What changed?”.
5. Check [Inbox](http://127.0.0.1:8787/dashboard/twinny#inbox) for unanswered work questions from public visitors or Scout screenings. Teach a reply or dismiss the question. Edit or forget approved excerpts under **Knowledge**. Manage profile entries and imported skills in [Profile](http://127.0.0.1:8787/dashboard/profile). Practice answers and coaching drafts stay separate.

Twinny uses approved text and profile fields. The optional model can choose an evidence item for ambiguous questions and suggest follow-ups for the guides. If no model is available, the guides use standard questions and answers use local text matching. Missing evidence can lead to an unanswered question. Check the preview for misinterpreted questions and irrelevant matches. Turn on writing pattern adaptation to infer a tone from approved examples. Check the Knowledge tab for conflicting skills or dates. This is editable account memory and style selection. There is no training on private conversations.

## Review before sharing

Check the public preview after changing privacy settings. Use each exact confidential name on its own line. Longer natural-language restrictions can be missed. Keep sensitive details out of published examples. Review each extracted employment date and job requirement. In particular, numeric dates and negated requirements can be missed. Scout scores are estimates. Check the candidate's actual evidence for experience and leadership before relying on a shortlist.

## Control visibility and availability

- Choose **Looking now**, **Available later** with a date, **Only for target roles**, or **Pause introductions**. Later availability can still receive invitations. The date informs timing comparisons. Selective matching includes your primary profile role. Pausing withdraws existing introductions. Change your status and opt back in to resume.
- Save preferred cities, remote work, roles, experience, minimum annual pay in ₹ lakh and days needed to start. Use the profile page for work mode, relocation, pay, notice period, work history and link sharing.
- Hide employers, city or target role. Enter one private phrase per line, such as “Never discuss salary” or a project name. Matching uses literal phrases and some common topic aliases. Include alternate spellings and review free text for indirect clues. Company and email domain exclusions use the employer’s self-reported details.
- Scout participation is optional. Separate switches control anonymous discovery while an employer drafts a role and anonymous previews after shortlisting. Each card shows up to six recognised skills and optionally broad availability. An unusual combination can still be recognisable.
- A published profile has a separate named link. Anyone with that link can see the shared fields. Keep it unpublished to use only Scout. Turning off work history limits the work evidence used in answers. Check your summary, education and skills separately.

## Try an introduction with two browser sessions

1. Sign in as the candidate and choose **Opt in to Scout**. The demo has a React booking project. Enable the two anonymous views in Preferences if you want to test them.
2. In a private window sign in as the employer. Open [Scout](http://127.0.0.1:8787/dashboard/scout#new) and describe a frontend role at a fictional company. Include “React, TypeScript” as essentials, “React” as non-negotiable, a location, pay range and start window. Use the conversation or fill in the form directly. Review suggested skills and interview questions. You can add up to five questions, including an optional AI suggestion.
3. Choose **Review brief**. Draft discovery shows up to ten opted-in anonymous profiles with at least one matching essential skill and every non-negotiable skill visible. Edit the draft if necessary. **Approve brief and run Scout** starts a separate screening against eligible profiles. To change a screened role, close it and create a new one.
4. Return to the candidate inbox. Refresh to see the sender, role and exact report. Teach any missing answers before approving, or decline. An update to the report requires a fresh review. Approval shares the candidate’s name, account email, score and evidence for this role.
5. Refresh Scout to see accepted introductions in score order. Pending invitations show a count and only the anonymous cards enabled by candidates. Refreshing the shortlist retains outstanding introductions and fills vacancies. Withdrawing, opting out or closing the role removes access in the app. Recipients may have saved earlier copies.

Scout invites up to five candidates per brief. Each must match at least half of the essential skills and all non-negotiable skills. It checks the brief, asks follow-ups about the project, outcome, contribution and trade-offs, and compares available shared preferences. The scoring weights are 55 for essential skills, 10 for supporting examples, 10 for preferred skills, 10 for interview evidence and 15 for shared preferences. Missing categories are omitted and the score is scaled to 100. Any signed-in account can create a brief. Verify employer identity, qualifications and evidence independently.

## Find jobs and prepare applications

[Live matches](http://127.0.0.1:8787/dashboard/jobs) is the default jobs dashboard. **See why** shows work examples, skill gaps and available signals. Weights are 40 for skills and evidence, 24 for title fit, 12 for experience or estimated seniority, 12 for location, work mode and timing, 8 for pay, 4 for work eligibility and 6 for freshness. The app scales available signals to 100 and caps poorly supported matches. Open **Skipped roles** to see why a job was excluded. Check the original posting for dates, sponsorship and missing pay.

[Preferences](http://127.0.0.1:8787/dashboard/twinny#preferences) controls strict filters, employers, salary, role targets, eligibility and alerts. A stated maximum below your minimum is excluded. Unrecognised or undisclosed INR pay can be hidden separately. The app checks alternatives such as Java or Kotlin and recognises many specialist skills, but may misclassify ambiguous requirements. Dates with months are combined without counting overlapping months twice.

With alerts enabled and the server running, the worker checks jobs roughly every 15 minutes. It records up to five new matches per scan in [Inbox](http://127.0.0.1:8787/dashboard/twinny#inbox). Select **Check now** to run a check immediately. Opt in separately to prepare up to three applications for newly seen matches per scan, with 50 saved drafts per account. Pausing stops job scans. Optional daily portfolio checks create private suggestions for approval.

For individual applications, choose **Prepare application** and review the [draft](http://127.0.0.1:8787/dashboard/applications). Edit documents, practise likely questions, save and download. Use the official employer site and mark the outcome in your tracker. Supported connected Greenhouse forms require a verified address, a saved review and separate confirmation. If a receipt is uncertain, the draft locks against retries. Confirm the outcome with the employer. Practice jobs and the earlier [Auto Apply queue](http://127.0.0.1:8787/dashboard/jobs?tab=auto) remain separate.

Choose **Tailor résumé and letter** or [paste any job description](http://127.0.0.1:8787/dashboard/resumes#compose). Check the selected work examples and contact details. Edit, save or download each draft separately. **Apply** opens the employer’s page. You decide whether to submit.

The [Twinny studio](http://127.0.0.1:8787/twinny) still offers coaching, mock interviews with follow-ups and reports, résumé review, a four-week plan, recruiter preview and salary planning. **Ask Twinny** accepts typed or dictated questions. Use the tracker for stages, dates and calendar reminders. The 34-second tour and its original recorded tips ship with the site. The standalone résumé search ranks live jobs without saving a profile. The job description matcher compares requirements and vocabulary alongside the existing ATS checker.

## Frontend assets

No frontend build is needed to run the app. To edit the robot, change `client/scene.js`, then use `npm install` and `npm run build:scene`. Three.js and esbuild are used solely for this optional rebuild. Restart Rust after changing templates.

## Optional local AI and dictation

Model weights, virtual environments, databases and credentials stay outside Git. On Debian x86-64, install curl, tar, Python 3 with venv and pip, or use uv. Review the model providers' terms before distributing a service. Run the following from the app directory.

```bash
bash scripts/setup-local.sh
KOLUVU_DEMO=1 bash scripts/run-local.sh
```

The installer downloads llama.cpp b9000, Qwen2.5 1.5B Instruct Q4_K_M, and faster-whisper tiny.en, then verifies the runtime and model files against recorded SHA-256 values. Allow several GB of free space. The launcher starts one local model server on port 18913. The dictation worker starts on demand. The first request may take longer. The Python adapter connects the transcription library to Rust over private pipes.

For dictation, grant microphone access on localhost or HTTPS. Record up to 45 seconds at a time. Review the transcript before submitting it. Model responses and speech recognition can be inaccurate.

## Original narrator only

The five recorded passages are lossless cuts from the original tour master. Every browser gets the same audio. In **Ask Twinny**, use the speaker beside the welcome message, or enable **Play recorded tips** for guidance on relevant topics. **Interview guide** plays the original coach introduction. The job overview, four-week plan and recruiter preview offer their own clips.

**New AI replies, mock interview questions and feedback are text only in this installation.** The original narrator is unavailable for live synthesis. The app never uses a browser voice, an imitation or another narrator. Microphone transcription is independent. No alternate voice model is installed by the setup script.

### Live narrator integration

Rust includes an optional adapter interface for an operator with authorized access to the exact original voice. There is no live narrator service or credential included. Leave the setting unset unless a trusted local adapter can render that exact voice. A catalogue identifier alone cannot generate speech.

- Set `KOLUVU_TOUR_RENDERER` to a loopback socket address only. At startup the app requests `GET /voice` and enables live reading only if the returned JSON voice_id matches the original catalogue ID pinned in src/narration.rs.
- On a spoken request the adapter receives `POST /speak` with voice_id and text in JSON. It must return an X-Voice-Id header with that same ID and a canonical mono 16-bit PCM WAV. The adapter is trusted to identify its audio correctly. The header check is not biometric verification.
- If identity verification fails or synthesis is unavailable, playback stops and text remains available. The voice cannot be selected or overridden from the browser.
- Use the checks below to verify tour playback, sharing and the candidate and recruiter workflows.

## Configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | Loopback HTTP port, default 8787 |
| `KOLUVU_DATABASE` | SQLite file. Defaults to koluvu.sqlite3 or koluvu-demo.sqlite3 |
| `KOLUVU_DEMO=1` | Enables the fictional accounts with a separate database |
| `KOLUVU_PUBLIC_ORIGIN` | Exact external HTTPS origin without a trailing slash. Enables Secure session cookies and origin checks. Incompatible with demo mode |
| `KOLUVU_AI_URL` | Optional chat completions endpoint, including the path |
| `KOLUVU_MODEL` and `KOLUVU_AI_KEY` | Model name, default local, and optional server-side bearer token |
| `KOLUVU_VOICE_DIR` | Directory containing speech-env and whisper for microphone transcription |
| `KOLUVU_SERVICES` and `KOLUVU_BIN` | Optional paths used by scripts/run-local.sh |

## Storage, sync and hosting

Guest drafts and preparation stay in the browser's local storage and do not transfer automatically on sign-in. Signed-in progress uses versioned writes to the same server. Reopen or refresh a page to see another session's changes. A stale edit returns a conflict rather than replacing a newer revision. Sessions are in memory and end at restart. Account records remain in SQLite. Keep the database private, restrict filesystem access and back it up while the app is stopped. The current architecture uses one Rust process per database with a single serialized workspace snapshot. It is intended for modest traffic.

For access from other devices, host one instance behind an HTTPS reverse proxy with a persistent volume. Set the public origin, use a fresh non-demo database and leave the model port private. A static file host cannot run the Rust APIs. Before a public launch, configure rate limits, backups, email verification and recovery, and review privacy text and third-party model data handling. The included setup processes coaching and speech locally. If you configure a remote model, it can receive coaching text, project answers, hiring briefs, recruiter questions and candidate excerpts. Check its data handling before use.

The 54 practice roles are fictional. The live feed checks India openings at 32 public Greenhouse and Lever employer boards. Add more with KOLUVU_BOARDS using semicolon-separated entries such as myboard=My Employer and lever-other=Other Employer. Feed availability changes. Results are cached for 15 minutes. If all feeds fail, the previous cache can remain visible.

## Optional services

All outbound integrations are disabled on the local demo. The server requires a separate non-demo database, a trusted HTTPS KOLUVU_PUBLIC_ORIGIN without trailing slash, and Python 3 on PATH for these services. Keep credentials in server configuration. Enable each integration independently.

| Service | Server configuration and behavior |
| --- | --- |
| Google sign-in | Set KOLUVU_GOOGLE_ID and KOLUVU_GOOGLE_SECRET. Register /connect/google/callback on the public origin. Existing password accounts remain separate. |
| Email | Set KOLUVU_SMTP_HOST and KOLUVU_SMTP_FROM. Configure KOLUVU_SMTP_PORT (465 for implicit TLS, other ports use STARTTLS) and optional KOLUVU_SMTP_USER and KOLUVU_SMTP_PASSWORD. Verify the address in Settings. Password recovery uses one-use codes with a 15-minute lifetime. |
| Stripe | Set KOLUVU_STRIPE_KEY and KOLUVU_STRIPE_PRICE for a recurring plan. Configure the customer portal. Checkout, return, manual refresh and periodic reconciliation check subscription status. Review the price and tax settings before enabling checkout. |
| Greenhouse | KOLUVU_GREENHOUSE_KEYS is a JSON object mapping an authorised employer board token to its own application key. Simple supported forms only. Complex compliance, uploads, unsupported fields and other boards use the official application page. |

No payments, messages or applications are sent in demo mode. External credentials, model weights and databases are excluded from the repository. Invitations stay in this installation. Connected email can alert verified members about new activity. There is no external employer verification service or automated interview scheduling.

After building, run the checks below from the rust directory with Python 3. Each uses isolated data. Provider fixtures replace all outbound provider calls.

    export KOLUVU_BIN="$PWD/target/release/koluvu"
    python3 -B scripts/check-release.py
    python3 -B scripts/check-scout.py
    python3 -B scripts/check-providers.py

To exercise the full application confirmation flow against local provider responses, add --live to the check-providers.py command. This optional check reads public job listings. The test server replaces provider calls with isolated fixtures and uses a temporary database.

## Troubleshooting

- Check `/healthz` for a plain `ok` response and `/api/workspace` for model, dictation and narration capability flags.
- If a database is locked, stop the first instance or set a different database path. Keep demo and personal databases separate.
- If the model fails, review `services/model.log`. The coach falls back to guided tips. If the speech service is unavailable, type and read replies.
- Microphone recordings are processed in memory. Dictated text in a practice answer is stored the same way as typed text.
