//! Resume scoring. Pure Rust, no network, no external model.
//! A score out of 100 is built from: keyword coverage (55), structure (20),
//! proof in numbers (15) and contact details (10).

use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AtsReport {
    pub score: u8,
    pub band: String,
    pub keyword_coverage: u8,
    pub matched: Vec<String>,
    pub missing: Vec<String>,
    pub sections_present: Vec<String>,
    pub sections_missing: Vec<String>,
    pub word_count: usize,
    pub quantified: usize,
    pub has_email: bool,
    pub has_phone: bool,
    pub recommendations: Vec<String>,
}

const STOP: &[&str] = &[
    "the",
    "and",
    "for",
    "with",
    "you",
    "your",
    "our",
    "we",
    "are",
    "will",
    "have",
    "has",
    "this",
    "that",
    "from",
    "they",
    "their",
    "them",
    "who",
    "what",
    "when",
    "where",
    "why",
    "how",
    "all",
    "any",
    "can",
    "may",
    "must",
    "should",
    "would",
    "could",
    "into",
    "onto",
    "over",
    "under",
    "about",
    "across",
    "after",
    "before",
    "between",
    "through",
    "during",
    "without",
    "within",
    "also",
    "more",
    "most",
    "other",
    "some",
    "such",
    "than",
    "then",
    "there",
    "these",
    "those",
    "very",
    "just",
    "not",
    "but",
    "out",
    "own",
    "per",
    "via",
    "etc",
    "eg",
    "ie",
    "a",
    "an",
    "as",
    "at",
    "be",
    "by",
    "do",
    "does",
    "did",
    "if",
    "in",
    "is",
    "it",
    "its",
    "of",
    "on",
    "or",
    "so",
    "to",
    "up",
    "us",
    "no",
    "yes",
    "new",
    "well",
    "using",
    "use",
    "used",
    "work",
    "working",
    "works",
    "team",
    "teams",
    "role",
    "job",
    "join",
    "help",
    "build",
    "building",
    "strong",
    "experience",
    "experienced",
    "years",
    "year",
    "skills",
    "ability",
    "including",
    "include",
    "includes",
    "looking",
    "seeking",
    "candidate",
    "ideal",
    "responsibilities",
    "requirements",
    "about",
    "what",
    "who",
    "day",
    "days",
    "one",
    "two",
    "three",
    "plus",
    "nice",
    "have",
    "haves",
    "need",
    "needs",
    "like",
    "across",
    "while",
    "you'll",
    "well",
    "level",
    "senior",
    "junior",
    "mid",
    "fresher",
    "full",
    "time",
    "remote",
    "hybrid",
    "onsite",
    "site",
    "location",
    "post",
    "posted",
    "ago",
    "company",
    "india",
    "indian",
    "hrs",
    "lpa",
    "candidates",
    "apply",
    "closely",
    "ensure",
    "keep",
    "make",
    "take",
    "own",
    "owning",
    "lead",
    "leading",
    "support",
    "supporting",
    "deliver",
    "delivering",
];

const PHRASES: &[&str] = &[
    "machine learning",
    "rest apis",
    "rest api",
    "design system",
    "design systems",
    "power bi",
    "a/b testing",
    "next.js",
    "node.js",
    "react native",
    "user research",
    "prompt design",
    "data pipelines",
    "distributed systems",
    "financial modelling",
    "google cloud",
    "embedded linux",
    "jetpack compose",
    "api testing",
    "ci/cd",
    "cloud architecture",
    "unit testing",
    "performance marketing",
    "clinical data",
    "supply chain",
    "incident response",
    "llm apis",
    "adobe suite",
    "social media",
    "ux writing",
    "manual testing",
];

fn tokenize(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur = String::new();
    for ch in text.chars() {
        if ch.is_ascii_alphanumeric() || ch == '+' || ch == '#' || ch == '.' || ch == '/' {
            cur.push(ch.to_ascii_lowercase());
        } else if !cur.is_empty() {
            out.push(std::mem::take(&mut cur));
        }
    }
    if !cur.is_empty() {
        out.push(cur);
    }
    out
}

