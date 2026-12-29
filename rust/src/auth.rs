use crate::state::*;
use crate::store::*;
use axum::extract::{Form, Query, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::Response;
use serde_json::{json, Map, Value};
use std::collections::BTreeMap;
use std::sync::Arc;

pub fn valid_email(raw: &str) -> bool {
    let e = raw.trim();
    if e.len() < 6 || e.len() > 254 || e.chars().any(|c| c.is_whitespace() || c.is_control()) {
        return false;
    }
    let Some((local, domain)) = e.split_once('@') else {
        return false;
    };
    if local.is_empty() || local.len() > 64 || domain.contains('@') {
        return false;
    }
    let Some((host, tld)) = domain.rsplit_once('.') else {
        return false;
    };
    if host.is_empty() || tld.len() < 2 || !tld.chars().all(|c| c.is_ascii_alphabetic()) {
        return false;
    }
    if domain.starts_with('.')
        || domain.ends_with('.')
        || domain.contains("..")
        || domain.starts_with('-')
    {
        return false;
    }
    if !local
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || ".!#$%&'*+/=?^_`{|}~-".contains(c))
    {
        return false;
    }
    domain
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '-')
}

fn auth_page(
    st: &AppState,
    headers: &HeaderMap,
    mode: &str,
    next: &str,
    values: Value,
    errors: Value,
    form_error: Option<&str>,
    notice: Option<&str>,
) -> Map<String, Value> {
    let (title, desc) = match mode {
        "signin" => ("Sign in · Koluvu", "Sign in to your Koluvu workspace to see your Twinny, saved jobs and tracker."),
        "signup" => ("Create your account · Koluvu", "Create a free Koluvu account and make your Twinny: a private page that answers hiring questions for you."),
        "forgot" => ("Reset your password · Koluvu", "Ask for a 6-digit reset code for your Koluvu account."),
        _ => ("Choose a new password · Koluvu", "Enter your reset code and pick a new password for your Koluvu account."),
    };
    let mut c = base_ctx(
        st,
        headers,
        &format!(
            "/{}",
            if mode == "reset" {
                "reset-password"
            } else if mode == "forgot" {
                "forgot-password"
            } else {
                mode
            }
        ),
    );
    c.insert("title".into(), json!(title));
    c.insert("description".into(), json!(desc));
    c.insert("body_class".into(), json!("page-auth"));
    c.insert("mode".into(), json!(mode));
    c.insert("next".into(), json!(next));
    c.insert("values".into(), values);
    c.insert("errors".into(), errors);
    c.insert(
        "form_error".into(),
        match form_error {
            Some(e) => json!(e),
            None => Value::Null,
        },
    );
    c.insert(
        "notice".into(),
        match notice {
            Some(n) => json!(n),
            None => Value::Null,
        },
    );
    c.insert("cities".into(), json!(st.data.city_views()));
    c
}

fn s(form: &BTreeMap<String, String>, key: &str) -> String {
    form.get(key).cloned().unwrap_or_default()
}

const GOOGLE_DEMO: &str = "Google sign-in is not connected in this demo. Use your email and password, or the demo account on the sign-in page.";

// ---------------------------------------------------------------------------
// sign in
// ---------------------------------------------------------------------------

pub async fn signin_get(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    if current_user(&st, &headers).is_some() {
        return redirect("/dashboard");
    }
    let next = q.get("next").and_then(|n| safe_next(n)).unwrap_or_default();
    let mut notice = q
        .get("notice")
        .and_then(|k| notice_text(k))
        .map(|t| t.to_string());
    if next.contains("reset") || q.get("reset").is_some() {
        notice = Some("Your password was updated. Sign in with your new one.".to_string());
    }
    if q.get("google").is_some() {
        notice = Some(GOOGLE_DEMO.to_string());
    }
    let ctx = auth_page(
        &st,
        &headers,
        "signin",
        &next,
        json!({"email": ""}),
        json!({}),
        None,
        notice.as_deref(),
    );
    render(&st, "auth.html", &ctx)
}

pub async fn signin_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let email = s(&form, "email").trim().to_string();
    let password = s(&form, "password");
    let next = safe_next(&s(&form, "next")).unwrap_or_default();

    let mut errors = Map::new();
    if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !valid_email(&email) {
        errors.insert(
            "email".into(),
            json!("Enter a valid email address, like name@example.com."),
        );
    }
    if password.is_empty() {
        errors.insert("password".into(), json!("Enter your password."));
    }

    if !errors.is_empty() {
        let ctx = auth_page(
            &st,
            &headers,
            "signin",
            &next,
            json!({"email": email}),
            Value::Object(errors),
            None,
            None,
        );
        return render_status(&st, "auth.html", &ctx, StatusCode::BAD_REQUEST);
    }

    let user = {
        let db = st.db.lock().unwrap();
        db.user_by_email(&email).cloned()
    };
    let ok = match &user {
        Some(u) => verify_password(&u.hash, &password),
        None => false,
    };
    if !ok {
        let ctx = auth_page(
            &st,
            &headers,
            "signin",
            &next,
            json!({"email": email}),
            json!({}),
            Some("That email and password do not match an account. Check both and try again."),
            None,
        );
        return render_status(&st, "auth.html", &ctx, StatusCode::UNAUTHORIZED);
    }
    let uid = user.unwrap().id;
    let token = {
        let mut db = st.db.lock().unwrap();
        db.create_session(uid)
    };
    let dest = if next.is_empty() {
        "/dashboard".to_string()
    } else {
        next
    };
    redirect_with_cookie(&dest, &session_cookie(&token))
}

