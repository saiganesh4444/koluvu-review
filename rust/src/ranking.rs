//! Job-level scoring and exclusion reasons shared by the dashboard, alerts and applications.
use crate::{identity::*, matching::*, store::User, twin::any};
use regex::Regex;
use serde_json::{json, Value};
use std::sync::LazyLock;

pub fn covers(text: &str, skill: &str) -> bool {
    skill
        .split(" or ")
        .any(|s| found(text, s) && !crate::identity::denied(text, s))
}
pub fn alternatives(names: &mut Vec<String>, text: &str) {
    // Merge 2-way and multi-way choices such as "Java or Kotlin" or "AWS, GCP, or Azure".
    let mut groups: Vec<Vec<String>> = Vec::new();
    for line in text.to_lowercase().split(['\n', ';']) {
        if !line.contains(" or ") && !line.contains(" / ") {
            continue;
        }
        for seg in line.split(". ") {
            if !seg.contains(" or ") && !seg.contains(" / ") {
                continue;
            }
            let mut hits: Vec<(usize, usize, String)> = Vec::new();
            for name in names.iter() {
                let needle = name.to_lowercase();
                if needle.is_empty() || needle.contains(" or ") {
                    continue;
                }
                let mut from = 0;
                while let Some(rest) = seg.get(from..) {
                    let Some(rel) = rest.find(&needle) else {
                        break;
                    };
                    let pos = from + rel;
                    let end = pos + needle.len();
                    let ok_l = pos == 0 || !seg.as_bytes()[pos - 1].is_ascii_alphanumeric();
                    let ok_r = end == seg.len() || !seg.as_bytes()[end].is_ascii_alphanumeric();
                    if ok_l && ok_r {
                        hits.push((pos, end, name.clone()));
                    }
                    from = end;
                }
            }
            hits.sort_by_key(|h| (h.0, std::cmp::Reverse(h.1)));
            // Drop overlapping hits (e.g. "Node" inside "Node.js" or "API" inside "REST API").
            let mut non_overlapping: Vec<(usize, usize, String)> = Vec::with_capacity(hits.len());
            for hit in hits {
                if let Some(prev) = non_overlapping.last() {
                    if hit.0 < prev.1 {
                        continue;
                    }
                }
                non_overlapping.push(hit);
            }
            if non_overlapping.len() < 2 {
                continue;
            }
            let mut cur_group: Vec<String> = vec![non_overlapping[0].2.clone()];
            let mut group_has_or = false;
            for w in non_overlapping.windows(2) {
                let Some(gap) = seg.get(w[0].1..w[1].0).map(str::trim) else {
                    if group_has_or && cur_group.len() >= 2 {
                        groups.push(std::mem::take(&mut cur_group));
                    } else {
                        cur_group.clear();
                    }
                    group_has_or = false;
                    cur_group.push(w[1].2.clone());
                    continue;
                };
                let is_sep = (gap == "," && !group_has_or) || gap == "or" || gap == ", or" || gap == "/";
                if is_sep {
                    if gap.contains("or") || gap == "/" {
                        group_has_or = true;
                    }
                    if !cur_group.contains(&w[1].2) {
                        cur_group.push(w[1].2.clone());
                    }
                } else {
                    if group_has_or && cur_group.len() >= 2 {
                        groups.push(std::mem::take(&mut cur_group));
                    } else {
                        cur_group.clear();
                    }
                    group_has_or = false;
                    cur_group.push(w[1].2.clone());
                }
            }
            if group_has_or && cur_group.len() >= 2 {
                groups.push(cur_group);
            }
        }
    }
    for group in groups {
        let Some(first_pos) = group
            .iter()
            .find_map(|member| names.iter().position(|n| n == member))
        else {
            continue;
        };
        let mut combined: Vec<String> = Vec::new();
        for m in &group {
            if names.iter().any(|n| n == m) && !combined.contains(m) {
                combined.push(m.clone());
            }
        }
        if combined.len() >= 2 {
            names[first_pos] = combined.join(" or ");
            for m in &combined[1..] {
                names.retain(|n| n != m);
            }
        }
    }
}
fn cleaned(s: &str) -> String {
    norm(s)
        .replace("front end", "frontend")
        .replace("back end", "backend")
        .replace("full stack", "fullstack")
        .replace("sde", "software engineer")
        .replace("developer", "engineer")
}
pub fn title_score(u: &User, title: &str) -> f64 {
    let t = cleaned(title);
    let goals = format!("{},{}", u.tw.target_role, u.twin.prefs.roles);
    let groups: &[&[&str]] = &[
        &[
            "frontend",
            "web engineer",
            "ui engineer",
            "react engineer",
            "fullstack",
            "javascript engineer",
        ],
        &[
            "backend",
            "api engineer",
            "platform engineer",
            "fullstack",
            "server engineer",
        ],
        &[
            "data analyst",
            "business intelligence",
            "analytics engineer",
            "bi engineer",
            "data analytics",
        ],
        &[
            "devops",
            "site reliability",
            "sre",
            "cloud engineer",
            "infrastructure engineer",
        ],
        &[
            "product designer",
            "ux designer",
            "ui designer",
            "interaction designer",
        ],
        &[
            "data scientist",
            "machine learning",
            "ml engineer",
            "ai engineer",
        ],
        &["recruiter", "talent acquisition", "recruitment"],
        &[
            "accountant",
            "accounting",
            "finance analyst",
            "financial analyst",
        ],
    ];
    let mut best = 0f64;
    for goal in pieces(&goals).map(|g| (g, 1.)).chain(
        u.tw.experience
            .iter()
            .take(3)
            .map(|e| (e.role.as_str(), 0.65)),
    ) {
        let g = cleaned(goal.0);
        let words = g
            .split_whitespace()
            .filter(|x| {
                !matches!(
                    *x,
                    "senior"
                        | "junior"
                        | "staff"
                        | "sr"
                        | "jr"
                        | "lead"
                        | "principal"
                        | "i"
                        | "ii"
                        | "and"
                        | "of"
                        | "the"
                        | "intern"
                )
            })
            .collect::<Vec<_>>();
        if words.is_empty() {
            continue;
        }
        let mut fraction = words
            .iter()
            .filter(|x| crate::ats::contains_keyword(&t, x))
            .count() as f64
            / words.len() as f64;
        if groups.iter().any(|group| any(&g, group) && any(&t, group)) {
            fraction = fraction.max(0.84)
        }
        best = best.max(fraction * goal.1);
    }
    best
}
fn level(s: &str) -> i32 {
    let s = norm(s);
    if any(
        &s,
        &["intern", "internship", "fresher", "trainee", "graduate"],
    ) {
        1
    } else if any(&s, &["junior", "entry level", "jr", "associate"]) {
        2
    } else if any(&s, &["principal", "staff", "director", "head of", "vp"]) {
        5
    } else if any(&s, &["senior", "lead", "sr"]) {
        4
    } else {
        0
    }
}
pub fn role_guard(
    u: &User,
    title: &str,
    company: &str,
    loc: &str,
    pay: &str,
    start: &str,
    desc: &str,
) -> Vec<String> {
    let p = &u.twin.prefs;
    let mut skip = vec![];
    let mut add = |reason: &str| skip.push(reason.to_string());
    let company = norm(company);
    if !company.is_empty()
        && pieces(&p.excluded).any(|s| {
            let domain = s.trim_start_matches('@').split('.').next().unwrap_or("");
            let name = if s.contains('.') {
                norm(domain)
            } else {
                norm(s)
            };
            !name.is_empty()
                && (company.contains(&name) || company.replace(' ', "") == name.replace(' ', ""))
        })
    {
        add("Excluded employer")
    }
    if p.status == "selective"
        && (!u.tw.target_role.is_empty() || !p.roles.is_empty())
        && !targeted(u, title)
        && title_score(u, title) < 0.8
    {
        add("Outside target roles")
    }
    let floor = if p.min_lpa > 0. {
        p.min_lpa
    } else if p.strict_pay {
        pay_range(&u.tw.expected_pay)
            .map(|p| p.0)
            .unwrap_or_default()
    } else {
        0.
    };
    match pay_range(pay) {
        Some((_, max)) if floor > max => add("Below minimum salary"),
        None if p.hide_unknown_pay => add("Salary undisclosed"),
        _ => {}
    }
    let text = desc.to_lowercase().replace('’', "'");
    let sponsor = if p.authorization.is_empty() {
        u.tw.sponsorship
    } else {
        p.authorization == "sponsor"
    };
    if sponsor {
        static NO: LazyLock<Regex> = LazyLock::new(|| {
            Regex::new(r"(?i)(?:no|not|unable|without|cannot|can't|won't|ineligible|do not|don't)[^.\n]{0,50}\bsponsor(?:ship|ing)?\b|(?:sponsorship|sponsor visas)[^.\n]{0,30}(?:unavailable|not available|not offered|not provided)|must (?:already )?be (?:legally )?authori[sz]ed to work").unwrap()
        });
        if NO.is_match(&text) {
            add("Sponsorship unavailable")
        }
    }
    if any(
        &text,
        &[
            "us residents only",
            "must reside in the united states",
            "remote us only",
            "must be based in the uk",
            "canada only",
        ],
    ) && !text.contains("or india")
    {
        add("Country restriction")
    }
    let rank = level(title);
    let curr = level(&u.tw.headline).max(if p.years >= 5. {
        4
    } else if p.years >= 2. {
        3
    } else {
        0
    });
    if p.skip_junior && rank > 0 && curr > rank {
        add("Below selected experience level")
    }
    if p.strict_location || p.strict_mode || p.strict_time {
        for (k, ok) in preferences(u, loc, pay, start, desc, false) {
            if !ok
                && ((p.strict_location && k == "Location")
                    || (p.strict_mode && k == "Work arrangement")
                    || (p.strict_time && k == "Start window"))
            {
                add(&format!("{k} outside preference"))
            }
        }
    }
    skip
}
fn canonical(raw: &str) -> String {
    let Ok(mut url) = url::Url::parse(raw) else {
        return raw.to_string();
    };
    url.set_fragment(None);
    let query = url
        .query_pairs()
        .filter(|(k, _)| {
            !k.starts_with("utm_")
                && !matches!(k.as_ref(), "gh_src" | "source" | "ref" | "referrer")
        })
        .map(|(k, v)| (k.into_owned(), v.into_owned()))
        .collect::<Vec<_>>();
    url.set_query(None);
    if !query.is_empty() {
        url.query_pairs_mut().extend_pairs(query);
    }
    url.to_string()
}
pub fn score(u: &User, row: &mut Value) {
    let field = |k: &str| row[k].as_str().unwrap_or("");
    let title = field("title");
    let desc = field("description");
    let loc = field("location");
    let company = field("company");
    let link = field("url");
    let mut skip = role_guard(u, title, company, loc, desc, "", desc);
    if !link.is_empty()
        && u.tracker.iter().any(|i| {
            matches!(i.stage.as_str(), "applied" | "interviewing" | "offer")
                && (canonical(&i.link) == canonical(link)
                    || norm(&i.title) == norm(title)
                        && norm(&i.company) == norm(company)
                        && !company.is_empty()
                        && norm(loc) == norm(&i.city))
        })
    {
        skip.push("Already applied or repost".to_string())
    }
    let (mut req, nice) = if row["_req"].is_array() {
        let read = |k: &str| {
            row[k]
                .as_array()
                .into_iter()
                .flatten()
                .filter_map(|j| j.as_str().map(str::to_owned))
                .collect::<Vec<_>>()
        };
        (read("_req"), read("_nice"))
    } else {
        requirements(desc)
    };
    let text = desc.to_lowercase();
    if req.is_empty() && nice.is_empty() {
        for s in &u.tw.skills {
            if !s.is_empty() && found(&text, s) {
                req.push(s.clone())
            }
        }
    }
    let corpus = sources(u);
    let examples = work(u);
    let lower = examples
        .iter()
        .map(|s| s.to_lowercase())
        .collect::<Vec<_>>();
    let mut credits = 0f64;
    let mut matched = vec![];
    let mut missing = vec![];
    let mut evidence = vec![];
    for s in &req {
        if !covers(&corpus, s) {
            missing.push(s);
            continue;
        }
        matched.push(s);
        let best = lower
            .iter()
            .enumerate()
            .filter(|(_, t)| covers(t, s))
            .max_by_key(|(_, t)| {
                t.contains('%') || any(t, &["increased", "reduced", "saved", "improved"])
            });
        if let Some((i, t)) = best {
            credits += if t.contains('%') || t.chars().any(|c| c.is_ascii_digit()) {
                1.
            } else {
                0.9
            };
            evidence.push(json!({"skill":s,"quote":short(&examples[i],230)}))
        } else {
            credits += 0.72
        }
    }
    let bonus = nice
        .iter()
        .filter(|s| covers(&corpus, s))
        .collect::<Vec<_>>();
    let mut reasons = vec![];
    let mut signals = vec![];
    let mut total = 0f64;
    let mut earned = 0f64;
    let mut signal = |name: &str, weight: f64, part: f64| {
        earned += weight * part;
        total += weight;
        signals.push(json!({"name":name,"weight":weight,"value":(100.*part).round()}))
    };
    let ts = title_score(u, title);
    if !u.tw.target_role.is_empty() || !u.twin.prefs.roles.is_empty() || !u.tw.experience.is_empty()
    {
        signal("Role", 24., ts);
        reasons.push(
            if ts >= 0.99 {
                "Target role matches"
            } else if ts >= 0.7 {
                "Related role"
            } else if ts > 0. {
                "Partial title overlap"
            } else {
                "Different role family"
            }
            .to_string(),
        )
    }
    if !req.is_empty() || !nice.is_empty() {
        signal(
            "Skills and evidence",
            40.,
            (credits + bonus.len() as f64 * 0.4) / (req.len() as f64 + nice.len() as f64 * 0.4),
        )
    }
    let start = desc
        .lines()
        .find(|l| {
            any(
                &l.to_lowercase(),
                &[
                    "join within",
                    "notice period",
                    "start within",
                    "immediate joiner",
                ],
            )
        })
        .unwrap_or("");
    let prefs = preferences(u, loc, desc, start, desc, false);
    let mut modes = vec![];
    for (k, ok) in &prefs {
        reasons.push(format!(
            "{k} · {}",
            if *ok {
                "matches"
            } else {
                "check with employer"
            }
        ));
        if k.starts_with("Experience") {
            signal("Experience", 12., if *ok { 1. } else { 0.15 })
        } else if k == "Pay range" {
            signal("Salary", 8., if *ok { 1. } else { 0. })
        } else {
            modes.push(ok)
        }
    }
    if !modes.is_empty() {
        signal(
            "Location, mode and timing",
            12.,
            modes.iter().filter(|v| ***v).count() as f64 / modes.len() as f64,
        )
    }
    if years_in(desc).is_none() && level(title) > 0 && u.twin.prefs.years > 0. {
        let required = match level(title) {
            5 => 7.,
            4 => 4.,
            _ => 0.,
        };
        let ok = u.twin.prefs.years >= required;
        signal("Seniority estimate", 12., if ok { 1. } else { 0.25 });
        if !ok {
            reasons.push("Title suggests greater seniority".into())
        }
    }
    let pay = pay_range(desc);
    reasons.push(match pay {
        Some((min, max)) => format!("Detected pay · ₹{min}–{max} lakh per year"),
        None => "Pay comparison unavailable".to_string(),
    });
    if any(
        &text,
        &[
            "sponsorship",
            "visa sponsor",
            "work authorization",
            "work authorisation",
        ],
    ) {
        let blocked = skip.iter().any(|s| s.contains("Sponsorship"));
        if !u.twin.prefs.authorization.is_empty()
            && (blocked
                || u.twin.prefs.authorization == "eligible"
                || text.contains("sponsorship available"))
        {
            signal("Work authorization", 4., if blocked { 0. } else { 1. })
        } else {
            reasons.push("Confirm work authorization with employer".to_string())
        }
    }
    let date = field("updated").get(..10).unwrap_or("");
    if let Ok(f) = time::format_description::parse_borrowed::<2>("[year]-[month]-[day]") {
        if let Ok(d) = time::Date::parse(date, &f) {
            let age = (time::OffsetDateTime::now_utc().date() - d)
                .whole_days()
                .max(0);
            signal(
                "Freshness",
                6.,
                match age {
                    0..=2 => 1.,
                    3..=7 => 0.8,
                    8..=21 => 0.5,
                    22..=45 => 0.2,
                    _ => 0.,
                },
            );
            reasons.push(match age {
                0..=3 => format!("Fresh listing · posted {date} (within 3 days, boosted)"),
                4..=14 => format!("Active listing · posted {date} ({age} days ago)"),
                15..=45 => format!("Employer listing date · {date}"),
                _ => format!("Older listing · {date} ({age} days ago, ranked lower)"),
            })
        }
    }
    let mut score = (100. * earned / total.max(1.)).round() as u32;
    if req.is_empty() && nice.is_empty() {
        score = score.min(if ts >= 0.7 { 55 } else { 15 });
        reasons.push("Too few requirements to score confidently".into())
    }
    if matched.is_empty() && bonus.is_empty() && ts < 0.4 {
        score = score.min(14)
    }
    if ts == 0. && !u.tw.target_role.is_empty() {
        score = score.min(49)
    }
    if u.twin.prefs.strict_time && prefs.iter().any(|(k, ok)| k == "Start window" && !ok) {
        skip.push("Joining window conflict".into())
    }
    if !skip.is_empty() {
        score = 0
    }
    let proof = evidence.first().map(|v| v["quote"].clone());
    row["fit"] = json!({"score":score,"label":if skip.is_empty(){match score{90.. =>"Excellent",78.. =>"Strong",65.. =>"Good",_=>"Stretch"}}else{"Skipped"},"skipped":skip,"matched":matched,"missing":missing,"preferred":nice,"bonus":bonus,"proof":proof,"evidence":evidence,"signals":signals,"reasons":reasons,"criteria":req.len()});
}

