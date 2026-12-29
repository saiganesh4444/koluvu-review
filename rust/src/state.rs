use crate::data::*;
use crate::store::*;
use axum::extract::Request;
use axum::http::{header, HeaderMap, HeaderValue, StatusCode};
use axum::middleware::Next;
use axum::response::{Html, IntoResponse, Redirect, Response};
use minijinja::{path_loader, Environment};
use serde_json::{json, Map, Value};
use std::sync::{Arc, Mutex};
pub fn site_origin() -> String {
    std::env::var("KOLUVU_PUBLIC_ORIGIN").unwrap_or_else(|_| {
        let port = std::env::var("PORT")
            .ok()
            .and_then(|p| p.parse::<u16>().ok())
            .unwrap_or(8787);
        format!("http://127.0.0.1:{port}")
    })
}
pub const UPDATED: &str = "28 December 2026";
pub fn today() -> String {
    let fmt =
        time::format_description::parse_borrowed::<2>("[day] [month repr:short] [year]").unwrap();
    time::OffsetDateTime::now_utc()
        .format(&fmt)
        .unwrap_or_default()
}

pub struct AppState {
    pub env: Environment<'static>,
    pub data: JobsData,
    pub db: Mutex<Db>,
    #[cfg(not(target_family = "wasm"))]
    pub storage: crate::storage::Storage,
    #[cfg(not(target_family = "wasm"))]
    pub writers: tokio::sync::Mutex<()>,
    pub compute: tokio::sync::Semaphore,
}

pub fn new_state() -> Arc<AppState> {
    let mut env = Environment::new();
    #[cfg(not(target_family = "wasm"))]
    env.set_loader(path_loader("templates"));
    #[cfg(not(target_family = "wasm"))]
    let (storage, db) = crate::storage::Storage::open();
    #[cfg(target_family = "wasm")]
    let db = {
        include!(concat!(env!("OUT_DIR"), "/templates.rs"));
        Db::seed()
    };
    Arc::new(AppState {
        env,
        data: JobsData::load(),
        db: Mutex::new(db),
        #[cfg(not(target_family = "wasm"))]
        storage,
        #[cfg(not(target_family = "wasm"))]
        writers: tokio::sync::Mutex::new(()),
        compute: tokio::sync::Semaphore::new(2),
    })
}

// ---------------------------------------------------------------------------
// cookies + session
// ---------------------------------------------------------------------------

pub fn cookie_value(headers: &HeaderMap, name: &str) -> Option<String> {
    for hv in headers.get_all(header::COOKIE) {
        if let Ok(s) = hv.to_str() {
            for part in s.split(';') {
                if let Some((k, v)) = part.trim().split_once('=') {
                    if k.trim() == name {
                        return Some(v.trim().to_string());
                    }
                }
            }
        }
    }
    None
}

pub fn session_cookie(token: &str) -> String {
    format!(
        "kv_session={}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800{}",
        token,
        if std::env::var_os("KOLUVU_PUBLIC_ORIGIN").is_some() {
            "; Secure"
        } else {
            ""
        }
    )
}

pub fn clear_cookie() -> &'static str {
    "kv_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
}

pub fn current_user(st: &AppState, headers: &HeaderMap) -> Option<User> {
    let token = cookie_value(headers, "kv_session")?;
    let db = st.db.lock().ok()?;
    let (uid, expires) = *db.sessions.get(&token)?;
    if expires <= now() {
        return None;
    }
    db.users.get(&uid).cloned()
}

