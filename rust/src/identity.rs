//! Identity, visibility rules and approved source material.
use crate::{
    ats::contains_keyword as has,
    data::{slug_city_name, ExpEntry},
    store::User,
    twin,
};
use regex::Regex;
use serde::{Deserialize, Serialize};
use std::sync::LazyLock;

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct Preferences {
    pub tone: String,
    pub opening: String,
    pub signature: String,
    pub blocked: String,
    pub excluded: String,
    pub anonymous: bool,
    pub discovery: bool,
    pub phrasing: String,
    pub hide_city: bool,
    pub hide_target: bool,
    pub hide_company: bool,
    pub status: String,
    pub ready: String,
    pub locations: String,
    pub roles: String,
    pub max_days: u32,
    pub min_lpa: f64,
    pub years: f64,
    pub share_status: bool,
    pub checked: i64,
    pub authorization: String,
    pub strict_location: bool,
    pub strict_mode: bool,
    pub strict_time: bool,
    pub strict_pay: bool,
    pub hide_unknown_pay: bool,
    pub skip_junior: bool,
    pub learn_style: bool,
    pub alerts: bool,
    pub alert_score: u32,
    pub refresh_site: bool,
    pub monitor_url: String,
    pub assist: bool,
}
pub fn pieces(s: &str) -> impl Iterator<Item = &str> {
    s.split([',', '\n', ';'])
        .map(str::trim)
        .filter(|x| !x.is_empty())
}
pub fn norm(s: &str) -> String {
    s.to_lowercase()
        .split(|c: char| !c.is_alphanumeric() && !matches!(c, '+' | '#'))
        .filter(|s| !s.is_empty())
        .collect::<Vec<_>>()
        .join(" ")
}
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct PrivacyRuleReport {
    pub rule: String,
    pub covers: String,
    pub status: String,
    pub note: String,
}

fn literal(s: &str) -> String {
    let mut t = s.trim().to_lowercase().replace('’', "'");
    loop {
        let before = t.clone();
        t = t.trim_matches(|c: char| matches!(c, '.' | ',' | ';' | '!' | ' ' | '"' | '\'')).to_owned();
        for start in [
            "please ",
            "do not mention ",
            "never mention ",
            "don't mention ",
            "do not share ",
            "never share ",
            "don't share ",
            "do not disclose ",
            "never disclose ",
            "don't disclose ",
            "do not reveal ",
            "never reveal ",
            "don't reveal ",
            "never discuss ",
            "don't discuss ",
            "do not discuss ",
            "never talk about ",
            "don't talk about ",
            "do not talk about ",
            "never bring up ",
            "don't bring up ",
            "do not bring up ",
            "never reference ",
            "don't reference ",
            "do not reference ",
            "never name ",
            "don't name ",
            "do not name ",
            "never say ",
            "don't say ",
            "do not say ",
            "avoid mentioning ",
            "avoid sharing ",
            "avoid discussing ",
            "avoid naming ",
            "avoid ",
            "refrain from mentioning ",
            "refrain from sharing ",
            "refrain from discussing ",
            "refrain from ",
            "keep confidential ",
            "keep private ",
            "keep secret ",
            "keep ",
            "hide ",
            "exclude ",
            "omit ",
            "block ",
        ] {
            if let Some(rest) = t.strip_prefix(start) {
                t = rest.to_owned();
            }
        }
        for end in [
            " to hiring managers",
            " with hiring managers",
            " from hiring managers",
            " to recruiters",
            " with recruiters",
            " from recruiters",
            " to employers",
            " with employers",
            " from employers",
            " to companies",
            " with companies",
            " from companies",
            " to interviewers",
            " with interviewers",
            " from interviewers",
            " to anyone",
            " with anyone",
            " from anyone",
            " in interviews",
            " in answers",
            " in replies",
            " on my profile",
            " in public",
            " publicly",
            " externally",
            " out of answers",
            " off limits",
            " confidential",
            " private",
            " secret",
            " hidden",
        ] {
            if let Some(rest) = t.strip_suffix(end) {
                t = rest.to_owned();
            }
        }
        for det in [
            "anything about ",
            "information about ",
            "details about ",
            "details of ",
            "info about ",
            "references to ",
            "mentions of ",
            "names of ",
            "name of ",
            "any ",
            "all ",
            "every ",
            "my ",
            "our ",
            "the ",
            "specific ",
        ] {
            if let Some(rest) = t.strip_prefix(det) {
                t = rest.to_owned();
            }
        }
        if t == before {
            break;
        }
    }
    t.trim_matches(['.', ' ', '"', '\'']).into()
}

