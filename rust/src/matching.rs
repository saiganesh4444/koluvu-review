//! Shared, reviewable matching criteria. Absence of a preference is neutral.
use crate::{
    data::slug_city_name,
    identity::*,
    store::User,
    twin::{any, Answer},
};
use regex::Regex;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::sync::LazyLock;

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct RequirementEvidence {
    pub skill: String,
    pub group: String,
    pub sentence: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct RequirementsDetail {
    pub required: Vec<String>,
    pub preferred: Vec<String>,
    pub excluded: Vec<String>,
    pub evidence: Vec<RequirementEvidence>,
}

fn split_clauses(line: &str) -> Vec<&str> {
    static SENT: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)(?:;\s*|,\s+(?:but|however|whereas)\s+|\.\s+)").unwrap()
    });
    let mut out = vec![];
    let mut start = 0;
    for m in SENT.find_iter(line) {
        let seg = line[start..m.start()].trim();
        if !seg.is_empty() {
            out.push(seg);
        }
        start = m.end();
    }
    let tail = line[start..].trim();
    if !tail.is_empty() {
        out.push(tail);
    }
    out
}

fn is_excluded_clause(lower: &str) -> bool {
    let l = lower.replace('’', "'");
    [
        "unnecessary",
        "not required",
        "not needed",
        "not mandatory",
        "not essential",
        "not necessary",
        "not expected",
        "no need for",
        "no need to know",
        "don't need",
        "do not need",
        "won't need",
        "will not need",
        "never need",
        "without needing",
        "don't have to know",
        "do not have to know",
        "aren't required",
        "are not required",
        "isn't required",
        "is not required",
        "no prior ",
        "skip ",
        "out of scope",
    ]
    .iter()
    .any(|p| l.contains(p))
}