// ---------------------------------------------------------------------------
// sign up
// ---------------------------------------------------------------------------

pub async fn signup_get(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    if current_user(&st, &headers).is_some() {
        return redirect("/dashboard");
    }
    let next = q.get("next").and_then(|n| safe_next(n)).unwrap_or_default();
    let plan = q.get("plan").cloned().unwrap_or_default();
    let notice = if q.get("google").is_some() {
        Some(GOOGLE_DEMO)
    } else {
        None
    };
    let ctx = auth_page(
        &st,
        &headers,
        "signup",
        &next,
        json!({"name": "", "email": "", "plan": plan, "terms": false}),
        json!({}),
        None,
        notice,
    );
    render(&st, "auth.html", &ctx)
}

pub async fn signup_post(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let name = s(&form, "name").trim().to_string();
    let email = s(&form, "email").trim().to_string();
    let password = s(&form, "password");
    let terms = s(&form, "terms") == "on";
    let next = safe_next(&s(&form, "next")).unwrap_or_default();
    let plan = s(&form, "plan");

    let mut errors = Map::new();
    if name.is_empty() {
        errors.insert("name".into(), json!("Enter your name."));
    } else if name.chars().count() > 80 {
        errors.insert("name".into(), json!("Keep your name under 80 characters."));
    }
    if email.is_empty() {
        errors.insert("email".into(), json!("Enter your email address."));
    } else if !valid_email(&email) {
        errors.insert(
            "email".into(),
            json!("Enter a valid email address, like name@example.com."),
        );
    }
    if password.is_empty() {
        errors.insert("password".into(), json!("Choose a password."));
    } else if password.chars().count() < 8 {
        errors.insert("password".into(), json!("Use at least 8 characters."));
    } else if password.chars().count() > 200 {
        errors.insert(
            "password".into(),
            json!("Keep your password under 200 characters."),
        );
    }
    if !terms {
        errors.insert(
            "terms".into(),
            json!("Tick the box to accept the Terms and Privacy Policy."),
        );
    }
    if !errors.contains_key("email") {
        let db = st.db.lock().unwrap();
        if email.eq_ignore_ascii_case("demo@koluvu.ai") || db.user_by_email(&email).is_some() {
            errors.insert(
                "email".into(),
                json!("An account with this email already exists."),
            );
            errors.insert("email_taken".into(), json!(true));
        }
    }

    let values = json!({"name": name, "email": email, "plan": plan, "terms": terms});
    if !errors.is_empty() {
        let ctx = auth_page(
            &st,
            &headers,
            "signup",
            &next,
            values,
            Value::Object(errors),
            None,
            None,
        );
        return render_status(&st, "auth.html", &ctx, StatusCode::BAD_REQUEST);
    }

    let uid = {
        let mut db = st.db.lock().unwrap();
        let uid = db.create_user(&name, &email, &password);
        if plan == "pro" && std::env::var("KOLUVU_DEMO").as_deref() == Ok("1") {
            if let Some(u) = db.users.get_mut(&uid) {
                u.plan = "pro".to_string();
            }
        }
        uid
    };
    let token = {
        let mut db = st.db.lock().unwrap();
        db.create_session(uid)
    };
    let dest = if next.is_empty() {
        "/dashboard?notice=welcome".to_string()
    } else {
        format!(
            "{}{}notice=welcome",
            next,
            if next.contains('?') { '&' } else { '?' }
        )
    };
    redirect_with_cookie(&dest, &session_cookie(&token))
}

// ---------------------------------------------------------------------------
// forgot / reset password
// ---------------------------------------------------------------------------

pub async fn signout_post(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    if let Some(token) = cookie_value(&headers, "kv_session") {
        let mut db = st.db.lock().unwrap();
        db.sessions.remove(&token);
    }
    redirect_with_cookie("/", clear_cookie())
}

#[cfg(test)]
mod tests {
    use super::valid_email;

    #[test]
    fn email_validation() {
        assert!(valid_email("name@example.com"));
        assert!(valid_email("a.b+tag@sub.example.co.in"));
        assert!(!valid_email(""));
        assert!(!valid_email("not-an-email"));
        assert!(!valid_email("a@b"));
        assert!(!valid_email("a b@c.com"));
        assert!(!valid_email("a@b..com"));
        assert!(!valid_email("@example.com"));
        assert!(!valid_email("name@example.c"));
        assert!(!valid_email("name@example.com."));
    }
}
