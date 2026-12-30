use crate::data::*;
use crate::state::*;
use axum::extract::{Form, Path, State};
use axum::http::{header, HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use serde_json::{json, Map, Value};
use std::collections::BTreeMap;
use std::sync::Arc;

fn s(form: &BTreeMap<String, String>, key: &str) -> String {
    form.get(key).cloned().unwrap_or_default()
}

// ---------------------------------------------------------------------------
// public tools: ATS checker, jobs matching my resume, resume/JD matcher
// ---------------------------------------------------------------------------

fn tool_page(st: &AppState, headers: &HeaderMap, mode: &str) -> Response {
    let (path, title, heading, lede, desc, faqs): (&str, &str, &str, &str, &str, Vec<(&str, &str)>) = match mode {
        "ats" => (
            "/ats-resume-checker",
            "Free ATS Resume Checker — score your resume in one click · Koluvu",
            "Will this resume get past the filter?",
            "Paste your resume and the job post. Koluvu scores the match out of 100 and shows the words you are missing. Nothing is stored, and no sign-up is needed.",
            "Free ATS resume checker. Paste a resume and a job description, get a score out of 100, the matched and missing keywords, and a short list of fixes. Runs in Rust, nothing is stored.",
            vec![
                ("Is my resume stored?", "No. The text goes to our Rust server, is scored in memory and is dropped with the request. Nothing is saved or logged. Saved resumes live only in your own workspace, if you choose to add one."),
                ("How is the score built?", "55 points for covering the job's key words, 20 for structure (experience, education, skills, projects, summary), 15 for numbers behind your work and 10 for contact details."),
                ("Does a high score guarantee an interview?", "No. It shows how well this resume matches this one job post. Treat it as a checklist before you apply, not as a promise."),
            ],
        ),
        "jobs" => (
            "/jobs-matching-my-resume",
            "Jobs matching my resume — check your fit in one click · Koluvu",
            "Which open roles fit your resume?",
            "Paste a résumé to find live roles and see skills you can demonstrate. Add a job description for a separate ATS check.",
            "See which open roles fit your resume. Compare your resume with any live Koluvu role, get a match score out of 100 and a list of gaps to close before you apply.",
            vec![
                ("How do I see every role that fits me?", "Create a free Twinny, add your skills, city and target role, and the Jobs tab in your workspace ranks all open roles by fit, with the reason for each score."),
                ("Should I change my resume for every role?", "Change the top third: the summary and the skills line. Keep your real experience honest. If a missing keyword is not true for you, leave it out."),
                ("Which role should I compare against?", "Start with a role you would actually take. The comparison shows the words the employer cares about, so your resume answers the post instead of a generic checklist."),
            ],
        ),
        _ => (
            "/resume-job-description-matcher",
            "Resume to job description matcher — free and instant · Koluvu",
            "Compare your resume with any job description.",
            "Paste both texts. The matcher marks the job's key words, shows what your resume already covers and what to add before you apply.",
            "Free resume to job description matcher. Paste a resume and any job description to see keyword coverage, missing skills and fixes. Instant, private and no sign-up needed.",
            vec![
                ("Can I paste a job post from another site?", "Yes. Copy the text of the post into the job description box. The matcher works on any English job description, not only Koluvu roles."),
                ("What counts as a keyword?", "The skills, tools and duties the job post repeats most, plus common phrases like machine learning or REST APIs. Very common words such as team or work are ignored."),
                ("Is this the same score as the ATS checker?", "Yes. All three tools use the same Rust scoring engine. Only the examples and the wording on this page change."),
            ],
        ),
    };
    let mut c = base_ctx(st, headers, path);
    c.insert("title".into(), json!(title));
    c.insert("description".into(), json!(desc));
    c.insert("tool_mode".into(), json!(mode));
    c.insert("heading".into(), json!(heading));
    c.insert("lede".into(), json!(lede));
    c.insert("sample_resume".into(), json!(sample_resume()));
    c.insert("sample_jd".into(), json!(sample_job_description()));
    c.insert(
        "faqs".into(),
        json!(faqs
            .iter()
            .map(|(q, a)| json!({"q": q, "a": a}))
            .collect::<Vec<_>>()),
    );
    c.insert(
        "sample_jobs".into(),
        json!(st
            .data
            .samples
            .iter()
            .map(|(id, label, _)| json!({"id": id, "label": label}))
            .collect::<Vec<_>>()),
    );
    c.insert("default_job".into(), json!(505));
    c.insert("body_class".into(), json!("page-tool"));
    render(st, "tools.html", &c)
}

pub async fn tool_ats(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    tool_page(&st, &headers, "ats")
}
pub async fn tool_jobs_match(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    tool_page(&st, &headers, "jobs")
}
pub async fn tool_matcher(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    tool_page(&st, &headers, "matcher")
}

// ---------------------------------------------------------------------------
// /hire
// ---------------------------------------------------------------------------

const TEAM_SIZES: [&str; 4] = ["1–10", "11–50", "51–200", "200+"];

fn hire_render(
    st: &AppState,
    headers: &HeaderMap,
    values: Value,
    errors: Value,
    form_error: Option<&str>,
    success: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = base_ctx(st, headers, "/hire");
    c.insert(
        "title".into(),
        json!("Scout for employers — five shortlisted people, not 500 resumes · Koluvu"),
    );
    c.insert(
        "description".into(),
        json!("Scout interviews opted-in candidates’ Twinnys for your role. Review up to five introductions after candidate approval."),
    );
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert("form_error".into(), json!(form_error));
    c.insert("success".into(), json!(success));
    c.insert("team_sizes".into(), json!(TEAM_SIZES));
    c.insert("total_jobs".into(), json!(st.data.total()));
    c.insert("body_class".into(), json!("page-hire"));
    render_status(st, "hire.html", &c, status)
}

pub async fn hire_get(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    hire_render(
        &st,
        &headers,
        json!({}),
        json!({}),
        None,
        None,
        StatusCode::OK,
    )
}

pub async fn hire_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "work_email").trim().to_string();
    let company = s(&form, "company").trim().to_string();
    let role = s(&form, "role").trim().to_string();
    let team_size = s(&form, "team_size");
    let note = s(&form, "note")
        .trim()
        .chars()
        .take(2000)
        .collect::<String>();

    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    }
    if email.is_empty() {
        errors.insert("work_email".into(), json!("Enter your work email."));
    } else if !crate::auth::valid_email(&email) {
        errors.insert(
            "work_email".into(),
            json!("Enter a valid email address, like you@company.com."),
        );
    }
    if company.is_empty() {
        errors.insert("company".into(), json!("Enter your company name."));
    }
    if role.is_empty() {
        errors.insert("role".into(), json!("Tell us the role you are hiring for."));
    }
    if !TEAM_SIZES.contains(&team_size.as_str()) {
        errors.insert("team_size".into(), json!("Choose your team size."));
    }
    let values = json!({"name": name, "work_email": email, "company": company, "role": role, "team_size": team_size, "note": note});
    if !errors.is_empty() {
        return hire_render(
            &st,
            &headers,
            values,
            Value::Object(errors),
            None,
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    let reference = {
        let mut db = st.db.lock().unwrap();
        db.employer_leads.push(json!({"name": name, "email": email, "company": company, "role": role, "team_size": team_size, "note": note}));
        format!("KV-SCT-{:04}", db.employer_leads.len())
    };
    hire_render(
        &st,
        &headers,
        json!({}),
        json!({}),
        None,
        Some(&reference),
        StatusCode::OK,
    )
}

// ---------------------------------------------------------------------------
// /creators
// ---------------------------------------------------------------------------

fn creators_render(
    st: &AppState,
    headers: &HeaderMap,
    values: Value,
    errors: Value,
    success: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = base_ctx(st, headers, "/creators");
    c.insert(
        "title".into(),
        json!("Koluvu Creators — get paid for videos that explain the job hunt · Koluvu"),
    );
    c.insert(
        "description".into(),
        json!("Make honest videos about jobs, resumes and hiring in India. Earn ₹100 per approved video from 1,000 views, ₹1,000 at 10,000 views and ₹50,000 at 10 lakh+ views."),
    );
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert("success".into(), json!(success));
    c.insert("body_class".into(), json!("page-creators"));
    render_status(st, "creators.html", &c, status)
}

pub async fn creators_get(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    creators_render(&st, &headers, json!({}), json!({}), None, StatusCode::OK)
}

fn valid_phone(raw: &str) -> bool {
    let digits: String = raw.chars().filter(|c| c.is_ascii_digit()).collect();
    let d = if digits.len() == 12 && digits.starts_with("91") {
        &digits[2..]
    } else if digits.len() == 11 && digits.starts_with('0') {
        &digits[1..]
    } else {
        digits.as_str()
    };
    d.len() == 10
        && d.chars()
            .next()
            .map(|c| ('6'..='9').contains(&c))
            .unwrap_or(false)
}

pub async fn creators_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "email").trim().to_string();
    let phone = s(&form, "phone").trim().to_string();
    let city = s(&form, "city").trim().to_string();
    let channel = s(&form, "channel").trim().to_string();
    let style = s(&form, "style").trim().to_string();
    let styles = [
        "Short-form video",
        "Long-form video",
        "Writing and carousels",
        "Both video and writing",
    ];

    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    }
    if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !crate::auth::valid_email(&email) {
        errors.insert(
            "email".into(),
            json!("Enter a valid email address, like name@example.com."),
        );
    }
    if phone.is_empty() {
        errors.insert("phone".into(), json!("Enter your phone number."));
    } else if !valid_phone(&phone) {
        errors.insert(
            "phone".into(),
            json!("Enter a 10-digit Indian mobile number."),
        );
    }
    if city.is_empty() {
        errors.insert("city".into(), json!("Enter your city."));
    }
    if channel.is_empty() {
        errors.insert(
            "channel".into(),
            json!("Add the link to your channel or profile."),
        );
    } else if !((channel.starts_with("https://") || channel.starts_with("http://"))
        && channel
            .get(8..)
            .map(|rest| rest.contains('.'))
            .unwrap_or(false))
    {
        errors.insert(
            "channel".into(),
            json!("Use a full link, starting with https://"),
        );
    }
    if !styles.contains(&style.as_str()) {
        errors.insert("style".into(), json!("Pick the kind of content you make."));
    }
    let values = json!({"name": name, "email": email, "phone": phone, "city": city, "channel": channel, "style": style});
    if !errors.is_empty() {
        return creators_render(
            &st,
            &headers,
            values,
            Value::Object(errors),
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    let reference = {
        let mut db = st.db.lock().unwrap();
        db.creator_leads.push(json!({"name": name, "email": email, "phone": phone, "city": city, "channel": channel, "style": style}));
        format!("KV-CRT-{:04}", db.creator_leads.len())
    };
    creators_render(
        &st,
        &headers,
        json!({}),
        json!({}),
        Some(&reference),
        StatusCode::OK,
    )
}

// ---------------------------------------------------------------------------
// /about
// ---------------------------------------------------------------------------

pub async fn about(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let mut c = base_ctx(&st, &headers, "/about");
    c.insert(
        "title".into(),
        json!("About Koluvu — a fairer first look at every candidate"),
    );
    c.insert(
        "description".into(),
        json!("Koluvu is built in Bengaluru by Craftful Technologies LLP. We think a resume is too small to hold a person, so we made the Twinny: a private page that answers hiring questions for you."),
    );
    let cities = st.data.city_views();
    c.insert("cities".into(), json!(cities));
    c.insert("cities_len".into(), json!(st.data.cities.len()));
    let mut companies: Vec<String> = st.data.jobs.iter().map(|j| j.company.clone()).collect();
    companies.sort();
    companies.dedup();
    c.insert("company_count".into(), json!(companies.len()));
    c.insert("body_class".into(), json!("page-about"));
    render(&st, "about.html", &c)
}

// ---------------------------------------------------------------------------
// /contact
// ---------------------------------------------------------------------------

const TOPICS: [&str; 5] = [
    "I'm hiring",
    "I'm job hunting",
    "Creators programme",
    "Press",
    "Something else",
];

fn contact_render(
    st: &AppState,
    headers: &HeaderMap,
    values: Value,
    errors: Value,
    success: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = base_ctx(st, headers, "/contact");
    c.insert(
        "title".into(),
        json!("Contact Koluvu — we reply within one working day"),
    );
    c.insert("description".into(), json!("Questions about your Twinny, Scout for employers or the Creators programme? Write to help@koluvu.ai or use this form. We reply within one working day, Monday to Friday, IST."));
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert("success".into(), json!(success));
    c.insert("topics".into(), json!(TOPICS));
    c.insert("body_class".into(), json!("page-contact"));
    render_status(st, "contact.html", &c, status)
}

pub async fn contact_get(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    contact_render(&st, &headers, json!({}), json!({}), None, StatusCode::OK)
}

pub async fn contact_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "email").trim().to_string();
    let topic = s(&form, "topic").trim().to_string();
    let message = s(&form, "message").trim().to_string();

    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    }
    if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !crate::auth::valid_email(&email) {
        errors.insert(
            "email".into(),
            json!("Enter a valid email address, like name@example.com."),
        );
    }
    if !TOPICS.contains(&topic.as_str()) {
        errors.insert("topic".into(), json!("Choose a topic."));
    }
    if message.chars().count() < 10 {
        errors.insert(
            "message".into(),
            json!("Tell us a little more. At least 10 characters."),
        );
    } else if message.chars().count() > 3000 {
        errors.insert(
            "message".into(),
            json!("Keep your message under 3,000 characters."),
        );
    }
    let values = json!({"name": name, "email": email, "topic": topic, "message": message});
    if !errors.is_empty() {
        return contact_render(
            &st,
            &headers,
            values,
            Value::Object(errors),
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    let reference = {
        let mut db = st.db.lock().unwrap();
        db.messages
            .push(json!({"name": name, "email": email, "topic": topic, "message": message}));
        format!("KV-MSG-{:04}", db.messages.len())
    };
    contact_render(
        &st,
        &headers,
        json!({}),
        json!({}),
        Some(&reference),
        StatusCode::OK,
    )
}

// ---------------------------------------------------------------------------
// legal pages
// ---------------------------------------------------------------------------

struct LegalSection {
    h: &'static str,
    paras: &'static [&'static str],
    bullets: &'static [&'static str],
}

