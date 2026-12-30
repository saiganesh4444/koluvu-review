//! Resolve conversation references against the currently shareable profile.
//! Client history is questions only. Never repeat a claim from a question.
use crate::{
    identity::*,
    state::AppState,
    store::User,
    twin::{self, any, Answer},
};
use regex::Regex;
use std::sync::LazyLock;

pub fn prompts(u: &User) -> Vec<String> {
    let p = &u.tw;
    let mut v = vec![];
    if p.target_role.is_empty() {
        v.push("What role do you want next?".to_owned())
    }
    if let Some(s) = p.stories.iter().find(|s| !s.done) {
        v.push(format!("What changed after your work on {}?", s.title))
    }
    if let Some(h) = p.highlights.first() {
        v.push(format!(
            "What did you personally do to achieve this result — {}?",
            short(h, 110).trim_end_matches(['.', '?', '!'])
        ))
    }
    if let Some(e) = p.experience.first() {
        v.push(format!(
            "Which decision made the biggest difference in your work as {}?",
            e.role
        ))
    }
    let examples = work(u).join("\n").to_lowercase();
    if let Some(s) = p.skills.iter().find(|s| !found(&examples, s)) {
        v.push(format!("Where did you apply {s}, and what changed?"))
    }
    if v.is_empty() {
        v.push("What work are you proudest of, and what changed because of it?".into())
    }
    v.retain(|q| !u.twin.facts.iter().any(|f| f.prompt == *q));
    v.truncate(3);
    v
}

