use crate::data::*;
use crate::state::*;
use crate::store::*;
use axum::extract::{Form, OriginalUri, Path, Query, State};
use axum::http::{HeaderMap, StatusCode, Uri};
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde_json::{json, Map, Value};
use std::collections::BTreeMap;
use std::sync::Arc;

fn s(form: &BTreeMap<String, String>, key: &str) -> String {
    form.get(key).cloned().unwrap_or_default()
}

fn require_user(st: &AppState, headers: &HeaderMap, uri: &Uri) -> Result<User, Response> {
    match current_user(st, headers) {
        Some(u) => Ok(u),
        None => Err(redirect(&signin_href(&next_from_uri(uri)))),
    }
}

fn all_matches<'a>(
    st: &'a AppState,
    user: &User,
) -> Vec<(&'a Job, u8, &'static str, Vec<MatchReason>)> {
    let mut out: Vec<(&Job, u8, &'static str, Vec<MatchReason>)> = Vec::new();
    for j in &st.data.jobs {
        if let Some(city) = st.data.city_by_slug(&j.city) {
            let (score, label, reasons) = match_job(j, city, &user.tw);
            out.push((j, score, label, reasons));
        }
    }
    out.sort_by(|a, b| {
        b.1.cmp(&a.1)
            .then(a.0.posted_days.cmp(&b.0.posted_days))
            .then(a.0.id.cmp(&b.0.id))
    });
    out
}

fn view(
    st: &AppState,
    user: &User,
    job: &Job,
    score: Option<u8>,
    label: Option<&str>,
    reasons: Option<&Vec<MatchReason>>,
) -> JobView {
    let mut v = st.data.job_view(job);
    if let Some(f) = user.job_state.get(&job.id) {
        v.saved = f.saved;
        v.passed = f.passed;
        v.applied = f.applied;
    }
    v.match_score = score;
    v.match_label = label.map(|x| x.to_string());
    v.match_reasons = reasons.cloned();
    v
}

pub(crate) fn dash_ctx(
    st: &AppState,
    headers: &HeaderMap,
    path: &str,
    user: &User,
    title: &str,
) -> Map<String, Value> {
    let mut c = base_ctx(st, headers, path);
    c.insert("title".into(), json!(format!("{} · Koluvu", title)));
    c.insert(
        "description".into(),
        json!("Your private Koluvu workspace."),
    );
    c.insert("robots".into(), json!("noindex,nofollow"));
    c.insert("no_canonical".into(), json!(true));
    c.insert("body_class".into(), json!("page-dash"));
    c.insert("tw_completion".into(), json!(user.tw.completion()));
    c.insert("tw_published".into(), json!(user.tw.published));
    c.insert("tw_slug".into(), json!(user.slug));
    c.insert("resume_count".into(), json!(user.resumes.len()));
    let offers = crate::scout::pending(&st.db.lock().unwrap(), user.id);
    c.insert(
        "twin_pending".into(),
        json!(user.twin.questions.len() + offers + user.extra.notices.len()),
    );

    let flags = &user.job_state;
    let saved = flags.values().filter(|f| f.saved && !f.passed).count();
    let applied = flags.values().filter(|f| f.applied).count();
    let passed = flags.values().filter(|f| f.passed).count();
    let interviewing = user
        .tracker
        .iter()
        .filter(|t| t.stage == "interviewing")
        .count();
    let offer = user.tracker.iter().filter(|t| t.stage == "offer").count();
    let strong = all_matches(st, user)
        .iter()
        .filter(|(j, sc, _, _)| {
            let f = flags.get(&j.id).copied().unwrap_or_default();
            *sc >= 70 && !f.passed && !f.applied
        })
        .count();
    c.insert(
        "counts".into(),
        json!({
            "saved": saved, "applied": applied, "passed": passed, "interviewing": interviewing, "offer": offer,
            "tracker": user.tracker.len(), "strong": strong
        }),
    );
    c.insert(
        "nav_counts".into(),
        json!({"saved": saved, "applied": applied, "tracker": user.tracker.len(), "matches": strong}),
    );
    c
}

fn stage_valid(stage: &str) -> bool {
    STAGES.iter().any(|(k, _)| *k == stage)
}

// ---------------------------------------------------------------------------
// /dashboard
// ---------------------------------------------------------------------------

pub async fn home(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let mut c = dash_ctx(&st, &headers, "/dashboard", &user, "Overview");
    if let Some(k) = q.get("notice") {
        set_notice(&mut c, k);
    }
    let matches = all_matches(&st, &user);
    let flags = user.flags();
    let recs: Vec<JobView> = matches
        .iter()
        .filter(|(j, _, _, _)| {
            let f = flags.get(&j.id).copied().unwrap_or_default();
            !f.passed && !f.applied
        })
        .take(4)
        .map(|(j, sc, l, r)| view(&st, &user, j, Some(*sc), Some(l), Some(r)))
        .collect();

    let comp = user.tw.completion();
    let mut steps: Vec<Value> = Vec::new();
    if comp < 100 {
        steps.push(json!({"text": format!("Your Twinny is {}% complete. Fill the rest so Scout has more to work with.", comp), "href": "/dashboard/profile", "cta": "Open Twinny"}));
    }
    if !user.tw.published && comp >= 60 {
        steps.push(json!({"text": "Your Twinny is private. Publish it so employers can find you.", "href": "/dashboard/profile", "cta": "Review and publish"}));
    }
    let saved_no_apply = flags
        .values()
        .filter(|f| f.saved && !f.applied && !f.passed)
        .count();
    if saved_no_apply > 0 {
        steps.push(json!({
            "text": format!("{} saved {} still waiting for an application.", saved_no_apply, if saved_no_apply == 1 { "role is" } else { "roles are" }),
            "href": "/dashboard/jobs?tab=saved", "cta": "Open saved"
        }));
    }
    if user.resumes.is_empty() {
        steps.push(json!({"text": "Save a master resume so you can score it against any role in one click.", "href": "/dashboard/resumes", "cta": "Add a resume"}));
    }
    if user.tw.published && comp == 100 && saved_no_apply == 0 {
        steps.push(json!({"text": "You are all set. Check today's matches, or add a role you found elsewhere to your tracker.", "href": "/dashboard/jobs", "cta": "See matches"}));
    }
    steps.truncate(4);
    c.insert("steps".into(), json!(steps));
    c.insert("recs".into(), json!(recs));

    let mut items = user.tracker.clone();
    items.sort_by(|a, b| b.id.cmp(&a.id));
    let recent: Vec<Value> = items
        .iter()
        .take(3)
        .map(|t| {
            json!({
                "title": t.title, "company": t.company, "city": t.city, "stage_label": stage_label(&t.stage),
                "stage": t.stage, "added": t.added,
                "link": t.link, "internal": t.link.starts_with('/')
            })
        })
        .collect();
    c.insert("recent".into(), json!(recent));
    c.insert(
        "tw".into(),
        json!({
            "headline": user.tw.headline,
            "city": slug_city_name(&user.tw.city),
            "target_role": user.tw.target_role,
            "skills": user.tw.skills,
            "summary": user.tw.summary
        }),
    );
    render(&st, "dash_home.html", &c)
}

// ---------------------------------------------------------------------------
// /dashboard/jobs
// ---------------------------------------------------------------------------

pub async fn jobs(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    if q.is_empty() || q.get("tab").is_some_and(|s| s == "live") {
        let c = dash_ctx(&st, &headers, "/dashboard/jobs", &user, "Live matches");
        return render(&st, "dash_live.html", &c);
    }
    let tab_raw = q.get("tab").cloned().unwrap_or_default();
    let tab = if ["recommended", "saved", "applied", "passed", "auto"].contains(&tab_raw.as_str()) {
        tab_raw
    } else {
        "recommended".to_string()
    };
    let focus_id: Option<u32> = q.get("job").and_then(|x| x.parse::<u32>().ok());
    let qs = q
        .get("q")
        .map(|x| x.trim().to_lowercase())
        .unwrap_or_default();
    let city_f = q.get("city").cloned().unwrap_or_default();
    let mode_f = q.get("mode").cloned().unwrap_or_default();
    let min: u8 = q
        .get("min")
        .and_then(|x| x.parse::<u8>().ok())
        .filter(|n| [60, 75, 85].contains(n))
        .unwrap_or(0);

    let flags = user.flags();
    let matches = all_matches(&st, &user);
    let in_tab = |t: &str, id: u32| -> bool {
        let f = flags.get(&id).copied().unwrap_or_default();
        match t {
            "recommended" | "auto" => !f.passed && !f.applied,
            "saved" => f.saved && !f.passed,
            "applied" => f.applied,
            _ => f.passed,
        }
    };

    let mut rows: Vec<JobView> = Vec::new();
    for (j, sc, l, r) in &matches {
        if !in_tab(&tab, j.id) {
            continue;
        }
        if !qs.is_empty() {
            let hay = format!(
                "{} {} {} {}",
                j.title,
                j.company,
                j.skills.join(" "),
                st.data.city_name(&j.city)
            )
            .to_lowercase();
            if !qs.split_whitespace().all(|t| hay.contains(t)) {
                continue;
            }
        }
        if !city_f.is_empty() && j.city != city_f {
            continue;
        }
        if !mode_f.is_empty() && j.mode != mode_f {
            continue;
        }
        if *sc < min {
            continue;
        }
        rows.push(view(&st, &user, j, Some(*sc), Some(l), Some(r)));
    }
    let shown = rows.len();
    rows.truncate(24);

    let mut tabs: Vec<Value> = Vec::new();
    for (k, label) in [
        ("recommended", "Best matches"),
        ("saved", "Saved"),
        ("applied", "Applied"),
        ("passed", "Passed"),
        ("auto", "Auto Apply"),
    ] {
        let count = matches
            .iter()
            .filter(|(j, _, _, _)| in_tab(k, j.id))
            .count();
        tabs.push(json!({
            "key": k, "label": label, "count": count,
            "active": k == tab.as_str(), "href": format!("/dashboard/jobs?tab={}", k)
        }));
    }

    let auto_min = user.auto.min_score;
    let auto_cap = user.auto.daily_cap;
    let auto_queue: Vec<Value> = matches
        .iter()
        .filter(|(j, sc, _, _)| {
            let f = flags.get(&j.id).copied().unwrap_or_default();
            !f.applied && !f.passed && *sc >= auto_min
        })
        .take(auto_cap as usize)
        .map(|(j, sc, l, _)| {
            json!({
                "id": j.id, "title": j.title, "company": j.company, "city": st.data.city_name(&j.city),
                "score": sc, "label": l, "posted": posted_label(j.posted_days), "salary": salary_label(j), "href": st.data.job_href(j)
            })
        })
        .collect();

    let mut c = dash_ctx(&st, &headers, "/dashboard/jobs", &user, "Matched jobs");
    if let Some(k) = q.get("notice") {
        set_notice(&mut c, k);
    }
    c.insert("tab".into(), json!(tab));
    c.insert("focus_id".into(), json!(focus_id));
    c.insert("auto_enabled".into(), json!(user.auto.enabled));
    c.insert("auto_min".into(), json!(auto_min));
    c.insert("auto_cap".into(), json!(auto_cap));
    c.insert("auto_queue".into(), json!(auto_queue));
    c.insert("tabs".into(), json!(tabs));
    c.insert("rows".into(), json!(rows));
    c.insert("shown".into(), json!(shown));
    c.insert("q".into(), json!(qs));
    c.insert("city_f".into(), json!(city_f));
    c.insert("mode_f".into(), json!(mode_f));
    c.insert("min".into(), json!(min));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert("has_profile".into(), json!(user.tw.completion() >= 25));
    c.insert("next_url".into(), json!(next_from_uri(&uri)));
    render(&st, "dash_jobs.html", &c)
}

pub async fn auto_save(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/jobs?tab=auto"));
    };
    let op = s(&form, "op");
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            if op == "toggle" {
                u.auto.enabled = !u.auto.enabled;
            } else {
                u.auto.enabled = s(&form, "enabled") == "on";
                u.auto.min_score = s(&form, "min_score")
                    .parse::<u8>()
                    .unwrap_or(80)
                    .clamp(50, 100);
                u.auto.daily_cap = s(&form, "daily_cap")
                    .parse::<u8>()
                    .unwrap_or(3)
                    .clamp(1, 20);
            }
        }
    }
    redirect("/dashboard/jobs?tab=auto&notice=auto")
}