fn privacy_category(term: &str) -> Option<(&'static str, &'static [&'static str])> {
    match term {
        "pay" | "salary" | "salaries" | "compensation" | "ctc" | "package" | "expected pay"
        | "expected salary" | "pay range" | "lpa" | "earnings" | "remuneration" | "wage" => Some((
            "Expected pay & salary mentions",
            &["pay", "salary", "lpa", "ctc", "compensation", "package"],
        )),
        "location" | "locations" | "city" | "cities" | "target city" | "target cities"
        | "preferred city" | "preferred cities" | "preferred location" | "preferred locations"
        | "where i live" | "address" => Some((
            "City & location preferences",
            &[
                "city",
                "cities",
                "based",
                "location",
                "locations",
                "relocate",
                "where do you live",
            ],
        )),
        "company" | "companies" | "company name" | "company names" | "employer" | "employers"
        | "employer name" | "employer names" | "current company" | "current employer"
        | "past employer" | "past employers" | "previous employer" | "previous employers" => Some((
            "Employer & company names",
            &[
                "company",
                "companies",
                "employer",
                "employers",
                "work history",
                "where do you work",
            ],
        )),
        "notice" | "notice period" | "availability" | "start date" | "joining"
        | "when i can start" => Some((
            "Notice period & start availability",
            &[
                "notice",
                "availability",
                "joining",
                "when can",
                "available",
                "start date",
                "days to start",
                "need to start",
            ],
        )),
        "links" | "link" | "portfolio" | "github" | "linkedin" | "website" | "url" | "urls" => {
            Some((
                "Profile links & portfolio URLs",
                &["linkedin", "portfolio", "github", "website", "links"],
            ))
        }
        "education" | "college" | "colleges" | "university" | "universities" | "degree"
        | "degrees" | "school" | "school name" => Some((
            "Education & institution details",
            &["education", "college", "university", "degree", "school"],
        )),
        "project" | "projects" | "project name" | "project names" | "project title"
        | "project titles" | "past project" | "past projects" | "previous project"
        | "previous projects" | "personal project" | "personal projects" | "work project"
        | "work projects" | "portfolio project" | "portfolio projects" | "case study"
        | "case studies" => Some((
            "All project names, stories & Project facts",
            &[
                "project",
                "projects",
                "project name",
                "project names",
                "case study",
                "case studies",
            ],
        )),
        "experience" | "work history" | "employment history" | "career history"
        | "past roles" | "previous roles" => Some((
            "Work history & experience details",
            &[
                "experience",
                "work history",
                "employment history",
                "past roles",
                "previous roles",
            ],
        )),
        "skill" | "skills" | "tech stack" | "technologies" => Some((
            "Listed skills & tech stack",
            &["skills", "tech stack", "technologies"],
        )),
        _ => None,
    }
}

fn contains_padded(haystack: &str, needle: &str) -> bool {
    if haystack.is_empty() || needle.is_empty() {
        return false;
    }
    format!(" {haystack} ").contains(&format!(" {needle} "))
}
impl Preferences {
    pub fn validate(&self) -> Result<(), &'static str> {
        for (field, len) in [
            (&self.blocked, 1000),
            (&self.excluded, 700),
            (&self.opening, 160),
            (&self.signature, 100),
            (&self.phrasing, 320),
            (&self.locations, 300),
            (&self.monitor_url, 2048),
            (&self.roles, 350),
        ] {
            if field.chars().count() > len {
                return Err("Shorten your preferences before saving.");
            }
        }
        if self.alert_score > 100
            || !["", "eligible", "sponsor"].contains(&self.authorization.as_str())
            || self.refresh_site && !self.monitor_url.starts_with("https://")
        {
            return Err("Check your job alert score, work eligibility and monitored site URL.");
        }
        if !["", "natural", "concise", "warm", "formal", "technical"].contains(&self.tone.as_str())
            || !["", "now", "later", "selective", "paused"].contains(&self.status.as_str())
            || self.years > 75.0
            || self.years < 0.0
            || self.max_days > 730
            || self.min_lpa < 0.0
            || self.min_lpa > 10000.0
        {
            return Err("Check your timing, salary, experience and style.");
        }
        if self.status == "later" && self.ready.is_empty() {
            return Err("Choose the date you can start.");
        }
        if !self.ready.is_empty() && date_days(&self.ready).is_none() {
            return Err("Check the available date.");
        }
        if !twin::clean(&self.phrasing)
            || !twin::clean(&self.opening)
            || !twin::clean(&self.signature)
        {
            return Err("Leave contact details and private topics out of your writing style.");
        }
        if pieces(&self.blocked).any(|s| norm(&literal(s)).is_empty()) {
            return Err("Use a word or phrase for each private topic.");
        }
        Ok(())
    }
    pub fn hide_projects(&self) -> bool {
        pieces(&self.blocked).any(|x| {
            let term = norm(&literal(x));
            matches!(
                term.as_str(),
                "project"
                    | "projects"
                    | "project name"
                    | "project names"
                    | "project title"
                    | "project titles"
                    | "past project"
                    | "past projects"
                    | "previous project"
                    | "previous projects"
                    | "personal project"
                    | "personal projects"
                    | "work project"
                    | "work projects"
                    | "portfolio project"
                    | "portfolio projects"
                    | "case study"
                    | "case studies"
            )
        })
    }
    pub fn privacy_report(&self) -> Vec<PrivacyRuleReport> {
        let mut out = vec![];
        for raw in pieces(&self.blocked) {
            let term = norm(&literal(raw));
            if term.is_empty() {
                continue;
            }
            if let Some((covers, _)) = privacy_category(&term) {
                out.push(PrivacyRuleReport {
                    rule: raw.to_string(),
                    covers: covers.to_string(),
                    status: "enforced".into(),
                    note: "Matched automatically across shared answers and Scout reports.".into(),
                });
                continue;
            }
            let word_count = term.split_whitespace().count();
            let ambiguous = word_count > 5
                || [
                    "unless",
                    "except",
                    "only if",
                    "maybe",
                    "somewhat",
                    "sensitive",
                    "personal stuff",
                    "things",
                    "sound ",
                    "tone ",
                    "arrogant",
                    "weakness",
                    "weaknesses",
                    "bad things",
                    "anything confidential",
                ]
                .iter()
                .any(|m| term.contains(m));
            if ambiguous {
                out.push(PrivacyRuleReport {
                    rule: raw.to_string(),
                    covers: term,
                    status: "needs_clarification".into(),
                    note: "This rule is too broad to enforce automatically. Add exact confidential names or categories (e.g., \"Project Sunrise\", \"Project names\", \"Salary\", \"Employer names\").".into(),
                });
            } else {
                out.push(PrivacyRuleReport {
                    rule: raw.to_string(),
                    covers: format!("Phrase “{term}”"),
                    status: "enforced".into(),
                    note: "Hides matching excerpts, fields, and public answers.".into(),
                });
            }
        }
        out
    }
    pub fn blocks(&self, s: &str) -> bool {
        if self.blocked.is_empty() {
            return false;
        }
        let text = norm(s);
        pieces(&self.blocked).any(|x| {
            let term = norm(&literal(x));
            if term.is_empty() {
                return false;
            }
            if let Some((_, aliases)) = privacy_category(&term) {
                return contains_padded(&text, &term) || aliases.iter().any(|a| has(&text, a));
            }
            contains_padded(&text, &term)
        })
    }
    pub fn accepts(&self, company: &str, email: &str) -> bool {
        let company = norm(company);
        self.status != "paused"
            && !pieces(&self.excluded).any(|x| {
                let name = norm(x);
                let keyword = x.to_lowercase();
                (!name.is_empty() && company.contains(&name))
                    || email
                        .to_lowercase()
                        .contains(keyword.trim_start_matches('@'))
            })
    }
    pub fn availability(&self) -> String {
        match self.status.as_str() {
            "now" => "I’m looking for a role now.".into(),
            "later" => format!("I’m available from {}.", self.ready),
            "selective" => "I’m open to the right opportunity.".into(),
            "paused" => "I’ve paused my search.".into(),
            _ => String::new(),
        }
    }
}
pub fn date_days(s: &str) -> Option<i64> {
    let f = time::format_description::parse_borrowed::<2>("[year]-[month]-[day]").ok()?;
    let d = time::Date::parse(s, &f).ok()?;
    Some(
        (d - time::OffsetDateTime::now_utc().date())
            .whole_days()
            .max(0),
    )
}
pub fn allowed(u: &User, s: &str) -> bool {
    let prefs = &u.twin.prefs;
    if prefs.blocks(s) {
        return false;
    }
    if (prefs.hide_company || prefs.blocks("current company"))
        && u.tw
            .experience
            .iter()
            .any(|e| !e.company.is_empty() && norm(s).contains(&norm(&e.company)))
    {
        return false;
    }
    true
}
/// Project the same employer-visible data for every view, including the profile.
pub fn visible(u: &User) -> User {
    let mut v = u.clone();
    v.extra = Default::default();
    let f = &u.twin.prefs;
    let p = &mut v.tw;
    let private_city = f.hide_city || f.blocks("location");
    let private_role = f.hide_target || f.blocks("target role");
    let private_company = f.hide_company || f.blocks("current company");
    let private_projects = f.hide_projects();
    let private_skills = pieces(&f.blocked)
        .any(|x| matches!(norm(&literal(x)).as_str(), "skill" | "skills" | "tech stack" | "technologies"));
    let mut filter = f.clone();
    for term in [
        if private_city {
            slug_city_name(&p.city)
        } else {
            String::new()
        },
        if private_role {
            p.target_role.clone()
        } else {
            String::new()
        },
    ] {
        if !term.is_empty() {
            filter.blocked.push('\n');
            filter.blocked.push_str(&term)
        }
    }
    if private_company {
        for e in &p.experience {
            if !e.company.is_empty() {
                filter.blocked.push('\n');
                filter.blocked.push_str(&e.company)
            }
        }
    }
    if private_projects {
        for s in &p.stories {
            if !s.title.is_empty() {
                filter.blocked.push('\n');
                filter.blocked.push_str(&s.title);
            }
        }
        for fact in &u.twin.facts {
            if fact.kind == "Project" && !fact.prompt.is_empty() {
                filter.blocked.push('\n');
                filter.blocked.push_str(&fact.prompt);
            }
        }
    }
    v.twin.prefs.locations = pieces(&f.locations)
        .filter(|s| !private_city && !filter.blocks(s) && twin::clean(s))
        .collect::<Vec<_>>()
        .join(", ");
    v.twin.prefs.roles = pieces(&f.roles)
        .filter(|s| !private_role && !filter.blocks(s) && twin::clean(s))
        .collect::<Vec<_>>()
        .join(", ");
    let safe = |s: &str| !filter.blocks(s) && !twin::contact(&s.to_lowercase());
    if private_city || !safe(&p.city) {
        p.city.clear()
    }
    if private_role || !safe(&p.target_role) {
        p.target_role.clear()
    }
    p.share_pay &= !filter.blocks("salary") && safe(&p.expected_pay);
    p.share_notice &= !filter.blocks("notice period") && safe(&p.notice_period);
    p.share_relocation &= !filter.blocks("relocation");
    p.share_links &= !filter.blocks("links");
    p.share_experience &= !pieces(&f.blocked).any(|x| {
        matches!(
            norm(&literal(x)).as_str(),
            "experience" | "work history" | "employment history" | "career history"
        )
    });
    for s in [
        &mut p.headline,
        &mut p.summary,
        &mut p.education,
        &mut p.greeting,
        &mut v.twin.prefs.opening,
        &mut v.twin.prefs.signature,
        &mut v.twin.prefs.phrasing,
    ] {
        if !safe(s)
            || (!p.share_pay && twin::pay(&s.to_lowercase()))
            || (!p.share_notice && twin::notice(&s.to_lowercase()))
        {
            s.clear()
        }
    }
    for s in [&mut p.linkedin, &mut p.github, &mut p.portfolio] {
        if filter.blocks(s) {
            s.clear()
        }
    }
    if private_skills {
        p.skills.clear();
    } else {
        p.skills.retain(|s| safe(s));
    }
    p.highlights.retain(|s| safe(s) && twin::clean(s));
    if private_projects {
        p.stories.clear();
    } else {
        p.stories.retain(|s| {
            let all = format!("{} {} {} {}", s.title, s.situation, s.result, s.tradeoff);
            safe(&all) && twin::clean(&all)
        });
    }
    p.experience.retain(|e| safe(&e.role) && safe(&e.period));
    for e in &mut p.experience {
        if private_company || !safe(&e.company) {
            e.company = "Undisclosed employer".into()
        }
        if !safe(&e.detail) || !twin::clean(&e.detail) {
            e.detail.clear()
        }
    }
    v.twin.facts.retain(|a| {
        if private_projects && a.kind == "Project" {
            return false;
        }
        safe(&a.prompt) && safe(&a.text)
    });
    if filter.blocks("availability") || filter.blocks(&v.twin.prefs.availability()) {
        v.twin.prefs.share_status = false;
    }
    v.twin.prefs.blocked = filter.blocked;
    v
}

