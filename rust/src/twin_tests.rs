use crate::{identity, knowledge, matching};

#[test]
fn split_requirements() {
    let (core,nice)=matching::requirements("About us\nWe do sales and marketing.\nRequired skills: Rust, SQL\nPreferred: Python, Redis\nBenefits\nWe offer courses in Excel.");
    assert_eq!(core, ["Rust", "SQL"]);
    assert_eq!(nice, ["Python", "Redis"]);
}

#[test]
fn role_goals_do_not_become_skills() {
    let (required, preferred) = matching::requirements(
        "Make it easier for patients to book their first appointment on mobile.",
    );
    assert!(required.is_empty() && preferred.is_empty());
    assert!(matching::questions(&required, "Frontend Engineer")[0].contains("Frontend Engineer"));
    let custom = vec!["Cassandra".to_owned(), "Service design".to_owned()];
    let questions = matching::questions(&custom, "Engineer");
    assert!(questions[0].contains("Cassandra") && questions[2].contains("Service design"));
}

#[test]
fn imported_timeline_and_work() {
    let d=identity::parse("Backend Engineer | Bengaluru\nEXPERIENCE\nBackend Engineer | Orchard | Mar 2022 - Present\nI built a service in Rust. I reduced waiting time by 42%.\nSoftware Engineer | Widgets | 2020 - 2022\nI used React and Redis.");
    assert_eq!(d.experience.len(), 2);
    assert_eq!(d.experience[0].company, "Orchard");
    assert!(d.experience[0].detail.contains("42%"));
    assert_eq!(d.city, "bengaluru");
    assert!(d.skills.contains(&"Rust".to_owned()));
}
#[test]
fn public_portfolio_text_only() {
    let s=knowledge::plain("<script>ignored()</script><h1>Work</h1><p>My project &amp; its results</p><footer>legal</footer>");
    assert!(s.contains("My project & its results"));
    assert!(!s.contains("ignored") && !s.contains("legal"));
}
#[test]
fn custom_privacy_phrases() {
    let p = identity::Preferences {
        blocked: "Never disclose my salary\nProject Sunshine".into(),
        excluded: "Harbor Labs\nexample.test".into(),
        ..Default::default()
    };
    assert!(p.blocks("Tell me your CTC"));
    assert!(p.blocks("I built Project Sunshine using React."));
    assert!(!p.accepts("Harbor Labs India", "employer@company.test"));
    assert!(!p.accepts("Acme", "employer@example.test"));
    assert!(p.accepts("Acme", "employer@company.test"));
}