fn focus(q: &str) -> &'static str {
    if any(
        q,
        &[
            "results",
            "result",
            "impact",
            "outcomes",
            "outcome",
            "numbers",
            "difference",
            "changed",
            "metrics",
            "achieve",
            "achieved",
            "effect",
            "measurable",
            "improvement",
        ],
    ) {
        return "result";
    }
    if any(
        q,
        &[
            "trade",
            "tradeoff",
            "tradeoffs",
            "compromise",
            "sacrifice",
            "give up",
            "drawbacks",
            "cost",
        ],
    ) {
        return "trade";
    }
    if any(
        q,
        &[
            "tools",
            "technology",
            "technologies",
            "languages",
            "tech stack",
            "stack",
            "frameworks",
        ],
    ) {
        return "tools";
    }
    if any(
        q,
        &[
            "personally",
            "implement",
            "implemented",
            "contribution",
            "contribute",
            "your part",
            "responsible",
            "responsibilities",
            "your involvement",
            "what did you do",
            "your role in",
        ],
    ) {
        return "work";
    }
    if any(
        q,
        &[
            "problem",
            "challenge",
            "challenges",
            "went wrong",
            "obstacle",
            "situation",
        ],
    ) {
        return "problem";
    }
    ""
}
fn follow(q: &str) -> bool {
    let topic = focus(q);
    !topic.is_empty()
        || any(
            q,
            &[
                "that",
                "it",
                "those",
                "there",
                "this",
                "more",
                "then",
                "why",
                "how so",
                "what else",
                "elaborate",
                "expand",
                "next step",
            ],
        )
}
fn subject(q: &str) -> bool {
    any(
        q,
        &[
            "project",
            "projects",
            "achievement",
            "achievements",
            "success",
            "accomplishment",
            "proud",
            "example",
            "story",
            "built",
            "portfolio",
            "case study",
            "accomplishments",
            "accomplish",
            "proudest",
        ],
    )
}
fn about_work(q: &str) -> String {
    q.replace("portfolio project", "project")
        .replace("portfolio work", "project")
        .replace("case study", "project")
        .replace("accomplishments", "projects")
        .replace("top achievement", "project")
        .replace("greatest achievement", "project")
        .replace("biggest achievement", "project")
        .replace("most proud of", "proudest project")
        .replace("most successful", "best")
        .replace("achievement", "project")
        .replace("accomplishment", "project")
}
fn chop(s: &str) -> Vec<&str> {
    static END: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"[.!?](?:\s+|$)|\n+").unwrap());
    let mut start = 0;
    let mut lines = vec![];
    for m in END.find_iter(s) {
        let piece = s[start..m.end()].trim();
        if !piece.is_empty() {
            lines.push(piece)
        }
        start = m.end()
    }
    if !s[start..].trim().is_empty() {
        lines.push(s[start..].trim())
    }
    lines
}
fn related(u: &User, chosen: &Answer) -> Vec<String> {
    let mut docs = vec![chosen.answer.clone()];
    if !u.tw.share_experience {
        return docs;
    }
    let main = twin::words(&chosen.answer);
    let shared = |s: &str| {
        twin::words(s)
            .into_iter()
            .filter(|w| {
                main.contains(w)
                    && !matches!(
                        w.as_str(),
                        "improve"
                            | "performance"
                            | "project"
                            | "first"
                            | "time"
                            | "users"
                            | "build"
                            | "built"
                            | "new"
                    )
            })
            .count()
    };
    for e in work(u) {
        if shared(&e) >= 2 && !chosen.answer.contains(&e) && !docs.contains(&e) {
            docs.push(e)
        }
    }
    docs
}
fn focus_answer(u: &User, base: Answer, q: &str) -> Answer {
    if base.missing || base.source == "Sharing settings" {
        return base;
    }
    let mode = focus(q);
    if mode == "" {
        return base;
    }
    let docs = related(u, &base);
    if mode == "tools" {
        let corpus = docs.join(" ").to_lowercase();
        let mut list = skills(&corpus);
        list.retain(|s| {
            u.tw.skills.iter().any(|x| x.eq_ignore_ascii_case(s))
                || chop(&corpus).iter().any(|line| {
                    found(line, s)
                        && any(
                            line,
                            &[
                                "using",
                                "used",
                                "with",
                                "built",
                                "in",
                                "wrote",
                                "stack",
                                "implemented",
                                "developed",
                                "designed",
                            ],
                        )
                })
        });
        for s in &u.tw.skills {
            if found(&docs.join(" ").to_lowercase(), s) && !list.contains(s) {
                list.push(s.clone())
            }
        }
        if !list.is_empty() {
            return Answer::from(
                "Project evidence",
                format!(
                    "The tools I’ve documented for this work include {}.",
                    list.join(", ")
                ),
            );
        }
    }
    for doc in &docs {
        for sentence in chop(doc) {
            let s = sentence.to_lowercase();
            let ok = match mode {
                "result" => {
                    s.contains('%')
                        || any(
                            &s,
                            &[
                                "rose",
                                "fell",
                                "grew",
                                "improved",
                                "cut",
                                "saved",
                                "reduced",
                                "increased",
                                "doubled",
                                "boosted",
                                "result",
                                "decreased",
                                "faster",
                                "reached",
                                "raised",
                                "from",
                                "lowered",
                                "shipped",
                                "launched",
                            ],
                        )
                }
                "trade" => any(
                    &s,
                    &[
                        "trade",
                        "dropped a",
                        "dropped the",
                        "instead",
                        "chose",
                        "gave up",
                        "compromise",
                        "used more",
                        "sacrificed",
                        "cost",
                        "opted",
                        "gave up",
                        "longer",
                        "skipped",
                    ],
                ),
                "work" => any(
                    &s,
                    &[
                        "built",
                        "rebuilt",
                        "designed",
                        "added",
                        "led",
                        "implemented",
                        "shipped",
                        "created",
                        "owned",
                        "migrated",
                        "wrote",
                        "managed",
                        "introduced",
                        "automated",
                        "developed",
                        "changed",
                        "delivered",
                        "optimized",
                        "replaced",
                    ],
                ),
                "problem" => any(
                    &s,
                    &[
                        "problem",
                        "challenge",
                        "error",
                        "slow",
                        "dropped",
                        "struggled",
                        "failure",
                        "failed",
                        "missing",
                        "unable",
                        "difficult",
                        "couldn’t",
                        "couldn't",
                        "high",
                        "blocked",
                    ],
                ),
                _ => false,
            };
            if ok {
                return Answer::from(
                    if doc == &base.answer {
                        &base.source
                    } else {
                        "Related work"
                    },
                    sentence,
                );
            }
        }
    }
    Answer::unknown()
}
fn custom(u: &User, q: &str) -> Option<Answer> {
    if !u.tw.share_experience {
        return None;
    }
    let normed = norm(q);
    u.twin
        .facts
        .iter()
        .rev()
        .find(|f| !f.prompt.is_empty() && norm(&f.prompt) == normed)
        .map(|f| Answer::from(&f.kind, f.text.clone()))
}
fn word_number(tok: &str) -> Option<f64> {
    match tok.trim().to_lowercase().as_str() {
        "half" => Some(0.5),
        "one" | "a" | "an" => Some(1.0),
        "two" => Some(2.0),
        "three" => Some(3.0),
        "four" => Some(4.0),
        "five" => Some(5.0),
        "six" => Some(6.0),
        "seven" => Some(7.0),
        "eight" => Some(8.0),
        "nine" => Some(9.0),
        "ten" => Some(10.0),
        "eleven" => Some(11.0),
        "twelve" => Some(12.0),
        "fifteen" => Some(15.0),
        "twenty" => Some(20.0),
        other => other.parse::<f64>().ok(),
    }
}