fn legal_doc(kind: &str, title: &str, lede: &str, sections: &[LegalSection]) -> Value {
    json!({
        "kind": kind,
        "title": title,
        "lede": lede,
        "sections": sections.iter().map(|s| json!({"h": s.h, "paras": s.paras, "bullets": s.bullets})).collect::<Vec<_>>()
    })
}

fn privacy_sections() -> Vec<LegalSection> {
    vec![
        LegalSection {
            h: "1. What this policy covers",
            paras: &["This policy explains what Koluvu collects, why we collect it and what you can do about it. Koluvu is run by Craftful Technologies LLP, Bengaluru, India. It applies to koluvu.ai and to every Koluvu feature, including your Twinny, saved jobs and the resume checker."],
            bullets: &[],
        },
        LegalSection {
            h: "2. What we collect",
            paras: &["We keep collection to what a working account needs:"],
            bullets: &[
                "Account details: your name, email address and a salted hash of your password. We never store your password itself.",
                "Twinny content: the headline, summary, skills, experience, education and links you add, plus the privacy switches you set.",
                "Resumes you save, jobs you save, pass or apply to, and the notes you add to your tracker.",
                "Messages you send through the contact, employers or creators forms.",
                "When signed in, your interview drafts, feedback, selected descriptions, tasks and follow-up dates are saved with your account. We also keep the last 20 visitor questions and replies for your published profile.",
            ],
        },
        LegalSection {
            h: "3. Your Twinny and its privacy switches",
            paras: &[
                "Your profile starts private. Publishing makes your name, shared information and approved answers visible to visitors with your link. Scout has a separate opt-in. You can use Scout while keeping your profile link private.",
                "Each privacy switch controls one topic: expected pay, notice period, willingness to relocate, links and work history. If a switch is off, Scout and other visitors see “shared on request” instead of the value, and the Twinny assistant will not answer that question.",
                "In Teach Twinny, review the exact report before sharing your name, account email and answers with a specific employer. Withdraw an introduction there or turn off Scout to remove current introductions. Copies already saved by a recipient cannot be recalled. Public questions are logged and unanswered work questions may appear in your inbox.",
            ],
            bullets: &[],
        },
        LegalSection {
            h: "4. What we do not do",
            paras: &["We do not sell your personal data. We do not run third-party advertising or analytics trackers on Koluvu. We do not share your resume or contact details with employers unless you apply, publish your Twinny or ask us to."],
            bullets: &[],
        },
        LegalSection {
            h: "5. Cookies",
            paras: &["The HttpOnly kv_session cookie keeps you signed in for up to seven days. Signing out or restarting this server ends the session. Your theme and any guest practice progress stay in this browser until you clear site data. Guest progress is separate from your account."],
            bullets: &[],
        },
        LegalSection {
            h: "6. How long we keep data",
            paras: &[
                "Account data stays until you delete your account in Dashboard → Settings. Deletion removes your profile, Twinny, saved resumes, tracker and job history from our live systems.",
                "Resume and job description text sent to the ATS checker is scored in memory and not stored.",
                "If you use voice input, this server transcribes up to 45 seconds at a time. The speech worker processes audio in memory. Dictated practice answers are saved like typed answers. The coach uses the selected job and text you submit, which can include résumé excerpts. If an operator connects an external model, it will receive that context. Avoid submitting personal details.",
            ],
            bullets: &[],
        },
        LegalSection {
            h: "7. Security",
            paras: &["Passwords are stored as salted hashes, never as plain text. Sessions use random tokens in an HttpOnly cookie. Every response carries strict security headers, and forms are checked on the server. No system is perfectly secure, so use a unique password and tell us at help@koluvu.ai if you see something wrong."],
            bullets: &[],
        },
        LegalSection {
            h: "8. Your rights under the DPDP Act, 2023",
            paras: &["As a Data Principal in India you can ask for a copy of your data, ask us to correct it, ask us to erase it, withdraw consent and nominate someone to act for you. Most of this you can do yourself in your workspace. For anything else, write to our Grievance Officer."],
            bullets: &[],
        },
        LegalSection {
            h: "9. Children",
            paras: &["Koluvu is for people aged 18 and above. We do not knowingly collect data from children. If you believe a child has created an account, write to help@koluvu.ai and we will remove it."],
            bullets: &[],
        },
        LegalSection {
            h: "10. Changes and contact",
            paras: &["When this policy changes we update the date shown at the top of this page. For significant changes we also tell you by email or in your workspace."],
            bullets: &[
                "Grievance Officer, Craftful Technologies LLP, Bengaluru, Karnataka, India",
                "Email: help@koluvu.ai",
            ],
        },
    ]
}