pub async fn auto_apply_all(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/jobs?tab=auto"));
    };
    let matches = all_matches(&st, &user);
    let flags = user.flags();
    let auto_min = user.auto.min_score;
    let auto_cap = user.auto.daily_cap;
    let mut applied_ids: Vec<u32> = Vec::new();
    for (j, sc, _, _) in &matches {
        let f = flags.get(&j.id).copied().unwrap_or_default();
        if f.applied || f.passed {
            continue;
        }
        if *sc < auto_min {
            continue;
        }
        if applied_ids.len() >= auto_cap as usize {
            break;
        }
        applied_ids.push(j.id);
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            for jid in &applied_ids {
                if let Some(f) = u.job_state.get_mut(jid) {
                    f.applied = true;
                } else {
                    u.job_state.insert(
                        *jid,
                        JobFlags {
                            saved: false,
                            passed: false,
                            applied: true,
                        },
                    );
                }
                if let Some(job) = st.data.job(*jid) {
                    let city = st.data.city_name(&job.city);
                    let exists = u.tracker.iter().any(|t| t.job_id == Some(*jid));
                    if !exists {
                        let id = u.next_id;
                        u.next_id += 1;
                        u.tracker.push(TrackerItem {
                            id,
                            job_id: Some(*jid),
                            title: job.title.clone(),
                            company: job.company.clone(),
                            city,
                            link: st.data.job_href(job),
                            stage: "applied".into(),
                            note: "Auto-applied by Koluvu agent.".into(),
                            added: "27 Dec 2026".into(),
                        });
                    }
                }
            }
        }
    }
    redirect("/dashboard/jobs?tab=applied&notice=applied")
}