fn clean_token(t: &str) -> &str {
    t.trim_matches(|c| c == '.' || c == '/')
}

/// Section headings in a job post whose lines carry the real requirements.
const KEYWORD_HEADINGS: &[(&str, usize)] = &[
    ("skills", 3),
    ("technical skills", 3),
    ("requirements", 3),
    ("must have", 3),
    ("must-haves", 3),
    ("what you bring", 3),
    ("what we look for", 3),
    ("what you will need", 3),
    ("technologies", 3),
    ("tech stack", 3),
    ("nice to have", 2),
    ("nice-to-have", 2),
    ("good to have", 2),
    ("bonus points", 2),
    ("bonus", 2),
    ("tools", 2),
];

/// Extra words that show up in job posts but tell a resume reader nothing.
const EXTRA_STOP: &[&str] = &[
    "lpa",
    "yrs",
    "inr",
    "delhi",
    "ncr",
    "bengaluru",
    "bangalore",
    "hyderabad",
    "pune",
    "mumbai",
    "chennai",
    "gurugram",
    "gurgaon",
    "noida",
    "india",
    "indian",
    "hybrid",
    "remote",
    "onsite",
    "full-time",
    "fulltime",
    "role",
    "about",
    "what",
    "will",
    "your",
    "our",
    "their",
    "using",
    "across",
    "within",
    "strong",
    "solid",
    "good",
    "great",
    "plus",
    "salary",
    "band",
    "posted",
    "ago",
    "today",
    "apply",
    "now",
    "hiring",
    "looking",
    "seeking",
    "join",
    "us",
    "you'll",
    "we're",
    "skills",
    "requirements",
    "technologies",
    "tools",
    "stack",
    "technical",
    "preferred",
    "qualifications",
    "responsibilities",
    "benefits",
    "perks",
    "description",
    "summary",
    "location",
    "mode",
    "working",
    "company",
    "need",
    "needs",
    "want",
    "wants",
    "must",
    "should",
    "could",
    "would",
    "may",
    "might",
    "also",
    "more",
    "most",
    "well",
    "make",
    "build",
    "help",
    "like",
    "work",
    "day",
    "days",
    "week",
    "weeks",
    "month",
    "months",
    "required",
    "optional",
    "mandatory",
    "essential",
    "minimum",
    "basic",
    "needed",
];

fn strip_negated_clauses(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for clause in text.split(['.', ';', '\n']) {
        let low = clause.to_lowercase();
        let neg = low.contains("not required")
            || low.contains("not needed")
            || low.contains("not mandatory")
            || low.contains("not necessary")
            || low.contains("no longer required")
            || low.contains("optional");
        if !neg && !clause.trim().is_empty() {
            out.push_str(clause);
            out.push('\n');
        }
    }
    out
}

fn bump(score: &mut Vec<(String, usize)>, order: &mut Vec<String>, t: &str, w: usize) {
    if !order.iter().any(|x| x == t) {
        order.push(t.to_string());
    }
    if let Some(e) = score.iter_mut().find(|(k, _)| k == t) {
        e.1 += w;
    } else {
        score.push((t.to_string(), w));
    }
}

