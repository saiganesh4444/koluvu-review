#[cfg(target_family = "wasm")]
mod browser;
#[cfg(target_family = "wasm")]
use browser::spawn_blocking;
#[cfg(not(target_family = "wasm"))]
use tokio::task::spawn_blocking;
mod activity;
mod api;
mod ats;
mod auth;
mod dashboard;
mod data;
mod dialogue;
mod identity;
mod knowledge;
mod matching;
mod narration;
mod pages;
mod providers;
mod public;
mod ranking;
mod scout;
mod services;
mod state;
#[cfg(not(target_family = "wasm"))]
mod storage;
mod store;
mod studio;
mod twin;
#[cfg(test)]
mod twin_tests;

use axum::extract::State;
use axum::http::{header, HeaderMap, HeaderValue};
#[cfg(not(target_family = "wasm"))]
use axum::middleware;
use axum::response::Response;
use axum::routing::{get, post};
use axum::Router;
use std::sync::Arc;
#[cfg(not(target_family = "wasm"))]
use tower_http::compression::CompressionLayer;
#[cfg(not(target_family = "wasm"))]
use tower_http::services::ServeDir;
#[cfg(not(target_family = "wasm"))]
use tower_http::set_header::SetResponseHeaderLayer;

async fn fallback(State(st): State<Arc<state::AppState>>, headers: HeaderMap) -> Response {
    state::not_found(
        &st,
        &headers,
        "This page went missing.",
        "The link may be old, or the page moved. Search live roles, or start from the home page.",
    )
}

#[cfg(not(target_family = "wasm"))]
async fn shutdown_signal() {
    let _ = tokio::signal::ctrl_c().await;
    eprintln!("\nKoluvu server stopped.");
}

#[cfg(not(target_family = "wasm"))]
#[tokio::main]
async fn main() {
    if std::env::var_os("KOLUVU_PUBLIC_ORIGIN").is_some()
        && std::env::var("KOLUVU_DEMO").as_deref() == Ok("1")
    {
        panic!("Disable the demo account before publishing")
    }
    narration::init().await;
    let st = state::new_state();
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8787);

    let asset_dir = "assets";
    let assets = Router::new()
        .nest_service(
            "/assets",
            ServeDir::new(asset_dir).append_index_html_on_directories(false),
        )
        .layer(SetResponseHeaderLayer::if_not_present(
            header::CACHE_CONTROL,
            HeaderValue::from_static("public, max-age=0, must-revalidate"),
        ));

    let app = routes()
        .layer(middleware::from_fn_with_state(st.clone(), storage::persist))
        .with_state(st.clone())
        .merge(assets)
        .layer(middleware::from_fn(state::security_headers))
        .layer(CompressionLayer::new());

    let addr = format!("127.0.0.1:{}", port);
    let listener = match tokio::net::TcpListener::bind(&addr).await {
        Ok(l) => l,
        Err(e) => {
            eprintln!("Could not bind {}: {}", addr, e);
            std::process::exit(1);
        }
    };
    println!(
        "Koluvu (Rust {}) listening on http://{}",
        env!("CARGO_PKG_VERSION"),
        addr
    );
    let company_count = st
        .data
        .jobs
        .iter()
        .map(|j| j.company.as_str())
        .collect::<std::collections::HashSet<_>>()
        .len();
    println!(
        "  {} jobs · {} cities · {} companies · templates cached on first use",
        st.data.total(),
        st.data.cities.len(),
        company_count
    );
    tokio::spawn(activity::worker(st.clone()));
    if let Err(e) = axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
    {
        eprintln!("Server error: {}", e);
    }
}