fn extract_count(text: &str, nouns: &[&str]) -> Option<f64> {
    let toks: Vec<&str> = text
        .split(|c: char| !c.is_alphanumeric() && c != '.')
        .filter(|s| !s.is_empty())
        .collect();
    for i in 0..toks.len() {
        let low = toks[i].to_lowercase();
        if nouns.iter().any(|n| *n == low) {
            if i > 0 {
                if let Some(v) = word_number(toks[i - 1]) {
                    return Some(v);
                }
            }
            if i > 1 && matches!(toks[i - 1].to_lowercase().as_str(), "plus" | "more" | "senior" | "react" | "frontend" | "backend" | "software" | "full") {
                if let Some(v) = word_number(toks[i - 2]) {
                    return Some(v);
                }
            }
        }
    }
    None
}

fn verify_compound_claim(u: &User, q: &str) -> Option<Answer> {
    let lower = q.to_lowercase();
    let asks_lead = any(
        &lower,
        &[
            "did you lead",
            "have you led",
            "have you managed",
            "did you manage",
            "ever managed",
            "ever led",
            "direct reports",
            "engineering team",
            "team of",
            "managed a team",
            "led a team",
            "manage a team",
            "lead a team",
            "leadership",
        ],
    );
    let team_req = extract_count(&lower, &["engineers", "developers", "devs", "people", "reports", "members"])
        .filter(|v| *v >= 2.0);
    let yrs_req = extract_count(&lower, &["years", "year", "yrs", "yr"]).filter(|v| *v >= 1.0);
    let asks_fact = asks_lead
        || (team_req.is_some()
            && any(&lower, &["did you", "have you", "do you", "were you", "can you", "lead", "led", "manage", "managed"]));
    if !asks_fact {
        return None;
    }
    if !u.tw.share_experience {
        return Some(Answer::withheld());
    }
    let req_skills = skills(&lower);
    let mut docs = work(u);
    if !u.tw.summary.trim().is_empty() && twin::clean(&u.tw.summary) {
        docs.push(u.tw.summary.clone());
    }
    for e in &u.tw.experience {
        if !e.role.is_empty() {
            docs.push(format!("{} at {} ({}) {}", e.role, e.company, e.period, e.detail));
        }
    }
    for doc in &docs {
        let dl = doc.to_lowercase();
        let has_lead = !asks_lead
            || any(
                &dl,
                &[
                    "led",
                    "lead",
                    "managed",
                    "manage",
                    "direct reports",
                    "supervised",
                    "headed",
                    "engineering manager",
                    "team lead",
                    "tech lead",
                ],
            );
        let has_skill = req_skills.is_empty() || req_skills.iter().all(|sk| found(&dl, sk));
        let has_team = team_req.is_none_or(|n| {
            extract_count(&dl, &["engineers", "developers", "devs", "people", "reports", "members", "team"])
                .is_some_and(|got| got >= n)
        });
        let has_yrs = yrs_req.is_none_or(|n| {
            extract_count(&dl, &["years", "year", "yrs", "yr"]).is_some_and(|got| got >= n)
                || u.twin.prefs.years >= n && has_lead && has_skill && has_team
        });
        if has_lead && has_skill && has_team && has_yrs && !twin::is_non_professional_only(&dl, &req_skills.first().cloned().unwrap_or_default()) {
            return Some(Answer::from("Work evidence", doc.clone()));
        }
    }
    let mut missing_parts = vec![];
    if asks_lead {
        missing_parts.push("leadership/management scope".to_string());
    }
    if let Some(n) = team_req {
        missing_parts.push(format!("team size ({n:.0}+)"));
    }
    if let Some(y) = yrs_req {
        missing_parts.push(format!("duration ({y:.0}+ years)"));
    }
    if !req_skills.is_empty() {
        missing_parts.push(req_skills.join(", "));
    }
    Some(Answer {
        answer: format!(
            "I haven’t shared enough evidence to confirm {}.",
            if missing_parts.is_empty() {
                "those details".into()
            } else {
                missing_parts.join(", ")
            }
        ),
        source: "Needs my input".into(),
        missing: true,
    })
}