// ---------------------------------------------------------------------------
// /dashboard/tracker
// ---------------------------------------------------------------------------

pub async fn tracker(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let mut c = dash_ctx(&st, &headers, "/dashboard/tracker", &user, "Tracker");
    if let Some(k) = q.get("notice") {
        set_notice(&mut c, k);
    }
    let err_msg = match q.get("err").map(|x| x.as_str()) {
        Some("link") => Some("Use a full link starting with https://, or leave the link empty."),
        Some("add") => {
            Some("Add a role title and a company name. Both are needed to save a tracker card.")
        }
        _ => None,
    };
    if let Some(m) = err_msg {
        c.insert("error".into(), json!(m));
    }
    let mut cols: Vec<Value> = Vec::new();
    for (key, label) in STAGES {
        let items: Vec<Value> = user
            .tracker
            .iter()
            .filter(|t| t.stage == key)
            .map(|t| {
                json!({
                    "id": t.id, "title": t.title, "company": t.company, "city": t.city, "link": t.link, "note": t.note,
                    "added": t.added, "is_job": t.job_id.is_some(), "internal": t.link.starts_with('/')
                })
            })
            .collect();
        cols.push(json!({"key": key, "label": label, "items": items}));
    }
    c.insert("columns".into(), json!(cols));
    c.insert(
        "stages".into(),
        json!(STAGES
            .iter()
            .map(|(k, l)| json!({"key": k, "label": l}))
            .collect::<Vec<_>>()),
    );
    c.insert("tracker_total".into(), json!(user.tracker.len()));
    render(&st, "tracker.html", &c)
}

pub async fn tracker_add(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/tracker"));
    };
    let title = s(&form, "title")
        .trim()
        .chars()
        .take(120)
        .collect::<String>();
    let company = s(&form, "company")
        .trim()
        .chars()
        .take(90)
        .collect::<String>();
    let link = s(&form, "link").trim().to_string();
    let stage = s(&form, "stage");
    let note = s(&form, "note")
        .trim()
        .chars()
        .take(400)
        .collect::<String>();
    if title.is_empty() || company.is_empty() {
        return redirect("/dashboard/tracker?err=add");
    }
    if !link.is_empty()
        && !((link.starts_with("https://") || link.starts_with("http://"))
            && link.len() <= 500
            && link.split_once("://").is_some_and(|(_, s)| s.contains('.')))
    {
        return redirect("/dashboard/tracker?err=link");
    }
    let stage = if stage_valid(&stage) {
        stage
    } else {
        "saved".to_string()
    };
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            let id = u.next_id;
            u.next_id += 1;
            u.tracker.push(TrackerItem {
                id,
                job_id: None,
                title,
                company,
                city: String::new(),
                link,
                stage,
                note,
                added: today(),
            });
        }
    }
    redirect("/dashboard/tracker?notice=tracked")
}

pub async fn tracker_status(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/tracker"));
    };
    let item_id: u64 = s(&form, "item_id").parse().unwrap_or(0);
    let stage = s(&form, "stage");
    if !stage_valid(&stage) {
        return redirect("/dashboard/tracker?err=stage");
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            if let Some(it) = u.tracker.iter_mut().find(|t| t.id == item_id) {
                it.stage = stage;
            }
        }
    }
    redirect("/dashboard/tracker?notice=stage")
}

pub async fn tracker_remove(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/tracker"));
    };
    let item_id: u64 = s(&form, "item_id").parse().unwrap_or(0);
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            if let Some(pos) = u.tracker.iter().position(|t| t.id == item_id) {
                let removed = u.tracker.remove(pos);
                if let Some(jid) = removed.job_id {
                    u.job_state.remove(&jid);
                }
            }
        }
    }
    redirect("/dashboard/tracker?notice=removed")
}

// ---------------------------------------------------------------------------
// /dashboard/profile  (the Twinny editor)
// ---------------------------------------------------------------------------

fn exp_to_text(exp: &[ExpEntry]) -> String {
    exp.iter()
        .map(|e| format!("{} | {} | {} | {}", e.role, e.company, e.period, e.detail))
        .collect::<Vec<_>>()
        .join("\n")
}

fn text_to_exp(text: &str) -> Vec<ExpEntry> {
    let mut out: Vec<ExpEntry> = Vec::new();
    for line in text.lines() {
        let l = line.trim();
        if l.is_empty() {
            continue;
        }
        let parts: Vec<&str> = l.split('|').map(|p| p.trim()).collect();
        let role = parts.first().copied().unwrap_or("").to_string();
        if role.is_empty() {
            continue;
        }
        let company = parts.get(1).copied().unwrap_or("").to_string();
        let period = parts.get(2).copied().unwrap_or("").to_string();
        let detail = if parts.len() > 3 {
            parts[3..].join(" | ")
        } else {
            String::new()
        };
        out.push(ExpEntry {
            role: role.chars().take(90).collect(),
            company: company.chars().take(90).collect(),
            period: period.chars().take(40).collect(),
            detail: detail.chars().take(400).collect(),
        });
        if out.len() >= 6 {
            break;
        }
    }
    out
}

fn profile_values(tw: &TwinnyProfile) -> Value {
    json!({
        "headline": tw.headline, "city": tw.city, "target_role": tw.target_role, "summary": tw.summary,
        "skills": tw.skills.join(", "), "exp_text": exp_to_text(&tw.experience), "education": tw.education,
        "linkedin": tw.linkedin, "github": tw.github, "portfolio": tw.portfolio,
        "exp_band": tw.exp_band, "expected_pay": tw.expected_pay, "notice_period": tw.notice_period,
        "work_mode": tw.work_mode, "open_to_relocation": tw.open_to_relocation,
        "share_pay": tw.share_pay, "share_notice": tw.share_notice, "share_relocation": tw.share_relocation,
        "share_links": tw.share_links, "share_experience": tw.share_experience,
        "greeting": tw.greeting, "highlights": tw.highlights.join("\n"),
        "work_auth": tw.work_auth, "sponsorship": tw.sponsorship,
        "gender": tw.gender, "veteran": tw.veteran, "disability": tw.disability
    })
}