fn terms_sections() -> Vec<LegalSection> {
    vec![
        LegalSection {
            h: "1. Who we are",
            paras: &["Koluvu is a product of Craftful Technologies LLP, Bengaluru, India. By creating an account or using koluvu.ai you agree to these terms. If you do not agree, please do not use the service."],
            bullets: &[],
        },
        LegalSection {
            h: "2. Your account",
            paras: &["You must give accurate details, keep your password safe and tell us at help@koluvu.ai if someone else gets into your account. One account per person. You are responsible for what happens under your login."],
            bullets: &[],
        },
        LegalSection {
            h: "3. For job seekers",
            paras: &[
                "Making a Twinny, matching with roles, saving jobs and tracking applications is free.",
                "Koluvu is not the employer. We show roles from company career pages and other sources, and we do not control hiring decisions. We do not promise an interview, an offer or that a listing is accurate. Always check the role on the employer's own site before you apply.",
            ],
            bullets: &[],
        },
        LegalSection {
            h: "4. Your content",
            paras: &[
                "You own what you put in your Twinny, resumes and notes. You give Koluvu a licence to host and show what you choose to share, only to run the service for you.",
                "Your privacy switches decide what employers and visitors can see. Keep your information true. Do not add another person's private details without their permission.",
            ],
            bullets: &[],
        },
        LegalSection {
            h: "5. Scout for employers",
            paras: &[
                "Scout costs ₹20,000 per month plus applicable taxes. It includes 20 introductions and a top-5 shortlist for up to 4 roles each month.",
                "Shortlists are built from what candidates share. Candidates can hide their Twinny or opt out at any time. We charge no fee when you hire.",
                "Scout is a shortlist and screening tool. You run your own interviews and checks, and you remain responsible for your hiring decisions.",
            ],
            bullets: &[],
        },
        LegalSection {
            h: "6. Koluvu Pro",
            paras: &["Koluvu Pro costs ₹499 per month plus GST. You can cancel at any time from Settings. Cancelling stops the next payment; the current month is not refunded."],
            bullets: &[],
        },
        LegalSection {
            h: "7. Creators programme",
            paras: &["Approved videos earn a payout based on their public view count at the monthly review:"],
            bullets: &[
                "₹100 per approved video once it passes 1,000 views.",
                "₹1,000 once an approved video passes 10,000 views.",
                "₹50,000 once an approved video passes 10 lakh views.",
                "Only videos submitted to the programme count. Views must be genuine; bought or bot views do not count.",
                "Payouts go to an Indian bank account after PAN verification, with taxes applied as required by law.",
                "We may change or close the programme with 30 days' notice. Videos already approved keep the rates that applied when they were approved.",
            ],
        },
        LegalSection {
            h: "8. Acceptable use",
            paras: &["You agree not to:"],
            bullets: &[
                "Create fake profiles or pretend to be someone else.",
                "Scrape the site, resell listings or copy other people's Twinnies.",
                "Post content that is unlawful, hateful, misleading or someone else's private data.",
                "Spam employers, candidates or our team.",
                "Probe, overload or break the service.",
            ],
        },
        LegalSection {
            h: "9. Ending your account",
            paras: &["You can delete your account at any time in Settings. We may suspend or close accounts that break these terms, with notice where we can give it."],
            bullets: &[],
        },
        LegalSection {
            h: "10. Disclaimers and liability",
            paras: &["The service is provided as it is. To the extent the law allows, Koluvu is not liable for indirect losses, lost jobs, lost data or missed opportunities. Our total liability for any claim is limited to the fees you paid us in the three months before the claim."],
            bullets: &[],
        },
        LegalSection {
            h: "11. Governing law",
            paras: &["These terms are governed by the laws of India. Courts in Bengaluru, Karnataka have exclusive jurisdiction over any dispute."],
            bullets: &[],
        },
        LegalSection {
            h: "12. Contact",
            paras: &["Questions about these terms: help@koluvu.ai, Craftful Technologies LLP, Bengaluru, Karnataka, India."],
            bullets: &[],
        },
    ]
}