pub fn notice_text(key: &str) -> Option<&'static str> {
    match key {
        "billing_error"=>Some("Payment status could not be confirmed. Check your subscription and refresh."),
        "reset"=>Some("Password updated. Sign in again."),
        "provider_error"=>Some("Could not connect this Google account. If you already have an account, use your password."),
        "mail_sent"=>Some("Check your email for a verification code. Allow 90 seconds before requesting another."),
        "mail_ok"=>Some("Email confirmed. You can now receive the updates you choose."),
        "mail_error"=>Some("Could not verify the address. Check your code and mail settings."),
        "saved" => Some("Saved to your tracker."),
        "unsaved" => Some("Removed from saved jobs."),
        "passed" => Some("Hidden. It will not appear in your matches."),
        "applied" => Some("Marked as applied. It is now in your tracker."),
        "tracked" => Some("Added to your tracker."),
        "stage" => Some("Tracker status updated."),
        "removed" => Some("Removed from your tracker."),
        "profile" => Some("Twinny updated."),
        "published" => Some("Your Twinny is now public. Share the link."),
        "unpublished" => Some("Your Twinny is private again. Only you can open it."),
        "resume_added" => Some("Resume saved."),
        "resume_deleted" => Some("Resume deleted."),
        "settings" => Some("Account details saved."),
        "prefs" => Some("Email preferences saved."),
        "password" => Some("Password changed."),
        "password_reset" => Some("Password updated. Sign in with your new password."),
        "welcome" => Some("Welcome to Koluvu. Your Twinny is ready to fill in."),
        "auto" => Some("Auto Apply settings saved."),
        "link" => Some("Your Twinny link was changed. Update any place you shared the old link."),
        "knowledge" => Some("Knowledge updated."),
        "plan" => Some("Your plan was updated."),
        "career" => Some("Career profile saved. Auto-apply will use these details."),
        "onboarding_saved" => Some("Saved. Add the remaining basics to finish your Twinny."),
        "err_incomplete" => Some(
            "Add a headline, city, target role, summary and at least one skill before you publish.",
        ),
        _ => None,
    }
}

// ---------------------------------------------------------------------------
// context + render
// ---------------------------------------------------------------------------

pub fn base_ctx(st: &AppState, headers: &HeaderMap, path: &str) -> Map<String, Value> {
    let user = current_user(st, headers);
    let mut m = Map::new();
    m.insert(
        "demo".into(),
        json!(std::env::var("KOLUVU_DEMO").as_deref() == Ok("1")),
    );
    m.insert("integrations".into(), crate::providers::flags());
    m.insert("path".into(), json!(path));
    m.insert(
        "user".into(),
        match &user {
            Some(u) => json!({
                "name": u.name,
                "first": u.first_name(),
                "slug": u.slug,
                "email": u.email,
                "initials": u.initials(),
            }),
            None => Value::Null,
        },
    );
    m.insert("notice".into(), Value::Null);
    m.insert("title".into(), json!("Koluvu"));
    m.insert("description".into(), json!(""));
    m.insert(
        "canonical".into(),
        json!(format!("{}{}", site_origin(), path)),
    );
    m.insert("no_canonical".into(), json!(false));
    m.insert(
        "og_image".into(),
        json!(format!("{}/assets/img/og-default.jpg", site_origin())),
    );
    m.insert("og_type".into(), json!("website"));
    m.insert("robots".into(), Value::Null);
    m.insert("jsonld".into(), Value::Null);
    m.insert("year".into(), json!("2026"));
    m.insert("updated".into(), json!(UPDATED));
    m.insert("footer_cities".into(), json!(st.data.city_views()));
    m.insert("total_jobs".into(), json!(st.data.total()));
    m.insert(
        "nav".into(),
        json!({
            "jobs": path == "/jobs" || path.starts_with("/jobs/"),
            "tools": path == "/ats-resume-checker" || path == "/jobs-matching-my-resume" || path == "/resume-job-description-matcher",
            "hire": path == "/hire",
            "creators": path == "/creators",
            "about": path == "/about",
            "dash": path.starts_with("/dashboard"),
        }),
    );
    let _ = user;
    m
}

pub fn set_notice(ctx: &mut Map<String, Value>, key: &str) {
    if let Some(t) = notice_text(key) {
        ctx.insert("notice".into(), json!(t));
    }
}

pub fn html_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

pub fn render(st: &AppState, name: &str, ctx: &Map<String, Value>) -> Response {
    match st.env.get_template(name) {
        Ok(t) => match t.render(ctx) {
            Ok(out) => Html(out).into_response(),
            Err(e) => {
                eprintln!("[template] {} render error: {e}", name);
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Html(format!(
                        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Server error · Koluvu</title></head><body><h1>Something broke on our side.</h1><p>Refresh the page. If it still fails, write to help@koluvu.ai.</p></body></html>"
                    )),
                )
                    .into_response()
            }
        },
        Err(e) => {
            eprintln!("[template] {} load error: {e}", name);
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Html("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Server error · Koluvu</title></head><body><h1>Something broke on our side.</h1></body></html>".to_string()),
            )
                .into_response()
        }
    }
}

