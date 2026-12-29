//! Optional outbound integrations. Every provider is off on a demo database.
use crate::{state::*, store::*};
use axum::{
    extract::{Form, Query, State},
    http::HeaderMap,
    response::Response,
};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    env,
    process::Stdio,
    sync::{Arc, LazyLock, Mutex},
    time::Duration,
};
#[cfg(not(target_family = "wasm"))]
use tokio::io::AsyncWriteExt;
type Fields = HashMap<String, String>;
fn var(k: &str) -> String {
    env::var(format!("KOLUVU_{k}")).unwrap_or_default()
}
pub fn enabled(op: &str) -> bool {
    if var("DEMO") == "1" || !site_origin().starts_with("https://") {
        return false;
    }
    let names: &[&str] = match op {
        "google" => &["GOOGLE_ID", "GOOGLE_SECRET"],
        "mail" => &["SMTP_HOST", "SMTP_FROM"],
        "checkout" | "subscription" | "portal" => &["STRIPE_KEY", "STRIPE_PRICE"],
        "form" | "apply" => &["GREENHOUSE_KEYS"],
        _ => return false,
    };
    names.iter().all(|k| !var(k).trim().is_empty())
}
pub fn flags() -> Value {
    json!({"google":enabled("google"),"mail":enabled("mail"),"billing":enabled("checkout")})
}
#[cfg(not(target_family = "wasm"))]
pub async fn run(op: &str, mut v: Value) -> Option<Value> {
    if !enabled(op) {
        return None;
    }
    v["op"] = json!(op);
    v["origin"] = json!(site_origin());
    let mut child = tokio::process::Command::new("python3")
        .args(["-B", "scripts/providers.py"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .kill_on_drop(true)
        .spawn()
        .ok()?;
    tokio::time::timeout(Duration::from_secs(38), async move {
        let mut input = child.stdin.take()?;
        input.write_all(&serde_json::to_vec(&v).ok()?).await.ok()?;
        drop(input);
        let output = child.wait_with_output().await.ok()?;
        if !output.status.success() {
            return None;
        }
        serde_json::from_slice(&output.stdout).ok()
    })
    .await
    .ok()
    .flatten()
}
#[cfg(target_family = "wasm")]
pub async fn run(_: &str, _: Value) -> Option<Value> {
    None
}
#[cfg(target_family = "wasm")]
pub async fn callback() -> Response {
    redirect("/signin")
}
pub async fn google() -> Response {
    if !enabled("google") {
        return redirect("/signin");
    }
    let nonce = new_token();
    let mut dest = url::Url::parse("https://accounts.google.com/o/oauth2/v2/auth").unwrap();
    dest.query_pairs_mut()
        .append_pair("client_id", &var("GOOGLE_ID"))
        .append_pair("scope", "openid email profile")
        .append_pair("response_type", "code")
        .append_pair("state", &nonce)
        .append_pair(
            "redirect_uri",
            &format!("{}/connect/google/callback", site_origin()),
        );
    redirect_with_cookie(
        dest.as_str(),
        &format!(
            "kv_google={nonce}; Path=/connect/google; Secure; HttpOnly; SameSite=Lax; Max-Age=600"
        ),
    )
}
#[cfg(not(target_family = "wasm"))]
pub async fn callback(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(q): Query<Fields>,
) -> Response {
    let fail = || redirect("/signin?notice=provider_error");
    let Some(nonce) = cookie_value(&headers, "kv_google") else {
        return fail();
    };
    if nonce.is_empty() || q.get("state") != Some(&nonce) || !q.contains_key("code") {
        return fail();
    }
    let Some(info) = run("google", json!({"code":q["code"]})).await else {
        return fail();
    };
    let (Some(email), Some(sub), Some(name)) = (
        info["email"].as_str(),
        info["sub"].as_str(),
        info["name"].as_str(),
    ) else {
        return fail();
    };
    if !crate::auth::valid_email(email) || sub.is_empty() {
        return fail();
    }
    let _write = st.writers.lock().await;
    let mut db = st.db.lock().unwrap();
    let old = db.clone();
    let id = if let Some(user) = db.user_by_email(email) {
        if user.extra.google != sub {
            return fail();
        }
        user.id
    } else {
        if db.users.values().any(|u| u.extra.google == sub) {
            return fail();
        }
        let id = db.create_user(&crate::identity::short(name, 80), email, &new_token());
        db.users.get_mut(&id).unwrap().extra.google = sub.to_owned();
        id
    };
    db.users.get_mut(&id).unwrap().extra.verified = email.into();
    let token = db.create_session(id);
    if st.storage.save(&db).is_err() {
        *db = old;
        return fail();
    }
    let mut r = redirect_with_cookie("/dashboard", &session_cookie(&token));
    r.headers_mut().append(
        "set-cookie",
        "kv_google=; Path=/connect/google; Secure; HttpOnly; SameSite=Lax; Max-Age=0"
            .parse()
            .unwrap(),
    );
    r
}
type Codes = HashMap<u64, (String, i64, String, String)>;
static CODES: LazyLock<Mutex<Codes>> = LazyLock::new(Default::default);
pub async fn recover(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let mut c = base_ctx(&st, &headers, "/recover");
    c.insert("title".into(), json!("Recover your account"));
    render(&st, "recover.html", &c)
}
pub async fn reset(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(q): Form<Fields>,
) -> Response {
    if !enabled("mail") {
        return redirect("/recover");
    }
    let email = q
        .get("email")
        .map(|s| s.trim().to_lowercase())
        .unwrap_or_default();
    let mut c = base_ctx(&st, &headers, "/recover");
    c.insert("email".into(), json!(email));
    c.insert("step".into(), json!(true));
    let mut db = st.db.lock().unwrap();
    let mut codes = CODES.lock().unwrap();
    codes.retain(|_, v| now() - v.1 < 900);
    if let Some(token) = q.get("token") {
        if let Some(u) = db.user_by_email(&email) {
            let id = u.id;
            if let Some(pass) = q
                .get("password")
                .filter(|p| p.len() >= 10 && p.len() <= 128)
            {
                if codes
                    .get(&id)
                    .is_some_and(|v| v.0 == token.trim() && v.2 == u.hash && v.3 == email)
                {
                    codes.remove(&id);
                    let u = db.users.get_mut(&id).unwrap();
                    u.extra.verified = email.to_owned();
                    u.salt = new_salt();
                    u.hash = hash_password(&u.salt, pass);
                    db.drop_user_sessions(id);
                    return redirect_with_cookie("/signin?notice=reset", clear_cookie());
                }
            }
        }
        c.insert("failed".into(), json!(true));
    } else if let Some(u) = db.user_by_email(&email) {
        if codes.get(&u.id).is_none_or(|v| now() - v.1 > 90) {
            let token = new_token();
            codes.insert(u.id, (token.clone(), now(), u.hash.clone(), email.clone()));
            #[cfg(not(target_family = "wasm"))]
            tokio::spawn(async move {
                run("mail",json!({"to":email,"subject":"Recover your Koluvu account","message":format!("Use this code within 15 minutes on the recovery page at {}/recover.\n\n{token}\n\nIf you did not request this, ignore this email.",site_origin())})).await;
            });
        }
    }
    drop(codes);
    drop(db);
    render(&st, "recover.html", &c)
}
pub async fn billing(st: &AppState, user: User, action: &str) -> Response {
    let fail = || redirect("/dashboard/settings?notice=billing_error");
    let data = json!({"id":user.id,"email":user.email,"checkout":user.extra.checkout,"customer":user.extra.customer});
    if action == "portal" && !user.extra.customer.is_empty() {
        if let Some(v) = run("portal", data).await {
            if let Some(url) = v["url"]
                .as_str()
                .filter(|s| s.starts_with("https://billing.stripe.com/"))
            {
                return redirect(url);
            }
        }
        return fail();
    }
    if !user.extra.checkout.is_empty() {
        let Some(v) = run("subscription", data.clone()).await else {
            return fail();
        };
        if let Some(active) = v["active"].as_bool() {
            let mut db = st.db.lock().unwrap();
            let u = db.users.get_mut(&user.id).unwrap();
            u.plan = if active { "pro" } else { "free" }.into();
            u.extra.customer = v["customer"].as_str().unwrap_or_default().into();
            if active
                || action != "upgrade"
                || !matches!(
                    v["status"].as_str(),
                    Some("canceled" | "incomplete_expired")
                )
            {
                return redirect("/dashboard/settings?notice=plan");
            }
        } else if v["status"] == "open" {
            if action == "upgrade" {
                if let Some(url) = v["url"]
                    .as_str()
                    .filter(|s| s.starts_with("https://checkout.stripe.com/"))
                {
                    return redirect(url);
                }
            }
            return fail();
        }
    }
    if action != "upgrade" {
        return fail();
    }
    if let Some(v) = run("checkout", data).await {
        if let (Some(id), Some(url)) = (
            v["id"].as_str(),
            v["url"]
                .as_str()
                .filter(|s| s.starts_with("https://checkout.stripe.com/")),
        ) {
            st.db
                .lock()
                .unwrap()
                .users
                .get_mut(&user.id)
                .unwrap()
                .extra
                .checkout = id.into();
            return redirect(url);
        }
    }
    fail()
}

static VERIFY: LazyLock<Mutex<Codes>> = LazyLock::new(Default::default);
pub async fn verify(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(q): Form<Fields>,
) -> Response {
    let Some(user) = current_user(&st, &headers) else {
        return redirect("/signin");
    };
    if !enabled("mail") {
        return redirect("/dashboard/settings");
    }
    let token = {
        let mut map = VERIFY.lock().unwrap();
        map.retain(|_, v| now() - v.1 < 900);
        if let Some(code) = q.get("code") {
            if map
                .get(&user.id)
                .is_some_and(|v| v.0 == code.trim() && v.3 == user.email)
            {
                map.remove(&user.id);
                st.db
                    .lock()
                    .unwrap()
                    .users
                    .get_mut(&user.id)
                    .unwrap()
                    .extra
                    .verified = user.email;
                return redirect("/dashboard/settings?notice=mail_ok");
            }
            return redirect("/dashboard/settings?notice=mail_error");
        }
        if map.get(&user.id).is_some_and(|v| now() - v.1 < 90) {
            return redirect("/dashboard/settings?notice=mail_sent");
        }
        let token = new_token();
        map.insert(
            user.id,
            (token.clone(), now(), String::new(), user.email.clone()),
        );
        token
    };
    let msg=format!("You requested email verification at {}. Your code is valid for 15 minutes.\n\n{token}\n\nIf this was not you, ignore the request.",site_origin());
    if run(
        "mail",
        json!({"to":user.email,"subject":"Confirm your Koluvu email","message":msg}),
    )
    .await
    .is_some()
    {
        redirect("/dashboard/settings?notice=mail_sent")
    } else {
        VERIFY.lock().unwrap().remove(&user.id);
        redirect("/dashboard/settings?notice=mail_error")
    }
}