pub const SKILLS:&str="React|TypeScript|Node.js|Python|Java|JavaScript|Next.js|Angular|Vue|Svelte|Go|Ruby|Rust|SQL|PostgreSQL|MySQL|MongoDB|C++|C#|.NET|Kotlin|Swift|PHP|Figma|Excel|Power BI|Tableau|Design Systems|UX|UI|Docker|Kubernetes|Terraform|AWS|Azure|GCP|Git|Linux|Redis|Kafka|HTML|CSS|Playwright|Selenium|Accessibility|Salesforce|Marketing|Sales|Customer support|Project management|Machine learning|TensorFlow|PyTorch|Data analysis|Accounting|Recruiting|Data science|Spark|Data engineering|Snowflake|Databricks|Airflow|dbt|ETL|Pandas|NLP|Dashboards|Deep learning|LLM|REST|APIs|Microservices|gRPC|GraphQL|Django|Spring Boot|Flask|FastAPI|React Native|Android|iOS|Flutter|Jenkins|CI/CD|Jira|Agile|Scrum|Product management|Product design|Research|SEO|Branding|Content writing|Operations|Finance|Forecasting|Budgeting|Hiring|B2B|Customer success|Analytics|Leadership|Communication|SAP|WordPress|Shopify|Illustrator|Photoshop|AutoCAD|SolidWorks|MATLAB|Testing|QA|Automation|Networking|RPA|Product strategy|Risk management|Business development|DevOps|SRE|Sales operations|Customer service|Copywriting|Video editing|Audit|Procurement|Logistics|Business analysis|A/B testing|Prototyping|Rustfmt|Cypress|Jest|Prometheus|Grafana|Elasticsearch|BigQuery|Scala|Hadoop|RStudio|ClickHouse|Cassandra|ScyllaDB|CockroachDB|Qdrant|Neo4j|DynamoDB|Cosmos DB|Pinecone|Milvus|ChromaDB|Weaviate|Oracle|MariaDB|SQLite|SQL Server|Couchbase|OpenSearch|Redshift|Looker|Grafana Loki|DAX|Power Query|Data visualization|Google Analytics|Service design|Interaction design|Product analytics|UX research|UI design|Adobe XD|Customer experience|Supply chain|Inventory management|Sales enablement|HubSpot|Business intelligence|Data modelling|Unreal Engine|Unity|iOS development|Fastify|Express.js|NestJS|Spring|.NET Core|HTML5|WebGL|Three.js|Clojure|Elixir|Dart|MATLAB Simulink|Rust async|Unix|RESTful APIs|Distributed systems|System design|RabbitMQ|Nginx|Ansible|OpenShift|Helm|GitHub Actions|Jupyter|RAG|LangChain|Vector databases|Generative AI|MLOps|ETL pipelines|Microservices architecture|SaaS|SAP FICO|Financial modelling|Taxation|Tally|Chartered accountant|Medical coding|Underwriting|Payroll|Stakeholder management|Quality assurance|Content strategy|Email marketing|CNC|AutoCAD Civil 3D";
pub fn found(lower: &str, skill: &str) -> bool {
    let key = skill.trim().to_lowercase();
    if key.is_empty() {
        return false;
    }
    if has(lower, &key) {
        return true;
    }
    let alt: &[&str] = match key.as_str() {
        "cassandra" => &["apache cassandra"],
        "scylladb" => &["scylla"],
        "cockroachdb" => &["cockroach db"],
        "a/b testing" => &["a/b test", "split test", "ab testing"],
        "power bi" => &["powerbi"],
        "javascript" => &["ecmascript"],
        "postgres" | "postgresql" => &["postgres", "postgresql"],
        "node.js" | "nodejs" => &["nodejs", "node.js"],
        "react" | "reactjs" => &["react.js", "reactjs", "react"],

        "kubernetes" => &["k8s"],
        "go" => &["golang"],
        "apis" => &["api"],
        "machine learning" => &["ml"],
        "llm" => &["llms"],
        "accessibility" => &["a11y", "accessible"],
        "aws" => &["amazon web services"],
        "gcp" => &["google cloud"],
        _ => &[],
    };
    if key == "javascript" {
        static STANDALONE_JS: LazyLock<Regex> =
            LazyLock::new(|| Regex::new(r"(?i)(?:^|[^a-z0-9.])js(?:[^a-z0-9+.#]|$)").unwrap());
        if STANDALONE_JS.is_match(lower) {
            return true;
        }
    }
    alt.iter().any(|a| has(lower, a))
}
pub fn denied(text: &str, skill: &str) -> bool {
    let s = skill.to_lowercase();
    if s.is_empty() || !text.contains(&s) {
        return false;
    }
    text.match_indices(&s).any(|(i, _)| {
        let before = text[..i].trim_end();
        [
            "no experience with",
            "no experience in",
            "never used",
            "have not used",
            "haven't used",
            "haven’t used",
            "don't know",
            "unfamiliar with",
            "never worked with",
            "no hands-on experience with",
            "not proficient in",
        ]
        .iter()
        .any(|p| before.ends_with(p))
    })
}
pub fn skills(s: &str) -> Vec<String> {
    let text = s.to_lowercase();
    SKILLS
        .split('|')
        .filter(|x| found(&text, x) && !denied(&text, x))
        .map(String::from)
        .collect()
}
pub fn short(s: &str, n: usize) -> String {
    s.trim().chars().take(n).collect()
}
pub fn work(u: &User) -> Vec<String> {
    let mut items: Vec<_> = u.twin.facts.iter().rev().map(|f| f.text.clone()).collect();
    for s in u.tw.stories.iter().filter(|s| s.done) {
        items.push(format!(
            "{} — {} {} {}",
            s.title, s.situation, s.result, s.tradeoff
        ))
    }
    items.extend(u.tw.experience.iter().map(|e| e.detail.clone()));
    items.extend(u.tw.highlights.clone());
    items.retain(|s| s.trim().len() > 5 && twin::clean(s));
    items
}
pub fn sources(u: &User) -> String {
    let p = &u.tw;
    let mut items = vec![p.skills.join(", "), p.headline.clone(), p.summary.clone()];
    items.extend(work(u));
    items.join("\n").to_lowercase()
}