pub fn render_status(
    st: &AppState,
    name: &str,
    ctx: &Map<String, Value>,
    status: StatusCode,
) -> Response {
    let mut res = render(st, name, ctx);
    *res.status_mut() = status;
    res
}

pub fn not_found(st: &AppState, headers: &HeaderMap, heading: &str, lede: &str) -> Response {
    let mut c = base_ctx(st, headers, "/404");
    c.insert("title".into(), json!("Page not found (404) · Koluvu"));
    c.insert(
        "description".into(),
        json!("That page does not exist on Koluvu. Search live roles or go back to the home page."),
    );
    c.insert("robots".into(), json!("noindex,follow"));
    c.insert("no_canonical".into(), json!(true));
    c.insert("heading".into(), json!(heading));
    c.insert("lede".into(), json!(lede));
    let mut latest: Vec<&Job> = st.data.jobs.iter().collect();
    latest.sort_by(|a, b| a.posted_days.cmp(&b.posted_days).then(a.id.cmp(&b.id)));
    let suggestions: Vec<JobView> = latest.iter().take(3).map(|j| st.data.job_view(j)).collect();
    c.insert("suggestions".into(), json!(suggestions));
    c.insert("cities".into(), json!(st.data.city_views()));
    render_status(st, "404.html", &c, StatusCode::NOT_FOUND)
}

pub fn redirect(location: &str) -> Response {
    Redirect::to(location).into_response()
}

pub fn redirect_with_cookie(location: &str, cookie: &str) -> Response {
    let mut res = Redirect::to(location).into_response();
    if let Ok(v) = HeaderValue::from_str(cookie) {
        res.headers_mut().insert(header::SET_COOKIE, v);
    }
    res
}

/// Only allow same-site relative redirects like "/dashboard/jobs?tab=saved".
pub fn safe_next(next: &str) -> Option<String> {
    let n = next.trim();
    if n.is_empty()
        || !n.starts_with('/')
        || n.starts_with("//")
        || n.contains('\\')
        || n.contains('\n')
        || n.contains('\r')
        || n.contains("://")
    {
        return None;
    }
    if n.len() > 300 {
        return None;
    }
    Some(n.to_string())
}

pub fn dashboard_redirect(next: Option<String>, fallback: &str) -> String {
    match next.and_then(|n| safe_next(&n)) {
        Some(n) => n,
        None => fallback.to_string(),
    }
}

/// Path + query of the current request, safe to use as a ?next= value.
pub fn next_from_uri(uri: &axum::http::Uri) -> String {
    match uri.query() {
        Some(q) => format!("{}?{}", uri.path(), q),
        None => uri.path().to_string(),
    }
}

pub fn signin_href(next: &str) -> String {
    format!("/signin?next={}", urlencode(next))
}

// ---------------------------------------------------------------------------
// middleware
// ---------------------------------------------------------------------------

pub async fn security_headers(req: Request, next: Next) -> Response {
    let mut res = next.run(req).await;
    let h = res.headers_mut();
    h.insert(
        "x-content-type-options",
        HeaderValue::from_static("nosniff"),
    );
    h.insert("x-frame-options", HeaderValue::from_static("DENY"));
    h.insert(
        "referrer-policy",
        HeaderValue::from_static("strict-origin-when-cross-origin"),
    );
    h.insert(
        "permissions-policy",
        HeaderValue::from_static(
            "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
        ),
    );
    h.insert(
        "cross-origin-opener-policy",
        HeaderValue::from_static("same-origin"),
    );
    h.insert(
        "strict-transport-security",
        HeaderValue::from_static("max-age=31536000; includeSubDomains"),
    );
    h.insert(
        "content-security-policy",
        HeaderValue::from_static(
            "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
        ),
    );
    res
}
