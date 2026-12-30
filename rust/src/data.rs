use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

pub const PAGE_SIZE: usize = 5;

#[derive(Clone, Debug, Deserialize)]
pub struct Job {
    pub id: u32,
    pub title: String,
    pub company: String,
    pub city: String,
    pub mode: String,
    pub exp: String,
    pub min_lpa: f64,
    pub max_lpa: f64,
    pub posted_days: u32,
    pub skills: Vec<String>,
    pub summary: String,
    pub responsibilities: Vec<String>,
    pub nice_to_have: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct City {
    pub slug: String,
    pub name: String,
    pub state: String,
    pub tagline: String,
    pub blurb: String,
    pub image: String,
    #[serde(skip)]
    pub aliases: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct CityView {
    pub slug: String,
    pub name: String,
    pub state: String,
    pub tagline: String,
    pub blurb: String,
    pub image: String,
    pub count: usize,
}

fn cities() -> Vec<City> {
    let raw = [
        ("bengaluru", "Bengaluru", "Karnataka", "Where product teams ship fast and the filter coffee is strong.", "India's product and AI heartland: SaaS majors, deep-tech startups and a pile of roles for people who like to ship.", &["bengaluru", "bangalore", "blr"][..]),
        ("hyderabad", "Hyderabad", "Telangana", "Cloud, pharma and biryani, often in the same week.", "Home to HITEC City's cloud and life-science campuses, plus a fast-growing club of product startups.", &["hyderabad", "hyd", "secunderabad"][..]),
        ("pune", "Pune", "Maharashtra", "Engineering depth, Sahyadri weekends and a shorter commute.", "Automotive, embedded systems and data teams that sit close to both the factory floor and the product team.", &["pune", "poona"][..]),
        ("mumbai", "Mumbai", "Maharashtra", "Finance, media and the country's most stubborn local trains.", "BFSI, media and consumer brands: roles where commercial sense matters as much as clean code.", &["mumbai", "bombay", "navi-mumbai"][..]),
        ("delhi-ncr", "Delhi NCR", "Delhi · Haryana · UP", "Policy, commerce and aerospace, spread across three states.", "Delhi, Gurugram and Noida form one large hiring market, from aerospace to quick commerce.", &["delhi-ncr", "delhi", "ncr", "gurugram", "gurgaon", "noida", "new-delhi"][..]),
        ("chennai", "Chennai", "Tamil Nadu", "Manufacturing muscle, a beach road and very good filter coffee.", "EV and auto engineering, IT services and global capability centres, with a lower cost of living.", &["chennai", "madras"][..]),
    ];
    raw.iter()
        .map(|(slug, name, state, tagline, blurb, aliases)| City {
            slug: slug.to_string(),
            name: name.to_string(),
            state: state.to_string(),
            tagline: tagline.to_string(),
            blurb: blurb.to_string(),
            image: format!("/assets/img/city-{slug}.webp"),
            aliases: aliases.iter().map(|s| s.to_string()).collect(),
        })
        .collect()
}

pub fn slug_city_name(slug: &str) -> String {
    match slug {
        "bengaluru" => "Bengaluru",
        "hyderabad" => "Hyderabad",
        "pune" => "Pune",
        "mumbai" => "Mumbai",
        "delhi-ncr" => "Delhi NCR",
        "chennai" => "Chennai",
        other => other,
    }
    .to_string()
}

pub fn mode_label(mode: &str) -> &'static str {
    match mode {
        "onsite" => "On-site",
        "hybrid" => "Hybrid",
        "remote" => "Remote",
        _ => "Flexible",
    }
}

pub fn exp_long(exp: &str) -> &'static str {
    match exp {
        "fresher" => "Fresher · 0–1 yrs",
        "junior" => "Junior · 1–3 yrs",
        "mid" => "Mid · 3–6 yrs",
        "senior" => "Senior · 6+ yrs",
        _ => "Any experience",
    }
}

pub fn exp_short(exp: &str) -> &'static str {
    match exp {
        "fresher" => "0–1 yrs",
        "junior" => "1–3 yrs",
        "mid" => "3–6 yrs",
        "senior" => "6+ yrs",
        _ => "Any",
    }
}

pub fn exp_rank(exp: &str) -> i32 {
    match exp {
        "fresher" => 0,
        "junior" => 1,
        "mid" => 2,
        "senior" => 3,
        _ => 1,
    }
}

pub fn fmt_lpa(v: f64) -> String {
    if (v - v.round()).abs() < 0.05 {
        format!("{}", v.round() as i64)
    } else {
        let s = format!("{:.1}", v);
        s.trim_end_matches('0').trim_end_matches('.').to_string()
    }
}

pub fn salary_label(job: &Job) -> String {
    if (job.min_lpa - job.max_lpa).abs() < 0.01 {
        format!("₹{} LPA", fmt_lpa(job.min_lpa))
    } else {
        format!("₹{}–{} LPA", fmt_lpa(job.min_lpa), fmt_lpa(job.max_lpa))
    }
}

pub fn posted_label(days: u32) -> String {
    match days {
        0 => "Today".to_string(),
        1 => "1 day ago".to_string(),
        n => format!("{} days ago", n),
    }
}