fn routes() -> Router<Arc<state::AppState>> {
    Router::new()
        // public pages
        .route("/", get(public::home))
        .route("/twinny", get(studio::studio))
        .route("/dashboard/twinny", get(twin::inbox))
        .route("/dashboard/scout", get(scout::board))
        .route("/api/twinny/inspect", post(knowledge::inspect))
        .route("/api/twinny/learn", post(twin::learn))
        .route("/api/scout", post(scout::action))
        .route("/live", get(studio::live))
        .route("/api/workspace", get(studio::workspace).post(studio::save))
        .route("/api/sharing", post(studio::privacy))
        .route("/api/coach", post(studio::coach))
        .route("/api/live", get(services::feed))
        .route("/api/live/{board}/{id}", get(services::description))
        .route("/api/speak", post(narration::speak))
        .route("/api/listen", post(services::listen))
        .route("/jobs", get(public::jobs_hub))
        .route("/jobs/role/{track}", get(public::role_jobs))
        .route("/jobs/{city}/{track}", get(public::city_role_jobs))
        .route("/jobs/{city}", get(public::city_jobs))
        .route("/jobs/view/{tail}", get(public::job_detail))
        .route("/ats-resume-checker", get(pages::tool_ats))
        .route("/jobs-matching-my-resume", get(pages::tool_jobs_match))
        .route("/resume-job-description-matcher", get(pages::tool_matcher))
        .route("/hire", get(pages::hire_get).post(pages::hire_post))
        .route(
            "/creators",
            get(pages::creators_get).post(pages::creators_post),
        )
        .route(
            "/students",
            get(pages::students_get).post(pages::students_post),
        )
        .route("/about", get(pages::about))
        .route(
            "/contact",
            get(pages::contact_get).post(pages::contact_post),
        )
        .route("/privacy", get(pages::privacy))
        .route("/terms", get(pages::terms))
        .route("/twinny/{slug}", get(pages::twinny_public))
        // auth
        .route("/dashboard/applications", get(activity::page))
        .route("/api/applications", post(activity::action))
        .route("/verify-email", post(providers::verify))
        .route("/connect/google", get(providers::google))
        .route("/connect/google/callback", get(providers::callback))
        .route("/recover", get(providers::recover).post(providers::reset))
        .route("/signin", get(auth::signin_get).post(auth::signin_post))
        .route("/signup", get(auth::signup_get).post(auth::signup_post))
        .route("/signout", post(auth::signout_post))
        // workspace
        .route("/dashboard", get(dashboard::home))
        .route("/dashboard/jobs", get(dashboard::jobs))
        .route("/dashboard/jobs/auto", post(dashboard::auto_save))
        .route(
            "/dashboard/jobs/auto/apply-all",
            post(dashboard::auto_apply_all),
        )
        .route("/dashboard/tracker", get(dashboard::tracker))
        .route("/dashboard/tracker/add", post(dashboard::tracker_add))
        .route("/dashboard/tracker/status", post(dashboard::tracker_status))
        .route("/dashboard/tracker/remove", post(dashboard::tracker_remove))
        .route(
            "/dashboard/profile",
            get(dashboard::profile_get).post(dashboard::profile_post),
        )
        .route(
            "/dashboard/profile/publish",
            post(dashboard::profile_publish),
        )
        .route("/dashboard/profile/link", post(dashboard::profile_link))
        .route(
            "/dashboard/profile/knowledge",
            post(dashboard::profile_knowledge),
        )
        .route(
            "/dashboard/resumes",
            get(dashboard::resumes_get).post(dashboard::resumes_post),
        )
        .route("/dashboard/resumes/build", post(dashboard::resumes_build))
        .route(
            "/dashboard/resumes/print/{id}",
            get(dashboard::resumes_print),
        )
        .route("/dashboard/resumes/delete", post(dashboard::resumes_delete))
        .route("/dashboard/settings", get(dashboard::settings_get))
        .route(
            "/dashboard/settings/account",
            post(dashboard::settings_account),
        )
        .route(
            "/dashboard/settings/notifications",
            post(dashboard::settings_notifications),
        )
        .route(
            "/dashboard/settings/password",
            post(dashboard::settings_password),
        )
        .route(
            "/dashboard/settings/delete",
            post(dashboard::settings_delete),
        )
        .route("/dashboard/settings/plan", post(dashboard::settings_plan))
        .route(
            "/dashboard/settings/career",
            post(dashboard::settings_career),
        )
        .route(
            "/dashboard/settings/career/export",
            get(dashboard::career_export),
        )
        .route(
            "/onboarding",
            get(dashboard::onboarding).post(dashboard::onboarding_post),
        )
        .route("/settings", get(dashboard::settings_alias))
        // actions + JSON API
        .route("/jobs/actions/{action}/{id}", post(api::job_action))
        .route("/api/match-resume", post(ranking::preview))
        .route("/api/ats", post(api::api_ats))
        .route(
            "/api/extract",
            post(api::api_extract).layer(axum::extract::DefaultBodyLimit::max(8_500_000)),
        )
        .route("/api/jobs/{id}", get(api::api_job))
        .route("/api/twinny/{slug}/ask", post(api::api_ask))
        // site files
        .route("/sitemap.xml", get(pages::sitemap))
        .route("/robots.txt", get(pages::robots))
        .route("/manifest.webmanifest", get(pages::manifest))
        .route("/favicon.ico", get(pages::favicon))
        .route("/healthz", get(pages::health))
        .fallback(fallback)
}