/// Extract the most useful keywords from a job description.
/// Words listed under a heading such as "Skills" or "Requirements" weigh more than prose.
pub fn extract_keywords(jd: &str) -> Vec<String> {
    let cleaned_jd = strip_negated_clauses(jd);
    let jd = cleaned_jd.as_str();
    let lower = jd.to_lowercase();
    let mut score: Vec<(String, usize)> = Vec::new();
    let mut order: Vec<String> = Vec::new();
    let mut word_total = 0usize;
    let mut section_boost = 0usize;

    for line in jd.lines() {
        let raw = line.trim();
        if raw.is_empty() {
            section_boost = 0;
            continue;
        }
        let ll = raw.to_lowercase();
        let head = ll.trim_end_matches(':').trim();
        if let Some((_, w)) = KEYWORD_HEADINGS.iter().find(|(h, _)| *h == head) {
            section_boost = *w;
            continue;
        }
        let mut base = if section_boost > 0 { section_boost } else { 1 };
        for (h, w) in KEYWORD_HEADINGS {
            if ll.starts_with(h) {
                let rest = &ll[h.len()..];
                if rest.starts_with(':') || rest.starts_with(' ') {
                    base = base.max(*w);
                }
            }
        }
        // Headings written mid-line, e.g. "... page performance. Skills: React, TypeScript".
        let mut marks: Vec<(usize, usize, usize)> = Vec::new();
        for (h, w) in KEYWORD_HEADINGS {
            let needle = format!("{}:", h);
            let mut from = 0usize;
            while let Some(rel) = ll[from..].find(&needle) {
                let abs = from + rel;
                let end = abs + needle.len();
                let boundary = abs == 0 || !ll.as_bytes()[abs - 1].is_ascii_alphanumeric();
                if boundary {
                    marks.push((abs, end, *w));
                }
                from = end;
            }
        }
        marks.sort_by_key(|m| (m.0, usize::MAX - m.1));
        let mut pos = 0usize;
        let mut cur = base;
        let mut segments: Vec<(usize, usize, usize)> = Vec::new();
        for (ms, me, w) in &marks {
            if *ms < pos {
                continue;
            }
            if *ms > pos {
                segments.push((pos, *ms, cur));
            }
            pos = *me;
            cur = base.max(*w);
        }
        if pos < ll.len() {
            segments.push((pos, ll.len(), cur));
        }
        for (s0, s1, boost) in segments {
            if s0 >= s1 {
                continue;
            }
            let tokens = tokenize(&ll[s0..s1]);
            word_total += tokens.len();
            for tok in &tokens {
                let t = clean_token(tok);
                if t.len() < 2 || t.len() > 26 || STOP.contains(&t) || EXTRA_STOP.contains(&t) {
                    continue;
                }
                if !t.chars().any(|c| c.is_ascii_alphabetic()) {
                    continue;
                }
                // drop tokens that belong to a known phrase (the phrase is added instead)
                if PHRASES.iter().any(|p| p.contains(t) && lower.contains(p)) {
                    continue;
                }
                bump(&mut score, &mut order, t, boost);
            }
        }
    }

    // Phrases count first and carry a small bonus.
    let mut phrases: Vec<(String, usize)> = Vec::new();
    for p in PHRASES {
        if lower.contains(p) {
            let n = lower.matches(p).count();
            phrases.push((display_phrase(p), (n + 3).min(6)));
        }
    }
    phrases.sort_by(|a, b| b.1.cmp(&a.1));

    // Heavier words first; ties keep the order they appear in the post.
    score.sort_by(|a, b| {
        b.1.cmp(&a.1).then_with(|| {
            let ia = order.iter().position(|t| t == &a.0).unwrap_or(usize::MAX);
            let ib = order.iter().position(|t| t == &b.0).unwrap_or(usize::MAX);
            ia.cmp(&ib)
        })
    });

    // Keep the list short: 4 phrases + the rest, never more than 10 in total.
    let mut out: Vec<String> = phrases.into_iter().take(4).map(|(p, _)| p).collect();
    let uni_limit = if word_total < 30 {
        5
    } else if word_total < 80 {
        7
    } else {
        9
    };
    for (k, _) in score.into_iter().take(uni_limit) {
        if out.len() >= 10 {
            break;
        }
        if !out.iter().any(|x| x.eq_ignore_ascii_case(&k)) {
            out.push(k);
        }
    }
    out
}