fn select(u: &User, q: &str, history: &str) -> Option<Answer> {
    let p = &u.twin.prefs;
    let text = q.to_lowercase();
    let q = text.as_str();
    if p.blocks(q)
        || p.hide_city && any(q, &["city", "cities", "location", "locations", "based", "where do you live"])
        || p.hide_target && any(q, &["looking for", "target role", "next role"])
        || p.hide_company && any(q, &["company", "companies", "employer", "employers", "current employer", "where do you work"])
        || p.hide_projects() && any(q, &["project", "projects", "case study", "case studies", "portfolio project"])
    {
        return Some(Answer::withheld());
    }
    if let Some(a) = custom(u, q) {
        return Some(a);
    }
    let wants_city = any(
        q,
        &[
            "where do you want",
            "where would you like",
            "where are you willing",
            "where are you open",
            "where are you targeting",
            "preferred cities",
            "preferred location",
            "preferred locations",
            "location preferences",
            "preferred city",
            "preferred places",
            "target cities",
            "target city",
            "target locations",
            "target location",
            "desired cities",
            "desired locations",
            "ideal cities",
            "ideal locations",
            "work locations",
            "locations you prefer",
            "cities you prefer",
            "cities do you prefer",
            "cities are you targeting",
            "cities do you want",
            "cities are you open",
            "locations",
            "open to working",
            "willing to work",
            "which cities",
            "which city",
            "work in",
            "open to work in",
        ],
    );
    if wants_city && !twin::pay(q) {
        if p.hide_city || p.blocks("location") {
            return Some(Answer::withheld());
        }
        if !p.locations.is_empty() {
            return Some(Answer::from(
                "Preferences",
                format!("My preferred locations are {}.", p.locations),
            ));
        }
        if !u.tw.city.is_empty() {
            return Some(Answer::from(
                "Profile",
                format!(
                    "My preferred location is {}.",
                    crate::data::slug_city_name(&u.tw.city)
                ),
            ));
        }
        return Some(Answer::unknown());
    }
    if any(
        q,
        &[
            "what kind of job",
            "what job",
            "job do you want",
            "what jobs",
            "what roles",
            "target roles",
            "which jobs",
            "which roles",
            "opportunities are you open",
            "kind of work",
            "what do you want next",
            "job preferences",
            "what position",
            "next job",
            "looking for",
            "what role",
            "which role",
            "target role",
            "career goals",
            "next role",
            "kind of role",
            "ideal job",
            "preferred role",
        ],
    ) && !twin::pay(q)
    {
        if p.hide_target || p.blocks("target role") {
            return Some(Answer::withheld());
        }
        let mut list = Vec::new();
        for role in std::iter::once(u.tw.target_role.as_str()).chain(pieces(&p.roles)) {
            if !role.is_empty() && !list.iter().any(|s: &&str| s.eq_ignore_ascii_case(role)) {
                list.push(role)
            }
        }
        return Some(if list.is_empty() {
            Answer::unknown()
        } else {
            Answer::from(
                "Profile",
                format!("I’m interested in these roles — {}.", list.join(", ")),
            )
        });
    }
    if any(
        q,
        &[
            "notice",
            "available",
            "availability",
            "when could",
            "when can",
            "how soon",
            "when would",
            "start date",
            "joining",
            "open to a move",
            "start working",
            "need to start",
            "days to start",
            "days to join",
            "time to start",
            "time to join",
            "earliest start",
            "start timeline",
            "lead time",
            "soonest",
            "before you can start",
            "days would you need",
        ],
    ) || (any(q, &["how many days", "how long"]) && any(q, &["start", "join", "notice"]))
    {
        let mut details = vec![];
        if p.share_status && !p.availability().is_empty() {
            details.push(p.availability())
        }
        if u.tw.share_notice && !u.tw.notice_period.is_empty() {
            details.push(format!("My notice period is {}.", u.tw.notice_period))
        } else if u.tw.share_notice && p.max_days > 0 {
            details.push(format!("I can start within {} days.", p.max_days))
        }
        return Some(if details.is_empty() {
            Answer::withheld()
        } else {
            Answer::from("Availability", details.join(" "))
        });
    }
    if any(
        q,
        &["how many years", "years of experience", "how long have"],
    ) {
        return Some(if !u.tw.share_experience {
            Answer::withheld()
        } else if p.years > 0.0 {
            Answer::from(
                "Profile",
                format!("I have {} years of professional experience.", p.years),
            )
        } else {
            twin::answer(u, "work history", "")
        });
    }
    if any(
        q,
        &[
            "introduce yourself",
            "who are you",
            "about yourself",
            "tell me about you",
            "summarize your background",
            "professional identity",
        ],
    ) {
        let bits = [&p.opening, &u.tw.summary, &u.tw.headline]
            .into_iter()
            .filter(|a| !a.is_empty())
            .take(2)
            .map(|a| a.as_str())
            .collect::<Vec<_>>();
        if !bits.is_empty() {
            return Some(Answer::from("Profile", bits.join(" ")));
        }
    }
    if twin::pay(q)
        || twin::notice(q)
        || twin::sensitive(q)
        || any(
            q,
            &[
                "name",
                "contact",
                "where",
                "email",
                "education",
                "address",
                "location",
                "relocate",
                "phone",
                "age",
                "links",
                "website",
                "github",
            ],
        )
    {
        return None;
    }
    if let Some(claim) = verify_compound_claim(u, q) {
        return Some(claim);
    }
    let query = about_work(q);
    let current = twin::answer(u, &query, "");
    let is_follow = follow(q);
    let mut base = None;
    if is_follow && !history.is_empty() && skills(q).is_empty() {
        for prev in history.lines().rev().take(6) {
            if p.blocks(prev) {
                break;
            }
            let prev = about_work(&prev.to_lowercase());
            if follow(&prev) && !subject(&prev) && skills(&prev).is_empty() {
                continue;
            }
            let a = twin::answer(u, &prev, "");
            if a.missing {
                break;
            }
            if !matches!(
                a.source.as_str(),
                "Sharing settings" | "Profile" | "Twinny" | "Skills"
            ) {
                base = Some(a)
            }
            break;
        }
    }
    if current.source == "Sharing settings" {
        return Some(current);
    }
    // Specific factual questions must have explicit support in the relevant story.
    let probes: &[&[&str]] = &[
        &[
            "a/b",
            "a b test",
            "ab testing",
            "split test",
            "control group",
            "randomized experiment",
        ],
        &[
            "baseline",
            "before the redesign",
            "original conversion",
            "starting conversion",
        ],
        &[
            "direct reports",
            "reported to you",
            "team size",
            "how many engineers",
            "how many people",
            "how many developers",
        ],
        &["teammates", "other team members", "rest of the team"],
        &["budget", "cost in rupees", "project cost"],
        &[
            "statistically significant",
            "p-value",
            "statistical significance",
        ],
        &[
            "how did you measure",
            "how was it measured",
            "how did you validate",
            "how did you verify",
            "measured using",
            "tracked using",
            "validated with",
        ],
    ];
    if let Some(terms) = probes
        .iter()
        .find(|terms| terms.iter().any(|s| q.contains(s)))
    {
        if !u.tw.share_experience {
            return Some(Answer::withheld());
        }
        let anchor = base.as_ref().unwrap_or(&current);
        if anchor.missing || anchor.source == "Skills" {
            return Some(Answer::unknown());
        }
        let docs = related(u, anchor);
        for doc in &docs {
            for line in chop(doc) {
                if terms.iter().any(|s| line.to_lowercase().contains(s)) {
                    return Some(Answer::from("Work evidence", line));
                }
            }
        }
        return Some(Answer::unknown());
    }
    if is_follow
        && !subject(q)
        && base.is_some()
        && !any(
            q,
            &[
                "how did you improve",
                "how do you measure",
                "how did you measure",
            ],
        )
    {
        return Some(focus_answer(u, base.unwrap(), q));
    }
    if subject(q)
        && current.missing
        && u.tw.share_experience
        && skills(q).is_empty()
        && any(
            q,
            &[
                "proud",
                "proudest",
                "greatest",
                "accomplishment",
                "achievement",
                "achievements",
                "best",
                "project story",
            ],
        )
    {
        if let Some(a) = work(u)
            .into_iter()
            .max_by_key(|s| usize::from(s.contains('%')))
        {
            return Some(Answer::from("Work example", a));
        }
    }
    if current.missing || current.source == "Skills" && subject(q) {
        return None;
    }
    if matches!(focus(q), "result" | "trade" | "work" | "problem")
        && !any(q, &["how did", "how have", "how do"])
    {
        return Some(focus_answer(u, current, q));
    }
    if query != q {
        return Some(current);
    }
    None
}