fn profile_render(
    st: &AppState,
    headers: &HeaderMap,
    user: &User,
    values: Value,
    error: Option<&str>,
    notice: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = dash_ctx(st, headers, "/dashboard/profile", user, "Twinny");
    c.insert("values".into(), values);
    c.insert("error".into(), json!(error));
    c.insert("notice".into(), json!(notice));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert(
        "city_options".into(),
        json!(st
            .data
            .cities
            .iter()
            .map(|x| json!({"slug": x.slug, "name": x.name}))
            .collect::<Vec<_>>()),
    );
    c.insert("bands".into(), json!([
        {"key": "fresher", "label": "Fresher · 0–1 yrs"}, {"key": "junior", "label": "Junior · 1–3 yrs"},
        {"key": "mid", "label": "Mid · 3–6 yrs"}, {"key": "senior", "label": "Senior · 6+ yrs"}
    ]));
    c.insert("work_modes".into(), json!([
        {"key": "any", "label": "Any work mode"}, {"key": "hybrid", "label": "Hybrid"}, {"key": "onsite", "label": "On-site"}, {"key": "remote", "label": "Remote"}
    ]));
    c.insert(
        "public_href".into(),
        json!(format!("/twinny/{}", user.slug)),
    );
    c.insert("stories".into(), json!(user.tw.stories));
    c.insert("notes".into(), json!(user.tw.notes));
    c.insert("klinks".into(), json!(user.tw.klinks));
    c.insert("conversations".into(), json!(user.conversations));
    render_status(st, "profile.html", &c, status)
}

pub async fn profile_get(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let notice = q.get("notice").and_then(|k| notice_text(k));
    let err = match q.get("err").map(|x| x.as_str()) {
        Some("slug") => Some("Use 3 to 40 lowercase letters, numbers or hyphens for your link. Some words and links already taken are not allowed."),
        Some("knowledge") => Some("That item was not saved. Check the title, text and link. Lists are limited (12 stories, 20 notes, 12 links)."),
        _ => None,
    };
    let values = profile_values(&user.tw);
    profile_render(&st, &headers, &user, values, err, notice, StatusCode::OK)
}

pub async fn profile_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/profile"));
    };
    let headline = s(&form, "headline").trim().to_string();
    let city = s(&form, "city").trim().to_ascii_lowercase();
    let target_role = s(&form, "target_role").trim().to_string();
    let summary = s(&form, "summary").trim().to_string();
    let skills_raw = s(&form, "skills");
    let exp_text = s(&form, "exp_text");
    let education = s(&form, "education").trim().to_string();
    let linkedin = s(&form, "linkedin").trim().to_string();
    let github = s(&form, "github").trim().to_string();
    let portfolio = s(&form, "portfolio").trim().to_string();
    let exp_band = s(&form, "exp_band");
    let expected_pay = s(&form, "expected_pay").trim().to_string();
    let notice_period = s(&form, "notice_period").trim().to_string();
    let work_mode = s(&form, "work_mode");
    let open_to_relocation = s(&form, "open_to_relocation") == "on";
    let share_pay = s(&form, "share_pay") == "on";
    let share_notice = s(&form, "share_notice") == "on";
    let share_relocation = s(&form, "share_relocation") == "on";
    let share_links = s(&form, "share_links") == "on";
    let share_experience = s(&form, "share_experience") == "on";
    let greeting = s(&form, "greeting").trim().to_string();
    let highlights: Vec<String> = s(&form, "highlights")
        .lines()
        .map(|l| l.trim())
        .filter(|l| !l.is_empty())
        .take(8)
        .map(|l| l.chars().take(140).collect::<String>())
        .collect();
    let work_auth = s(&form, "work_auth");
    let sponsorship = s(&form, "sponsorship") == "on";
    let gender = s(&form, "gender")
        .trim()
        .chars()
        .take(40)
        .collect::<String>();
    let veteran = s(&form, "veteran")
        .trim()
        .chars()
        .take(40)
        .collect::<String>();
    let disability = s(&form, "disability")
        .trim()
        .chars()
        .take(40)
        .collect::<String>();

    let mut error: Option<&'static str> = None;
    if headline.chars().count() > 90 {
        error = Some("Headline is too long. Keep it under 90 characters.");
    } else if target_role.chars().count() > 80 {
        error = Some("Target role is too long. Keep it under 80 characters.");
    } else if summary.chars().count() > 1000 {
        error = Some("Summary is too long. Keep it under 1,000 characters.");
    } else if education.chars().count() > 160 {
        error = Some("Education line is too long. Keep it under 160 characters.");
    } else if expected_pay.chars().count() > 40 || notice_period.chars().count() > 40 {
        error = Some("Keep expected pay and notice period under 40 characters each.");
    } else if greeting.chars().count() > 160 {
        error = Some("Keep the Twinny greeting under 160 characters.");
    } else if !city.is_empty() && !st.data.cities.iter().any(|x| x.slug == city) {
        error = Some("Choose one of the six cities from the list.");
    } else if [&linkedin, &github, &portfolio]
        .iter()
        .any(|l| !l.is_empty() && !(l.starts_with("https://") || l.starts_with("http://")))
    {
        error =
            Some("Links must start with https://. Leave a box empty if you do not have that link.");
    } else if [&linkedin, &github, &portfolio]
        .iter()
        .any(|l| l.chars().count() > 220)
    {
        error = Some("A link is too long. Keep each link under 220 characters.");
    }

    let skills = clean_skills(&skills_raw);
    let experience = text_to_exp(&exp_text);
    let values = json!({
        "headline": headline.trim().chars().take(90).collect::<String>(), "city": city, "target_role": target_role.trim().chars().take(80).collect::<String>(),
        "summary": summary.trim().chars().take(1000).collect::<String>(), "skills": skills.join(", "),
        "exp_text": exp_text, "education": education.trim().chars().take(160).collect::<String>(),
        "linkedin": linkedin, "github": github, "portfolio": portfolio,
        "exp_band": exp_band, "expected_pay": expected_pay, "notice_period": notice_period, "work_mode": work_mode,
        "open_to_relocation": open_to_relocation, "share_pay": share_pay, "share_notice": share_notice,
        "share_relocation": share_relocation, "share_links": share_links, "share_experience": share_experience,
        "greeting": greeting, "highlights": highlights.join("\n"),
        "work_auth": work_auth, "sponsorship": sponsorship, "gender": gender, "veteran": veteran, "disability": disability
    });
    if let Some(e) = error {
        return profile_render(
            &st,
            &headers,
            &user,
            values,
            Some(e),
            None,
            StatusCode::BAD_REQUEST,
        );
    }

    let exp_band = if ["fresher", "junior", "mid", "senior"].contains(&exp_band.as_str()) {
        exp_band
    } else {
        "junior".to_string()
    };
    let work_mode = if ["any", "hybrid", "onsite", "remote"].contains(&work_mode.as_str()) {
        work_mode
    } else {
        "any".to_string()
    };

    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.tw.headline = headline.trim().chars().take(90).collect();
            u.tw.city = city;
            u.tw.target_role = target_role.trim().chars().take(80).collect();
            u.tw.summary = summary.trim().chars().take(1000).collect();
            u.tw.skills = skills;
            u.tw.experience = experience;
            u.tw.education = education.trim().chars().take(160).collect();
            u.tw.linkedin = linkedin;
            u.tw.github = github;
            u.tw.portfolio = portfolio;
            u.tw.exp_band = exp_band;
            u.tw.expected_pay = expected_pay;
            u.tw.notice_period = notice_period;
            u.tw.work_mode = work_mode;
            u.tw.open_to_relocation = open_to_relocation;
            u.tw.share_pay = share_pay;
            u.tw.share_notice = share_notice;
            u.tw.share_relocation = share_relocation;
            u.tw.share_links = share_links;
            u.tw.share_experience = share_experience;
            u.tw.greeting = greeting.chars().take(160).collect();
            u.tw.highlights = highlights;
            u.tw.work_auth =
                if ["authorized", "need_sponsorship", "student"].contains(&work_auth.as_str()) {
                    work_auth
                } else {
                    String::new()
                };
            u.tw.sponsorship = sponsorship;
            u.tw.gender = gender;
            u.tw.veteran = veteran;
            u.tw.disability = disability;
        }
    }
    redirect("/dashboard/profile?notice=profile")
}