pub fn requirements_detail(s: &str) -> RequirementsDetail {
    let mut required: Vec<String> = vec![];
    let mut preferred: Vec<String> = vec![];
    let mut excluded: Vec<String> = vec![];
    let mut evidence: Vec<RequirementEvidence> = vec![];
    let mut extra = false;
    let lines = s.split('\n').collect::<Vec<_>>();
    let start = lines
        .iter()
        .position(|line| {
            let lower = line.trim().to_lowercase();
            [
                "minimum qualifications",
                "requirements",
                "what you bring",
                "what you'll need",
                "what you’ll need",
                "required skills",
                "what we are looking for",
                "what we're looking for",
                "must have",
                "basic qualifications",
            ]
            .iter()
            .any(|x| lower.starts_with(x))
        })
        .unwrap_or_default();
    for raw_line in lines[start..]
        .iter()
        .filter(|s| !s.trim().is_empty())
        .take(350)
    {
        let line_lower = raw_line
            .to_lowercase()
            .replace("go-to-market", "gtm")
            .replace("go to market", "gtm")
            .replace("go beyond", "move beyond")
            .replace("go live", "launch");
        if any(
            &line_lower,
            &[
                "what we offer",
                "benefits",
                "perks",
                "equal opportunity",
                "about the company",
            ],
        ) {
            if !required.is_empty() || !preferred.is_empty() {
                break;
            }
            continue;
        }
        if any(
            &line_lower,
            &[
                "required",
                "you must",
                "minimum qualifications",
                "requirements",
                "must have",
                "must-have",
                "what you bring",
                "you will need",
            ],
        ) && !is_excluded_clause(&line_lower)
        {
            extra = false
        }
        for clause in split_clauses(raw_line) {
            let lower = clause
                .to_lowercase()
                .replace("go-to-market", "gtm")
                .replace("go to market", "gtm")
                .replace("go beyond", "move beyond")
                .replace("go live", "launch");
            if is_excluded_clause(&lower) {
                for skill in skills(&lower) {
                    if !excluded.contains(&skill) {
                        excluded.push(skill.clone());
                    }
                    evidence.push(RequirementEvidence {
                        skill,
                        group: "excluded".into(),
                        sentence: short(clause, 220),
                    });
                }
                continue;
            }
            let pos = [
                "nice to have",
                "nice-to-have",
                "preferred",
                "bonus",
                "would be a plus",
                "optional",
                "good to have",
                "extra credit",
            ]
            .into_iter()
            .filter_map(|k| lower.find(k))
            .min();
            let (first, second) = if let Some(i) = pos {
                if i > 0 && lower[..i].trim_end().ends_with("are")
                    || lower.contains("is preferred")
                    || lower.contains("is a bonus")
                {
                    ("", lower.as_str())
                } else {
                    lower.split_at(i)
                }
            } else {
                (lower.as_str(), "")
            };
            for (part, optional) in [(first, extra), (second, true)] {
                if part.is_empty() {
                    continue;
                }
                let mut group_skills = skills(part);
                group_skills.retain(|sk| !excluded.contains(sk));
                crate::ranking::alternatives(&mut group_skills, part);
                for skill in group_skills {
                    let already = required.iter().chain(&preferred).any(|existing| {
                        existing == &skill
                            || existing.split(" or ").any(|p| p == skill)
                            || skill.split(" or ").any(|p| p == existing)
                    });
                    if already {
                        continue;
                    }
                    let group = if optional { "preferred" } else { "required" };
                    if optional {
                        preferred.push(skill.clone());
                    } else {
                        required.push(skill.clone());
                    }
                    evidence.push(RequirementEvidence {
                        skill,
                        group: group.into(),
                        sentence: short(clause, 220),
                    });
                }
            }
        }
        let pos_line = [
            "nice to have",
            "nice-to-have",
            "preferred",
            "bonus",
            "would be a plus",
            "optional",
            "good to have",
            "extra credit",
        ]
        .iter()
        .any(|k| line_lower.contains(k));
        if pos_line && line_lower.len() < 100 {
            extra = true
        }
    }
    // Merge any cross-clause alternatives safely, and keep excluded skills out.
    required.retain(|sk| !sk.split(" or ").all(|p| excluded.iter().any(|e| e == p)));
    preferred.retain(|sk| !sk.split(" or ").all(|p| excluded.iter().any(|e| e == p)));
    required.truncate(24);
    preferred.truncate(10);
    RequirementsDetail {
        required,
        preferred,
        excluded,
        evidence,
    }
}