fn parts(text: &str) -> Vec<String> {
    static SPLIT: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)\s+(?:and|also|plus|then)\s+(?:the specific |the )?(technologies|tools|frameworks|what|why|which|how|when|where|who|can|could|are|do|did|tell|describe|explain|your)\b").unwrap()
    });
    let mut out = vec![];
    let all = SPLIT.replace_all(text, "?$1");
    for q in all
        .split(['?', ';', '\n'])
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        let low = q.to_lowercase();
        let mut topics = vec![];
        for (flag, topic) in [
            (twin::pay(&low), "expected pay"),
            (twin::notice(&low), "notice period"),
            (
                any(&low, &["location", "city", "locations", "cities"]),
                if any(&low, &["preferred", "prefer", "cities", "locations"]) {
                    "preferred locations"
                } else {
                    "location"
                },
            ),
            (any(&low, &["skills", "skill set", "tech stack"]), "skills"),
            (
                any(
                    &low,
                    &[
                        "looking for",
                        "role",
                        "roles",
                        "job do you want",
                        "role preference",
                    ],
                ),
                "target role",
            ),
            (any(&low, &["relocation", "relocate"]), "relocation"),
        ] {
            if flag {
                topics.push(topic.to_string())
            }
        }
        if topics.len() > 1 && (low.contains(" and ") || low.contains(',') || low.contains(" & ")) {
            out.extend(topics)
        } else {
            out.push(q.to_string())
        }
    }
    if out.is_empty() {
        out.push(text.to_owned())
    }
    out.truncate(6);
    out
}
pub fn unanswered(u: &User, text: &str, prior: &str) -> Vec<String> {
    let v = visible(u);
    let mut context = prior.to_owned();
    let mut gaps = vec![];
    let parts = parts(text);
    for s in &parts {
        if answer_visible(&v, s, &context).missing {
            let question = if parts.len() == 1 {
                text.trim().to_string()
            } else {
                format!("{s}?")
            };
            gaps.push(short(&question, 300))
        }
        context.push('\n');
        context.push_str(s);
    }
    gaps
}
pub fn learned_style(u: &User) -> &'static str {
    let entries = u
        .twin
        .facts
        .iter()
        .rev()
        .filter(|f| matches!(f.kind.as_str(), "Project" | "Answer"))
        .take(15)
        .collect::<Vec<_>>();
    if entries.len() < 2 {
        return "";
    }
    let lines = entries
        .iter()
        .flat_map(|e| chop(&e.text))
        .collect::<Vec<_>>();
    let contractions = lines
        .iter()
        .filter(|s| s.contains('’') || s.contains('\'') || s.contains('!'))
        .count();
    let stats = lines
        .iter()
        .filter(|s| s.contains('%') || s.contains(" ms") || s.contains("×"))
        .count();
    if stats * 3 >= lines.len().max(1) {
        "technical"
    } else if contractions * 4 >= lines.len().max(1) {
        "warm"
    } else if lines
        .iter()
        .map(|s| s.split_whitespace().count())
        .sum::<usize>()
        < lines.len() * 12
    {
        "concise"
    } else {
        "formal"
    }
}
fn polish_clause(s: &str) -> String {
    let trimmed = s.trim();
    for verb in [
        "Built ",
        "Designed ",
        "Created ",
        "Led ",
        "Managed ",
        "Implemented ",
        "Reduced ",
        "Improved ",
        "Shipped ",
        "Owned ",
        "Automated ",
        "Developed ",
        "Architected ",
        "Migrated ",
        "Rebuilt ",
    ] {
        if let Some(rest) = trimmed.strip_prefix(verb) {
            return format!("I {} {rest}", verb.trim().to_lowercase());
        }
    }
    trimmed.to_owned()
}
pub(crate) fn first_person_polish(answer: &str) -> String {
    let trimmed = answer.trim();
    if let Some((head, tail)) = trimmed.split_once(" — ") {
        let p = polish_clause(tail);
        if p != tail.trim() {
            return format!("{} — {p}", head.trim_end());
        }
    }
    polish_clause(trimmed)
}
fn style(u: &User, mut a: Answer) -> Answer {
    if a.missing || a.source == "Sharing settings" {
        return a;
    }
    a.answer = first_person_polish(&a.answer);
    let inferred = if u.twin.prefs.learn_style {
        learned_style(u)
    } else {
        ""
    };
    let new = match if inferred.is_empty() {
        u.twin.prefs.tone.as_str()
    } else {
        inferred
    } {
        "concise" => chop(&a.answer)
            .into_iter()
            .take(2)
            .collect::<Vec<_>>()
            .join(" "),
        "warm" => a
            .answer
            .replace("I am ", "I’m ")
            .replace("I have ", "I’ve ")
            .replace("I would ", "I’d ")
            .replace("On my project “", "One example is my project “"),
        "formal" => a
            .answer
            .replace("I’m ", "I am ")
            .replace("I’ve ", "I have ")
            .replace("I’d ", "I would ")
            .replace("I’m", "I am")
            .replace("didn’t ", "did not ")
            .replace("On my project “", "My work on “"),
        "technical" => {
            let lines = chop(&a.answer);
            let mut sorted = lines.clone();
            sorted.sort_by_key(|s| !s.contains('%'));
            sorted.join(" ")
        }
        _ => a.answer.clone(),
    };
    let phrasing: Vec<_> = u
        .twin
        .prefs
        .phrasing
        .lines()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .take(3)
        .collect();
    let index = match a.source.as_str() {
        "Profile" | "Availability" => 0,
        "Project" | "Related work" | "Work example" | "Project evidence" => 1,
        _ => 2,
    };
    a.answer = if let Some(lead) = phrasing.get(index) {
        format!("{lead} {new}")
    } else {
        new
    };
    a
}
fn join(u: &User, items: Vec<Answer>) -> Answer {
    let mut sources = vec![];
    let mut replies = vec![];
    let mut missing = false;
    for a in items {
        let a = if u.twin.prefs.blocks(&a.answer) {
            Answer::withheld()
        } else {
            a
        };
        if !sources.contains(&a.source) {
            sources.push(a.source.clone())
        }
        missing |= a.missing;
        let a = if replies.is_empty()
            || matches!(u.twin.prefs.tone.as_str(), "concise" | "technical")
        {
            style(u, a)
        } else {
            a
        };
        if !replies.contains(&a.answer) {
            replies.push(a.answer)
        }
    }
    Answer {
        answer: replies.join("\n\n"),
        source: sources.join(" · "),
        missing,
    }
}
fn answer_visible(u: &User, s: &str, h: &str) -> Answer {
    select(u, s, h).unwrap_or_else(|| twin::answer(u, s, ""))
}
pub fn interview(u: &User, q: &str, history: &str) -> Answer {
    let mut history = history.to_owned();
    let mut answers = vec![];
    for s in parts(q) {
        answers.push(answer_visible(u, &s, &history));
        history.push('\n');
        history.push_str(&s);
    }
    join(u, answers)
}
pub async fn reply(st: &AppState, u: &User, text: &str, prior: &str) -> Answer {
    let u = visible(u);
    let mut prior = prior
        .lines()
        .filter(|s| !u.twin.prefs.blocks(s) && !twin::sensitive(s))
        .collect::<Vec<_>>()
        .join("\n");
    let mut items = vec![];
    for s in parts(text) {
        let a = if let Some(a) = select(&u, &s, &prior) {
            a
        } else if items.is_empty() {
            twin::converse(st, &u, &about_work(&s.to_lowercase()), "").await
        } else {
            twin::answer(&u, &s, "")
        };
        prior.push('\n');
        prior.push_str(&s);
        items.push(a)
    }
    join(&u, items)
}