fn legal_page(st: &AppState, headers: &HeaderMap, kind: &str) -> Response {
    let (path, title, desc, doc) = if kind == "privacy" {
        (
            "/privacy",
            "Privacy Policy · Koluvu",
            "How Koluvu collects, uses and protects your data, what your Twinny privacy switches control, and your rights under the DPDP Act, 2023.",
            legal_doc("Privacy Policy", "Privacy Policy", "Your Twinny is meant to speak for you. This policy explains what Koluvu knows, what it shares and what it never touches.", &privacy_sections()),
        )
    } else {
        (
            "/terms",
            "Terms of Service · Koluvu",
            "The rules for using Koluvu: accounts, Twinny content, Scout for employers, Koluvu Pro, the Creators programme and acceptable use.",
            legal_doc("Terms of Service", "Terms of Service", "Plain rules for using Koluvu, written to be read once. They cover your account, your Twinny, Scout for employers, Pro and the Creators programme.", &terms_sections()),
        )
    };
    let mut c = base_ctx(st, headers, path);
    c.insert("title".into(), json!(title));
    c.insert("description".into(), json!(desc));
    c.insert("doc".into(), doc);
    c.insert("body_class".into(), json!("page-legal"));
    render(st, "legal.html", &c)
}

pub async fn privacy(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    legal_page(&st, &headers, "privacy")
}
pub async fn terms(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    legal_page(&st, &headers, "terms")
}

