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