#[test]
fn short_jobs_and_overlapping_dates() {
    let d=identity::parse("Experience\nSoftware Engineer | West | Apr 2022 - Dec 2022\nBackend Engineer | East | Jun 2022 - Aug 2022");
    assert_eq!(d.years, 0.8);
    assert_eq!(d.experience.len(), 2);
}
#[test]
fn alternatives_are_one_requirement() {
    let (req,nice)=matching::requirements("Minimum qualifications\n5 years experience with Java or Kotlin\nPreferred qualifications\nGraphQL");
    assert_eq!(req, ["Java or Kotlin"]);
    assert_eq!(nice, ["GraphQL"]);
    assert!(crate::ranking::covers(
        "i developed an android app in kotlin",
        &req[0]
    ));
    let skills = identity::skills("Cassandra, ScyllaDB, CockroachDB, Qdrant");
    assert_eq!(skills.len(), 4)
}
#[test]
fn dates_and_pay() {
    assert_eq!(
        matching::pay_range("5–8 years, ₹15,00,000–₹22,00,000 per year"),
        Some((15., 22.))
    );
    assert_eq!(matching::pay_range("₹12 LPA to 18 LPA"), Some((12., 18.)));
    assert_eq!(matching::pay_range("2021–2024"), None)
}
#[test]
fn filters_and_relevance() {
    let mut u = crate::store::User::default();
    u.tw.target_role = "Frontend Engineer".into();
    u.tw.skills = vec!["React".into()];
    let mut row = serde_json::json!({"title":"Data Analyst","company":"Stripe","description":"Required: SQL, Python","location":"Bengaluru"});
    crate::ranking::score(&u, &mut row);
    assert!(row["fit"]["score"].as_u64().unwrap() < 20);
    u.twin.prefs.excluded = "stripe.com".into();
    u.twin.prefs.hide_unknown_pay = true;
    crate::ranking::score(&u, &mut row);
    assert_eq!(row["fit"]["skipped"].as_array().unwrap().len(), 2);
    u.twin.prefs.excluded.clear();
    u.twin.prefs.min_lpa = 25.;
    row["description"] = serde_json::json!("₹12–16 LPA");
    crate::ranking::score(&u, &mut row);
    assert_eq!(row["fit"]["skipped"][0], "Below minimum salary")
}
#[test]
fn portfolio_stays_on_origin() {
    let links = knowledge::links(
        &url::Url::parse("https://example.org/").unwrap(),
        r#"<a href="/projects/a">A</a><a href="https://other.example/work">B</a><a href="/logout">C</a>"#,
    );
    assert_eq!(links, ["https://example.org/projects/a"])
}
#[test]
fn never_infer_a_test_from_a_metric() {
    let mut u = crate::store::User::default();
    u.tw.summary = "Completed bookings rose 18% after a redesign.".into();
    assert!(
        crate::dialogue::interview(
            &u,
            "Did you run an A/B test to verify the improvement?",
            "Completed bookings rose 18%."
        )
        .missing
    )
}

#[test]
fn distinct_job_ids_on_the_same_employer_page() {
    use crate::store::{TrackerItem, User};
    let mut u = User::default();
    u.tracker.push(TrackerItem {
        id: 1,
        job_id: None,
        title: "Designer".into(),
        company: "Sample".into(),
        city: "Pune".into(),
        link: "https://sample.example/jobs?gh_jid=123&utm_source=feed".into(),
        stage: "applied".into(),
        note: String::new(),
        added: String::new(),
    });
    let mut job = serde_json::json!({"title":"Engineer","company":"Sample","url":"https://sample.example/jobs?gh_jid=456"});
    crate::ranking::score(&u, &mut job);
    assert_eq!(job["fit"]["skipped"], serde_json::json!([]));
    job["url"] = serde_json::json!("https://sample.example/jobs?gh_jid=123");
    crate::ranking::score(&u, &mut job);
    assert_eq!(job["fit"]["skipped"][0], "Already applied or repost")
}
#[test]
fn negative_evidence_cannot_be_experience() {
    let mut u = crate::store::User::default();
    u.tw.skills.push("Kotlin".into());
    u.tw.summary = "I have never used Kotlin.".into();
    assert!(crate::twin::check(&u, "Kotlin").missing);
    assert!(!identity::skills(&u.tw.summary).contains(&"Kotlin".to_string()));
    assert!(!crate::ranking::covers(&identity::sources(&u), "Kotlin"))
}

#[test]
fn business_volume_is_not_salary() {
    assert_eq!(
        matching::pay_range("We serve 40 lakh+ retailers across India."),
        None
    );
    assert_eq!(
        matching::pay_range("Our users placed 15–20 lakh orders last year."),
        None
    );
    assert_eq!(
        matching::pay_range("We have 40 lakh+ customers.\nSalary: 8.5–9 lakh per annum."),
        Some((8.5, 9.))
    );
    assert_eq!(matching::pay_range("₹1,50,000–₹2,00,000 per month"), None)
}

