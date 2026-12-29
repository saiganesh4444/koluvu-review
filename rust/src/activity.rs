//! Private matching, alerts and candidate-controlled application review.
use crate::{identity, providers, services, state::*, store::*, twin::failure};
use axum::{
    extract::State,
    http::HeaderMap,
    response::{IntoResponse, Response},
    Json,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{sync::Arc, time::Duration};
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Extra {
    pub last_bill: i64,
    pub verified: String,
    pub google: String,
    pub checkout: String,
    pub customer: String,
    pub notices: Vec<Value>,
    pub site: Value,
    pub last_scan: i64,
    pub last_site: i64,
    pub seen: Vec<String>,
    pub drafts: Vec<Value>,
    pub mailed: Vec<String>,
    pub scan_status: String,
}
fn field<'a>(v: &'a Value, k: &str) -> &'a str {
    v[k].as_str().unwrap_or_default()
}
pub fn review(u: &User) -> Vec<String> {
    let mut out = vec![];
    let mut recent = 0;
    for e in &u.tw.experience {
        if crate::twin::any(&e.period.to_lowercase(), &["present", "current", "now"]) {
            recent += 1
        }
    }
    if recent > 1 {
        out.push("More than one position is marked current. Check the dates before sharing.".into())
    }
    if u.twin.prefs.checked > 0 && now() - u.twin.prefs.checked > 30 * 86400 {
        out.push("It has been over a month since you confirmed availability. Check your start date and targets.".into())
    }
    let mut history = std::collections::HashMap::new();
    for f in &u.twin.facts {
        let key = identity::norm(&f.prompt);
        if !key.is_empty()
            && history
                .insert(key, &f.text)
                .is_some_and(|old| old != &f.text)
        {
            out.push(format!(
                "Two answers differ for “{}”. Keep the current one in your library.",
                identity::short(&f.prompt, 80)
            ))
        }
        for skill in &u.tw.skills {
            let s = skill.to_lowercase();
            let t = f.text.to_lowercase();
            if [
                "never used ",
                "no experience with ",
                "haven't used ",
                "have not used ",
                "don't know ",
            ]
            .iter()
            .any(|p| t.contains(&format!("{p}{s}")))
            {
                out.push(format!(
                    "Check {skill}. A saved answer conflicts with this skill."
                ))
            }
        }
    }
    out.sort();
    out.dedup();
    out.truncate(10);
    out
}
fn draft(u: &User, row: &Value) -> Value {
    let title = field(row, "title");
    let desc = field(row, "description");
    let company = field(row, "company");
    let (resume, letter) = crate::knowledge::documents(u, title, company, desc);
    let (req, _) = crate::matching::requirements(desc);
    let v = identity::visible(u);
    let mut history = String::new();
    let prep = crate::matching::questions(&req, title)
        .into_iter()
        .take(4)
        .map(|q| {
            let a = crate::dialogue::interview(&v, &q, &history);
            history = format!("{q} {}", a.answer);
            json!({"q":q,"a":a.answer,"missing":a.missing})
        })
        .collect::<Vec<_>>();
    let (first, last) = u.name.split_once(' ').unwrap_or((&u.name, ""));
    let job = row["id"]
        .as_str()
        .map(str::to_owned)
        .unwrap_or_else(|| row["id"].to_string());
    json!({"key":new_token(),"rev":1,"status":"draft","board":row["board"],"job":job,"title":title,"url":row["url"],"company":company,"city":row["location"],"score":row["fit"]["score"],"first_name":first,"last_name":last,"email":u.email,"resume_text":resume,"cover_letter_text":letter,"questions":[],"answers":{},"supported":false,"prep":prep,"date":today()})
}
fn push(u: &mut User, msg: String, url: &str) {
    u.extra
        .notices
        .insert(0, json!({"message":msg,"link":url,"day":today()}));
    u.extra.notices.truncate(50)
}
fn match_jobs(u: &mut User, mut jobs: Vec<Value>) -> usize {
    let p = u.twin.prefs.clone();
    if jobs.is_empty() {
        u.extra.scan_status = "No employer feeds returned. Try again later.".into();
        return 0;
    }
    for j in &mut jobs {
        crate::ranking::score(u, j)
    }
    jobs.sort_by_key(|j| std::cmp::Reverse(j["fit"]["score"].as_u64()));
    let threshold = if p.alert_score == 0 {
        70
    } else {
        p.alert_score as u64
    };
    let mut new = 0;
    let mut prepared = 0;
    for row in jobs {
        let url = field(&row, "url");
        if row["fit"]["score"].as_u64().unwrap_or_default() < threshold
            || u.extra.seen.iter().any(|s| s == url)
        {
            continue;
        }
        u.extra.seen.push(url.to_string());
        new += 1;
        if p.alerts && new <= 5 {
            push(
                u,
                format!(
                    "{} · {} · {}% fit",
                    field(&row, "title"),
                    field(&row, "company"),
                    row["fit"]["score"]
                ),
                url,
            )
        }
        if p.assist
            && prepared < 3
            && u.extra.drafts.len() < 50
            && !u.extra.drafts.iter().any(|j| j["url"] == url)
        {
            let d = draft(u, &row);
            u.extra.drafts.insert(0, d);
            prepared += 1
        }
    }
    if prepared > 0 {
        push(
            u,
            format!("Prepared {prepared} application drafts for your review."),
            "/dashboard/applications",
        )
    }
    if u.extra.seen.len() > 4000 {
        u.extra.seen.drain(..u.extra.seen.len() - 4000);
    }
    u.extra.scan_status = format!(
        "{} · {new} new matches at {threshold}% or higher · {prepared} prepared",
        today()
    );
    new
}
async fn scan(mut u: User, force: bool) -> (Extra, usize) {
    let p = u.twin.prefs.clone();
    let mut n = 0;
    if (p.alerts || p.assist) && p.status != "paused" && (force || now() - u.extra.last_scan >= 900)
    {
        let rows = services::listings().await;
        (u, n) = crate::spawn_blocking(move || {
            let count = match_jobs(&mut u, rows);
            (u, count)
        })
        .await
        .unwrap();
        u.extra.last_scan = now();
    }
    if p.refresh_site && (force || now() - u.extra.last_site >= 86400) {
        let url = p.monitor_url;
        let result = crate::spawn_blocking(move || crate::knowledge::portfolio(url, true)).await;
        match result {
            Ok(Some((text, pages))) if u.extra.site["text"] != text => {
                u.extra.site = json!({"text":text,"pages":pages,"pending":true,"day":today()});
                push(&mut u,"Portfolio content ready for review. Approve the details you want Twinny to use.".into(),"/dashboard/twinny#inbox");
            }
            Ok(Some(_)) => {}
            _ => push(
                &mut u,
                "Could not refresh your portfolio. Check the public URL.".into(),
                "/dashboard/twinny#preferences",
            ),
        }
        u.extra.last_site = now()
    }
    (u.extra, n)
}
#[cfg(not(target_family = "wasm"))]
fn events(db: &Db, u: &User) -> Vec<String> {
    let mut v = vec![];
    if !providers::enabled("mail") || u.extra.verified != u.email {
        return v;
    }
    if u.prefs.employer_offers || u.prefs.interview_invites {
        for invite in crate::scout::invitations(db, u.id)
            .as_array()
            .into_iter()
            .flatten()
        {
            if invite["approved"] == false {
                v.push(format!("offer-{}", invite["token"]))
            }
        }
    }
    if u.prefs.recruiter_messages {
        for m in &u.conversations {
            v.push(format!("chat-{}", m.id))
        }
    }
    if u.prefs.reminders && !u.twin.questions.is_empty() {
        v.push(format!("questions-{}", today()))
    }
    v.retain(|k| !u.extra.mailed.contains(k));
    v
}
#[cfg(not(target_family = "wasm"))]
pub async fn worker(st: Arc<AppState>) {
    loop {
        tokio::time::sleep(Duration::from_secs(40)).await;
        let users = {
            let db = st.db.lock().unwrap();
            db.users
                .values()
                .filter_map(|u| {
                    let p = &u.twin.prefs;
                    let events = events(&db, u);
                    let billing = providers::enabled("subscription")
                        && !u.extra.checkout.is_empty()
                        && now() - u.extra.last_bill > 21600;
                    (billing
                        || !events.is_empty()
                        || ((p.alerts || p.assist)
                            && p.status != "paused"
                            && now() - u.extra.last_scan >= 900)
                        || p.refresh_site && now() - u.extra.last_site >= 86400)
                        .then(|| (u.clone(), events, billing))
                })
                .collect::<Vec<_>>()
        };
        for (user, keys, billing) in users {
            let (mut updates, n) = scan(user.clone(), false).await;
            let mut plan = user.plan.clone();
            if billing {
                updates.last_bill = now();
                if let Some(v) = providers::run(
                    "subscription",
                    json!({"id":user.id,"checkout":updates.checkout}),
                )
                .await
                {
                    if let Some(active) = v["active"].as_bool() {
                        plan = if active { "pro" } else { "free" }.into();
                        updates.customer = field(&v, "customer").into()
                    }
                }
            }
            let send = providers::enabled("mail")
                && user.extra.verified == user.email
                && (!keys.is_empty() || n > 0 && user.prefs.job_digest && user.twin.prefs.alerts);
            updates.mailed.extend(keys);
            if updates.mailed.len() > 1000 {
                updates.mailed.drain(..updates.mailed.len() - 1000);
            }
            {
                let _guard = st.writers.lock().await;
                let mut db = st.db.lock().unwrap();
                let Some(u) = db.users.get_mut(&user.id) else {
                    continue;
                };
                if serde_json::to_vec(&u).ok() != serde_json::to_vec(&user).ok() {
                    continue;
                }
                u.extra = updates;
                u.plan = plan;
                if st.storage.save(&db).is_err() {
                    db.users.insert(user.id, user.clone());
                    continue;
                }
            }
            if send {
                let msg=format!("You have new activity in your private Twinny inbox. Review updates, matches and introduction requests at {}/dashboard/twinny#inbox",site_origin());
                if providers::run(
                    "mail",
                    json!({"to":user.email,"subject":"Your Twinny updates","message":msg}),
                )
                .await
                .is_none()
                {
                    eprintln!("Twinny update delivery failed. Check SMTP configuration.")
                }
            }
        }
    }
}
pub async fn page(State(st): State<Arc<AppState>>, h: HeaderMap) -> Response {
    let path = "/dashboard/applications";
    let Some(u) = current_user(&st, &h) else {
        return redirect(&signin_href(path));
    };
    let mut c = crate::dashboard::dash_ctx(&st, &h, path, &u, "Applications");
    c.insert("drafts".into(), json!(u.extra.drafts));
    c.insert("scan_status".into(), json!(u.extra.scan_status));
    render(&st, "applications.html", &c)
}
fn track(u: &mut User, d: &Value) {
    let link = field(d, "url");
    if let Some(item) = u.tracker.iter_mut().find(|i| i.link == link) {
        item.stage = "applied".into();
        return;
    }
    let id = u.next_id;
    u.next_id += 1;
    u.tracker.push(TrackerItem {
        id,
        job_id: None,
        title: field(d, "title").into(),
        company: field(d, "company").into(),
        city: field(d, "city").into(),
        link: link.into(),
        stage: "applied".into(),
        note: "Confirmed in Applications".into(),
        added: today(),
    })
}
async fn form(d: &mut Value) {
    d["supported"] = json!(false);
    if let Some(v) = providers::run("form", d.clone()).await {
        if v["supported"] == true {
            d["questions"] = v["questions"].clone();
            d["supported"] = json!(true)
        }
    }
}
pub async fn action(
    State(st): State<Arc<AppState>>,
    h: HeaderMap,
    Json(q): Json<Value>,
) -> Response {
    let Some(mut u) = current_user(&st, &h) else {
        return failure("Sign in to manage applications.");
    };
    let op = field(&q, "action");
    let mut key = field(&q, "key").to_owned();
    if op == "scan" || (cfg!(target_family = "wasm") && op == "refresh-browser") {
        if !u.twin.prefs.alerts && !u.twin.prefs.assist && !u.twin.prefs.refresh_site {
            return failure(
                "Enable alerts, draft preparation or a portfolio refresh in Preferences.",
            );
        }
        u.extra = scan(u.clone(), op == "scan").await.0;
    } else if op == "prepare" {
        let Some(mut row) = services::listing(field(&q, "board"), field(&q, "job")).await else {
            return failure("This listing is no longer available.");
        };
        crate::ranking::score(&u, &mut row);
        if row["fit"]["skipped"]
            .as_array()
            .is_none_or(|v| !v.is_empty())
        {
            return failure("Check your filters or tracker before preparing this job.");
        }
        if let Some(old) = u.extra.drafts.iter().find(|d| d["url"] == row["url"]) {
            key = field(old, "key").into()
        } else {
            if u.extra.drafts.len() >= 50 {
                return failure("Remove an old draft first.");
            }
            let mut d = draft(&u, &row);
            form(&mut d).await;
            key = field(&d, "key").into();
            u.extra.drafts.insert(0, d);
        }
    } else {
        let Some(i) = u.extra.drafts.iter().position(|d| d["key"] == key) else {
            return failure("Draft not found.");
        };
        let mut d = u.extra.drafts[i].clone();
        if q["rev"] != d["rev"] {
            return failure("Your draft changed. Reload before reviewing it again.");
        }
        let status = field(&d, "status").to_owned();
        if status != "draft"
            && !((status == "unknown" || status == "sending") && op == "manual")
            && !(status == "applied" && op == "remove")
        {
            return failure("This application is locked. Check with the employer.");
        }
        match op {
            "remove" => {
                u.extra.drafts.remove(i);
            }
            "save" => {
                for k in [
                    "first_name",
                    "last_name",
                    "resume_text",
                    "cover_letter_text",
                ] {
                    let value = field(&q, k).trim();
                    if (value.is_empty() && (k != "last_name" || d["supported"] == true))
                        || value.len() > if k.ends_with("text") { 50000 } else { 120 }
                    {
                        return failure("Check your name and document lengths.");
                    }
                    d[k] = json!(value);
                }
                let Some(answers) = q["answers"].as_object() else {
                    return failure("Review the questions.");
                };
                if answers.iter().any(|(k, v)| {
                    v.as_str().is_none_or(|a| a.len() > 4000)
                        || !d["questions"]
                            .as_array()
                            .is_some_and(|a| a.iter().any(|item| item["name"] == *k))
                }) {
                    return failure("Check your employer answers.");
                }
                d["answers"] = q["answers"].clone();
                d["email"] = json!(u.email);
                form(&mut d).await;
                d["rev"] = json!(d["rev"].as_u64().unwrap_or(0) + 1);
                u.extra.drafts[i] = d
            }
            "manual" | "send" => {
                if q["confirm"] != true {
                    return failure("Confirm this application first.");
                }
                if op == "send" {
                    if !providers::enabled("apply")
                        || d["supported"] != true
                        || d["email"] != u.email
                        || u.email != u.extra.verified
                        || field(&d, "last_name").trim().is_empty()
                        || d["rev"] == 1
                    {
                        return failure("Save your review and check the employer form.");
                    }
                    let Some(mut row) =
                        services::listing(field(&d, "board"), field(&d, "job")).await
                    else {
                        return failure("This job has expired.");
                    };
                    crate::ranking::score(&u, &mut row);
                    if row["fit"]["skipped"]
                        .as_array()
                        .is_none_or(|v| !v.is_empty())
                        || row["url"] != d["url"]
                        || row["title"] != d["title"]
                    {
                        return failure(
                            "This listing or your eligibility changed. Review the employer site.",
                        );
                    }
                    for question in d["questions"].as_array().into_iter().flatten() {
                        let a = field(&d["answers"], field(question, "name")).trim();
                        if question["required"] == true && a.is_empty() {
                            return failure("Complete every required answer and save first.");
                        }
                    }
                    {
                        let mut db = st.db.lock().unwrap();
                        let record = db.users.get_mut(&u.id).unwrap();
                        record.extra.drafts[i]["status"] = json!("sending");
                        #[cfg(not(target_family = "wasm"))]
                        if st.storage.save(&db).is_err() {
                            db.users.insert(u.id, u);
                            return failure("Could not reserve this submission.");
                        }
                    }
                    if !providers::run("apply", d.clone())
                        .await
                        .is_some_and(|v| v["accepted"] == true)
                    {
                        d["status"] = json!("unknown");
                        st.db
                            .lock()
                            .unwrap()
                            .users
                            .get_mut(&u.id)
                            .unwrap()
                            .extra
                            .drafts[i] = d;
                        return failure("No confirmed receipt. Check with the employer before recording the outcome.");
                    }
                }
                track(&mut u, &d);
                d["status"] = json!("applied");
                u.extra.drafts[i] = d
            }
            _ => return failure("Unknown action."),
        }
    }
    st.db.lock().unwrap().users.insert(u.id, u);
    Json(json!({"ok":true,"key":key})).into_response()
}