pub fn slugify(s: &str) -> String {
    let mut out = String::new();
    let mut last_dash = false;
    for ch in s.chars() {
        if ch.is_ascii_alphanumeric() {
            out.push(ch.to_ascii_lowercase());
            last_dash = false;
        } else if !last_dash && !out.is_empty() {
            out.push('-');
            last_dash = true;
        }
    }
    while out.ends_with('-') {
        out.pop();
    }
    out
}

pub fn urlencode(s: &str) -> String {
    let mut out = String::new();
    for b in s.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char)
            }
            b' ' => out.push_str("%20"),
            _ => out.push_str(&format!("%{:02X}", b)),
        }
    }
    out
}

#[derive(Clone, Debug, Serialize)]
pub struct MatchReason {
    pub ok: bool,
    pub text: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct JobView {
    pub id: u32,
    pub title: String,
    pub company: String,
    pub initials: String,
    pub city_slug: String,
    pub city_name: String,
    pub mode: String,
    pub mode_label: String,
    pub exp: String,
    pub exp_label: String,
    pub exp_long: String,
    pub salary_label: String,
    pub posted_days: u32,
    pub posted_label: String,
    pub skills: Vec<String>,
    pub summary: String,
    pub responsibilities: Vec<String>,
    pub nice_to_have: Vec<String>,
    pub href: String,
    pub saved: bool,
    pub passed: bool,
    pub applied: bool,
    pub match_score: Option<u8>,
    pub match_label: Option<String>,
    pub match_reasons: Option<Vec<MatchReason>>,
}

#[derive(Clone, Debug, Serialize)]
pub struct FacetOption {
    pub label: String,
    pub href: String,
    pub count: usize,
    pub active: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct FacetGroup {
    pub label: String,
    pub options: Vec<FacetOption>,
}

#[derive(Clone, Debug, Serialize)]
pub struct PageLink {
    pub n: u32,
    pub href: String,
    pub active: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct HiddenInput {
    pub name: String,
    pub value: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct Listing {
    pub jobs: Vec<JobView>,
    pub form_action: String,
    pub hidden: Vec<HiddenInput>,
    pub total_all: usize,
    pub total: usize,
    pub page: u32,
    pub pages: u32,
    pub from: usize,
    pub to: usize,
    pub q: String,
    pub facets: Vec<FacetGroup>,
    pub sort_options: Vec<FacetOption>,
    pub pages_links: Vec<PageLink>,
    pub prev_href: Option<String>,
    pub next_href: Option<String>,
    pub has_filters: bool,
    pub reset_href: String,
    pub page_size: usize,
}

pub const TRACKS: &[(&str, &str, &[&str])] = &[
    ("backend-engineering", "Backend Engineering", &["backend", "api", "go", "rust", "java", "distributed", "microservices", "node", "postgres", "kafka"]),
    ("frontend-ui", "Frontend & React", &["frontend", "react", "typescript", "javascript", "ui", "css", "accessibility", "next.js"]),
    ("data-analytics", "Data & Analytics", &["data", "analytics", "sql", "bi", "etl", "warehouse", "spark", "pandas"]),
    ("ai-ml", "AI & Machine Learning", &["ai", "ml", "machine learning", "llm", "pytorch", "nlp", "model", "genai"]),
    ("devops-cloud", "DevOps & Cloud", &["devops", "cloud", "aws", "gcp", "kubernetes", "docker", "terraform", "ci/cd"]),
    ("security-sre", "Security & SRE", &["security", "sre", "reliability", "incident", "linux", "monitoring", "compliance"]),
    ("mobile-engineering", "Mobile Engineering", &["mobile", "android", "ios", "react native", "kotlin", "swift", "flutter"]),
    ("qa-testing", "QA & Testing", &["qa", "testing", "automation", "playwright", "selenium", "quality"]),
    ("product-management", "Product Management", &["product manager", "product", "roadmap", "stakeholder", "discovery"]),
    ("design-ux", "Design & UX", &["designer", "ux", "ui", "figma", "design system", "research"]),
    ("systems-embedded", "Embedded & Systems", &["embedded", "firmware", "c++", "linux", "hardware", "kernel"]),
    ("leadership", "Technical Leadership", &["lead", "principal", "staff", "architect", "manager", "director"]),
];

pub fn track_name(slug: &str) -> Option<&'static str> {
    TRACKS.iter().find(|(s, _, _)| *s == slug).map(|(_, n, _)| *n)
}

#[derive(Clone, Debug)]
pub struct Filters {
    pub q: String,
    pub city: String,
    pub track: String,
    pub mode: String,
    pub exp: String,
    pub company: String,
    pub sort: String,
    pub posted: String,
    pub salary: String,
    pub page_raw: String,
}

impl Default for Filters {
    fn default() -> Self {
        Filters {
            q: String::new(),
            city: String::new(),
            track: String::new(),
            mode: String::new(),
            exp: String::new(),
            company: String::new(),
            sort: String::new(),
            posted: String::new(),
            salary: String::new(),
            page_raw: String::new(),
        }
    }
}

impl Filters {
    pub fn from_map(map: &BTreeMap<String, String>) -> Filters {
        let get = |k: &str| map.get(k).cloned().unwrap_or_default().trim().to_string();
        Filters {
            q: get("q").chars().take(80).collect(),
            city: get("city").to_ascii_lowercase(),
            track: String::new(),
            mode: get("mode").to_ascii_lowercase(),
            exp: get("exp").to_ascii_lowercase(),
            company: get("company"),
            sort: get("sort").to_ascii_lowercase(),
            posted: {
                let p = get("posted");
                if ["7", "14", "30"].contains(&p.as_str()) {
                    p
                } else {
                    String::new()
                }
            },
            salary: {
                let p = get("salary");
                if ["6", "12", "20"].contains(&p.as_str()) {
                    p
                } else {
                    String::new()
                }
            },
            page_raw: get("page"),
        }
    }