fn temp_user_from_resume(resume: &str) -> User {
    let mut u = User::default();
    let d = crate::identity::parse(resume);
    u.tw.headline = d.headline;
    u.tw.summary = resume.to_string();
    u.tw.target_role = d.target_role;
    u.tw.city = d.city;
    u.tw.skills = d.skills;
    u.tw.experience = d.experience;
    u.twin.prefs.years = d.years;
    u
}

pub(crate) fn compute_preview_match(u: &User, resume: &str, jd: &str) -> Value {
    let mut row = json!({"description":jd,"title":jd.lines().next().unwrap_or_default().chars().take(95).collect::<String>()});
    score(u, &mut row);
    let ats = crate::ats::analyze(resume, jd);
    let mut signals = vec![];
    let mut total = 0f64;
    let mut earned = 0f64;
    let mut add = |name: &str, weight: f64, value: f64| {
        let value = value.clamp(0., 1.);
        total += weight;
        earned += weight * value;
        signals.push(json!({"name":name,"value":(value*100.).round(),"weight":weight}))
    };
    let lower = resume.to_lowercase();
    let job = jd.to_lowercase();
    let detail = crate::matching::requirements_detail(jd);
    let req = detail.required;
    let pref = detail.preferred;
    let mut pref_matched = vec![];
    let mut pref_missing = vec![];
    for s in &pref {
        if covers(&lower, s) {
            pref_matched.push(s.clone());
        } else {
            pref_missing.push(s.clone());
        }
    }
    let mut req_pct = 1.0f64;
    if !req.is_empty() {
        req_pct = req.iter().filter(|s| covers(&lower, s)).count() as f64 / req.len() as f64;
        add("Hard skills", 40., req_pct)
    }
    let mut kw_pct = 1.0f64;
    if !ats.missing.is_empty() || !ats.matched.is_empty() {
        kw_pct = ats.keyword_coverage as f64 / 100.;
        add("Keywords", 15., kw_pct)
    }
    let jd_title = jd.lines().next().unwrap_or_default().trim();
    let mut title_pct = 1.0f64;
    if !jd_title.is_empty() && (!u.tw.target_role.is_empty() || !u.tw.headline.is_empty()) {
        title_pct = title_score(u, jd_title);
        add("Title", 15., title_pct)
    }
    let req_years = years_in(jd).filter(|y| *y > 0.);
    let mut exp_pct = 1.0f64;
    if let Some(years) = req_years {
        exp_pct = (u.twin.prefs.years / years).clamp(0., 1.);
        add("Experience", 15., exp_pct)
    }
    let mut edu_pct = 1.0f64;
    let mut soft_pct = 1.0f64;
    for (label, words, w) in [
        (
            "Education",
            &["degree", "bachelor", "master", "phd", "b.tech", "mba"][..],
            10.,
        ),
        (
            "Soft skills",
            &[
                "communication",
                "collaboration",
                "teamwork",
                "leadership",
                "mentoring",
                "presentation",
            ][..],
            5.,
        ),
    ] {
        let found = words
            .iter()
            .filter(|s| job.contains(**s))
            .collect::<Vec<_>>();
        if !found.is_empty() {
            let pct =
                found.iter().filter(|s| lower.contains(***s)).count() as f64 / found.len() as f64;
            if label == "Education" {
                edu_pct = pct;
            } else {
                soft_pct = pct;
            }
            add(label, w, pct)
        }
    }
    let mut jd_matched: Vec<String> = row["fit"]["matched"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|v| v.as_str().map(str::to_owned))
        .collect();
    for k in &pref_matched {
        if !jd_matched.iter().any(|x| x.eq_ignore_ascii_case(k)) {
            jd_matched.push(k.clone());
        }
    }
    for k in &ats.matched {
        if !jd_matched.iter().any(|x| x.eq_ignore_ascii_case(k)) {
            jd_matched.push(k.clone());
        }
    }
    let mut jd_missing: Vec<String> = row["fit"]["missing"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|v| v.as_str().map(str::to_owned))
        .collect();
    for k in &ats.missing {
        if !jd_missing.iter().any(|x| x.eq_ignore_ascii_case(k)) {
            jd_missing.push(k.clone());
        }
    }
    let mut recs: Vec<(u32, String)> = vec![];
    if let Some(arr) = row["fit"]["missing"].as_array() {
        let miss: Vec<_> = arr.iter().filter_map(|v| v.as_str()).take(5).collect();
        if !miss.is_empty() {
            let gain = ((1.0 - req_pct) * 40.0 * 100.0 / total.max(1.)).round() as u32;
            recs.push((
                gain.max(5),
                format!(
                    "Add project evidence for missing required skills ({}+% boost): {}",
                    gain.max(1),
                    miss.join(", ")
                ),
            ));
        }
    }
    if !ats.missing.is_empty() {
        let gain = ((1.0 - kw_pct) * 15.0 * 100.0 / total.max(1.)).round() as u32;
        recs.push((
            gain.max(3),
            format!(
                "Mirror exact JD keywords where accurate: {}",
                ats.missing
                    .iter()
                    .take(6)
                    .cloned()
                    .collect::<Vec<_>>()
                    .join(", ")
            ),
        ));
    }
    if title_pct < 0.7 && !jd_title.is_empty() {
        let gain = ((1.0 - title_pct) * 15.0 * 100.0 / total.max(1.)).round() as u32;
        recs.push((
            gain.max(2),
            format!(
                "Match your headline to the target title “{}”",
                crate::identity::short(jd_title, 60)
            ),
        ));
    }
    if let Some(years) = req_years {
        if exp_pct < 0.99 {
            let gain = ((1.0 - exp_pct) * 15.0 * 100.0 / total.max(1.)).round() as u32;
            recs.push((
                gain.max(2),
                format!(
                    "Check date formatting (MMM YYYY – MMM YYYY) so full timelines count toward {years:.0}+ yrs (detected {d_yrs:.1} yrs)",
                    d_yrs = u.twin.prefs.years
                ),
            ));
        }
    }
    if edu_pct < 0.99 {
        let gain = ((1.0 - edu_pct) * 10.0 * 100.0 / total.max(1.)).round() as u32;
        recs.push((
            gain.max(1),
            "Spell out degree wording (e.g. Bachelor / B.Tech) in Education".into(),
        ));
    }
    if soft_pct < 0.99 {
        let gain = ((1.0 - soft_pct) * 5.0 * 100.0 / total.max(1.)).round() as u32;
        recs.push((
            gain.max(1),
            "Show concrete examples of collaboration, mentoring, or stakeholder communication".into(),
        ));
    }
    if !pref_missing.is_empty() {
        recs.push((
            1,
            format!(
                "Optional nice-to-have skills to highlight if you have them: {}",
                pref_missing
                    .iter()
                    .take(5)
                    .cloned()
                    .collect::<Vec<_>>()
                    .join(", ")
            ),
        ));
    }
    recs.sort_by_key(|r| std::cmp::Reverse(r.0));
    let recommendations: Vec<String> = recs.into_iter().take(6).map(|(_, s)| s).collect();
    let final_score = (100. * earned / total.max(1.)).round() as u32;
    let label = match final_score {
        90.. => "Excellent",
        78.. => "Strong",
        65.. => "Good",
        _ => "Stretch",
    };
    json!({
        "score": final_score,
        "label": label,
        "signals": signals,
        "missing": row["fit"]["missing"],
        "matched": row["fit"]["matched"],
        "preferred_matched": pref_matched,
        "preferred_missing": pref_missing,
        "excluded": detail.excluded,
        "keywords": ats.missing,
        "recommendations": recommendations,
        "jd_matched": jd_matched,
        "jd_missing": jd_missing,
        "jd_text": jd
    })
}

