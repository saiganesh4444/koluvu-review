//! A brief belongs to the employer who wrote it. Only the candidate can
//! release the exact evidence and identity reviewed in an invitation.
use crate::{
    dashboard::dash_ctx,
    state::*,
    store::{new_token, Db, User},
    twin::{self, failure, Answer},
};
use axum::{
    extract::State,
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{collections::HashMap, sync::Arc};

#[derive(Default, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct Details {
    company: String,
    title: String,
    location: String,
    pay: String,
    start: String,
    summary: String,
    required: Vec<String>,
    preferred: Vec<String>,
    questions: Vec<String>,
    strict: Vec<String>,
}
#[derive(Clone, Serialize, Deserialize)]
pub struct Brief {
    id: String,
    owner: u64,
    sender: String,
    details: Details,
    runs: u32,
    invites: Vec<Invite>,
    declined: Vec<u64>,
}
#[derive(Clone, Serialize, Deserialize)]
struct Invite {
    candidate: u64,
    token: String,
    approved: bool,
    report: Report,
}
#[derive(Clone, PartialEq, Eq, Serialize, Deserialize)]
struct Report {
    name: String,
    email: String,
    score: u32,
    checks: Vec<Check>,
    #[serde(default)]
    strict_gap: bool,
    #[serde(default)]
    gaps: Vec<String>,
}
#[derive(Clone, PartialEq, Eq, Serialize, Deserialize)]
struct Check {
    category: String,
    question: String,
    evidence: Answer,
    #[serde(default)]
    status: String,
}