    fn pairs(&self, skip: &str) -> Vec<(&'static str, String)> {
        let mut v: Vec<(&'static str, String)> = Vec::new();
        let items: [(&'static str, &String); 8] = [
            ("q", &self.q),
            ("city", &self.city),
            ("mode", &self.mode),
            ("exp", &self.exp),
            ("company", &self.company),
            ("sort", &self.sort),
            ("posted", &self.posted),
            ("salary", &self.salary),
        ];
        for (k, val) in items {
            if k == skip || val.is_empty() {
                continue;
            }
            if k == "sort" && val == "new" {
                continue;
            }
            v.push((k, val.clone()));
        }
        v
    }

    pub fn query_without(&self, skip: &str) -> String {
        let pairs = self.pairs(skip);
        if pairs.is_empty() {
            return String::new();
        }
        let body = pairs
            .iter()
            .map(|(k, v)| format!("{}={}", k, urlencode(v)))
            .collect::<Vec<_>>()
            .join("&");
        format!("?{}", body)
    }

    pub fn page_href(&self, base: &str, n: u32) -> String {
        let pairs = self.pairs("");
        let mut parts: Vec<String> = pairs
            .iter()
            .map(|(k, v)| format!("{}={}", k, urlencode(v)))
            .collect();
        parts.push(format!("page={}", n));
        format!("{}?{}", base, parts.join("&"))
    }
}

pub struct JobsData {
    pub jobs: Vec<Job>,
    pub cities: Vec<City>,
    pub samples: Vec<(u32, String, String)>, // id, label, description text (for tool select)
}

impl JobsData {
    pub fn load() -> Self {
        let jobs: Vec<Job> = serde_json::from_str(include_str!("../data/jobs.json"))
            .expect("jobs.json must be valid");
        let cities = cities();
        let mut data = JobsData {
            jobs,
            cities,
            samples: Vec::new(),
        };
        let mut samples = Vec::new();
        for j in &data.jobs {
            let label = format!("{} — {} ({})", j.title, j.company, data.city_name(&j.city));
            let text = data.job_description_text(j);
            samples.push((j.id, label, text));
        }
        data.samples = samples;
        data
    }

    pub fn city(&self, slug: &str) -> Option<&City> {
        let s = slug.to_ascii_lowercase();
        self.cities
            .iter()
            .find(|c| c.aliases.iter().any(|a| *a == s))
    }

    pub fn city_by_slug(&self, slug: &str) -> Option<&City> {
        self.cities.iter().find(|c| c.slug == slug)
    }

    pub fn city_name(&self, slug: &str) -> String {
        self.city_by_slug(slug)
            .map(|c| c.name.clone())
            .unwrap_or_else(|| slug.to_string())
    }

    pub fn job(&self, id: u32) -> Option<&Job> {
        self.jobs.iter().find(|j| j.id == id)
    }

    pub fn job_slug(&self, job: &Job) -> String {
        format!(
            "{}-{}-{}",
            slugify(&job.title),
            slugify(&job.company),
            job.id
        )
    }

    pub fn job_href(&self, job: &Job) -> String {
        format!("/jobs/view/{}", self.job_slug(job))
    }

    pub fn parse_job_slug(&self, tail: &str) -> Option<&Job> {
        let id_part = tail.rsplit('-').next()?;
        let id: u32 = id_part.parse().ok()?;
        let job = self.job(id)?;
        if self.job_slug(job) == tail {
            Some(job)
        } else {
            None
        }
    }

    pub fn jobs_in_city(&self, slug: &str) -> Vec<&Job> {
        self.jobs.iter().filter(|j| j.city == slug).collect()
    }

    pub fn city_count(&self, slug: &str) -> usize {
        self.jobs.iter().filter(|j| j.city == slug).count()
    }

    pub fn city_views(&self) -> Vec<CityView> {
        self.cities
            .iter()
            .map(|c| CityView {
                slug: c.slug.clone(),
                name: c.name.clone(),
                state: c.state.clone(),
                tagline: c.tagline.clone(),
                blurb: c.blurb.clone(),
                image: c.image.clone(),
                count: self.city_count(&c.slug),
            })
            .collect()
    }

    pub fn total(&self) -> usize {
        self.jobs.len()
    }

    pub fn initials(company: &str) -> String {
        company
            .split_whitespace()
            .filter(|w| {
                w.chars()
                    .next()
                    .map(|c| c.is_ascii_alphabetic())
                    .unwrap_or(false)
            })
            .take(2)
            .filter_map(|w| w.chars().next())
            .collect::<String>()
            .to_ascii_uppercase()
    }

    pub fn job_view(&self, job: &Job) -> JobView {
        let cname = self.city_name(&job.city);
        JobView {
            id: job.id,
            title: job.title.clone(),
            company: job.company.clone(),
            initials: Self::initials(&job.company),
            city_slug: job.city.clone(),
            city_name: cname,
            mode: job.mode.clone(),
            mode_label: mode_label(&job.mode).to_string(),
            exp: job.exp.clone(),
            exp_label: exp_short(&job.exp).to_string(),
            exp_long: exp_long(&job.exp).to_string(),
            salary_label: salary_label(job),
            posted_days: job.posted_days,
            posted_label: posted_label(job.posted_days),
            skills: job.skills.clone(),
            summary: job.summary.clone(),
            responsibilities: job.responsibilities.clone(),
            nice_to_have: job.nice_to_have.clone(),
            href: self.job_href(job),
            saved: false,
            passed: false,
            applied: false,
            match_score: None,
            match_label: None,
            match_reasons: None,
        }
    }

    pub fn job_description_text(&self, job: &Job) -> String {
        let cname = self.city_name(&job.city);
        let mut s = String::new();
        s.push_str(&format!("{} at {}\n", job.title, job.company));
        s.push_str(&format!(
            "Location: {} ({}) · {} · {} · {}\n\n",
            cname,
            mode_label(&job.mode),
            exp_long(&job.exp),
            salary_label(job),
            posted_label(job.posted_days)
        ));
        s.push_str("About the role\n");
        s.push_str(&job.summary);
        s.push_str("\n\nWhat you will do\n");
        for r in &job.responsibilities {
            s.push_str(&format!("- {}\n", r));
        }
        s.push_str("\nSkills\n");
        s.push_str(&job.skills.join(", "));
        s.push_str("\n\nNice to have\n");
        s.push_str(&job.nice_to_have.join(", "));
        s
    }

    fn matches_query(&self, job: &Job, q: &str) -> bool {
        if q.is_empty() {
            return true;
        }
        let hay = format!(
            "{} {} {} {} {} {} {}",
            job.title.to_lowercase(),
            job.company.to_lowercase(),
            job.skills.join(" ").to_lowercase(),
            job.summary.to_lowercase(),
            mode_label(&job.mode).to_lowercase(),
            exp_long(&job.exp).to_lowercase(),
            self.city_name(&job.city).to_lowercase()
        );
        q.split_whitespace()
            .all(|t| hay.contains(&t.to_lowercase()))
    }

    pub fn track_views(&self, city_slug: Option<&str>) -> Vec<serde_json::Value> {
        use serde_json::json;
        TRACKS
            .iter()
            .map(|(slug, name, _)| {
                let count = self
                    .jobs
                    .iter()
                    .filter(|j| city_slug.is_none_or(|c| j.city == c) && self.matches_track(j, slug))
                    .count();
                let href = match city_slug {
                    Some(c) => format!("/jobs/jobs-in-{c}/{slug}"),
                    None => format!("/jobs/role/{slug}"),
                };
                json!({"slug": slug, "name": name, "count": count, "href": href})
            })
            .collect()
    }

    fn matches_track(&self, job: &Job, track: &str) -> bool {
        if track.is_empty() {
            return true;
        }
        let Some((_, _, terms)) = TRACKS.iter().find(|(s, _, _)| *s == track) else {
            return false;
        };
        let hay = format!(
            "{} {} {}",
            job.title.to_lowercase(),
            job.skills.join(" ").to_lowercase(),
            job.summary.to_lowercase()
        );
        terms.iter().any(|t| crate::ats::contains_keyword(&hay, t))
    }

    /// Build a listing for a city (city = Some) or the whole country (city = None).
    /// Returns Err(()) when the requested page is out of range or not a number.
    pub fn listing(
        &self,
        city: Option<&City>,
        f: &Filters,
        saved: &std::collections::HashMap<u32, JobFlags>,
    ) -> Result<Listing, &'static str> {
        let base = match (city, f.track.is_empty()) {
            (Some(c), false) => format!("/jobs/jobs-in-{}/{}", c.slug, f.track),
            (Some(c), true) => format!("/jobs/jobs-in-{}", c.slug),
            (None, false) => format!("/jobs/role/{}", f.track),
            (None, true) => "/jobs".to_string(),
        };
        let pool: Vec<&Job> = match city {
            Some(c) => self.jobs_in_city(&c.slug),
            None => self.jobs.iter().collect(),
        };
        let total_all = pool.len();

        // Filters other than the one being counted, for facet counts.
        let mode_ok = |j: &&Job| f.mode.is_empty() || j.mode == f.mode;
        let exp_ok = |j: &&Job| f.exp.is_empty() || j.exp == f.exp;
        let company_ok = |j: &&Job| {
            city.is_none() || f.company.is_empty() || j.company.eq_ignore_ascii_case(&f.company)
        };
        let city_ok = |j: &&Job| city.is_some() || f.city.is_empty() || j.city == f.city;
        let posted_n: u32 = f.posted.parse().unwrap_or(0);
        let salary_n: f64 = f.salary.parse().unwrap_or(0.0);
        let posted_ok = |j: &&Job| posted_n == 0 || j.posted_days <= posted_n;
        let salary_ok = |j: &&Job| salary_n <= 0.0 || j.max_lpa >= salary_n;

        let filtered: Vec<&Job> = pool
            .iter()
            .copied()
            .filter(|j| {
                self.matches_track(j, &f.track)
                    && self.matches_query(j, &f.q)
                    && mode_ok(j)
                    && exp_ok(j)
                    && company_ok(j)
                    && city_ok(j)
                    && posted_ok(j)
                    && salary_ok(j)
            })
            .collect();
        let total = filtered.len();

        // paging
        let mut page: u32 = 1;
        if !f.page_raw.is_empty() {
            match f.page_raw.parse::<u32>() {
                Ok(n) if n >= 1 => page = n,
                _ => return Err("That page number is not valid."),
            }
        }
        let pages = ((total + PAGE_SIZE - 1) / PAGE_SIZE).max(1) as u32;
        if page > pages {
            return Err("That page is past the last role.");
        }

        let mut list: Vec<&Job> = filtered.clone();
        if f.sort == "pay" {
            list.sort_by(|a, b| {
                b.max_lpa
                    .partial_cmp(&a.max_lpa)
                    .unwrap_or(std::cmp::Ordering::Equal)
                    .then(a.posted_days.cmp(&b.posted_days))
                    .then(a.id.cmp(&b.id))
            });
        } else {
            list.sort_by(|a, b| {
                a.posted_days
                    .cmp(&b.posted_days)
                    .then(
                        b.min_lpa
                            .partial_cmp(&a.min_lpa)
                            .unwrap_or(std::cmp::Ordering::Equal),
                    )
                    .then(a.id.cmp(&b.id))
            });
        }

        let start = (page as usize - 1) * PAGE_SIZE;
        let end = (start + PAGE_SIZE).min(total);
        let slice = if start < total {
            &list[start..end]
        } else {
            &[][..]
        };

        let jobs: Vec<JobView> = slice
            .iter()
            .map(|j| {
                let mut v = self.job_view(j);
                if let Some(fl) = saved.get(&j.id) {
                    v.saved = fl.saved;
                    v.passed = fl.passed;
                    v.applied = fl.applied;
                }
                v
            })
            .collect();

        // facets
        let qset: Vec<&Job> = pool
            .iter()
            .copied()
            .filter(|j| self.matches_track(j, &f.track) && self.matches_query(j, &f.q))
            .collect();
        let mut facets: Vec<FacetGroup> = Vec::new();

        if city.is_none() {
            let mut opts = Vec::new();
            for c in &self.cities {
                let count = qset.iter().filter(|j| j.city == c.slug).count();
                if count == 0 && f.city != c.slug {
                    continue;
                }
                let mut f2 = f.clone();
                f2.city = if f.city == c.slug {
                    String::new()
                } else {
                    c.slug.clone()
                };
                opts.push(FacetOption {
                    label: c.name.clone(),
                    href: format!("{}{}", base, f2.query_without("page")),
                    count,
                    active: f.city == c.slug,
                });
            }
            facets.push(FacetGroup {
                label: "City".into(),
                options: opts,
            });
        }

        let mut mode_opts = Vec::new();
        for m in ["hybrid", "onsite", "remote"] {
            let count = qset.iter().filter(|j| j.mode == m).count();
            if count == 0 && f.mode != m {
                continue;
            }
            let mut f2 = f.clone();
            f2.mode = if f.mode == m {
                String::new()
            } else {
                m.to_string()
            };
            mode_opts.push(FacetOption {
                label: mode_label(m).to_string(),
                href: format!("{}{}", base, f2.query_without("page")),
                count,
                active: f.mode == m,
            });
        }
        facets.push(FacetGroup {
            label: "Work mode".into(),
            options: mode_opts,
        });

        let mut exp_opts = Vec::new();
        for e in ["fresher", "junior", "mid", "senior"] {
            let count = qset.iter().filter(|j| j.exp == e).count();
            if count == 0 && f.exp != e {
                continue;
            }
            let mut f2 = f.clone();
            f2.exp = if f.exp == e {
                String::new()
            } else {
                e.to_string()
            };
            exp_opts.push(FacetOption {
                label: exp_long(e).to_string(),
                href: format!("{}{}", base, f2.query_without("page")),
                count,
                active: f.exp == e,
            });
        }
        facets.push(FacetGroup {
            label: "Experience".into(),
            options: exp_opts,
        });

        if city.is_some() {
            let mut counts: BTreeMap<String, usize> = BTreeMap::new();
            for j in &qset {
                *counts.entry(j.company.clone()).or_insert(0) += 1;
            }
            let mut comps: Vec<(String, usize)> = counts.into_iter().collect();
            comps.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
            if comps.len() > 1 || !f.company.is_empty() {
                let mut opts = Vec::new();
                for (name, count) in comps {
                    let active = f.company.eq_ignore_ascii_case(&name);
                    let mut f2 = f.clone();
                    f2.company = if active { String::new() } else { name.clone() };
                    opts.push(FacetOption {
                        label: name,
                        href: format!("{}{}", base, f2.query_without("page")),
                        count,
                        active,
                    });
                }
                facets.push(FacetGroup {
                    label: "Company".into(),
                    options: opts,
                });
            }
        }

        let mut posted_opts = Vec::new();
        for (val, label) in [
            ("7", "Posted in 7 days"),
            ("14", "Posted in 14 days"),
            ("30", "Posted in 30 days"),
        ] {
            let n: u32 = val.parse().unwrap_or(0);
            let count = qset.iter().filter(|j| j.posted_days <= n).count();
            if count == 0 && f.posted != val {
                continue;
            }
            let mut f2 = f.clone();
            f2.posted = if f.posted == val {
                String::new()
            } else {
                val.to_string()
            };
            posted_opts.push(FacetOption {
                label: label.to_string(),
                href: format!("{}{}", base, f2.query_without("page")),
                count,
                active: f.posted == val,
            });
        }
        if !posted_opts.is_empty() {
            facets.push(FacetGroup {
                label: "Posted".into(),
                options: posted_opts,
            });
        }

        let mut salary_opts = Vec::new();
        for (val, label) in [("6", "₹6+ LPA"), ("12", "₹12+ LPA"), ("20", "₹20+ LPA")] {
            let n: f64 = val.parse().unwrap_or(0.0);
            let count = qset.iter().filter(|j| j.max_lpa >= n).count();
            if count == 0 && f.salary != val {
                continue;
            }
            let mut f2 = f.clone();
            f2.salary = if f.salary == val {
                String::new()
            } else {
                val.to_string()
            };
            salary_opts.push(FacetOption {
                label: label.to_string(),
                href: format!("{}{}", base, f2.query_without("page")),
                count,
                active: f.salary == val,
            });
        }
        if !salary_opts.is_empty() {
            facets.push(FacetGroup {
                label: "Pay".into(),
                options: salary_opts,
            });
        }

        let mut sort_options = Vec::new();
        for (val, label) in [("new", "Newest first"), ("pay", "Highest pay")] {
            let mut f2 = f.clone();
            f2.sort = if val == "new" {
                String::new()
            } else {
                val.to_string()
            };
            sort_options.push(FacetOption {
                label: label.to_string(),
                href: format!("{}{}", base, f2.query_without("page")),
                count: 0,
                active: if val == "new" {
                    f.sort.is_empty() || f.sort == "new"
                } else {
                    f.sort == val
                },
            });
        }
        sort_options.reverse(); // default first

        let pages_links = (1..=pages)
            .map(|n| PageLink {
                n,
                href: f.page_href(&base, n),
                active: n == page,
            })
            .collect();
        let prev_href = if page > 1 {
            Some(f.page_href(&base, page - 1))
        } else {
            None
        };
        let next_href = if page < pages {
            Some(f.page_href(&base, page + 1))
        } else {
            None
        };

        let has_filters = !f.q.is_empty()
            || !f.track.is_empty()
            || !f.mode.is_empty()
            || !f.exp.is_empty()
            || !f.company.is_empty()
            || !f.posted.is_empty()
            || !f.salary.is_empty()
            || (city.is_none() && !f.city.is_empty());

        let hidden: Vec<HiddenInput> = f
            .pairs("q")
            .into_iter()
            .filter(|(k, _)| !(city.is_some() && *k == "city"))
            .map(|(k, v)| HiddenInput {
                name: k.to_string(),
                value: v,
            })
            .collect();

        Ok(Listing {
            jobs,
            form_action: base.clone(),
            hidden,
            total_all,
            total,
            page,
            pages,
            from: if total == 0 { 0 } else { start + 1 },
            to: end,
            q: f.q.clone(),
            facets,
            sort_options,
            pages_links,
            prev_href,
            next_href,
            has_filters,
            reset_href: base,
            page_size: PAGE_SIZE,
        })
    }
}

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize)]
pub struct JobFlags {
    pub saved: bool,
    pub passed: bool,
    pub applied: bool,
}

// ---------------------------------------------------------------------------
// Twinny profile + matching
// ---------------------------------------------------------------------------

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct ExpEntry {
    pub role: String,
    pub company: String,
    pub period: String,
    pub detail: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct Story {
    pub id: u64,
    pub title: String,
    pub situation: String,
    pub result: String,
    pub tradeoff: String,
    pub done: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct Note {
    pub id: u64,
    pub title: String,
    pub body: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, Default)]
pub struct KLink {
    pub id: u64,
    pub label: String,
    pub url: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TwinnyProfile {
    pub headline: String,
    pub city: String,
    pub target_role: String,
    pub summary: String,
    pub skills: Vec<String>,
    pub experience: Vec<ExpEntry>,
    pub education: String,
    pub linkedin: String,
    pub github: String,
    pub portfolio: String,
    pub exp_band: String,
    pub expected_pay: String,
    pub notice_period: String,
    pub work_mode: String, // any | remote | hybrid | onsite
    pub open_to_relocation: bool,
    pub share_pay: bool,
    pub share_notice: bool,
    pub share_relocation: bool,
    pub share_links: bool,
    pub share_experience: bool,
    pub published: bool,
    pub greeting: String,
    pub highlights: Vec<String>,
    pub stories: Vec<Story>,
    pub notes: Vec<Note>,
    pub klinks: Vec<KLink>,
    pub work_auth: String,
    pub sponsorship: bool,
    pub gender: String,
    pub veteran: String,
    pub disability: String,
}

impl Default for TwinnyProfile {
    fn default() -> Self {
        TwinnyProfile {
            headline: String::new(),
            city: String::new(),
            target_role: String::new(),
            summary: String::new(),
            skills: Vec::new(),
            experience: Vec::new(),
            education: String::new(),
            linkedin: String::new(),
            github: String::new(),
            portfolio: String::new(),
            exp_band: "junior".into(),
            expected_pay: String::new(),
            notice_period: String::new(),
            work_mode: "any".into(),
            open_to_relocation: false,
            share_pay: false,
            share_notice: false,
            share_relocation: false,
            share_links: false,
            share_experience: true,
            published: false,
            greeting: String::new(),
            highlights: Vec::new(),
            stories: Vec::new(),
            notes: Vec::new(),
            klinks: Vec::new(),
            work_auth: String::new(),
            sponsorship: false,
            gender: String::new(),
            veteran: String::new(),
            disability: String::new(),
        }
    }
}

impl TwinnyProfile {
    pub fn completion(&self) -> u8 {
        let checks = [
            !self.headline.trim().is_empty(),
            !self.city.trim().is_empty(),
            !self.target_role.trim().is_empty(),
            self.summary.trim().len() >= 40,
            self.skills.len() >= 3,
            !self.experience.is_empty(),
            !self.education.trim().is_empty(),
            !self.expected_pay.trim().is_empty(),
        ];
        let done = checks.iter().filter(|c| **c).count();
        ((done * 100) / checks.len()) as u8
    }
}

pub fn clean_skills(raw: &str) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for part in raw.split([',', '\n', ';', '·', '|']) {
        let s = part.trim().trim_start_matches('•').trim();
        if s.is_empty() || s.len() > 40 {
            continue;
        }
        if out.iter().any(|x: &String| x.eq_ignore_ascii_case(s)) {
            continue;
        }
        out.push(s.to_string());
        if out.len() >= 24 {
            break;
        }
    }
    out
}

pub fn match_job(
    job: &Job,
    city: &City,
    p: &TwinnyProfile,
) -> (u8, &'static str, Vec<MatchReason>) {
    let mut reasons: Vec<MatchReason> = Vec::new();
    let mut score: f32 = 0.0;

    // 1. Skills (50)
    let req = &job.skills;
    let mut matched: Vec<&str> = Vec::new();
    let mut missing: Vec<&str> = Vec::new();
    for s in req {
        if p.skills.iter().any(|x| x.eq_ignore_ascii_case(s)) {
            matched.push(s.as_str());
        } else {
            missing.push(s.as_str());
        }
    }
    let ratio = if req.is_empty() {
        0.0
    } else {
        matched.len() as f32 / req.len() as f32
    };
    score += 50.0 * ratio;
    if !req.is_empty() {
        if matched.is_empty() {
            reasons.push(MatchReason {
                ok: false,
                text: format!(
                    "None of the {} listed skills are in your Twinny yet",
                    req.len()
                ),
            });
        } else {
            reasons.push(MatchReason {
                ok: ratio >= 0.5,
                text: format!(
                    "{} of {} skills match: {}",
                    matched.len(),
                    req.len(),
                    matched.join(", ")
                ),
            });
        }
        if !missing.is_empty() {
            reasons.push(MatchReason {
                ok: false,
                text: format!("Not in your Twinny: {}", missing.join(", ")),
            });
        }
    }

    // 2. Target role vs title (15)
    let stops = [
        "the", "and", "for", "with", "of", "a", "an", "in", "to", "or",
    ];
    let target_tokens: Vec<String> = p
        .target_role
        .to_lowercase()
        .split(|c: char| !c.is_ascii_alphanumeric() && c != '+' && c != '#')
        .filter(|t| t.len() > 1 && !stops.contains(t))
        .map(|t| t.to_string())
        .collect();
    let title_l = job.title.to_lowercase();
    let hits: Vec<&String> = target_tokens
        .iter()
        .filter(|t| title_l.contains(t.as_str()))
        .collect();
    let title_score = if target_tokens.is_empty() {
        7.5
    } else {
        15.0 * (hits.len() as f32 / target_tokens.len() as f32).min(1.0)
            + if hits.is_empty() { 0.0 } else { 3.0 }
    };
    let title_score = title_score.min(15.0);
    score += title_score;
    if !target_tokens.is_empty() {
        if hits.is_empty() {
            reasons.push(MatchReason {
                ok: false,
                text: format!(
                    "Your target role “{}” does not overlap with this title",
                    p.target_role
                ),
            });
        } else {
            reasons.push(MatchReason {
                ok: true,
                text: format!("Title lines up with your target role “{}”", p.target_role),
            });
        }
    }

    // 3. Experience (15)
    let diff = exp_rank(&p.exp_band) - exp_rank(&job.exp);
    let exp_pts = match diff {
        0 => 15.0,
        1 => 11.0,
        -1 => 7.0,
        d if d > 1 => 6.0,
        _ => 2.0,
    };
    score += exp_pts;
    match diff {
        0 => reasons.push(MatchReason {
            ok: true,
            text: format!(
                "Experience fits: {} role, and you are in the {} band",
                exp_long(&job.exp),
                exp_short(&p.exp_band)
            ),
        }),
        1 => reasons.push(MatchReason {
            ok: true,
            text: format!(
                "You are a step ahead: {} role, you are in the {} band",
                exp_long(&job.exp),
                exp_short(&p.exp_band)
            ),
        }),
        -1 => reasons.push(MatchReason {
            ok: false,
            text: format!(
                "A stretch: {} role, your Twinny says {}",
                exp_long(&job.exp),
                exp_short(&p.exp_band)
            ),
        }),
        d if d > 1 => reasons.push(MatchReason {
            ok: false,
            text: format!(
                "Above your band: {} role, your Twinny says {}",
                exp_long(&job.exp),
                exp_short(&p.exp_band)
            ),
        }),
        _ => reasons.push(MatchReason {
            ok: false,
            text: format!(
                "Below your band: {} role, your Twinny says {}",
                exp_long(&job.exp),
                exp_short(&p.exp_band)
            ),
        }),
    }

    // 4. Location (12)
    let same_city = p.city == job.city;
    let loc_pts = if same_city || job.mode == "remote" {
        12.0
    } else if p.open_to_relocation {
        9.0
    } else {
        2.0
    };
    score += loc_pts;
    if same_city {
        reasons.push(MatchReason {
            ok: true,
            text: format!("{} is your city", city.name),
        });
    } else if job.mode == "remote" {
        reasons.push(MatchReason {
            ok: true,
            text: format!(
                "Remote, so you can work from {}",
                if p.city.is_empty() {
                    "anywhere"
                } else {
                    p.city.as_str()
                }
            ),
        });
    } else if p.open_to_relocation {
        reasons.push(MatchReason {
            ok: true,
            text: format!(
                "{} is outside your city, but your Twinny says you will relocate",
                city.name
            ),
        });
    } else {
        reasons.push(MatchReason {
            ok: false,
            text: format!(
                "{} is not your city, and you have not said you will relocate",
                city.name
            ),
        });
    }

    // 5. Work mode (8)
    let pref = p.work_mode.as_str();
    let mode_pts = if pref.is_empty() || pref == "any" || pref == job.mode {
        8.0
    } else {
        2.0
    };
    score += mode_pts;
    if pref.is_empty() || pref == "any" {
        reasons.push(MatchReason {
            ok: true,
            text: format!(
                "You are open to any work mode; this role is {}",
                mode_label(&job.mode).to_lowercase()
            ),
        });
    } else if pref == job.mode {
        reasons.push(MatchReason {
            ok: true,
            text: format!("{} matches your preferred work mode", mode_label(&job.mode)),
        });
    } else {
        reasons.push(MatchReason {
            ok: false,
            text: format!("{} role, but you prefer {}", mode_label(&job.mode), pref),
        });
    }

    let score_u = score.round().clamp(0.0, 100.0) as u8;
    let label = if score_u >= 85 {
        "Strong fit"
    } else if score_u >= 70 {
        "Good fit"
    } else if score_u >= 55 {
        "Worth a look"
    } else {
        "Stretch"
    };
    (score_u, label, reasons)
}

// Sample resume for the public checker (fictional persona, matches the demo Twinny).
pub fn sample_resume() -> &'static str {
    "ANANYA RAO\nFrontend Engineer · Hyderabad\nananya.rao@example.com · +91 98765 43210 · linkedin.com/in/ananyarao\n\nSUMMARY\nFrontend engineer with 2 years of experience building accessible React and TypeScript products for healthcare teams. I care about fast pages, clear copy and design systems that scale.\n\nSKILLS\nReact, TypeScript, Next.js, CSS, Accessibility, Playwright, Figma, Design Systems, Vite\n\nEXPERIENCE\nFrontend Engineer, Nilgiri Health (Mar 2024 – Present)\n- Rebuilt the appointment booking flow in React and TypeScript, cutting steps from 6 to 3 and lifting completed bookings by 18%.\n- Raised Lighthouse accessibility scores from 72 to 98 across 14 screens.\n- Added Playwright tests for critical journeys, reducing release regressions by 40%.\n\nWeb Engineering Intern, Trellis Design Studio (Jun 2023 – Feb 2024)\n- Built 22 responsive marketing pages in Next.js and documented the component library in Figma.\n\nPROJECTS\n- OpenCare UI: accessible component kit used by 3 clinic start-ups (React, Storybook).\n- Metro Fare Finder: small PWA that explains Bengaluru bus fares in plain language.\n\nEDUCATION\nB.E. Computer Science, Osmania University, 2023\n\nCERTIFICATIONS\nMeta Front-End Developer Certificate, 2023"
}

pub fn sample_job_description() -> &'static str {
    "Frontend Engineer at Kiran Aerospace\nLocation: Delhi NCR (Hybrid) · Mid · 3–6 yrs · ₹14–22 LPA\n\nAbout the role\nBuild the mission-control dashboards engineers use during satellite passes.\n\nWhat you will do\n- Ship real-time dashboards with charts and alerts.\n- Keep interfaces usable under pressure and on poor networks.\n- Add tests for critical operator flows.\n\nSkills\nReact, TypeScript, Tailwind CSS\n\nNice to have\nWebSockets, D3.js"
}