pub async fn profile_publish(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/profile"));
    };
    let publish = s(&form, "publish") == "1";
    if publish && user.tw.completion() < 60 {
        return redirect("/dashboard/profile?notice=err_incomplete");
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.tw.published = publish;
        }
    }
    redirect(if publish {
        "/dashboard/profile?notice=published"
    } else {
        "/dashboard/profile?notice=unpublished"
    })
}

pub async fn profile_link(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/profile"));
    };
    let slug = s(&form, "slug").trim().to_ascii_lowercase();
    let valid = (3..=40).contains(&slug.chars().count())
        && slug
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
        && !slug.starts_with('-')
        && !slug.ends_with('-');
    let reserved = [
        "demo",
        "ananya",
        "admin",
        "dashboard",
        "signin",
        "signup",
        "jobs",
        "api",
        "twinny",
        "about",
        "hire",
        "creators",
        "contact",
        "privacy",
        "terms",
        "settings",
        "onboarding",
    ];
    if !valid || reserved.contains(&slug.as_str()) {
        return redirect("/dashboard/profile?err=slug");
    }
    let mut ok = true;
    {
        let mut db = st.db.lock().unwrap();
        if db.users.values().any(|u| u.id != user.id && u.slug == slug) {
            ok = false;
        } else if let Some(u) = db.users.get_mut(&user.id) {
            u.slug = slug;
        }
    }
    redirect(if ok {
        "/dashboard/profile?notice=link"
    } else {
        "/dashboard/profile?err=slug"
    })
}

pub async fn profile_knowledge(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/profile"));
    };
    let kind = s(&form, "kind");
    let action = s(&form, "action");
    let id: u64 = s(&form, "id").parse().unwrap_or(0);
    let mut ok = true;
    {
        let mut db = st.db.lock().unwrap();
        let Some(u) = db.users.get_mut(&user.id) else {
            return redirect("/dashboard/profile?err=knowledge");
        };
        match (kind.as_str(), action.as_str()) {
            ("story", "remove") => u.tw.stories.retain(|x| x.id != id),
            ("note", "remove") => u.tw.notes.retain(|x| x.id != id),
            ("link", "remove") => u.tw.klinks.retain(|x| x.id != id),
            ("story", _) => {
                let title = s(&form, "title")
                    .trim()
                    .chars()
                    .take(90)
                    .collect::<String>();
                let situation = s(&form, "situation")
                    .trim()
                    .chars()
                    .take(600)
                    .collect::<String>();
                let result = s(&form, "result")
                    .trim()
                    .chars()
                    .take(600)
                    .collect::<String>();
                let tradeoff = s(&form, "tradeoff")
                    .trim()
                    .chars()
                    .take(400)
                    .collect::<String>();
                if title.is_empty() || u.tw.stories.len() >= 12 {
                    ok = false;
                } else {
                    let nid = u.next_id;
                    u.next_id += 1;
                    let done = !situation.is_empty() && !result.is_empty();
                    u.tw.stories.push(Story {
                        id: nid,
                        title,
                        situation,
                        result,
                        tradeoff,
                        done,
                    });
                }
            }
            ("note", _) => {
                let title = s(&form, "title")
                    .trim()
                    .chars()
                    .take(90)
                    .collect::<String>();
                let body = s(&form, "body")
                    .trim()
                    .chars()
                    .take(1000)
                    .collect::<String>();
                if title.is_empty() || body.is_empty() || u.tw.notes.len() >= 20 {
                    ok = false;
                } else {
                    let nid = u.next_id;
                    u.next_id += 1;
                    u.tw.notes.push(Note {
                        id: nid,
                        title,
                        body,
                    });
                }
            }
            ("link", _) => {
                let label = s(&form, "label")
                    .trim()
                    .chars()
                    .take(60)
                    .collect::<String>();
                let url = s(&form, "url").trim().chars().take(300).collect::<String>();
                let url_ok = (url.starts_with("https://") || url.starts_with("http://"))
                    && url.len() <= 300
                    && url[8..].contains('.');
                if label.is_empty() || !url_ok || u.tw.klinks.len() >= 12 {
                    ok = false;
                } else {
                    let nid = u.next_id;
                    u.next_id += 1;
                    u.tw.klinks.push(KLink {
                        id: nid,
                        label,
                        url,
                    });
                }
            }
            _ => ok = false,
        }
    }
    redirect(if ok {
        "/dashboard/profile?notice=knowledge"
    } else {
        "/dashboard/profile?err=knowledge"
    })
}

// ---------------------------------------------------------------------------
// /dashboard/resumes
// ---------------------------------------------------------------------------

fn resumes_render(
    st: &AppState,
    headers: &HeaderMap,
    user: &User,
    values: Value,
    errors: Value,
    notice: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = dash_ctx(st, headers, "/dashboard/resumes", user, "Resumes");
    let mut list = user.resumes.clone();
    list.sort_by(|a, b| b.id.cmp(&a.id));
    let preview: Vec<Value> = list
        .iter()
        .map(|r| {
            let head: String = r.text.chars().take(140).collect();
            json!({"id": r.id, "name": r.name, "chars": r.chars, "added": r.added, "preview": head, "text": r.text, "kind": r.kind, "is_cover": r.kind == "cover"})
        })
        .collect();
    let jobs_list: Vec<Value> = st.data.jobs.iter().map(|j| json!({"id": j.id, "label": format!("{} — {} ({})", j.title, j.company, st.data.city_name(&j.city))})).collect();
    c.insert("jobs".into(), json!(jobs_list));
    c.insert(
        "cover_count".into(),
        json!(list.iter().filter(|r| r.kind == "cover").count()),
    );
    c.insert(
        "doc_count".into(),
        json!(list.iter().filter(|r| r.kind != "cover").count()),
    );
    c.insert("resumes".into(), json!(preview));
    c.insert("resume_count".into(), json!(list.len()));
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert("notice".into(), json!(notice));
    render_status(st, "resumes.html", &c, status)
}