fn word_num(s: &str) -> Option<f64> {
    match s.trim().to_lowercase().as_str() {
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

fn parse_duration_years(text: &str) -> Option<f64> {
    let lower = text.to_lowercase();
    let toks: Vec<&str> = lower
        .split(|c: char| !c.is_alphanumeric() && c != '.')
        .filter(|s| !s.is_empty())
        .collect();
    for i in 0..toks.len() {
        let unit = toks[i];
        if matches!(unit, "year" | "years" | "yr" | "yrs") {
            for back in 1..=5 {
                if i >= back {
                    if let Some(v) = word_num(toks[i - back]) {
                        if (0.1..=40.0).contains(&v) {
                            return Some(v);
                        }
                    }
                }
            }
        }
        if matches!(unit, "month" | "months" | "mo" | "mos") && i >= 1 {
            if let Some(v) = word_number_months(toks[i - 1]) {
                return Some((v / 12.0 * 10.0).round() / 10.0);
            }
        }
    }
    None
}

fn word_number_months(s: &str) -> Option<f64> {
    let v = word_num(s)?;
    (1.0..=120.0).contains(&v).then_some(v)
}

fn parse_team_size(text: &str) -> Option<f64> {
    let lower = text.to_lowercase();
    let toks: Vec<&str> = lower
        .split(|c: char| !c.is_alphanumeric() && c != '.')
        .filter(|s| !s.is_empty())
        .collect();
    for i in 0..toks.len() {
        if matches!(
            toks[i],
            "developers" | "engineers" | "devs" | "people" | "reports" | "members"
        ) && i >= 1
        {
            if let Some(v) = word_num(toks[i - 1]) {
                if v >= 2.0 {
                    return Some(v);
                }
            }
            if i >= 2
                && matches!(
                    toks[i - 1],
                    "react" | "frontend" | "backend" | "software" | "senior" | "junior"
                )
            {
                if let Some(v) = word_num(toks[i - 2]) {
                    if v >= 2.0 {
                        return Some(v);
                    }
                }
            }
        }
    }
    None
}

struct MandatoryReqs {
    min_years: Option<f64>,
    require_professional: bool,
    mgmt_required: bool,
    mgmt_team: Option<f64>,
    mgmt_years: Option<f64>,
}

fn extract_mandatory_reqs(summary: &str) -> MandatoryReqs {
    let mut out = MandatoryReqs {
        min_years: None,
        require_professional: false,
        mgmt_required: false,
        mgmt_team: None,
        mgmt_years: None,
    };
    for sentence in summary.split(['.', '\n', ';']) {
        let low = sentence.to_lowercase();
        let is_mgmt = twin::any(
            &low,
            &[
                "managed",
                "managing",
                "management",
                "led a team",
                "lead a team",
                "engineering team",
                "direct reports",
                "people manager",
            ],
        );
        if is_mgmt {
            out.mgmt_required = true;
            if let Some(n) = parse_team_size(&low) {
                out.mgmt_team = Some(out.mgmt_team.map_or(n, |cur| cur.max(n)));
            }
            if let Some(y) = parse_duration_years(&low) {
                out.mgmt_years = Some(out.mgmt_years.map_or(y, |cur| cur.max(y)));
            }
            continue;
        }
        if twin::any(&low, &["professional", "industry", "commercial", "production"]) {
            out.require_professional = true;
        }
        if twin::any(&low, &["mandatory", "must", "required", "minimum", "at least", "years", "yrs"]) {
            if let Some(y) = parse_duration_years(&low) {
                out.min_years = Some(out.min_years.map_or(y, |cur| cur.max(y)));
            }
        }
    }
    out
}

fn candidate_evidence_lines(u: &User) -> Vec<String> {
    let mut lines = crate::identity::work(u);
    if !u.tw.summary.trim().is_empty() {
        lines.push(u.tw.summary.clone());
    }
    for e in &u.tw.experience {
        lines.push(format!("{} at {} ({}) {}", e.role, e.company, e.period, e.detail));
    }
    lines
}

fn validate(d: &Details) -> Result<(), &'static str> {
    for s in [&d.title, &d.company, &d.location, &d.pay, &d.start] {
        if !(2..=110).contains(&s.trim().chars().count()) {
            return Err("Enter the company, role, location, pay range and start window.");
        }
    }
    if !(15..=3000).contains(&d.summary.trim().chars().count()) {
        return Err("Describe the work in 15 to 3,000 characters.");
    }
    if d.required.is_empty()
        || d.required.len() > 10
        || d.preferred.len() > 8
        || d.questions.len() > 5
    {
        return Err("Add 1–10 essential skills, up to 8 optional skills and up to 5 questions.");
    }
    if d.strict.len() > 10
        || d.strict
            .iter()
            .any(|s| !d.required.iter().any(|r| r.eq_ignore_ascii_case(s)))
    {
        return Err("Every non-negotiable skill must appear in the essential list.");
    }
    let mut seen = vec![];
    for s in d.required.iter().chain(&d.preferred).chain(&d.questions) {
        let key = s.trim().to_lowercase();
        let max = if d.questions.contains(s) { 300 } else { 55 };
        if !(1..=max).contains(&key.chars().count()) || seen.contains(&key) || twin::sensitive(&key)
        {
            return Err("Use distinct job-related requirements and questions. Leave out contact and personal information.");
        }
        seen.push(key)
    }
    Ok(())
}
fn screen(d: &Details, u: &User) -> Report {
    use crate::{dialogue, identity, matching};
    let view = identity::visible(u);
    let u = &view;
    let mand = extract_mandatory_reqs(&d.summary);
    let mut checks = vec![];
    let mut gaps = vec![];
    let mut strict_gap = false;
    let mut contradicted_mandatory = false;
    let mut unknown_mandatory = false;
    let mut depth = 0.0;
    let mut core_credit = 0.0;
    let mut bonus = 0;
    for (label, items) in [("Essential", &d.required), ("Preferred", &d.preferred)] {
        for req in items {
            let is_strict = label == "Essential"
                && d.strict.iter().any(|s| s.eq_ignore_ascii_case(req));
            let evidence = if u.twin.prefs.blocks(req) {
                Answer::withheld()
            } else {
                twin::check(u, req)
            };
            let status = if evidence.source == "Sharing settings" {
                "withheld"
            } else if evidence.source == "Contradicted" {
                "contradicted"
            } else if evidence.missing {
                "unknown"
            } else if evidence.source == "Skills" {
                "partial"
            } else {
                "met"
            };
            if label == "Essential" {
                match status {
                    "contradicted" => {
                        if is_strict || mand.require_professional || mand.min_years.is_some() {
                            contradicted_mandatory = true;
                            strict_gap = true;
                            gaps.push(format!("{req}: contradicted by candidate evidence"));
                        }
                    }
                    "unknown" | "withheld" => {
                        if is_strict {
                            strict_gap = true;
                            gaps.push(format!("{req}: missing required evidence"));
                        }
                    }
                    "partial" => {
                        core_credit += 0.30;
                        if is_strict && (mand.require_professional || mand.min_years.is_some()) {
                            unknown_mandatory = true;
                            strict_gap = true;
                            gaps.push(format!("{req}: listed as a skill without work evidence"));
                        }
                    }
                    _ => {
                        core_credit += 1.0;
                        depth += 1.0;
                    }
                }
            } else if matches!(status, "met" | "partial") {
                bonus += 1;
            }
            checks.push(Check {
                category: label.into(),
                question: format!("What work have you done with {req}?"),
                evidence,
                status: status.into(),
            });
        }
    }
    // Validate mandatory duration, professional context, and management claims independently.
    let ev_lines = candidate_evidence_lines(u);
    if let Some(req_years) = mand.min_years {
        let mut prof_years = u.twin.prefs.years;
        let mut intern_only_years = 0.0f64;
        let mut explicit_no_prof = false;
        let mut saw_any_duration = prof_years > 0.0;
        for line in &ev_lines {
            let low = line.to_lowercase();
            if twin::any(
                &low,
                &[
                    "no professional",
                    "no industry",
                    "classroom exercise",
                    "classroom only",
                    "academic only",
                    "coursework only",
                ],
            ) {
                explicit_no_prof = true;
            }
            if let Some(y) = parse_duration_years(&low) {
                saw_any_duration = true;
                let is_intern = twin::any(&low, &["intern", "internship", "classroom", "student", "bootcamp"]);
                if is_intern && mand.require_professional {
                    intern_only_years = intern_only_years.max(y);
                } else {
                    prof_years = prof_years.max(y);
                }
            }
        }
        let (status, answer) = if !u.tw.share_experience {
            strict_gap = true;
            unknown_mandatory = true;
            ("withheld", Answer::withheld())
        } else if explicit_no_prof && prof_years < req_years {
            contradicted_mandatory = true;
            strict_gap = true;
            gaps.push(format!("{req_years:.0}+ yrs professional experience contradicted"));
            (
                "contradicted",
                Answer {
                    answer: "Candidate evidence indicates academic/non-professional experience only.".into(),
                    source: "Contradicted".into(),
                    missing: true,
                },
            )
        } else if prof_years >= req_years {
            (
                "met",
                Answer::from(
                    "Experience",
                    format!("Evidence supports {prof_years:.1} years of relevant experience (requires {req_years:.0}+)."),
                ),
            )
        } else if saw_any_duration {
            contradicted_mandatory = true;
            strict_gap = true;
            let found = if prof_years > 0.0 {
                prof_years
            } else {
                intern_only_years
            };
            gaps.push(format!("Requires {req_years:.0}+ yrs; evidence shows {found:.1} yrs"));
            (
                "contradicted",
                Answer {
                    answer: format!(
                        "Requires {req_years:.0}+ years of {}experience; documented evidence shows {found:.1} year(s){}.",
                        if mand.require_professional { "professional " } else { "" },
                        if prof_years == 0.0 && intern_only_years > 0.0 {
                            " (internship only)"
                        } else {
                            ""
                        }
                    ),
                    source: "Contradicted".into(),
                    missing: true,
                },
            )
        } else {
            unknown_mandatory = true;
            strict_gap = true;
            gaps.push(format!("No evidence for required {req_years:.0}+ yrs experience"));
            (
                "unknown",
                Answer {
                    answer: format!("No duration evidence found for required {req_years:.0}+ years."),
                    source: "Needs my input".into(),
                    missing: true,
                },
            )
        };
        checks.push(Check {
            category: "Mandatory".into(),
            question: format!(
                "{req_years:.0}+ years of {}experience?",
                if mand.require_professional { "professional " } else { "" }
            ),
            evidence: answer,
            status: status.into(),
        });
    }
    if mand.mgmt_required {
        let mut met_line: Option<String> = None;
        let mut contradicted = false;
        for line in &ev_lines {
            let low = line.to_lowercase();
            if twin::any(&low, &["no management", "never managed", "no leadership", "individual contributor only"]) {
                contradicted = true;
            }
            let has_mgmt = twin::any(&low, &["managed", "led", "engineering manager", "team lead", "direct reports", "supervised"]);
            let team_ok = mand.mgmt_team.is_none_or(|n| parse_team_size(&low).is_some_and(|g| g >= n));
            let yrs_ok = mand.mgmt_years.is_none_or(|y| parse_duration_years(&low).is_some_and(|g| g >= y));
            if has_mgmt && team_ok && yrs_ok {
                met_line = Some(line.clone());
                break;
            }
        }
        let label = format!(
            "Managed a team{}{}",
            mand.mgmt_team.map(|n| format!(" of {n:.0}+ developers")).unwrap_or_default(),
            mand.mgmt_years.map(|y| format!(" for {y:.0}+ years")).unwrap_or_default()
        );
        let (status, answer) = if !u.tw.share_experience {
            strict_gap = true;
            unknown_mandatory = true;
            ("withheld", Answer::withheld())
        } else if let Some(line) = met_line {
            ("met", Answer::from("Experience", line))
        } else if contradicted {
            contradicted_mandatory = true;
            strict_gap = true;
            gaps.push(format!("{label}: contradicted"));
            (
                "contradicted",
                Answer {
                    answer: "Candidate evidence indicates no matching management experience.".into(),
                    source: "Contradicted".into(),
                    missing: true,
                },
            )
        } else {
            unknown_mandatory = true;
            strict_gap = true;
            gaps.push(format!("{label}: not substantiated"));
            (
                "unknown",
                Answer {
                    answer: "No evidence found for the required team size, management scope or duration.".into(),
                    source: "Needs my input".into(),
                    missing: true,
                },
            )
        };
        checks.push(Check {
            category: "Mandatory".into(),
            question: format!("{label}?"),
            evidence: answer,
            status: status.into(),
        });
    }
    let mut previous = String::new();
    let mut questions = d.questions.clone();
    let mut auto = vec![
        format!("Tell me about a project where you used {}.", d.required[0]),
        "What was the outcome?".to_owned(),
    ];
    if let Some(skill) = d.required.iter().find(|s| {
        let evidence = twin::check(u, s);
        !evidence.missing && !matches!(evidence.source.as_str(), "Sharing settings" | "Skills" | "Contradicted")
    }) {
        auto.push(format!("What did you personally implement with {skill}?"));
        auto.push("What trade-off did you make?".to_string());
    } else if let Some(skill) = d.required.iter().find(|s| !twin::check(u, s).missing) {
        auto.push(format!(
            "Which project demonstrates your work with {skill}?"
        ));
    }
    let related = matching::requirements(&d.summary).0;
    if let Some(s) = related.iter().find(|s| {
        !d.required
            .iter()
            .chain(&d.preferred)
            .any(|item| item.eq_ignore_ascii_case(s))
    }) {
        auto.push(format!("What work have you done with {s}?"))
    }
    for skill in d.required.iter().take(6) {
        let e = twin::check(u, skill);
        if e.missing {
            auto.push(format!("What related work prepares you to use {skill}?"))
        } else if e.source == "Skills" {
            auto.push(format!(
                "What have you personally built with {skill} in production?"
            ))
        } else if e.source != "Sharing settings" && e.answer.contains('%') {
            auto.push(format!(
                "How did you measure the result of your work with {skill}?"
            ))
        }
    }
    for q in auto {
        if !questions.iter().any(|x| x.eq_ignore_ascii_case(&q)) {
            questions.push(q)
        }
    }
    let mut answered = 0;
    let mut total = 0;
    for question in &questions {
        let evidence = dialogue::interview(u, question, &previous);
        if evidence.source != "Sharing settings"
            && !matches!(
                evidence.source.as_str(),
                "Profile" | "Availability" | "Twinny"
            )
        {
            total += 1;
            if !evidence.missing && !matches!(evidence.source.as_str(), "Skills" | "Contradicted") {
                answered += 1;
            }
        }
        previous.push_str(question);
        previous.push('\n');
        let q_status = if evidence.source == "Sharing settings" {
            "withheld"
        } else if evidence.source == "Contradicted" {
            "contradicted"
        } else if evidence.missing {
            "unknown"
        } else if evidence.source == "Skills" {
            "partial"
        } else {
            "met"
        };
        checks.push(Check {
            category: "Interview".into(),
            question: question.clone(),
            evidence,
            status: q_status.into(),
        });
    }
    let factors = matching::preferences(u, &d.location, &d.pay, &d.start, &d.summary, true);
    for (item, ok) in &factors {
        checks.push(Check {
            category: "Role fit".into(),
            question: item.clone(),
            evidence: matching::compatible(item, *ok),
            status: if *ok { "met" } else { "unknown" }.into(),
        });
    }
    let mut weights = vec![
        (55., core_credit / d.required.len() as f64),
        (10., depth / d.required.len() as f64),
    ];
    if !d.preferred.is_empty() {
        weights.push((10., bonus as f64 / d.preferred.len() as f64))
    }
    if total > 0 {
        weights.push((10., answered as f64 / total as f64))
    }
    if !factors.is_empty() {
        weights.push((
            15.,
            factors.iter().filter(|x| x.1).count() as f64 / factors.len() as f64,
        ))
    }
    let mut score = (100. * weights.iter().map(|x| x.0 * x.1).sum::<f64>()
        / weights.iter().map(|x| x.0).sum::<f64>())
    .round() as u32;
    if contradicted_mandatory {
        score = score.min(35);
    } else if unknown_mandatory {
        score = score.min(50);
    }
    Report {
        name: u.name.clone(),
        email: u.email.clone(),
        score,
        strict_gap,
        gaps,
        checks,
    }
}

// Changing the evidence, an account name or an email requires fresh consent.
// Removal of an account or opting out also withdraws pending access.
pub fn reconcile(db: &mut Db) {
    let users = &db.users;
    db.briefs.retain_mut(|b| {
        if !users.contains_key(&b.owner) {
            return false;
        }
        if b.sender != users[&b.owner].email {
            b.sender = users[&b.owner].email.clone();
            b.invites.clear();
        }
        b.declined.retain(|id| users.contains_key(id));
        b.invites.retain_mut(|i| {
            let Some(u) = users
                .get(&i.candidate)
                .filter(|u| eligible(b.owner, &b.sender, &b.details, u))
            else {
                return false;
            };
            let current = screen(&b.details, u);
            if !qualifies(&current, &b.details) {
                return false;
            }
            if current != i.report {
                i.report = current;
                i.approved = false;
                i.token = new_token();
            }
            true
        });
        true
    })
}
pub fn pending(db: &Db, id: u64) -> usize {
    db.briefs
        .iter()
        .flat_map(|b| &b.invites)
        .filter(|i| i.candidate == id && !i.approved)
        .count()
}
pub fn invitations(db: &Db, id: u64) -> Value {
    json!(db.briefs.iter().rev().filter_map(|b|{
        let i=b.invites.iter().find(|i|i.candidate==id)?;
        let owner=db.users.get(&b.owner)?;
        Some(json!({"id":b.id,"details":b.details,"token":i.token,"approved":i.approved,"report":i.report,"sender":owner.email}))
    }).collect::<Vec<_>>())
}
// Never pass the Db, unapproved evidence, ids, profile links or tokens to an employer.
fn eligible(owner: u64, email: &str, d: &Details, u: &User) -> bool {
    if u.id == owner || !u.twin.enabled || !u.twin.prefs.accepts(&d.company, email) {
        return false;
    }
    if !crate::ranking::role_guard(
        u,
        &d.title,
        &d.company,
        &d.location,
        &d.pay,
        &d.start,
        &d.summary,
    )
    .is_empty()
    {
        return false;
    }
    if u.twin.prefs.status == "selective"
        && (!u.twin.prefs.roles.is_empty() || !u.tw.target_role.is_empty())
        && !crate::matching::targeted(u, &d.title)
        && crate::ranking::title_score(u, &d.title) < 0.8
    {
        return false;
    }
    true
}
fn qualifies(report: &Report, d: &Details) -> bool {
    let hits = report
        .checks
        .iter()
        .filter(|c| {
            c.category == "Essential"
                && !c.evidence.missing
                && c.evidence.source != "Sharing settings"
        })
        .count();
    !report.strict_gap && hits * 2 >= d.required.len()
}
fn shortlist(b: &Brief, db: &Db) -> Value {
    // Only compare with the exact same fields the employer may see.
    let mut discovery = vec![];
    if b.runs == 0 {
        for u in db
            .users
            .values()
            .filter(|u| u.twin.prefs.discovery && eligible(b.owner, &b.sender, &b.details, u))
        {
            let card = crate::matching::anonymous(u);
            let Some(known) = card["skills"].as_array() else {
                continue;
            };
            let has = |s: &String| {
                s.split(" or ").any(|goal| {
                    known
                        .iter()
                        .any(|x| x.as_str().is_some_and(|v| v.eq_ignore_ascii_case(goal)))
                })
            };
            let hits = b.details.required.iter().filter(|x| has(x)).count();
            if hits > 0 && b.details.strict.iter().all(has) {
                discovery.push((std::cmp::Reverse(hits), card))
            }
        }
        discovery.sort_by_key(|c| c.0);
        discovery.truncate(10);
    }
    let discovery = discovery
        .into_iter()
        .map(|(_, card)| card)
        .collect::<Vec<_>>();
    let previews = b
        .invites
        .iter()
        .filter(|i| !i.approved)
        .filter_map(|i| db.users.get(&i.candidate))
        .filter(|u| u.twin.prefs.anonymous)
        .map(crate::matching::anonymous)
        .collect::<Vec<_>>();
    let mut shown = b
        .invites
        .iter()
        .filter(|i| i.approved)
        .map(|i| &i.report)
        .collect::<Vec<_>>();
    shown.sort_by_key(|r| std::cmp::Reverse(r.score));
    let lowest_active = b.invites.iter().map(|i| i.report.score).min();
    let mand = extract_mandatory_reqs(&b.details.summary);
    let mut constraints: Vec<String> = vec![];
    if let Some(y) = mand.min_years {
        constraints.push(format!(
            "{y:.0}+ years {}experience",
            if mand.require_professional { "professional " } else { "" }
        ));
    }
    if mand.mgmt_required {
        constraints.push(format!(
            "Team management{}{}",
            mand.mgmt_team.map(|n| format!(" of {n:.0}+ developers")).unwrap_or_default(),
            mand.mgmt_years.map(|y| format!(" ({y:.0}+ yrs)")).unwrap_or_default()
        ));
    }
    let mut standby_pool = vec![];
    let mut screened_count = b.invites.len();
    let mut rejected_count = 0usize;
    let mut rejection_reasons: Vec<String> = vec![];
    if b.runs > 0 {
        for u in db.users.values().filter(|u| {
            eligible(b.owner, &b.sender, &b.details, u)
                && !b.declined.contains(&u.id)
                && !b.invites.iter().any(|i| i.candidate == u.id)
        }) {
            screened_count += 1;
            let report = screen(&b.details, u);
            if qualifies(&report, &b.details) {
                let beats = lowest_active.is_some_and(|min_s| report.score > min_s);
                let delta = lowest_active
                    .map(|min_s| report.score as i32 - min_s as i32)
                    .unwrap_or(0);
                let card = if u.twin.prefs.anonymous {
                    crate::matching::anonymous(u)
                } else {
                    json!({"skills": [], "status": ""})
                };
                standby_pool.push((
                    std::cmp::Reverse(report.score),
                    u.id,
                    json!({
                        "score": report.score,
                        "beats_active": beats,
                        "delta": delta,
                        "skills": card["skills"],
                        "status": card["status"],
                        "anonymous": u.twin.prefs.anonymous
                    }),
                ));
            } else {
                rejected_count += 1;
                let tag = if report.strict_gap {
                    "mandatory experience or non-negotiable criteria not substantiated"
                } else {
                    "insufficient evidence across essential skills"
                };
                if !rejection_reasons.iter().any(|r| r == tag) {
                    rejection_reasons.push(tag.to_string());
                }
            }
        }
        standby_pool.sort_by_key(|(s, id, _)| (*s, *id));
    }
    let stronger_count = standby_pool
        .iter()
        .filter(|(_, _, v)| v["beats_active"].as_bool().unwrap_or(false))
        .count();
    let standby_count = standby_pool.len();
    let standby = standby_pool
        .into_iter()
        .take(5)
        .map(|(_, _, v)| v)
        .collect::<Vec<_>>();
    json!({
        "discovery": discovery,
        "previews": previews,
        "constraints": constraints,
        "screened_count": screened_count,
        "rejected_count": rejected_count,
        "rejection_reasons": rejection_reasons,
        "standby": standby,
        "standby_count": standby_count,
        "stronger_count": stronger_count,
        "lowest_active_score": lowest_active,
        "id": b.id,
        "details": b.details,
        "runs": b.runs,
        "waiting": b.invites.len() - shown.len(),
        "approved": shown
    })
}
pub async fn board(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let path = "/dashboard/scout";
    let Some(u) = current_user(&st, &headers) else {
        return redirect(&signin_href(path));
    };
    let mut ctx = dash_ctx(&st, &headers, path, &u, "Scout for employers");
    let db = st.db.lock().unwrap();
    ctx.insert(
        "briefs".into(),
        json!(db
            .briefs
            .iter()
            .rev()
            .filter(|b| b.owner == u.id)
            .map(|b| shortlist(b, &db))
            .collect::<Vec<_>>()),
    );
    drop(db);
    render(&st, "scout.html", &ctx)
}

#[derive(Default, Deserialize)]
#[serde(default)]
pub struct Action {
    action: String,
    id: String,
    token: String,
    details: Details,
}

fn run(b: &mut Brief, users: &mut HashMap<u64, User>) {
    // Keep outstanding introductions stable across refreshes. Fill vacancies
    // from a fresh ranking, skipping declines and the employer's own account.
    let mut ranked = vec![];
    for u in users
        .values()
        .filter(|u| eligible(b.owner, &b.sender, &b.details, u) && !b.declined.contains(&u.id))
    {
        if b.invites.iter().any(|i| i.candidate == u.id) {
            continue;
        }
        let report = screen(&b.details, u);
        if qualifies(&report, &b.details) {
            ranked.push((u.id, report))
        }
    }
    ranked.sort_by_key(|(id, r)| (std::cmp::Reverse(r.score), *id));
    for (candidate, report) in ranked
        .into_iter()
        .take(5usize.saturating_sub(b.invites.len()))
    {
        b.invites.push(Invite {
            candidate,
            report,
            token: new_token(),
            approved: false,
        })
    }
    for i in &b.invites {
        if let Some(u) = users.get_mut(&i.candidate) {
            for c in &i.report.checks {
                if c.evidence.missing {
                    twin::queue(u, &c.question, "Scout interview")
                }
            }
        }
    }
    b.runs += 1;
}
fn execute(db: &mut Db, uid: u64, a: Action) -> Result<String, &'static str> {
    if a.action == "draft" {
        validate(&a.details)?;
        if db.briefs.iter().filter(|r| r.owner == uid).count() >= 25 {
            return Err("Close an older role before starting another.");
        }
        let id = new_token();
        db.briefs.push(Brief {
            id: id.clone(),
            owner: uid,
            sender: db.users[&uid].email.clone(),
            details: a.details,
            runs: 0,
            invites: vec![],
            declined: vec![],
        });
        return Ok(id);
    }
    let error = "This role is unavailable or has changed. Refresh and try again.";
    let Some(index) = db.briefs.iter().position(|b| b.id == a.id) else {
        return Err(error);
    };
    let b = &mut db.briefs[index];
    if matches!(a.action.as_str(), "approve" | "decline" | "withdraw") {
        let Some(pos) = b
            .invites
            .iter()
            .position(|i| i.candidate == uid && i.token == a.token)
        else {
            return Err(error);
        };
        let i = &mut b.invites[pos];
        if a.action == "approve" {
            let Some(u) = db.users.get(&uid).filter(|u| u.twin.enabled) else {
                return Err(error);
            };
            if i.approved || i.report != screen(&b.details, u) {
                return Err(error);
            }
            i.approved = true;
            i.token = new_token();
        } else {
            b.invites.remove(pos);
            b.declined.push(uid);
        }
        if a.action == "decline" || a.action == "withdraw" {
            run(b, &mut db.users);
        }
        return Ok(a.id);
    }
    if b.owner != uid {
        return Err(error);
    }
    match a.action.as_str() {
        "edit" if b.runs == 0 => {
            validate(&a.details)?;
            b.details = a.details;
        }
        "screen" => run(b, &mut db.users),
        "close" => {
            db.briefs.remove(index);
            return Ok(String::new());
        }
        _ => return Err(error),
    }
    Ok(a.id)
}
pub async fn action(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(a): Json<Action>,
) -> Response {
    let Some(u) = current_user(&st, &headers) else {
        return StatusCode::UNAUTHORIZED.into_response();
    };
    let mut db = st.db.lock().unwrap();
    match execute(&mut db, u.id, a) {
        Ok(id) => Json(json!({"id":id})).into_response(),
        Err(e) => failure(e),
    }
}

#[cfg(test)]
pub(crate) fn check_candidate_for_test(d: &Details, u: &User) -> (u32, bool) {
    let r = screen(d, u);
    (r.score, r.strict_gap)
}

#[cfg(test)]
pub(crate) fn shortlist_for_test(d: Details, candidates: Vec<User>) -> Value {
    let mut db = Db::seed();
    db.users.clear();
    db.briefs.clear();
    for u in candidates {
        db.users.insert(u.id, u);
    }
    let mut b = Brief {
        id: "test-brief".into(),
        owner: 999,
        sender: "employer@audit.test".into(),
        details: d,
        runs: 1,
        invites: vec![],
        declined: vec![],
    };
    run(&mut b, &mut db.users);
    shortlist(&b, &db)
}