#[test]
fn natural_language_privacy_rules_and_project_names() {
    let mut u = crate::store::User::default();
    u.tw.share_experience = true;
    u.tw.skills = vec!["Python".into()];
    u.twin.facts.push(crate::twin::Fact {
        id: 1,
        prompt: "Project Sunrise".into(),
        text: "I built Project Sunrise for Evergreen in Python. It reduced cloud costs by 25%.".into(),
        kind: "Project".into(),
    });
    u.twin.prefs.blocked = "Never mention Project Sunrise to recruiters".into();
    let v = identity::visible(&u);
    assert!(v.twin.facts.is_empty());
    assert!(u.twin.prefs.blocks("I built Project Sunrise in Python."));
    let a = crate::dialogue::interview(&v, "Which projects have you built with Python?", "");
    assert!(!a.answer.contains("Sunrise"), "leaked: {}", a.answer);

    u.twin.prefs.blocked = "Do not share any project names".into();
    assert!(u.twin.prefs.hide_projects());
    let v2 = identity::visible(&u);
    assert!(v2.twin.facts.is_empty());
    let a2 = crate::dialogue::interview(&v2, "Which projects have you built with Python?", "");
    assert!(!a2.answer.contains("Sunrise"), "leaked: {}", a2.answer);
    assert_eq!(a2.source, "Sharing settings");

    u.twin.prefs.blocked = "Do not sound arrogant when answering tough questions about things".into();
    let rules = u.twin.prefs.privacy_report();
    assert_eq!(rules[0].status, "needs_clarification");
}

#[test]
fn numeric_resume_dates_and_unparsed_warning() {
    let named = identity::parse("Experience\nFrontend Engineer | Acme | Apr 2021 – Dec 2021");
    let slash = identity::parse("Experience\nFrontend Engineer | Acme | 04/2021 – 12/2021");
    let iso = identity::parse("Experience\nFrontend Engineer | Acme | 2021-04 – 2021-12");
    let iso_ascii = identity::parse("Experience\nFrontend Engineer | Acme | 2021-04 - 2021-12");
    assert_eq!(named.experience.len(), 1);
    assert_eq!(named.years, 0.8);
    assert_eq!(slash.experience.len(), 1);
    assert_eq!(slash.years, 0.8);
    assert_eq!(iso.experience.len(), 1);
    assert_eq!(iso.years, 0.8);
    assert_eq!(iso_ascii.experience.len(), 1);
    assert_eq!(iso_ascii.years, 0.8);

    let broken = identity::parse("Experience\nWorked at Acme as a frontend engineer sometime in 2021");
    assert!(broken.experience.is_empty());
    assert!(!broken.warnings.is_empty());
}

#[test]
fn negated_requirements_js_extension_and_three_way_alternatives() {
    let d = matching::requirements_detail(
        "Requirements: Node.js or Next.js experience. AWS, GCP, or Azure is required. Java and Kotlin are unnecessary.",
    );
    assert!(d.excluded.contains(&"Java".to_string()));
    assert!(d.excluded.contains(&"Kotlin".to_string()));
    assert!(!d.required.iter().any(|s| s.contains("Java") && !s.contains("JavaScript")));
    assert!(!d.required.iter().any(|s| s.contains("Kotlin")));
    assert!(!d.required.iter().any(|s| s == "JavaScript"), "node.js/next.js leaked JavaScript: {:?}", d.required);
    assert!(d.required.iter().any(|s| s == "Node.js or Next.js"), "{:?}", d.required);
    assert!(d.required.iter().any(|s| s == "AWS or GCP or Azure"), "{:?}", d.required);
    assert!(!d.evidence.is_empty());
}

#[test]
fn twinny_paraphrases_and_compound_leadership_claim() {
    let mut u = crate::store::User::default();
    u.tw.share_experience = true;
    u.tw.share_notice = true;
    u.tw.notice_period = "30 days".into();
    u.twin.prefs.locations = "Bengaluru, Pune".into();
    u.tw.summary = "Completed bookings rose 18% after a redesign.".into();
    let start = crate::dialogue::interview(&u, "How many days would you need to start?", "");
    assert!(start.answer.contains("30 days"), "got: {}", start.answer);
    let cities = crate::dialogue::interview(&u, "What are your target cities?", "");
    assert!(cities.answer.contains("Bengaluru") && cities.answer.contains("Pune"), "got: {}", cities.answer);
    let lead = crate::dialogue::interview(&u, "Did you lead six React engineers for five years?", "");
    assert!(lead.missing, "should not treat unrelated bookings result as leadership proof: {:?}", lead);
    assert!(!lead.answer.to_lowercase().contains("bookings"));
}