pub async fn resumes_get(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let notice_owned: Option<String> = q.get("notice").and_then(|k| notice_text(k)).map(|s| s.to_string()).or_else(|| {
        q.get("err").map(|e| match e.as_str() {
            "empty" => "Your Twinny is too empty to build a resume. Add a headline, summary, skills and experience first.".to_string(),
            "job" => "Choose a role from the list first.".to_string(),
            "limit" => "You can keep up to 10 documents. Delete one before adding another.".to_string(),
            _ => "That action could not be completed.".to_string(),
        })
    });
    resumes_render(
        &st,
        &headers,
        &user,
        json!({"name": "", "text": ""}),
        json!({}),
        notice_owned.as_deref(),
        StatusCode::OK,
    )
}

pub async fn resumes_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/resumes"));
    };
    let name = s(&form, "name").trim().to_string();
    let text = s(&form, "text").trim().to_string();
    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert(
            "name".into(),
            json!("Give this resume a name, like “Frontend Engineer — master”."),
        );
    } else if name.chars().count() > 60 {
        errors.insert("name".into(), json!("Keep the name under 60 characters."));
    }
    let len = text.chars().count();
    if len < 80 {
        errors.insert(
            "text".into(),
            json!("Paste at least 80 characters of resume text."),
        );
    } else if len > 20000 {
        errors.insert(
            "text".into(),
            json!("Keep the resume under 20,000 characters (about 4 pages)."),
        );
    }
    if user.resumes.len() >= 10 {
        errors.insert(
            "text".into(),
            json!("You can keep up to 10 resumes. Delete one before adding another."),
        );
    }
    let values = json!({"name": name, "text": text});
    if !errors.is_empty() {
        return resumes_render(
            &st,
            &headers,
            &user,
            values,
            Value::Object(errors),
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            let id = u.next_id;
            u.next_id += 1;
            u.resumes.push(SavedResume {
                id,
                name,
                chars: len,
                text: text.clone(),
                added: today(),
                kind: if s(&form, "kind") == "cover" {
                    "cover"
                } else {
                    "resume"
                }
                .into(),
            });
            if u.resume.is_empty() && s(&form, "kind") != "cover" {
                u.resume = text;
            }
        }
    }
    redirect("/dashboard/resumes?notice=resume_added")
}

pub async fn resumes_delete(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/resumes"));
    };
    let id: u64 = s(&form, "resume_id").parse().unwrap_or(0);
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.resumes.retain(|r| r.id != id);
            if let Some(first) = u.resumes.first() {
                u.resume = first.text.clone();
            } else {
                u.resume.clear();
            }
        }
    }
    redirect("/dashboard/resumes?notice=resume_deleted")
}

pub fn twinny_to_resume_text(u: &User) -> String {
    let p = &u.tw;
    let mut out = String::new();
    out.push_str(&format!("{}\n{}\n", u.name, p.headline));
    let mut contact: Vec<String> = Vec::new();
    if !u.email.is_empty() {
        contact.push(u.email.clone());
    }
    if !p.city.is_empty() {
        contact.push(crate::data::slug_city_name(&p.city));
    }
    for l in [&p.linkedin, &p.github, &p.portfolio] {
        if !l.is_empty() {
            contact.push(l.clone());
        }
    }
    if !contact.is_empty() {
        out.push_str(&contact.join(" · "));
        out.push('\n');
    }
    out.push('\n');
    if !p.summary.is_empty() {
        out.push_str("SUMMARY\n");
        out.push_str(&p.summary);
        out.push_str("\n\n");
    }
    if !p.skills.is_empty() {
        out.push_str("SKILLS\n");
        out.push_str(&p.skills.join(", "));
        out.push_str("\n\n");
    }
    if !p.experience.is_empty() {
        out.push_str("EXPERIENCE\n");
        for e in &p.experience {
            out.push_str(&format!("{} — {} ({})\n", e.role, e.company, e.period));
            if !e.detail.is_empty() {
                out.push_str(&format!("- {}\n", e.detail));
            }
        }
        out.push('\n');
    }
    if !p.highlights.is_empty() {
        out.push_str("HIGHLIGHTS\n");
        for h in &p.highlights {
            out.push_str(&format!("- {}\n", h));
        }
        out.push('\n');
    }
    if !p.education.is_empty() {
        out.push_str("EDUCATION\n");
        out.push_str(&p.education);
        out.push('\n');
    }
    out.trim().to_string()
}

pub async fn resumes_build(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/resumes"));
    };
    let action = s(&form, "action");
    let job_id: u32 = s(&form, "job_id").parse().unwrap_or(0);
    let job = st.data.job(job_id).cloned();
    let base = twinny_to_resume_text(&user);
    let (name, text, kind) = match action.as_str() {
        "from_twinny" => {
            if base.chars().count() < 80 {
                return redirect("/dashboard/resumes?err=empty");
            }
            let title = if user.tw.target_role.is_empty() {
                "Resume".to_string()
            } else {
                user.tw.target_role.clone()
            };
            (format!("{} — from Twinny", title), base, "resume")
        }
        "tailor" => {
            let Some(job) = job else {
                return redirect("/dashboard/resumes?err=job");
            };
            if base.chars().count() < 80 {
                return redirect("/dashboard/resumes?err=empty");
            }
            let (t, _) = crate::knowledge::documents(
                &user,
                &job.title,
                &job.company,
                &st.data.job_description_text(&job),
            );
            (
                format!("{} — {} (tailored)", job.title, job.company),
                t,
                "resume",
            )
        }
        "cover" => {
            let Some(job) = job else {
                return redirect("/dashboard/resumes?err=job");
            };
            if user.tw.skills.is_empty()
                && user.tw.summary.is_empty()
                && crate::identity::work(&user).is_empty()
            {
                return redirect("/dashboard/resumes?err=empty");
            }
            let (_, t) = crate::knowledge::documents(
                &user,
                &job.title,
                &job.company,
                &st.data.job_description_text(&job),
            );
            (
                format!("Cover letter — {} at {}", job.title, job.company),
                t,
                "cover",
            )
        }
        _ => return redirect("/dashboard/resumes?err=job"),
    };
    let len = text.chars().count();
    if len < 80 || len > 20000 {
        return redirect("/dashboard/resumes?err=empty");
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            if u.resumes.len() >= 10 {
                return redirect("/dashboard/resumes?err=limit");
            }
            let id = u.next_id;
            u.next_id += 1;
            u.resumes.push(SavedResume {
                id,
                name,
                chars: len,
                text: text.clone(),
                added: today(),
                kind: kind.to_string(),
            });
            if u.resume.is_empty() {
                u.resume = text;
            }
        }
    }
    redirect("/dashboard/resumes?notice=resume_added")
}