// ---------------------------------------------------------------------------
// public Twinny page + assistant
// ---------------------------------------------------------------------------

pub async fn twinny_public(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(slug): Path<String>,
) -> Response {
    let user = {
        let db = st.db.lock().unwrap();
        db.user_by_slug(&slug).cloned()
    };
    let Some(u) = user else {
        return not_found(&st, &headers, "We could not find that Twinny.", "The link may be wrong, or the owner changed their Twinny handle. Make your own Twinny in about two minutes.");
    };
    let viewer = current_user(&st, &headers);
    let is_owner = viewer.as_ref().map(|v| v.id == u.id).unwrap_or(false);
    if !u.tw.published && !is_owner {
        return not_found(
            &st,
            &headers,
            "This Twinny is private.",
            "Only its owner can open it right now. Publish yours, or make a Twinny of your own.",
        );
    }
    let u = crate::identity::visible(&u);
    let p = &u.tw;
    let city_name = if p.city.is_empty() {
        String::new()
    } else {
        crate::data::slug_city_name(&p.city)
    };
    let profile = json!({
        "name": u.name,
        "first": u.first_name(),
        "initials": u.initials(),
        "headline": p.headline,
        "city": city_name,
        "summary": p.summary,
        "skills": p.skills,
        "experience": if p.share_experience { json!(p.experience) } else { json!([]) },
        "share_experience": p.share_experience,
        "education": p.education,
        "target_role": p.target_role,
        "work_mode": p.work_mode,
        "open_to_relocation": if p.share_relocation { Some(p.open_to_relocation) } else { None },
        "expected_pay": if p.share_pay { Some(p.expected_pay.clone()) } else { None },
        "notice_period": if p.share_notice { Some(p.notice_period.clone()) } else { None },
        "links": if p.share_links {
            json!({"linkedin": p.linkedin, "github": p.github, "portfolio": p.portfolio})
        } else {
            json!({"linkedin": "", "github": "", "portfolio": ""})
        },
        "share_links": p.share_links,
        "published": p.published,
        "greeting": p.greeting,
        "highlights": if p.share_experience {json!(p.highlights)} else {json!([])},
        "stories": p.stories.iter().filter(|s| p.share_experience && s.done).map(|s| json!({"title": s.title, "situation": s.situation, "result": s.result, "tradeoff": s.tradeoff})).collect::<Vec<_>>(),
        "slug": u.slug,
        "is_owner": is_owner,
    });
    let mut c = base_ctx(&st, &headers, &format!("/twinny/{}", u.slug));
    c.insert(
        "title".into(),
        json!(format!("{} — Twinny · Koluvu", u.name)),
    );
    c.insert(
        "description".into(),
        json!(format!("{}'s Twinny: a private page that answers hiring questions in their own words. Ask about skills, experience, notice period and more.", u.name)),
    );
    c.insert("robots".into(), json!("noindex,follow"));
    c.insert("profile".into(), profile);
    c.insert("twinny_slug".into(), json!(u.slug));
    c.insert("body_class".into(), json!("page-twinny"));
    render(&st, "twinny.html", &c)
}