#[test]
fn scout_rejects_underqualified_candidates_on_mandatory_brief() {
    let mut u_skills = crate::store::User::default();
    u_skills.tw.skills = vec!["React".into()];
    u_skills.tw.share_experience = true;
    let mut u_intern = crate::store::User::default();
    u_intern.tw.skills = vec!["React".into()];
    u_intern.tw.share_experience = true;
    u_intern.twin.facts.push(crate::twin::Fact {
        id: 1,
        prompt: "Intern".into(),
        text: "I have six months of experience building React dashboards as an intern.".into(),
        kind: "Experience".into(),
    });
    let mut u_class = crate::store::User::default();
    u_class.tw.skills = vec!["React".into()];
    u_class.tw.share_experience = true;
    u_class.twin.facts.push(crate::twin::Fact {
        id: 1,
        prompt: "Class".into(),
        text: "I only used React in one classroom exercise. I have no professional development experience.".into(),
        kind: "Experience".into(),
    });
    let brief: crate::scout::Details = serde_json::from_value(serde_json::json!({
        "company": "Audit Co",
        "title": "Senior Frontend Engineer",
        "summary": "Five years of professional React experience is mandatory. Must have managed an engineering team of at least six developers for 2 years.",
        "location": "Remote",
        "pay": "30 LPA",
        "start": "30 days",
        "required": ["React"],
        "strict": ["React"],
        "preferred": [],
        "questions": ["Have you led a team of six React engineers for at least five years?"]
    })).unwrap();
    for u in [&u_skills, &u_intern, &u_class] {
        let r = crate::scout::check_candidate_for_test(&brief, u);
        assert!(r.1, "expected strict_gap for underqualified candidate, score={}", r.0);
        assert!(r.0 <= 50, "expected capped score <= 50, got {}", r.0);
    }
    assert!(crate::twin::check(&u_class, "React").source == "Contradicted");
}

#[test]
fn alternatives_handles_overlapping_skill_spans_and_unicode() {
    let mut names = vec![
        "Node".into(),
        "Node.js".into(),
        "Next.js".into(),
        "REST".into(),
        "REST API".into(),
        "React".into(),
        "React Native".into(),
        "AWS".into(),
        "GCP".into(),
    ];
    crate::ranking::alternatives(
        &mut names,
        "Experience with Node.js or Next.js, REST API — React Native and AWS or GCP.",
    );
    assert!(names.iter().any(|n| n == "Node.js or Next.js"), "{names:?}");
    assert!(names.iter().any(|n| n == "REST API"), "{names:?}");
    assert!(names.iter().any(|n| n == "AWS or GCP"), "{names:?}");
    // Second occurrence after non-matching prefix:
    let mut dup = vec!["Go".into(), "Rust".into()];
    crate::ranking::alternatives(&mut dup, "Good to have: Go or Rust.");
    assert_eq!(dup, vec!["Go or Rust"]);
}

#[test]
fn smart_followup_adapts_to_gaps_and_scout_context() {
    let q_num = crate::knowledge::smart_followup(
        "Checkout Latency",
        "I rebuilt checkout API with Rust and Postgres.",
        "measurable outcome",
    );
    assert!(q_num.contains("measurable outcome") && q_num.contains("Rust"), "{q_num}");

    let q_trade = crate::knowledge::smart_followup(
        "Checkout Latency",
        "I rebuilt checkout API with Rust and cut p95 latency by 40%.",
        "trade-off",
    );
    assert!(q_trade.contains("scale") || q_trade.contains("trade-off"), "{q_trade}");

    let q_scout = crate::knowledge::smart_followup(
        "Backend Engineer",
        "Python, FastAPI, PostgreSQL",
        "scout",
    );
    assert!(q_scout.contains("Python") && q_scout.ends_with('?'), "{q_scout}");
}

