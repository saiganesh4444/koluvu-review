use crate::data::*;
use argon2::{password_hash::SaltString, Argon2, PasswordHash, PasswordHasher, PasswordVerifier};
use rand::distributions::Alphanumeric;
use rand::Rng;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::HashMap;

pub fn hash_password(salt: &str, pw: &str) -> String {
    Argon2::default()
        .hash_password(
            pw.as_bytes(),
            &SaltString::from_b64(salt).expect("generated salt"),
        )
        .expect("hash password")
        .to_string()
}
pub fn verify_password(hash: &str, pw: &str) -> bool {
    PasswordHash::new(hash)
        .is_ok_and(|h| Argon2::default().verify_password(pw.as_bytes(), &h).is_ok())
}
pub fn new_salt() -> String {
    SaltString::generate(&mut rand::rngs::OsRng).to_string()
}
pub fn now() -> i64 {
    time::OffsetDateTime::now_utc().unix_timestamp()
}
pub fn new_token() -> String {
    let mut rng = rand::thread_rng();
    (0..40)
        .map(|_| rng.sample(Alphanumeric) as char)
        .collect::<String>()
        .to_ascii_lowercase()
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct TrackerItem {
    pub id: u64,
    pub job_id: Option<u32>,
    pub title: String,
    pub company: String,
    pub city: String,
    pub link: String,
    pub stage: String,
    pub note: String,
    pub added: String,
}

pub const STAGES: [(&str, &str); 5] = [
    ("saved", "Saved"),
    ("applied", "Applied"),
    ("interviewing", "Interviewing"),
    ("offer", "Offer"),
    ("archived", "Archived"),
];

pub fn stage_label(stage: &str) -> &'static str {
    STAGES
        .iter()
        .find(|(k, _)| *k == stage)
        .map(|(_, l)| *l)
        .unwrap_or("Saved")
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct SavedResume {
    pub id: u64,
    pub name: String,
    pub chars: usize,
    pub text: String,
    pub added: String,
    pub kind: String, // "resume" or "cover"
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct EmailPrefs {
    pub job_digest: bool,
    pub reminders: bool,
    pub employer_offers: bool,
    pub recruiter_messages: bool,
    pub interview_invites: bool,
    pub product_updates: bool,
}

impl Default for EmailPrefs {
    fn default() -> Self {
        EmailPrefs {
            job_digest: true,
            reminders: true,
            employer_offers: false,
            recruiter_messages: true,
            interview_invites: true,
            product_updates: false,
        }
    }
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct AutoApply {
    pub enabled: bool,
    pub min_score: u8,
    pub daily_cap: u8,
}

#[derive(Clone, Debug, Deserialize, Serialize, Default)]
pub struct CareerProfile {
    pub phone: String,
    pub city: String,
    pub address: String,
    pub education: String,
    pub experience_years: String,
    pub current_company: String,
    pub current_role: String,
    pub skills: String,
    pub linkedin: String,
    pub github: String,
    pub portfolio: String,
    pub resume_headline: String,
    pub notice_period: String,
    pub expected_ctc: String,
    pub work_auth: String,
    pub willing_relocate: bool,
}

impl Default for AutoApply {
    fn default() -> Self {
        AutoApply {
            enabled: false,
            min_score: 80,
            daily_cap: 3,
        }
    }
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Conversation {
    pub id: u64,
    pub question: String,
    pub answer: String,
    pub when: String,
}

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub salt: String,
    pub hash: String,
    pub slug: String,
    pub tw: TwinnyProfile,
    pub resume: String,
    pub resumes: Vec<SavedResume>,
    pub tracker: Vec<TrackerItem>,
    pub job_state: HashMap<u32, JobFlags>,
    pub prefs: EmailPrefs,
    pub plan: String,
    pub auto: AutoApply,
    pub career: CareerProfile,
    pub conversations: Vec<Conversation>,
    pub created: String,
    pub next_id: u64,
    #[serde(default)]
    pub progress: HashMap<String, Value>,
    #[serde(default)]
    pub twin: crate::twin::Memory,
    #[serde(default)]
    pub extra: crate::activity::Extra,
}

impl User {
    pub fn first_name(&self) -> String {
        self.name
            .split_whitespace()
            .next()
            .unwrap_or("there")
            .to_string()
    }

    pub fn initials(&self) -> String {
        self.name
            .split_whitespace()
            .filter_map(|w| w.chars().next())
            .take(2)
            .collect::<String>()
            .to_ascii_uppercase()
    }

    pub fn flags(&self) -> HashMap<u32, JobFlags> {
        self.job_state.clone()
    }
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Db {
    #[serde(default)]
    pub demo: Option<bool>,
    pub users: HashMap<u64, User>,
    pub emails: HashMap<String, u64>,
    #[cfg_attr(not(target_family = "wasm"), serde(skip))]
    pub sessions: HashMap<String, (u64, i64)>,
    pub next_user_id: u64,
    pub employer_leads: Vec<Value>,
    pub creator_leads: Vec<Value>,
    pub student_leads: Vec<Value>,
    pub messages: Vec<Value>,
    #[serde(default)]
    pub briefs: Vec<crate::scout::Brief>,
    #[serde(default)]
    pub demo_employer_seeded: bool,
}

impl Db {
    pub fn seed() -> Db {
        let mut db = Db {
            demo: Some(std::env::var("KOLUVU_DEMO").as_deref() == Ok("1")),
            users: HashMap::new(),
            emails: HashMap::new(),
            sessions: HashMap::new(),

            next_user_id: 1,
            employer_leads: Vec::new(),
            creator_leads: Vec::new(),
            student_leads: Vec::new(),
            messages: Vec::new(),
            briefs: Vec::new(),
            demo_employer_seeded: false,
        };

        if std::env::var("KOLUVU_DEMO").as_deref() != Ok("1") {
            return db;
        }
        let salt = new_salt();
        let hash = hash_password(&salt, "koluvu-demo");
        let tw = TwinnyProfile {
            headline: "Frontend Engineer · React, TypeScript, accessibility".into(),
            city: "hyderabad".into(),
            target_role: "Frontend Engineer".into(),
            summary: "I build fast, accessible web products for health and fintech teams. Two years in, I have shipped a booking flow used by 40,000 patients and cut load times on low-end Android phones. I like design systems, honest error messages and tests that run in CI.".into(),
            skills: vec![
                "React".into(), "TypeScript".into(), "Next.js".into(), "CSS".into(), "Accessibility".into(),
                "Playwright".into(), "Figma".into(), "Design Systems".into(), "Vite".into(),
            ],
            experience: vec![
                ExpEntry {
                    role: "Frontend Engineer".into(),
                    company: "Nilgiri Health".into(),
                    period: "Mar 2024 – Present".into(),
                    detail: "Rebuilt the appointment booking flow in React and TypeScript; completed bookings rose 18%. Raised Lighthouse accessibility scores from 72 to 98 on 14 screens.".into(),
                },
                ExpEntry {
                    role: "Web Engineering Intern".into(),
                    company: "Trellis Design Studio".into(),
                    period: "Jun 2023 – Feb 2024".into(),
                    detail: "Built 22 responsive marketing pages in Next.js and documented the shared component library.".into(),
                },
            ],
            education: "B.E. Computer Science, Osmania University, 2023".into(),
            linkedin: "https://www.linkedin.com/in/ananyarao-demo".into(),
            github: "https://github.com/ananyarao-demo".into(),
            portfolio: "".into(),
            exp_band: "junior".into(),
            expected_pay: "₹12–16 LPA".into(),
            notice_period: "30 days".into(),
            work_mode: "hybrid".into(),
            open_to_relocation: true,
            share_pay: true,
            share_notice: true,
            share_relocation: true,
            share_links: true,
            share_experience: true,
            published: true,
            greeting: "Hi, I am Ananya's Twinny. Ask me about her skills, projects or notice period.".into(),
            highlights: vec![
                "Cut booking drop-off by 18% on the Nilgiri Health patient app".into(),
                "Raised accessibility scores from 72 to 98 across 14 screens".into(),
                "Google UX Design Certificate, 2024".into(),
            ],
            stories: vec![Story {
                id: 1,
                title: "Booking flow rebuild".into(),
                situation: "Patients on low-end Android phones dropped out at the time-slot step.".into(),
                result: "Completed bookings rose 18% after a three-step flow and clearer errors.".into(),
                tradeoff: "Dropped a custom calendar animation to keep the first load under one second.".into(),
                done: true,
            }],
            notes: vec![Note { id: 1, title: "Portfolio walkthrough".into(), body: "Three case studies with before and after numbers.".into() }],
            klinks: vec![],
            work_auth: "authorized".into(),
            sponsorship: false,
            gender: "".into(),
            veteran: "".into(),
            disability: "".into(),
        };
        let resume = sample_resume().to_string();
        let mut job_state = HashMap::new();
        job_state.insert(
            303u32,
            JobFlags {
                saved: false,
                passed: false,
                applied: true,
            },
        );
        job_state.insert(
            202u32,
            JobFlags {
                saved: true,
                passed: false,
                applied: false,
            },
        );
        let user = User {
            id: 1,
            name: "Ananya Rao".into(),
            email: "demo@koluvu.ai".into(),
            salt,
            hash,
            slug: "ananya-rao".into(),
            tw,
            resume: resume.clone(),
            resumes: vec![SavedResume {
                id: 1,
                name: "Frontend Engineer — master".into(),
                chars: resume.chars().count(),
                text: resume,
                added: "26 Dec 2026".into(),
                kind: "resume".into(),
            }],
            tracker: vec![
                TrackerItem {
                    id: 1,
                    job_id: Some(303),
                    title: "Frontend Developer".into(),
                    company: "Chola Mobility".into(),
                    city: "Pune".into(),
                    link: "/jobs/view/frontend-developer-chola-mobility-303".into(),
                    stage: "applied".into(),
                    note: "Applied through Koluvu. Recruiter viewed my Twinny.".into(),
                    added: "20 Dec 2026".into(),
                },
                TrackerItem {
                    id: 2,
                    job_id: None,
                    title: "Product Designer".into(),
                    company: "Trellis Design Studio".into(),
                    city: "Bengaluru".into(),
                    link: "https://example.com/careers/product-designer".into(),
                    stage: "interviewing".into(),
                    note: "Portfolio review on Monday, 11 am.".into(),
                    added: "18 Dec 2026".into(),
                },
            ],
            job_state,
            prefs: EmailPrefs {
                job_digest: true,
                reminders: true,
                employer_offers: true,
                recruiter_messages: true,
                interview_invites: true,
                product_updates: false,
            },
            plan: "free".into(),
            auto: AutoApply::default(),
            career: CareerProfile::default(),
            conversations: vec![
                Conversation {
                    id: 1,
                    question: "What is her notice period?".into(),
                    answer: "Ananya's notice period is 30 days.".into(),
                    when: "24 Dec 2026".into(),
                },
                Conversation {
                    id: 2,
                    question: "What are her skills?".into(),
                    answer: "Ananya lists React, TypeScript, Next.js, CSS, Accessibility and more."
                        .into(),
                    when: "22 Dec 2026".into(),
                },
            ],
            created: "18 Dec 2026".into(),
            twin: Default::default(),
            extra: Default::default(),
            progress: HashMap::new(),
            next_id: 4,
        };
        db.emails.insert(user.email.clone(), user.id);
        db.users.insert(user.id, user);
        db.next_user_id = 2;
        db
    }

    pub fn user_by_email(&self, email: &str) -> Option<&User> {
        self.emails
            .get(&email.to_ascii_lowercase())
            .and_then(|id| self.users.get(id))
    }

    pub fn user_by_slug(&self, slug: &str) -> Option<&User> {
        self.users.values().find(|u| u.slug == slug)
    }

    pub fn create_user(&mut self, name: &str, email: &str, password: &str) -> u64 {
        let id = self.next_user_id;
        self.next_user_id += 1;
        let salt = new_salt();
        let hash = hash_password(&salt, password);
        let base = slugify(name);
        let mut slug = if base.is_empty() {
            format!("member-{}", id)
        } else {
            base.clone()
        };
        while self.users.values().any(|u| u.slug == slug)
            || matches!(slug.as_str(), "demo" | "ananya")
        {
            slug = format!("{}-{}", slug, id);
        }
        let user = User {
            id,
            name: name.to_string(),
            email: email.to_ascii_lowercase(),
            salt,
            hash,
            slug,
            tw: TwinnyProfile::default(),
            resume: String::new(),
            resumes: Vec::new(),
            tracker: Vec::new(),
            job_state: HashMap::new(),
            prefs: EmailPrefs::default(),
            plan: "free".into(),
            auto: AutoApply::default(),
            career: CareerProfile::default(),
            conversations: Vec::new(),
            created: "27 Dec 2026".into(),
            twin: Default::default(),
            extra: Default::default(),
            progress: HashMap::new(),
            next_id: 1,
        };
        self.emails.insert(user.email.clone(), id);
        self.users.insert(id, user);
        id
    }

    pub fn create_session(&mut self, uid: u64) -> String {
        let token = new_token();
        self.sessions.retain(|_, (_, expiry)| *expiry > now());
        self.sessions.insert(token.clone(), (uid, now() + 604800));
        token
    }

    pub fn drop_user_sessions(&mut self, uid: u64) {
        self.sessions.retain(|_, (id, _)| *id != uid);
    }

    pub fn ensure_tracker_item(
        &mut self,
        uid: u64,
        job: &Job,
        data: &JobsData,
        stage: &str,
    ) -> bool {
        let Some(u) = self.users.get_mut(&uid) else {
            return false;
        };
        if let Some(item) = u.tracker.iter_mut().find(|t| t.job_id == Some(job.id)) {
            item.stage = stage.to_string();
            return false;
        }
        let id = u.next_id;
        u.next_id += 1;
        u.tracker.push(TrackerItem {
            id,
            job_id: Some(job.id),
            title: job.title.clone(),
            company: job.company.clone(),
            city: data.city_name(&job.city),
            link: data.job_href(job),
            stage: stage.to_string(),
            note: String::new(),
            added: "27 Dec 2026".into(),
        });
        true
    }
}