// ---------------------------------------------------------------------------
// sitemap, robots, manifest, favicon, health
// ---------------------------------------------------------------------------

pub async fn sitemap(State(st): State<Arc<AppState>>) -> Response {
    let mut urls: Vec<(String, &str, &str)> = vec![
        ("/".into(), "weekly", "1.0"),
        ("/jobs".into(), "daily", "0.9"),
        ("/live".into(), "daily", "0.9"),
        ("/twinny".into(), "weekly", "0.9"),
        ("/hire".into(), "monthly", "0.7"),
        ("/creators".into(), "monthly", "0.6"),
        ("/about".into(), "monthly", "0.5"),
        ("/contact".into(), "monthly", "0.4"),
        ("/ats-resume-checker".into(), "monthly", "0.8"),
        ("/jobs-matching-my-resume".into(), "monthly", "0.8"),
        ("/resume-job-description-matcher".into(), "monthly", "0.8"),
        ("/signup".into(), "monthly", "0.5"),
        ("/privacy".into(), "yearly", "0.3"),
        ("/terms".into(), "yearly", "0.3"),
    ];
    for c in &st.data.cities {
        urls.push((format!("/jobs/jobs-in-{}", c.slug), "daily", "0.9"));
        for (t_slug, _, _) in TRACKS {
            urls.push((format!("/jobs/jobs-in-{}/{}", c.slug, t_slug), "daily", "0.8"));
        }
    }
    for (t_slug, _, _) in TRACKS {
        urls.push((format!("/jobs/role/{}", t_slug), "daily", "0.8"));
    }
    for j in &st.data.jobs {
        urls.push((st.data.job_href(j), "weekly", "0.8"));
    }
    let mut xml = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
    for (path, freq, prio) in urls {
        xml.push_str(&format!(
            "  <url><loc>{}{}</loc><lastmod>2026-12-28</lastmod><changefreq>{}</changefreq><priority>{}</priority></url>\n",
            site_origin(), path, freq, prio
        ));
    }
    xml.push_str("</urlset>\n");
    (
        [(header::CONTENT_TYPE, "application/xml; charset=utf-8")],
        xml,
    )
        .into_response()
}