pub async fn resumes_print(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Path(id): Path<u64>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let Some(r) = user.resumes.iter().find(|r| r.id == id).cloned() else {
        return not_found(&st, &headers, "That document is not in your workspace.", "It may have been deleted. Your saved resumes and cover letters are on the resumes page.");
    };
    let mut c = dash_ctx(&st, &headers, "/dashboard/resumes", &user, "Print");
    c.insert(
        "r".into(),
        json!({"name": r.name, "text": r.text, "kind": r.kind}),
    );
    render(&st, "resume_print.html", &c)
}

// ---------------------------------------------------------------------------
// /dashboard/settings
// ---------------------------------------------------------------------------

struct SettingsErrors {
    account: Value,
    password: Value,
    delete: Option<&'static str>,
}

impl Default for SettingsErrors {
    fn default() -> Self {
        SettingsErrors {
            account: json!({}),
            password: json!({}),
            delete: None,
        }
    }
}

fn settings_render(
    st: &AppState,
    headers: &HeaderMap,
    user: &User,
    errs: SettingsErrors,
    account_values: Value,
    notice: Option<&str>,
    status: StatusCode,
) -> Response {
    let mut c = dash_ctx(st, headers, "/dashboard/settings", user, "Settings");
    c.insert(
        "email_verified".into(),
        json!(user.extra.verified == user.email),
    );
    c.insert("account_values".into(), account_values);
    c.insert("career".into(), json!(user.career));
    c.insert("account_errors".into(), errs.account);
    c.insert("password_errors".into(), errs.password);
    c.insert("delete_error".into(), json!(errs.delete));
    c.insert(
        "prefs".into(),
        json!({
            "job_digest": user.prefs.job_digest, "reminders": user.prefs.reminders, "employer_offers": user.prefs.employer_offers,
            "recruiter_messages": user.prefs.recruiter_messages, "interview_invites": user.prefs.interview_invites, "product_updates": user.prefs.product_updates
        }),
    );
    c.insert("plan".into(), json!(user.plan));
    c.insert("notice".into(), json!(notice));
    c.insert("member_since".into(), json!(user.created));
    c.insert("account_email".into(), json!(user.email));
    render_status(st, "settings.html", &c, status)
}

pub async fn settings_get(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let notice = q.get("notice").and_then(|k| notice_text(k));
    let values = json!({"name": user.name, "email": user.email});
    settings_render(
        &st,
        &headers,
        &user,
        SettingsErrors::default(),
        values,
        notice,
        StatusCode::OK,
    )
}

pub async fn settings_account(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "email").trim().to_ascii_lowercase();
    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    } else if name.chars().count() > 80 {
        errors.insert("name".into(), json!("Keep your name under 80 characters."));
    }
    if !user.extra.google.is_empty() && email != user.email {
        errors.insert("email".into(), json!("Your email is managed by Google."));
    } else if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !crate::auth::valid_email(&email)
        || (email == "demo@koluvu.ai" && user.email != email)
    {
        errors.insert(
            "email".into(),
            json!("Enter a valid email address, like name@example.com."),
        );
    } else {
        let db = st.db.lock().unwrap();
        if let Some(existing) = db.user_by_email(&email) {
            if existing.id != user.id {
                errors.insert(
                    "email".into(),
                    json!("Another account already uses this email."),
                );
            }
        }
    }
    let values = json!({"name": name, "email": email});
    if !errors.is_empty() {
        let mut errs = SettingsErrors::default();
        errs.account = Value::Object(errors);
        return settings_render(
            &st,
            &headers,
            &user,
            errs,
            values,
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    {
        let mut db = st.db.lock().unwrap();
        db.emails.remove(&user.email);
        if let Some(u) = db.users.get_mut(&user.id) {
            u.name = name;
            u.email = email.clone();
        }
        db.emails.insert(email, user.id);
    }
    redirect("/dashboard/settings?notice=settings")
}

pub async fn settings_notifications(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let job_digest = s(&form, "job_digest") == "on";
    let reminders = s(&form, "reminders") == "on";
    let employer_offers = s(&form, "employer_offers") == "on";
    let recruiter_messages = s(&form, "recruiter_messages") == "on";
    let interview_invites = s(&form, "interview_invites") == "on";
    let product_updates = s(&form, "product_updates") == "on";
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.prefs.job_digest = job_digest;
            u.prefs.reminders = reminders;
            u.prefs.employer_offers = employer_offers;
            u.prefs.recruiter_messages = recruiter_messages;
            u.prefs.interview_invites = interview_invites;
            u.prefs.product_updates = product_updates;
        }
    }
    redirect("/dashboard/settings?notice=prefs")
}

pub async fn settings_plan(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let action = s(&form, "action");
    if std::env::var("KOLUVU_DEMO").as_deref() != Ok("1") {
        return crate::providers::billing(&st, user, &action).await;
    }
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.plan = if action == "upgrade" {
                "pro".to_string()
            } else {
                "free".to_string()
            };
        }
    }
    redirect("/dashboard/settings?notice=plan")
}

pub async fn settings_alias() -> Response {
    redirect("/dashboard/settings")
}