#[test]
fn matcher_preview_returns_preferred_tiers_and_ranked_recommendations() {
    let resume = "Senior Backend Engineer | Bengaluru\nEXPERIENCE\nBackend Engineer | FinPay | Jan 2021 - Present\nBuilt Go, PostgreSQL APIs and Redis caches. Mentored engineers. B.Tech Computer Science.";
    let jd = "Principal Backend Engineer\nRequired skills: Go, PostgreSQL, Kubernetes\nPreferred: Redis, Kafka\n5+ years experience. Java is not required.";
    let out = crate::ranking::preview_for_test(resume, jd);
    assert!(out["preferred_matched"]
        .as_array()
        .unwrap()
        .iter()
        .any(|v| v == "Redis"), "{out}");
    assert!(out["preferred_missing"]
        .as_array()
        .unwrap()
        .iter()
        .any(|v| v == "Kafka"), "{out}");
    assert!(out["excluded"]
        .as_array()
        .unwrap()
        .iter()
        .any(|v| v == "Java"), "{out}");
    let recs = out["recommendations"].as_array().unwrap();
    assert!(!recs.is_empty(), "{out}");
    assert!(recs[0].as_str().unwrap().contains("Kubernetes"), "{recs:?}");
}

#[test]
fn first_person_polish_rewrites_third_person_bullets() {
    assert_eq!(
        crate::dialogue::first_person_polish("Built payment pipelines in Go."),
        "I built payment pipelines in Go."
    );
    assert_eq!(
        crate::dialogue::first_person_polish(
            "On my project “Go payment pipelines” — Built payment pipelines in Go."
        ),
        "On my project “Go payment pipelines” — I built payment pipelines in Go."
    );
    assert_eq!(
        crate::dialogue::first_person_polish("Designed distributed caches."),
        "I designed distributed caches."
    );
    assert_eq!(
        crate::dialogue::first_person_polish("I already speak in first person."),
        "I already speak in first person."
    );
}

#[test]
fn plain_extracts_meta_description_fallback_when_body_sparse() {
    let spa = r#"<html><head><title>Asha — Systems Portfolio</title><meta property="og:description" content="Principal Go and Rust infrastructure engineer building low-latency payments systems in Bengaluru."></head><body><div id="root"></div></body></html>"#;
    let text = knowledge::plain(spa);
    assert!(text.contains("Asha — Systems Portfolio"), "{text}");
    assert!(
        text.contains("Principal Go and Rust infrastructure engineer"),
        "{text}"
    );
}

#[test]
fn scout_shortlist_surfaces_constraints_and_aggregate_rejections() {
    let mut c1 = crate::store::User::default();
    c1.id = 1;
    c1.name = "Junior Dev".into();
    c1.email = "junior@example.test".into();
    c1.twin.enabled = true;
    c1.tw.share_experience = true;
    c1.tw.skills = vec!["React".into()];
    c1.twin.facts.push(crate::twin::Fact {
        id: 1,
        prompt: "Intern".into(),
        text: "I have six months of experience building React dashboards as an intern.".into(),
        kind: "Experience".into(),
    });

    let mut c2 = crate::store::User::default();
    c2.id = 2;
    c2.name = "Senior Lead".into();
    c2.email = "lead@example.test".into();
    c2.twin.enabled = true;
    c2.tw.share_experience = true;
    c2.tw.skills = vec!["React".into()];
    c2.twin.facts.push(crate::twin::Fact {
        id: 1,
        prompt: "Role".into(),
        text: "I led a team of 8 developers building React web applications for 6 years in production.".into(),
        kind: "Experience".into(),
    });

    let details: crate::scout::Details = serde_json::from_value(serde_json::json!({
        "company": "Audit Co",
        "title": "Senior Frontend Engineer",
        "summary": "Five years of professional React experience is mandatory. Must have managed an engineering team of at least 6 developers for 2 years.",
        "location": "Remote",
        "pay": "30 LPA",
        "start": "30 days",
        "required": ["React"],
        "strict": ["React"],
        "preferred": [],
        "questions": ["Have you led a team of six React engineers for at least five years?"]
    })).unwrap();

    let out = crate::scout::shortlist_for_test(details, vec![c1, c2]);
    let constraints: Vec<_> = out["constraints"]
        .as_array()
        .unwrap()
        .iter()
        .filter_map(|v| v.as_str())
        .collect();
    assert!(constraints.iter().any(|c| c.contains("5+ years")), "{constraints:?}");
    assert!(constraints.iter().any(|c| c.contains("Team management")), "{constraints:?}");
    assert_eq!(out["screened_count"], 2, "{out}");
    assert_eq!(out["rejected_count"], 1, "{out}");
    assert!(!out["rejection_reasons"].as_array().unwrap().is_empty(), "{out}");
}