#[cfg(test)]
pub(crate) fn preview_for_test(resume: &str, jd: &str) -> Value {
    let u = temp_user_from_resume(resume);
    compute_preview_match(&u, resume, jd)
}

/// A temporary profile keeps the public matching tools independent of saved accounts.
pub async fn preview(
    axum::extract::State(st): axum::extract::State<std::sync::Arc<crate::state::AppState>>,
    axum::Json(q): axum::Json<Value>,
) -> axum::response::Response {
    use axum::{response::IntoResponse, Json};
    let resume = q["resume"].as_str().unwrap_or_default();
    let jd = q["job_description"].as_str().unwrap_or_default();
    if resume.trim().chars().count() < 40 || resume.len() > 90000 || jd.len() > 90000 {
        return crate::twin::failure("Paste a résumé between 40 and 30,000 characters.");
    }
    let Ok(_permit) = st.compute.try_acquire() else {
        return crate::twin::failure("The matcher is busy. Try again shortly.");
    };
    let u = temp_user_from_resume(resume);
    if jd.trim().is_empty() {
        let rows = crate::services::listings().await;
        if rows.is_empty() {
            return crate::twin::failure("Could not reach employer boards. Try again later.");
        }
        return match crate::spawn_blocking(move || crate::services::rank(rows, Some(&u), false))
            .await
        {
            Ok(mut rows) => {
                let total = rows.len();
                rows.truncate(12);
                Json(json!({"total":total,"jobs":rows})).into_response()
            }
            Err(_) => crate::twin::failure("Try again shortly."),
        };
    }
    Json(compute_preview_match(&u, resume, jd)).into_response()
}