pub fn requirements(s: &str) -> (Vec<String>, Vec<String>) {
    let d = requirements_detail(s);
    (d.required, d.preferred)
}
pub fn questions(req: &[String], title: &str) -> Vec<String> {
    let mut v = vec![];
    if let Some(first) = req.first() {
        v.push(format!("Tell me about a project where you used {first}."));
        v.push("What was the outcome?".to_string());
    }
    if let Some(next) = req.get(1) {
        v.push(format!("What did you personally implement with {next}?"))
    }
    if v.is_empty() {
        v.push(format!(
            "Which project prepares you for the {} role?",
            short(title, 70)
        ))
    }
    v
}
pub fn anonymous(u: &User) -> Value {
    let v = visible(u);
    let mut listed = skills(&v.tw.skills.join(", "));
    listed.retain(|s| !v.twin.prefs.blocks(s));
    listed.truncate(6);
    json!({"skills":listed,"status":if v.twin.prefs.share_status{match v.twin.prefs.status.as_str(){"now"=>"Looking now","selective"=>"Selective","later"=>"Available later",_=>""}}else{""}})
}
fn days(s: &str) -> Option<i64> {
    static RE: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)(\d{1,3})\s*(days?|weeks?|months?|d\b|w\b|mo\b)").unwrap()
    });
    if let Some(n) = date_days(s) {
        return Some(n);
    }
    if s.to_lowercase().contains("immediat") {
        return Some(0);
    }
    let c = RE.captures(s)?;
    Some(
        c[1].parse::<i64>().ok()?
            * match c[2].to_lowercase().chars().next()? {
                'm' => 30,
                'w' => 7,
                _ => 1,
            },
    )
}
pub fn pay_range(s: &str) -> Option<(f64, f64)> {
    static RE: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)(?:₹|INR\s*)?\s*([0-9][\d,]*(?:\.\d+)?)\s*(?:[-–—]|to)\s*(?:₹|INR\s*)?\s*([0-9][\d,]*(?:\.\d+)?)\s*(lpa|lakhs?|lacs?|l\b)?").unwrap()
    });
    static SINGLE: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"(?i)(\d+(?:\.\d+)?)\s*(?:lpa|lakhs?|lacs?)\b").unwrap());
    static NORMAL: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"(?i)(\d)\s*(?:lpa|lakhs?|lacs?|l)\s*([-–—]|to)\s*").unwrap());
    let clean = NORMAL.replace_all(s, "$1 $2 ");
    let s = clean.as_ref();
    // A company description can count customers, stores or orders in lakhs.
    // Require salary context outside standalone pay fields and explicit LPA terms.
    let annual = |m: regex::Match<'_>| {
        let t = m.as_str().to_lowercase();
        let before = s[..m.start()].rsplit('\n').next().unwrap_or_default();
        let after = s[m.end()..].split('\n').next().unwrap_or_default();
        let area = format!(
            "{} {} {}",
            before
                .chars()
                .rev()
                .take(40)
                .collect::<Vec<_>>()
                .into_iter()
                .rev()
                .collect::<String>(),
            t,
            after.chars().take(32).collect::<String>()
        )
        .to_lowercase();
        if [
            "per month",
            "monthly",
            "/month",
            "/mo ",
            "per day",
            "per hour",
        ]
        .iter()
        .any(|v| area.contains(v))
            && !t.contains("lpa")
        {
            return false;
        }
        t.contains("lpa")
            || s.trim() == m.as_str().trim()
            || [
                "ctc",
                "salary",
                "compensation",
                "remuneration",
                "pay range",
                "base pay",
                "annual",
                "per year",
                "per annum",
                "/year",
                "p.a.",
            ]
            .iter()
            .any(|v| area.contains(v))
            || ((t.contains("₹")
                || t.contains("inr")
                || before.trim_end().ends_with('₹')
                || before.trim_end().to_lowercase().ends_with("inr"))
                && s.len() < 60)
    };
    for c in RE.captures_iter(s) {
        if !annual(c.get(0).unwrap()) {
            continue;
        }
        let mut min = c[1].replace(',', "").parse::<f64>().ok()?;
        let mut max = c[2].replace(',', "").parse::<f64>().ok()?;
        if c.get(3).is_none() {
            if !c[0].contains('₹') && !c[0].to_lowercase().contains("inr") {
                continue;
            }
            if min >= 100000.0 {
                min /= 100000.0;
                max /= 100000.0
            } else {
                continue;
            }
        }
        if min <= max {
            return Some((min, max));
        }
    }
    static RUPEES: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(
            r"(?i)(?:INR|₹)\s*([\d,]{6,})(?:\s*(?:p\.?a\.?|per annum|per year|/year|annually))",
        )
        .unwrap()
    });
    if let Some(c) = RUPEES.captures(s) {
        let n = c[1].replace(',', "").parse::<f64>().ok()? / 100000.;
        return Some((n, n));
    }
    let value = SINGLE
        .captures_iter(s)
        .find(|c| annual(c.get(0).unwrap()))?[1]
        .parse()
        .ok()?;
    Some((value, value))
}
fn cities(s: &str) -> String {
    norm(s)
        .replace("bangalore", "bengaluru")
        .replace("gurgaon", "gurugram")
        .replace("new delhi", "delhi")
}
pub fn preferences(
    u: &User,
    location: &str,
    pay: &str,
    start: &str,
    desc: &str,
    scout: bool,
) -> Vec<(String, bool)> {
    let p = &u.tw;
    let f = &u.twin.prefs;
    let mut out = vec![];
    let mut loc = cities(location).replace("on site", "onsite");
    if !any(&loc, &["remote", "onsite", "hybrid"]) {
        let t = desc.to_lowercase();
        for mode in ["hybrid", "remote", "on-site", "onsite"] {
            if any(
                &t,
                &[
                    &format!("{mode} role"),
                    &format!("{mode} position"),
                    &format!("{mode} work"),
                    &format!("work mode: {mode}"),
                ],
            ) {
                loc.push_str(&format!(" {}", mode.replace('-', "")));
                break;
            }
        }
    }
    let places = if f.locations.trim().is_empty() {
        slug_city_name(&p.city)
    } else {
        f.locations.clone()
    };
    if !places.is_empty() && !loc.is_empty() && (!scout || !f.hide_city && !f.blocks("location")) {
        let ok = pieces(&places).any(|city| loc.contains(&cities(city)))
            || loc.contains("remote")
                && p.work_mode != "onsite"
                && (!f.strict_location || places.to_lowercase().contains("remote"))
            || !f.strict_location && p.open_to_relocation && (!scout || p.share_relocation);
        out.push(("Location".into(), ok));
    }
    if !p.work_mode.is_empty()
        && p.work_mode != "any"
        && any(&loc, &["hybrid", "onsite", "remote", "on site"])
        && (!scout || !f.hide_city)
    {
        out.push((
            "Work arrangement".into(),
            loc.replace("on site", "onsite").contains(&p.work_mode),
        ))
    }
    if !scout || p.share_pay && !f.blocks("salary") {
        let min = if f.min_lpa > 0.0 {
            Some(f.min_lpa)
        } else {
            pay_range(&p.expected_pay).map(|x| x.0)
        };
        if let (Some(expected), Some((_, max))) = (min, pay_range(pay)) {
            out.push(("Pay range".into(), max >= expected))
        }
    }
    if !scout || p.share_notice && !f.blocks("notice period") {
        let window = if f.max_days > 0 {
            Some(f.max_days as i64)
        } else {
            days(&p.notice_period)
        };
        let ready = if f.status == "later" && (!scout || f.share_status) {
            date_days(&f.ready)
        } else {
            None
        };
        if let (Some(need), Some(offered)) = (window.max(ready), days(start)) {
            out.push(("Start window".into(), need <= offered))
        }
    }
    if (!scout || p.share_experience) && f.years > 0.0 {
        if let Some(n) = years_in(desc) {
            out.push((format!("Experience · {n}+ years"), f.years >= n))
        }
    }
    out
}
pub fn targeted(u: &User, title: &str) -> bool {
    let title = norm(title);
    let targets = format!("{},{}", u.tw.target_role, u.twin.prefs.roles);
    let result = pieces(&targets).any(|role| {
        let key = norm(role);
        let words = key
            .split_whitespace()
            .filter(|w| {
                !matches!(
                    *w,
                    "senior"
                        | "junior"
                        | "staff"
                        | "lead"
                        | "sr"
                        | "jr"
                        | "principal"
                        | "intern"
                        | "associate"
                        | "of"
                        | "and"
                )
            })
            .collect::<Vec<_>>();
        !key.is_empty()
            && (title.contains(&key)
                || !words.is_empty()
                    && words
                        .iter()
                        .all(|w| crate::ats::contains_keyword(&title, w)))
    });
    result
}
pub fn score_live(u: &User, row: &mut Value) {
    crate::ranking::score(u, row)
}
pub fn compatible(label: &str, ok: bool) -> Answer {
    Answer::from(
        "Preferences",
        if ok {
            format!("{label} fits my stated preferences.")
        } else {
            format!("Please check {label} with me before proceeding.")
        },
    )
}