pub async fn robots() -> Response {
    let body = format!("User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /api/\nDisallow: /twinny/\nDisallow: /reset-password\nDisallow: /forgot-password\n\nSitemap: {}/sitemap.xml\n",site_origin());
    ([(header::CONTENT_TYPE, "text/plain; charset=utf-8")], body).into_response()
}

pub async fn manifest() -> Response {
    (
        [(header::CONTENT_TYPE, "application/manifest+json")],
        include_str!("../assets/manifest.webmanifest"),
    )
        .into_response()
}

pub async fn favicon() -> Response {
    (
        [
            (header::CONTENT_TYPE, "image/svg+xml"),
            (header::CACHE_CONTROL, "public, max-age=86400"),
        ],
        include_bytes!("../assets/favicon.svg").as_slice().to_vec(),
    )
        .into_response()
}

pub async fn health() -> Response {
    ([(header::CONTENT_TYPE, "text/plain")], "ok").into_response()
}

// ---------------------------------------------------------------------------
// /students  (student marketplace: sell projects, portfolios, contracts)
// ---------------------------------------------------------------------------

const STUDENT_OFFERINGS: [&str; 6] = [
    "B.Tech project",
    "Portfolio website",
    "Resume + cover letter",
    "Assignment help",
    "Mini project",
    "Full-stack app",
];