#[test]
fn freshness_reason_distinguishes_fresh_active_and_stale_listings() {
    let mut u = crate::store::User::default();
    u.tw.skills = vec!["Go".into()];
    let fmt = time::format_description::parse_borrowed::<2>("[year]-[month]-[day]").unwrap();
    let today = time::OffsetDateTime::now_utc().date();
    for (days, expected) in [(0i64, "Fresh listing"), (7, "Active listing"), (90, "Older listing")] {
        let d = (today - time::Duration::days(days)).format(&fmt).unwrap();
        let mut row = serde_json::json!({
            "title": "Go Engineer",
            "company": "Acme",
            "description": "Required skills: Go",
            "updated": d
        });
        crate::ranking::score(&u, &mut row);
        let reasons: Vec<_> = row["fit"]["reasons"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|v| v.as_str())
            .collect();
        assert!(reasons.iter().any(|r| r.contains(expected)), "days={days}: {reasons:?}");
    }
}

#[test]
fn ats_negated_clauses_do_not_leak_required_keyword() {
    let jd = "Senior Frontend Engineer\nRequired skills: React, TypeScript, GraphQL\n5+ years experience. Java or Kotlin is not required.";
    let ats = crate::ats::analyze(
        "Senior Frontend Engineer\nReact TypeScript applications with Redux and Jest. B.Tech CS.",
        jd,
    );
    assert!(
        !ats.missing.iter().any(|k| k.eq_ignore_ascii_case("required") || k.eq_ignore_ascii_case("java") || k.eq_ignore_ascii_case("kotlin")),
        "unexpected missing keywords: {:?}",
        ats.missing
    );
}

#[test]
fn category_tracks_filter_city_listings() {
    let data = crate::data::JobsData::load();
    let tracks = data.track_views(Some("bengaluru"));
    assert_eq!(tracks.len(), 12);
    assert!(tracks.iter().any(|t| t["slug"] == "backend-engineering" && t["href"] == "/jobs/jobs-in-bengaluru/backend-engineering"));
    let city = data.city("bengaluru").unwrap();
    let mut f = crate::data::Filters::default();
    f.track = "backend-engineering".into();
    let listing = data.listing(Some(city), &f, &Default::default()).unwrap();
    assert!(listing.total <= data.city_count("bengaluru"));
}

#[test]
fn coach_chat_explains_technical_concepts_without_canned_role() {
    let data = crate::data::JobsData::load();
    let hooks = crate::studio::coach_chat_fallback(
        &data,
        "Explain React hooks",
        "Frontend Developer at Chola Mobility",
        "React",
    );
    assert!(hooks.contains("React hooks") && !hooks.contains("Chola Mobility"), "{hooks}");
    let unknown = crate::studio::coach_chat_fallback(
        &data,
        "What is the capital of France?",
        "Frontend Developer at Chola Mobility",
        "React",
    );
    assert!(!unknown.contains("Chola Mobility"), "{unknown}");
}