pub async fn settings_password(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let current = s(&form, "current");
    let new = s(&form, "new");
    let confirm = s(&form, "confirm");
    let mut errors = Map::new();
    if current.is_empty() {
        errors.insert("current".into(), json!("Enter your current password."));
    } else if !verify_password(&user.hash, &current) {
        errors.insert(
            "current".into(),
            json!("That is not your current password."),
        );
    }
    if new.is_empty() {
        errors.insert("new".into(), json!("Choose a new password."));
    } else if new.chars().count() < 8 {
        errors.insert("new".into(), json!("Use at least 8 characters."));
    } else if new == current {
        errors.insert(
            "new".into(),
            json!("Pick a password that is different from the current one."),
        );
    }
    if confirm.is_empty() {
        errors.insert("confirm".into(), json!("Type the new password again."));
    } else if confirm != new {
        errors.insert("confirm".into(), json!("The two passwords do not match."));
    }
    if !errors.is_empty() {
        let mut errs = SettingsErrors::default();
        errs.password = Value::Object(errors);
        let values = json!({"name": user.name, "email": user.email});
        return settings_render(
            &st,
            &headers,
            &user,
            errs,
            values,
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    {
        let mut db = st.db.lock().unwrap();
        let salt = new_salt();
        let hash = hash_password(&salt, &new);
        if let Some(u) = db.users.get_mut(&user.id) {
            u.salt = salt;
            u.hash = hash;
        }
        db.drop_user_sessions(user.id);
    }
    redirect_with_cookie("/signin?notice=password_reset", clear_cookie())
}

pub async fn settings_delete(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let confirm = s(&form, "confirm").trim().to_string();
    if confirm != "DELETE" {
        let mut errs = SettingsErrors::default();
        errs.delete =
            Some("Type DELETE in capital letters to confirm. Your account was not deleted.");
        let values = json!({"name": user.name, "email": user.email});
        return settings_render(
            &st,
            &headers,
            &user,
            errs,
            values,
            None,
            StatusCode::BAD_REQUEST,
        );
    }
    {
        let mut db = st.db.lock().unwrap();
        db.users.remove(&user.id);
        db.emails.remove(&user.email);
        db.drop_user_sessions(user.id);
    }
    redirect_with_cookie("/", clear_cookie())
}

// ---------------------------------------------------------------------------
// /onboarding
// ---------------------------------------------------------------------------

pub async fn onboarding(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    OriginalUri(uri): OriginalUri,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let user = match require_user(&st, &headers, &uri) {
        Ok(u) => u,
        Err(r) => return r,
    };
    let force_voice = matches!(q.get("voice").map(String::as_str), Some("1"))
        || matches!(q.get("edit").map(String::as_str), Some("1"));
    if user.tw.completion() >= 60 && !force_voice {
        let dest = dashboard_redirect(q.get("next").cloned(), "/dashboard");
        return redirect(&dest);
    }
    let mut c = dash_ctx(&st, &headers, "/onboarding", &user, "Set up your Twinny");
    c.insert("voice_focus".into(), json!(force_voice));
    if let Some(k) = q.get("notice") {
        set_notice(&mut c, k);
    }
    c.insert("values".into(), profile_values(&user.tw));
    c.insert(
        "city_options".into(),
        json!(st
            .data
            .cities
            .iter()
            .map(|x| json!({"slug": x.slug, "name": x.name}))
            .collect::<Vec<_>>()),
    );
    c.insert("bands".into(), json!([
        {"key": "fresher", "label": "Fresher · 0–1 yrs"}, {"key": "junior", "label": "Junior · 1–3 yrs"},
        {"key": "mid", "label": "Mid · 3–6 yrs"}, {"key": "senior", "label": "Senior · 6+ yrs"}
    ]));
    c.insert("work_modes".into(), json!([
        {"key": "any", "label": "Any work mode"}, {"key": "hybrid", "label": "Hybrid"}, {"key": "onsite", "label": "On-site"}, {"key": "remote", "label": "Remote"}
    ]));
    render(&st, "onboarding.html", &c)
}

pub async fn onboarding_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/onboarding"));
    };
    let headline = s(&form, "headline")
        .trim()
        .chars()
        .take(90)
        .collect::<String>();
    let mut city = s(&form, "city").trim().to_ascii_lowercase();
    if !st.data.cities.iter().any(|x| x.slug == city) {
        city.clear();
    }
    let target_role = s(&form, "target_role")
        .trim()
        .chars()
        .take(80)
        .collect::<String>();
    let summary = s(&form, "summary")
        .trim()
        .chars()
        .take(1000)
        .collect::<String>();
    let skills = clean_skills(&s(&form, "skills"));
    let experience = text_to_exp(&s(&form, "exp_text"));
    let education = s(&form, "education")
        .trim()
        .chars()
        .take(160)
        .collect::<String>();
    let expected_pay = s(&form, "expected_pay")
        .trim()
        .chars()
        .take(40)
        .collect::<String>();
    let notice_period = s(&form, "notice_period")
        .trim()
        .chars()
        .take(40)
        .collect::<String>();
    let exp_band_raw = s(&form, "exp_band");
    let exp_band = if ["fresher", "junior", "mid", "senior"].contains(&exp_band_raw.as_str()) {
        exp_band_raw
    } else {
        "junior".to_string()
    };
    let wm_raw = s(&form, "work_mode");
    let work_mode = if ["any", "hybrid", "onsite", "remote"].contains(&wm_raw.as_str()) {
        wm_raw
    } else {
        "any".to_string()
    };
    let blocked_line = s(&form, "blocked").trim().chars().take(400).collect::<String>();
    let done = {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.tw.headline = headline;
            u.tw.city = city;
            u.tw.target_role = target_role;
            u.tw.summary = summary;
            u.tw.skills = skills;
            u.tw.experience = experience;
            u.tw.education = education;
            u.tw.expected_pay = expected_pay;
            u.tw.notice_period = notice_period;
            u.tw.exp_band = exp_band;
            u.tw.work_mode = work_mode;
            if !blocked_line.is_empty() && u.twin.prefs.blocked.len() + blocked_line.len() < 1500 {
                for line in blocked_line.lines().map(str::trim).filter(|l| !l.is_empty()) {
                    if !u.twin.prefs.blocked.lines().any(|e| e.trim().eq_ignore_ascii_case(line)) {
                        if !u.twin.prefs.blocked.is_empty() {
                            u.twin.prefs.blocked.push('\n');
                        }
                        u.twin.prefs.blocked.push_str(line);
                    }
                }
            }
            u.tw.completion() >= 60
        } else {
            false
        }
    };
    if done {
        redirect("/dashboard?notice=welcome")
    } else {
        redirect("/onboarding?notice=onboarding_saved")
    }
}

pub async fn settings_career(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let phone = s(&form, "phone").trim().to_string();
    let city = s(&form, "city").trim().to_string();
    let address = s(&form, "address").trim().to_string();
    let education = s(&form, "education").trim().to_string();
    let experience_years = s(&form, "experience_years").trim().to_string();
    let current_company = s(&form, "current_company").trim().to_string();
    let current_role = s(&form, "current_role").trim().to_string();
    let skills = s(&form, "skills").trim().to_string();
    let linkedin = s(&form, "linkedin").trim().to_string();
    let github = s(&form, "github").trim().to_string();
    let portfolio = s(&form, "portfolio").trim().to_string();
    let resume_headline = s(&form, "resume_headline").trim().to_string();
    let notice_period = s(&form, "notice_period").trim().to_string();
    let expected_ctc = s(&form, "expected_ctc").trim().to_string();
    let work_auth = s(&form, "work_auth").trim().to_string();
    let willing_relocate = s(&form, "willing_relocate") == "on";
    {
        let mut db = st.db.lock().unwrap();
        if let Some(u) = db.users.get_mut(&user.id) {
            u.career.phone = phone;
            u.career.city = city;
            u.career.address = address;
            u.career.education = education;
            u.career.experience_years = experience_years;
            u.career.current_company = current_company;
            u.career.current_role = current_role;
            u.career.skills = skills;
            u.career.linkedin = linkedin;
            u.career.github = github;
            u.career.portfolio = portfolio;
            u.career.resume_headline = resume_headline;
            u.career.notice_period = notice_period;
            u.career.expected_ctc = expected_ctc;
            u.career.work_auth = work_auth;
            u.career.willing_relocate = willing_relocate;
        }
    }
    redirect("/dashboard/settings?notice=career")
}

pub async fn career_export(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href("/dashboard/settings"));
    };
    let dossier = json!({
        "name": user.name,
        "email": user.email,
        "career": user.career,
    });
    (StatusCode::OK, Json(dossier)).into_response()
}