fn students_render(
    st: &AppState,
    headers: &HeaderMap,
    values: Value,
    errors: Value,
    success: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = base_ctx(st, headers, "/students");
    c.insert(
        "title".into(),
        json!("Koluvu Students — earn by selling projects and building portfolios · Koluvu"),
    );
    c.insert(
        "description".into(),
        json!("Students earn by selling B.Tech projects, building portfolios for juniors and taking small contracts. List your work, set your price, get paid."),
    );
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert("success".into(), json!(success));
    c.insert("offerings".into(), json!(STUDENT_OFFERINGS));
    c.insert("body_class".into(), json!("page-students"));
    render_status(st, "students.html", &c, status)
}

pub async fn students_get(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    students_render(&st, &headers, json!({}), json!({}), None, StatusCode::OK)
}

pub async fn students_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "email").trim().to_string();
    let college = s(&form, "college").trim().to_string();
    let offering = s(&form, "offering");
    let title = s(&form, "title").trim().to_string();
    let price = s(&form, "price").trim().to_string();
    let link = s(&form, "link").trim().to_string();
    let note = s(&form, "note")
        .trim()
        .chars()
        .take(1000)
        .collect::<String>();

    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    }
    if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !crate::auth::valid_email(&email) {
        errors.insert("email".into(), json!("Enter a valid email address."));
    }
    if college.is_empty() {
        errors.insert("college".into(), json!("Enter your college or city."));
    }
    if !STUDENT_OFFERINGS.contains(&offering.as_str()) {
        errors.insert("offering".into(), json!("Pick what you offer."));
    }
    if title.is_empty() {
        errors.insert("title".into(), json!("Describe what you are selling."));
    }
    if price.is_empty() {
        errors.insert(
            "price".into(),
            json!("Set a price, even if it is “negotiable”."),
        );
    }
    if !link.is_empty()
        && !((link.starts_with("https://") || link.starts_with("http://"))
            && link.get(8..).map(|r| r.contains('.')).unwrap_or(false))
    {
        errors.insert(
            "link".into(),
            json!("Use a full link starting with https://, or leave it empty."),
        );
    }
    let values = json!({"name": name, "email": email, "college": college, "offering": offering, "title": title, "price": price, "link": link, "note": note});
    if !errors.is_empty() {
        return students_render(
            &st,
            &headers,
            values,
            Value::Object(errors),
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    let reference = {
        let mut db = st.db.lock().unwrap();
        db.student_leads.push(json!({"name": name, "email": email, "college": college, "offering": offering, "title": title, "price": price, "link": link, "note": note}));
        format!("KV-STU-{:04}", db.student_leads.len())
    };
    students_render(
        &st,
        &headers,
        json!({}),
        json!({}),
        Some(&reference),
        StatusCode::OK,
    )
}