static PERIOD: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?ix)
        (?:
            \b(?:19|20)\d\d[/.-](?:0?[1-9]|1[0-2])(?:[/.-](?:0?[1-9]|[12]\d|3[01]))?\b
            | \b(?:0?[1-9]|[12]\d|3[01])[/.-](?:0?[1-9]|1[0-2])[/.-](?:19|20)\d\d\b
            | \b(?:0?[1-9]|1[0-2])[/.-](?:19|20)\d\d\b
            | \b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\x20.,/'-]+(?:19|20)\d\d\b
            | \b(?:19|20)\d\d\b
        )
        \s*(?:[-–—]|\bto\b)\s*
        (?:
            \b(?:19|20)\d\d[/.-](?:0?[1-9]|1[0-2])(?:[/.-](?:0?[1-9]|[12]\d|3[01]))?\b
            | \b(?:0?[1-9]|[12]\d|3[01])[/.-](?:0?[1-9]|1[0-2])[/.-](?:19|20)\d\d\b
            | \b(?:0?[1-9]|1[0-2])[/.-](?:19|20)\d\d\b
            | \b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\x20.,/'-]+(?:19|20)\d\d\b
            | \b(?:19|20)\d\d\b
            | \b(?:present|now|current|ongoing|till\s+date)\b
        )
    ").unwrap()
});
static YEAR: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(?:19|20)\d\d").unwrap());
static TITLE: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)\b(engineer|developer|manager|designer|consultant|analyst|architect|associate|executive|director|accountant|specialist|intern|writer|scientist|tester|lead|administrator|coordinator|recruiter|marketer|strategist|researcher|officer|technician|editor)\b").unwrap()
});
pub fn years_in(s: &str) -> Option<f64> {
    static Y: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)\b(\d{1,2}(?:\.\d)?)(?:\s*[-–]\s*\d{1,2})?\s*\+?\s*(?:years?|yrs?)\b")
            .unwrap()
    });
    Y.captures(s)?.get(1)?.as_str().parse().ok()
}
#[derive(Clone, Debug, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct Draft {
    pub headline: String,
    pub target_role: String,
    pub education: String,
    pub summary: String,
    pub city: String,
    pub years: f64,
    pub experience: Vec<ExpEntry>,
    pub skills: Vec<String>,
    pub highlights: Vec<String>,
    pub suggestions: Vec<String>,
    pub warnings: Vec<String>,
}
fn date_ranges(s: &str) -> std::borrow::Cow<'_, str> {
    static RANGE: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"\b((?:19|20)\d\d)\s*-\s*((?:19|20)\d\d)\b").unwrap());
    RANGE.replace_all(s, "$1 – $2")
}
fn calendar_month(text: &str, default: i32) -> i32 {
    let key = text.trim().to_ascii_lowercase();
    [
        "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec",
    ]
    .iter()
    .position(|m| key.starts_with(m))
    .map(|m| m as i32)
    .unwrap_or(default)
}
fn parse_date_point(token: &str, is_end: bool, now: i32) -> Option<i32> {
    let t = token.trim().to_lowercase();
    if matches!(t.as_str(), "present" | "now" | "current" | "ongoing" | "till date") {
        return Some(now);
    }
    static YMD: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"^((?:19|20)\d\d)[/.-](0?[1-9]|1[0-2])(?:[/.-](?:0?[1-9]|[12]\d|3[01]))?$").unwrap());
    static DMY: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"^(?:0?[1-9]|[12]\d|3[01])[/.-](0?[1-9]|1[0-2])[/.-]((?:19|20)\d\d)$").unwrap());
    static MY: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"^(0?[1-9]|1[0-2])[/.-]((?:19|20)\d\d)$").unwrap());
    static MON_Y: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"^([a-z]{3,})[ .,/'-]+((?:19|20)\d\d)$").unwrap()
    });
    if let Some(c) = YMD.captures(&t) {
        let y: i32 = c[1].parse().ok()?;
        let m: i32 = c[2].parse::<i32>().ok()? - 1;
        return Some(y * 12 + m + if is_end { 1 } else { 0 });
    }
    if let Some(c) = DMY.captures(&t) {
        let m: i32 = c[1].parse::<i32>().ok()? - 1;
        let y: i32 = c[2].parse().ok()?;
        return Some(y * 12 + m + if is_end { 1 } else { 0 });
    }
    if let Some(c) = MY.captures(&t) {
        let m: i32 = c[1].parse::<i32>().ok()? - 1;
        let y: i32 = c[2].parse().ok()?;
        return Some(y * 12 + m + if is_end { 1 } else { 0 });
    }
    if let Some(c) = MON_Y.captures(&t) {
        let m = calendar_month(&c[1], if is_end { -1 } else { 0 });
        let y: i32 = c[2].parse().ok()?;
        return Some(y * 12 + m + if is_end { 1 } else { 0 });
    }
    if let Some(y_m) = YEAR.find(&t) {
        let y: i32 = y_m.as_str().parse().ok()?;
        let m = calendar_month(&t, if is_end { -1 } else { 0 });
        return Some(y * 12 + m + if is_end { 1 } else { 0 });
    }
    None
}
fn parse_period_range(raw: &str, now: i32) -> Option<(i32, i32)> {
    static SEP: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"(?i)\s*(?:[–—]|\bto\b|\s-\s)\s*").unwrap());
    let parts: Vec<&str> = if let Some(m) = SEP.find(raw) {
        vec![raw[..m.start()].trim(), raw[m.end()..].trim()]
    } else {
        // Fallback for hyphen-only separators like "2021-04-2021-12" or "04/2021-12/2021"
        static SPLIT_DASH: LazyLock<Regex> = LazyLock::new(|| {
            Regex::new(r"^((?:(?:0?[1-9]|1[0-2])[/.-])?(?:19|20)\d\d(?:[/.-](?:0?[1-9]|1[0-2])(?:[/.-](?:0?[1-9]|[12]\d|3[01]))?)?)\s*-\s*(.+)$").unwrap()
        });
        if let Some(c) = SPLIT_DASH.captures(raw.trim()) {
            vec![c.get(1)?.as_str().trim(), c.get(2)?.as_str().trim()]
        } else {
            return None;
        }
    };
    if parts.len() != 2 {
        return None;
    }
    let start = parse_date_point(parts[0], false, now)?;
    let end = parse_date_point(parts[1], true, now)?.min(now);
    (end > start).then_some((start, end))
}
pub fn parse(s: &str) -> Draft {
    let clean_dates = date_ranges(s);
    let s = clean_dates.as_ref();
    let mut d = Draft {
        skills: skills(s),
        ..Default::default()
    };
    let mut history = std::collections::BTreeSet::new();
    let today = time::OffsetDateTime::now_utc();
    let now = today.year() * 12 + today.month() as i32;
    let mut section = "";
    let mut saw_work_section = false;
    let mut unparsed_work_lines = 0usize;
    let mut previous: Vec<String> = vec![];
    let mut last: Option<usize> = None;
    for input in s.lines() {
        let line = input.trim_matches(|c: char| c.is_whitespace() || "•*|·–—-".contains(c));
        let lower = line.trim_end_matches(':').to_lowercase();
        if line.is_empty() || twin::contact(&lower) {
            continue;
        }
        match lower.as_str() {
            "experience"
            | "professional experience"
            | "employment"
            | "work history"
            | "work experience" => {
                section = "work";
                saw_work_section = true;
                last = None;
                previous.clear();
                continue;
            }
            "education" | "qualifications" => {
                section = "edu";
                last = None;
                continue;
            }
            "skills" | "technical skills" | "core skills" => {
                section = "skills";
                last = None;
                continue;
            }
            "summary" | "profile" | "about me" | "professional summary" => {
                section = "summary";
                last = None;
                continue;
            }
            "projects" | "achievements" | "awards" | "certifications" => {
                section = "projects";
                last = None;
                continue;
            }
            _ => {}
        }
        if section == "edu"
            || lower.contains("b.tech")
            || lower.contains("bachelor")
            || lower.contains("university") && !TITLE.is_match(line)
        {
            if d.education.is_empty() {
                d.education = short(line, 160)
            }
            continue;
        }
        if let Some(m) = PERIOD.find(line) {
            let part = |s: &str| {
                s.trim_matches(|c: char| c.is_whitespace() || "(),|·–—-".contains(c))
                    .to_owned()
            };
            let mut row = part(&line[..m.start()]);
            if row.is_empty() {
                row = previous.join(" | ")
            } else if !TITLE.is_match(&row)
                && previous.last().is_some_and(|v: &String| TITLE.is_match(v))
            {
                row = format!("{} | {row}", previous.last().unwrap())
            }
            let row = row
                .replace(" at ", " | ")
                .replace(" @ ", " | ")
                .replace(" - ", " | ");
            let mut fields = row
                .split(['|', '—', '–', ',', '·'])
                .map(part)
                .filter(|x| !x.is_empty())
                .collect::<Vec<_>>();
            if fields.len() == 1
                && TITLE.is_match(&row)
                && section == "work"
                && previous
                    .last()
                    .is_some_and(|p| !TITLE.is_match(p) && p.len() < 58)
            {
                fields.push(previous.last().unwrap().clone())
            }
            if fields.len() >= 2 && !TITLE.is_match(&fields[0]) && TITLE.is_match(&fields[1]) {
                fields.swap(0, 1)
            }
            if !fields.is_empty()
                && d.experience.len() < 12
                && (TITLE.is_match(&row) || section == "work")
            {
                if let Some((start, end)) = parse_period_range(m.as_str(), now) {
                    history.extend(start..end);
                } else {
                    unparsed_work_lines += 1;
                }
                let detail = part(&line[m.end()..]);
                d.experience.push(ExpEntry {
                    role: short(&fields[0], 100),
                    company: fields.get(1).map(|s| short(s, 100)).unwrap_or_default(),
                    period: m.as_str().into(),
                    detail: short(&detail, 500),
                });
                last = Some(d.experience.len() - 1);
                section = "work";
                previous.clear();
                continue;
            }
        } else if section == "work" && (YEAR.is_match(line) || lower.contains("present")) {
            unparsed_work_lines += 1;
        }
        if line.len() < 90 && TITLE.is_match(line) && d.headline.is_empty() && twin::clean(line) {
            d.headline = short(line, 90)
        }
        if section == "summary" && d.summary.is_empty() && twin::clean(line) {
            d.summary = short(line, 900)
        }
        if line.len() > 18 && twin::clean(line) {
            if line.contains('%')
                || line.contains("×")
                || lower.contains("improved ")
                || lower.contains("increased ")
                || lower.contains("reduced ")
            {
                d.highlights.push(short(line, 300))
            }
            if let Some(i) = last {
                if !TITLE.is_match(line) && d.experience[i].detail.len() < 490 {
                    let old = &d.experience[i].detail;
                    d.experience[i].detail = short(&format!("{old} {line}"), 500)
                }
            }
        }
        previous.push(short(line, 100));
        if previous.len() > 2 {
            previous.remove(0);
        }
    }
    d.target_role = d
        .experience
        .first()
        .map(|e| e.role.clone())
        .unwrap_or_else(|| d.headline.split('|').next().unwrap_or("").trim().to_owned());
    if d.headline.is_empty() {
        d.headline = short(&d.target_role, 90)
    }
    let intro = s
        .lines()
        .take(8)
        .collect::<Vec<_>>()
        .join(" ")
        .to_lowercase();
    d.years = if history.is_empty() {
        years_in(&intro).unwrap_or_default()
    } else {
        (history.len() as f64 * 10. / 12.).round() / 10.
    }
    .min(75.0);
    for (token, slug) in [
        ("bangalore", "bengaluru"),
        ("bengaluru", "bengaluru"),
        ("hyderabad", "hyderabad"),
        ("pune", "pune"),
        ("mumbai", "mumbai"),
        ("delhi", "delhi-ncr"),
        ("chennai", "chennai"),
    ] {
        if has(&intro, token) {
            d.city = slug.into();
            break;
        }
    }
    d.highlights.truncate(10);
    if saw_work_section && d.experience.is_empty() {
        d.warnings.push("We found a Work Experience section but could not parse any roles or dates automatically. Add or verify your roles manually before saving.".into());
    } else if unparsed_work_lines > 0 && d.experience.is_empty() {
        d.warnings.push("Some experience dates could not be parsed automatically. Review the dates and total years manually.".into());
    }
    if let Some(h) = d.highlights.first() {
        d.suggestions.push(format!(
            "What did you personally change to achieve this result — {}?",
            short(h, 110).trim_end_matches(['.', '?', '!'])
        ))
    }
    if let Some(e) = d.experience.first() {
        d.suggestions.push(format!(
            "What was the hardest problem you solved as {}?",
            e.role
        ))
    }
    if let Some(skill) = d.skills.first() {
        d.suggestions.push(format!(
            "Which project best demonstrates your work with {skill}?"
        ))
    }
    d
}
pub fn merge(u: &mut User, d: Draft) -> Result<(), &'static str> {
    let p = &mut u.tw;
    if d.years > 75.0 || d.years < 0.0 || d.experience.len() > 12 {
        return Err("Review the experience dates and years.");
    }
    for s in [&d.headline, &d.summary, &d.target_role, &d.education] {
        if !s.is_empty() && !twin::clean(s) {
            return Err("Remove private contact or pay details from the selected fields.");
        }
    }
    if !d.headline.trim().is_empty() {
        p.headline = short(&d.headline, 90)
    }
    if !d.target_role.trim().is_empty() {
        p.target_role = short(&d.target_role, 80)
    }
    if !d.summary.trim().is_empty() {
        p.summary = short(&d.summary, 1000)
    }
    if !d.education.trim().is_empty() {
        p.education = short(&d.education, 160)
    }
    if [
        "bengaluru",
        "hyderabad",
        "pune",
        "chennai",
        "mumbai",
        "delhi-ncr",
    ]
    .contains(&d.city.as_str())
    {
        p.city = d.city
    }
    if d.years > 0.0 {
        u.twin.prefs.years = d.years;
        p.exp_band = if d.years < 1.0 {
            "fresher"
        } else if d.years < 3.0 {
            "junior"
        } else if d.years < 6.0 {
            "mid"
        } else {
            "senior"
        }
        .into()
    }
    for mut e in d.experience {
        e.period = date_ranges(&e.period).into_owned();
        if !twin::clean(&format!(
            "{} {} {} {}",
            e.role, e.company, e.detail, e.period
        )) || e.role.trim().is_empty()
            || e.period.trim().is_empty()
        {
            return Err("Review the selected job entries and remove private details.");
        }
        let entry = ExpEntry {
            role: short(&e.role, 100),
            company: short(&e.company, 100),
            period: short(&e.period, 75),
            detail: short(&e.detail, 500),
        };
        if let Some(old) = p.experience.iter_mut().find(|x| {
            x.role == entry.role && x.company == entry.company && x.period == entry.period
        }) {
            *old = entry
        } else if p.experience.len() < 12 {
            p.experience.push(entry)
        } else {
            return Err("You can keep 12 jobs. Remove an older job first.");
        }
    }
    Ok(())
}