fn display_phrase(p: &str) -> String {
    p.split(' ')
        .map(|w| match w {
            "a/b" => "A/B".to_string(),
            "next.js" => "Next.js".to_string(),
            "node.js" => "Node.js".to_string(),
            "power" => "Power".to_string(),
            "bi" => "BI".to_string(),
            "rest" => "REST".to_string(),
            "apis" => "APIs".to_string(),
            "api" => "API".to_string(),
            "ci/cd" => "CI/CD".to_string(),
            "llm" => "LLM".to_string(),
            "ux" => "UX".to_string(),
            "adobe" => "Adobe".to_string(),
            "google" => "Google".to_string(),
            "embedded" => "Embedded".to_string(),
            "jetpack" => "Jetpack".to_string(),
            other => {
                let mut c = other.chars();
                match c.next() {
                    Some(f) => f.to_uppercase().collect::<String>() + c.as_str(),
                    None => String::new(),
                }
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

pub(crate) fn contains_keyword(text_lower: &str, kw: &str) -> bool {
    let k = kw.to_lowercase();
    if k.contains('.') || k.contains('/') || k.contains('+') || k.contains(' ') || k.contains('#') {
        // phrase or punctuated token: plain substring is fine
        return text_lower.contains(&k);
    }
    // whole word match for short tokens to avoid "go" inside "good"
    let bytes = text_lower.as_bytes();
    let mut from = 0;
    while let Some(pos) = text_lower[from..].find(&k) {
        let start = from + pos;
        let end = start + k.len();
        let before_ok = start == 0
            || !(bytes[start - 1].is_ascii_alphanumeric()
                || bytes[start - 1] == b'+'
                || bytes[start - 1] == b'#');
        let after_ok = end == bytes.len()
            || !(bytes[end].is_ascii_alphanumeric() || bytes[end] == b'+' || bytes[end] == b'#');
        if before_ok && after_ok {
            return true;
        }
        from = start + k.len().max(1);
        if from >= text_lower.len() {
            break;
        }
    }
    false
}

fn has_any(text: &str, needles: &[&str]) -> bool {
    needles.iter().any(|n| text.contains(n))
}

pub fn score_quantified(resume: &str) -> usize {
    let mut n = 0;
    for raw in resume.split_whitespace() {
        let tok: String = raw.chars().filter(|c| !"()[]{}.,;:".contains(*c)).collect();
        if !tok.chars().any(|c| c.is_ascii_digit()) {
            continue;
        }
        let lower = tok.to_lowercase();
        let good = lower.ends_with('%')
            || lower.ends_with('+')
            || (lower.ends_with('x') && lower.len() <= 6)
            || lower.starts_with('₹')
            || lower.starts_with("rs")
            || lower.contains("lpa")
            || lower.contains("lakh")
            || lower.contains("crore")
            || lower.contains("million");
        if good {
            n += 1;
        }
    }
    n
}

pub fn analyze(resume: &str, jd: &str) -> AtsReport {
    let resume_lower = resume.to_lowercase();
    let keywords = extract_keywords(jd);
    let mut matched = Vec::new();
    let mut missing = Vec::new();
    for k in &keywords {
        if contains_keyword(&resume_lower, k) {
            matched.push(k.clone());
        } else {
            missing.push(k.clone());
        }
    }
    let coverage = if keywords.is_empty() {
        0.0
    } else {
        matched.len() as f32 / keywords.len() as f32
    };

    // Structure: five common sections.
    let section_tests: [(&str, &[&str]); 5] = [
        (
            "Work experience",
            &["experience", "employment", "work history", "internship"],
        ),
        (
            "Education",
            &[
                "education",
                "b.tech",
                "b.e.",
                "bachelor",
                "master",
                "university",
                "college",
                "degree",
            ],
        ),
        (
            "Skills",
            &["skills", "technologies", "tech stack", "technical skills"],
        ),
        ("Projects", &["project", "portfolio"]),
        ("Summary", &["summary", "profile", "objective", "about me"]),
    ];
    let mut sections_present = Vec::new();
    let mut sections_missing = Vec::new();
    for (name, keys) in section_tests {
        if has_any(&resume_lower, keys) {
            sections_present.push(name.to_string());
        } else {
            sections_missing.push(name.to_string());
        }
    }

    let word_count = resume.split_whitespace().count();
    let has_email = resume.contains('@')
        && resume.split_whitespace().any(|w| {
            let w = w.trim_matches(|c: char| !c.is_ascii_alphanumeric() && c != '@' && c != '.');
            match w.split_once('@') {
                Some((a, b)) => !a.is_empty() && b.contains('.') && b.len() >= 4,
                None => false,
            }
        });
    // Phone: a run of 10+ digits, allowing spaces, +, - and brackets inside (e.g. +91 98765 43210).
    let mut run = 0usize;
    let mut best_run = 0usize;
    for ch in resume.chars() {
        if ch.is_ascii_digit() {
            run += 1;
            if run > best_run {
                best_run = run;
            }
        } else if ch.is_alphabetic() {
            run = 0;
        }
    }
    let has_phone = best_run >= 10;

    let quantified = score_quantified(resume);

    let mut score: f32 = 0.0;
    score += coverage * 55.0;
    score += (sections_present.len() as f32 / 5.0) * 20.0;
    score += (quantified.min(5) as f32 / 5.0) * 15.0;
    if has_email {
        score += 6.0;
    }
    if has_phone {
        score += 4.0;
    }
    let score = score.round().clamp(0.0, 100.0) as u8;
    let band = if score >= 80 {
        "Strong match"
    } else if score >= 60 {
        "Good start"
    } else if score >= 40 {
        "Needs work"
    } else {
        "Weak match"
    };

    // Recommendations, most valuable first.
    let mut recs: Vec<String> = Vec::new();
    if !missing.is_empty() {
        let show: Vec<String> = missing.iter().take(5).cloned().collect();
        recs.push(format!(
            "Work these job words into your resume where they are true: {}.",
            show.join(", ")
        ));
    }
    for s in &sections_missing {
        match s.as_str() {
            "Work experience" => recs.push("Add a Work Experience section. List each role as: title, company, dates, then 2–3 results.".into()),
            "Education" => recs.push("Add an Education line with your degree, institute and year.".into()),
            "Skills" => recs.push("Add a Skills section near the top. Use the same words the job post uses.".into()),
            "Projects" => recs.push("Add two Projects with a one-line outcome each. This matters most for freshers.".into()),
            "Summary" => recs.push("Add a two-line Summary that says what role you want and what you are good at.".into()),
            _ => {}
        }
    }
    if quantified < 3 {
        recs.push("Put numbers behind at least three bullets: %, ₹, hours saved, users reached or bugs closed.".into());
    }
    if !has_email || !has_phone {
        recs.push("Put a working email and a 10-digit phone number at the top of page one.".into());
    }
    if word_count > 950 {
        recs.push(
            "Trim the resume to one page. Aim for 450–800 words and cut duties that repeat.".into(),
        );
    } else if word_count < 150 {
        recs.push("Your resume is very short. Add real detail to your roles and projects so a reader can judge your work.".into());
    }
    if recs.is_empty() {
        recs.push(
            "Solid. Save it as a PDF, keep the file name short, and apply while the role is fresh."
                .into(),
        );
    }
    recs.truncate(5);

    AtsReport {
        score,
        band: band.to_string(),
        keyword_coverage: (coverage * 100.0).round() as u8,
        matched,
        missing,
        sections_present,
        sections_missing,
        word_count,
        quantified,
        has_email,
        has_phone,
        recommendations: recs,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_resume_scores_low() {
        let r = analyze("", "Python SQL React");
        assert!(
            r.score < 20,
            "empty resume should score low, got {}",
            r.score
        );
    }

    #[test]
    fn strong_resume_scores_high() {
        let jd = crate::data::sample_job_description();
        let r = analyze(crate::data::sample_resume(), jd);
        assert!(
            r.score >= 60,
            "sample resume should score at least 60, got {} ({:?})",
            r.score,
            r.missing
        );
        assert!(r.has_email && r.has_phone);
        assert!(
            r.sections_missing.is_empty(),
            "sections missing: {:?}",
            r.sections_missing
        );
    }

    #[test]
    fn keywords_are_extracted() {
        let kws = extract_keywords("We need a backend engineer with Rust, PostgreSQL and Docker. Rust experience is a plus.");
        assert!(kws.iter().any(|k| k == "rust"), "{:?}", kws);
        assert!(kws.iter().any(|k| k == "postgresql"), "{:?}", kws);
        assert!(kws.iter().any(|k| k == "docker"), "{:?}", kws);
    }

    #[test]
    fn short_token_needs_word_boundary() {
        assert!(contains_keyword("i write go services", "go"));
        assert!(!contains_keyword("a good candidate", "go"));
    }
}
