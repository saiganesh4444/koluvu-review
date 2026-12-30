use crate::data::*;
use crate::state::*;
use axum::extract::{OriginalUri, Path, Query, State};
use axum::http::HeaderMap;
use axum::response::Response;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::sync::Arc;

fn city_json(c: &CityView) -> Value {
    json!({
        "slug": c.slug, "name": c.name, "state": c.state, "tagline": c.tagline, "blurb": c.blurb, "image": c.image, "count": c.count
    })
}

fn latest_jobs(st: &AppState, n: usize) -> Vec<JobView> {
    let mut latest: Vec<&Job> = st.data.jobs.iter().collect();
    latest.sort_by(|a, b| {
        a.posted_days
            .cmp(&b.posted_days)
            .then(
                b.max_lpa
                    .partial_cmp(&a.max_lpa)
                    .unwrap_or(std::cmp::Ordering::Equal),
            )
            .then(a.id.cmp(&b.id))
    });
    latest.iter().take(n).map(|j| st.data.job_view(j)).collect()
}

// ---------------------------------------------------------------------------
// home
// ---------------------------------------------------------------------------

pub async fn home(State(st): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let mut c = base_ctx(&st, &headers, "/");
    c.insert(
        "title".into(),
        json!("Koluvu — Your work does not fit on one page"),
    );
    c.insert(
        "description".into(),
        json!("Koluvu turns your resume into a Twinny: a private page that answers hiring questions in your voice and matches you to live roles across India. Free for job seekers."),
    );
    let cities = st.data.city_views();
    let remote = st.data.jobs.iter().filter(|j| j.mode == "remote").count();
    let fresher = st.data.jobs.iter().filter(|j| j.exp == "fresher").count();
    let companies = {
        let mut v: Vec<String> = st.data.jobs.iter().map(|j| j.company.clone()).collect();
        v.sort();
        v.dedup();
        v.len()
    };
    c.insert("cities".into(), json!(cities));
    c.insert("featured".into(), json!(latest_jobs(&st, 6)));
    c.insert("remote_count".into(), json!(remote));
    c.insert("fresher_count".into(), json!(fresher));
    c.insert("company_count".into(), json!(companies));
    c.insert(
        "sample_jobs".into(),
        json!(st
            .data
            .city_views()
            .iter()
            .map(city_json)
            .collect::<Vec<_>>()),
    );
    c.insert("body_class".into(), json!("page-home"));
    render(&st, "home.html", &c)
}

// ---------------------------------------------------------------------------
// jobs hub + city pages
// ---------------------------------------------------------------------------

pub async fn jobs_hub(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let mut f = Filters::from_map(&q);
    if let Some(city) = st.data.city(&f.city) {
        f.city = city.slug.clone();
    } else if !f.city.is_empty() {
        // unknown city filter: ignore it rather than show a confusing empty list
        f.city.clear();
    }
    if f.mode != "hybrid" && f.mode != "onsite" && f.mode != "remote" {
        f.mode.clear();
    }
    if !["fresher", "junior", "mid", "senior"].contains(&f.exp.as_str()) {
        f.exp.clear();
    }
    if f.sort != "pay" {
        f.sort.clear();
    }
    let saved = current_user(&st, &headers)
        .map(|u| u.flags())
        .unwrap_or_default();
    let listing = match st.data.listing(None, &f, &saved) {
        Ok(l) => l,
        Err(msg) => return not_found(&st, &headers, "That page is past the last role.", msg),
    };
    let mut c = base_ctx(&st, &headers, "/jobs");
    let title = if listing.has_filters {
        format!("{} matching roles — Koluvu Jobs", listing.total)
    } else {
        format!(
            "Jobs in India — {} open roles in {} cities · Koluvu",
            listing.total,
            st.data.cities.len()
        )
    };
    c.insert("title".into(), json!(title));
    c.insert(
        "description".into(),
        json!(format!(
            "Browse {} live roles across {}, {} and more. Filter by city, work mode and experience. Pay is shown in LPA for every role.",
            listing.total,
            st.data.cities[0].name,
            st.data.cities[1].name
        )),
    );
    c.insert("h1".into(), json!("Every open role, in one ledger."));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert("tracks".into(), json!(st.data.track_views(None)));
    c.insert("total_cities".into(), json!(st.data.cities.len()));
    c.insert("listing".into(), json!(listing));
    c.insert("body_class".into(), json!("page-jobs"));
    render(&st, "jobs_hub.html", &c)
}

pub async fn role_jobs(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(track_slug): Path<String>,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let Some(tname) = track_name(&track_slug) else {
        return not_found(
            &st,
            &headers,
            "That role category was not found.",
            "Browse all open roles or pick one of the categories below.",
        );
    };
    let mut f = Filters::from_map(&q);
    f.track = track_slug.clone();
    if let Some(city) = st.data.city(&f.city) {
        f.city = city.slug.clone();
    } else {
        f.city.clear();
    }
    let saved = current_user(&st, &headers)
        .map(|u| u.flags())
        .unwrap_or_default();
    let listing = match st.data.listing(None, &f, &saved) {
        Ok(l) => l,
        Err(msg) => return not_found(&st, &headers, "That page is past the last role.", msg),
    };
    let path = format!("/jobs/role/{track_slug}");
    let mut c = base_ctx(&st, &headers, &path);
    c.insert(
        "title".into(),
        json!(format!("{tname} jobs in India — Koluvu Jobs")),
    );
    c.insert(
        "description".into(),
        json!(format!("Browse {} {tname} practice roles across 6 Indian cities with pay bands and skills.", listing.total)),
    );
    c.insert("h1".into(), json!(format!("{tname} roles in India.")));
    c.insert("active_track".into(), json!(tname));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert("tracks".into(), json!(st.data.track_views(None)));
    c.insert("total_cities".into(), json!(st.data.cities.len()));
    c.insert("listing".into(), json!(listing));
    c.insert("body_class".into(), json!("page-jobs"));
    render(&st, "jobs_hub.html", &c)
}

pub async fn city_role_jobs(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((city_param, track_slug)): Path<(String, String)>,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let raw = city_param.strip_prefix("jobs-in-").unwrap_or(&city_param);
    let (Some(city), Some(tname)) = (st.data.city(raw), track_name(&track_slug)) else {
        return not_found(
            &st,
            &headers,
            "We could not find that city or role category.",
            "Choose one of the six cities or browse all open roles.",
        );
    };
    let wanted_city = format!("jobs-in-{}", city.slug);
    if city_param != wanted_city {
        return redirect(&format!("/jobs/{wanted_city}/{track_slug}"));
    }
    let mut f = Filters::from_map(&q);
    f.city.clear();
    f.track = track_slug.clone();
    let saved = current_user(&st, &headers)
        .map(|u| u.flags())
        .unwrap_or_default();
    let listing = match st.data.listing(Some(city), &f, &saved) {
        Ok(l) => l,
        Err(msg) => return not_found(&st, &headers, "That page is past the last role.", msg),
    };
    let path = format!("/jobs/{wanted_city}/{track_slug}");
    let mut c = base_ctx(&st, &headers, &path);
    c.insert(
        "title".into(),
        json!(format!("{tname} jobs in {} — {} open roles · Koluvu", city.name, listing.total)),
    );
    c.insert(
        "description".into(),
        json!(format!("{tname} roles in {}: pay in LPA, work mode, and core skills.", city.name)),
    );
    c.insert("city".into(), city_json(&st.data.city_views().into_iter().find(|v| v.slug == city.slug).unwrap()));
    c.insert("total_here".into(), json!(st.data.city_count(&city.slug)));
    c.insert("listing".into(), json!(listing));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert("tracks".into(), json!(st.data.track_views(Some(&city.slug))));
    c.insert("active_track".into(), json!(track_slug));
    c.insert("active_track_name".into(), json!(tname));
    c.insert("h1".into(), json!(format!("{tname} jobs in {}", city.name)));
    c.insert("body_class".into(), json!("page-city"));
    render(&st, "city.html", &c)
}

pub async fn city_jobs(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(city_param): Path<String>,
    Query(q): Query<BTreeMap<String, String>>,
) -> Response {
    let raw = city_param
        .strip_prefix("jobs-in-")
        .unwrap_or(&city_param)
        .to_string();
    let Some(city) = st.data.city(&raw) else {
        return not_found(
            &st,
            &headers,
            "We do not have a city page for that place.",
            "Pick one of the six cities below, or search every open role.",
        );
    };
    let wanted = format!("jobs-in-{}", city.slug);
    if city_param != wanted {
        return redirect(&format!("/jobs/{}", wanted));
    }
    let mut f = Filters::from_map(&q);
    f.city.clear();
    if f.mode != "hybrid" && f.mode != "onsite" && f.mode != "remote" {
        f.mode.clear();
    }
    if !["fresher", "junior", "mid", "senior"].contains(&f.exp.as_str()) {
        f.exp.clear();
    }
    if f.sort != "pay" {
        f.sort.clear();
    }
    let saved = current_user(&st, &headers)
        .map(|u| u.flags())
        .unwrap_or_default();
    let listing = match st.data.listing(Some(city), &f, &saved) {
        Ok(l) => l,
        Err(msg) => {
            return not_found(
                &st,
                &headers,
                &format!("That page is past the last role in {}.", city.name),
                msg,
            )
        }
    };
    let total_here = st.data.city_count(&city.slug);
    let path = format!("/jobs/jobs-in-{}", city.slug);
    let mut c = base_ctx(&st, &headers, &path);
    let title = if listing.has_filters {
        format!(
            "{} roles matching your filters in {} · Koluvu",
            listing.total, city.name
        )
    } else {
        format!(
            "Jobs in {} — {} open roles ({}) · Koluvu",
            city.name, total_here, "Dec 2026"
        )
    };
    c.insert("title".into(), json!(title));
    c.insert(
        "description".into(),
        json!(format!(
            "{} open roles in {} right now. See pay in LPA, work mode, experience and skills for each role, and compare them with your Twinny. Updated 27 December 2026.",
            total_here, city.name
        )),
    );
    c.insert(
        "city".into(),
        city_json(
            &st.data
                .city_views()
                .into_iter()
                .find(|v| v.slug == city.slug)
                .unwrap(),
        ),
    );
    c.insert("total_here".into(), json!(total_here));
    c.insert("listing".into(), json!(listing));
    c.insert("cities".into(), json!(st.data.city_views()));
    c.insert("tracks".into(), json!(st.data.track_views(Some(&city.slug))));
    c.insert("h1".into(), json!(format!("Jobs in {}", city.name)));
    c.insert("body_class".into(), json!("page-city"));
    render(&st, "city.html", &c)
}

fn days_ago_iso(days: u32) -> String {
    // All seed roles are posted within the last week of December 2026.
    let d = 27i32 - days.min(27) as i32;
    if d >= 1 {
        format!("2026-12-{:02}", d)
    } else {
        "2026-11-30".to_string()
    }
}

pub fn job_posting_jsonld(st: &AppState, job: &Job, job_url: &str) -> Value {
    let city = st.data.city_by_slug(&job.city);
    let city_name = city
        .map(|c| c.name.clone())
        .unwrap_or_else(|| job.city.clone());
    let region = city.map(|c| c.state.clone()).unwrap_or_default();
    let mut desc = String::new();
    desc.push_str(&format!("<p>{}</p>", html_escape(&job.summary)));
    desc.push_str("<ul>");
    for r in &job.responsibilities {
        desc.push_str(&format!("<li>{}</li>", html_escape(r)));
    }
    desc.push_str("</ul>");
    desc.push_str(&format!(
        "<p><strong>Skills:</strong> {}</p>",
        html_escape(&job.skills.join(", "))
    ));
    desc.push_str(&format!(
        "<p><strong>Nice to have:</strong> {}</p>",
        html_escape(&job.nice_to_have.join(", "))
    ));
    desc.push_str(&format!(
        "<p><strong>Work mode:</strong> {}</p>",
        html_escape(mode_label(&job.mode))
    ));

    let months = match job.exp.as_str() {
        "fresher" => 0,
        "junior" => 12,
        "mid" => 36,
        _ => 72,
    };
    let mut ld = json!({
        "@context": "https://schema.org",
        "@type": "JobPosting",
        "title": job.title,
        "description": desc,
        "identifier": {"@type": "PropertyValue", "name": "Koluvu", "value": format!("KV-{}", job.id)},
        "datePosted": days_ago_iso(job.posted_days),
        "validThrough": "2027-03-31",
        "employmentType": "FULL_TIME",
        "hiringOrganization": {"@type": "Organization", "name": job.company},
        "jobLocation": {
            "@type": "Place",
            "address": {
                "@type": "PostalAddress",
                "addressLocality": city_name,
                "addressRegion": region,
                "addressCountry": "IN"
            }
        },
        "baseSalary": {
            "@type": "MonetaryAmount",
            "currency": "INR",
            "value": {
                "@type": "QuantitativeValue",
                "minValue": (job.min_lpa * 100000.0).round() as i64,
                "maxValue": (job.max_lpa * 100000.0).round() as i64,
                "unitText": "YEAR"
            }
        },
        "experienceRequirements": {
            "@type": "OccupationalExperienceRequirements",
            "monthsOfExperience": months
        },
        "skills": job.skills.join(", "),
        "url": job_url
    });
    if job.mode == "remote" {
        ld["jobLocationType"] = json!("TELECOMMUTE");
        ld["applicantLocationRequirements"] = json!({"@type": "Country", "name": "India"});
    }
    ld
}

pub async fn job_detail(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(tail): Path<String>,
    OriginalUri(uri): OriginalUri,
) -> Response {
    let job = match st.data.parse_job_slug(&tail) {
        Some(j) => j,
        None => {
            // If the id exists but the slug is stale, send the visitor to the canonical URL.
            if let Some(id) = tail.rsplit('-').next().and_then(|s| s.parse::<u32>().ok()) {
                if let Some(j) = st.data.job(id) {
                    return redirect(&st.data.job_href(j));
                }
            }
            return not_found(
                &st,
                &headers,
                "That role is no longer open.",
                "The link may be old, or the role was filled. Here are three fresh ones.",
            );
        }
    };
    let user = current_user(&st, &headers);
    let mut view = st.data.job_view(job);
    let mut reasons: Option<Vec<MatchReason>> = None;
    let mut score: Option<u8> = None;
    let mut label: Option<&'static str> = None;
    if let Some(u) = &user {
        if let Some(fl) = u.job_state.get(&job.id) {
            view.saved = fl.saved;
            view.passed = fl.passed;
            view.applied = fl.applied;
        }
        let city = st.data.city_by_slug(&job.city).unwrap();
        if u.tw.completion() >= 25 {
            let (s, l, r) = match_job(job, city, &u.tw);
            score = Some(s);
            label = Some(l);
            reasons = Some(r);
        }
    }
    view.match_score = score;
    view.match_label = label.map(|s| s.to_string());
    view.match_reasons = reasons;

    // Similar roles: same city, then shared skills, never the same job.
    let mut similar: Vec<&Job> = st
        .data
        .jobs
        .iter()
        .filter(|j| j.id != job.id && j.city == job.city)
        .collect();
    similar.sort_by(|a, b| {
        let sa = a.skills.iter().filter(|s| job.skills.contains(s)).count();
        let sb = b.skills.iter().filter(|s| job.skills.contains(s)).count();
        sb.cmp(&sa).then(a.posted_days.cmp(&b.posted_days))
    });
    let similar_views: Vec<JobView> = similar
        .iter()
        .take(3)
        .map(|j| st.data.job_view(j))
        .collect();

    let path = st.data.job_href(job);
    let city_view = st
        .data
        .city_views()
        .into_iter()
        .find(|v| v.slug == job.city)
        .unwrap();
    let mut c = base_ctx(&st, &headers, &path);
    c.insert(
        "title".into(),
        json!(format!(
            "{} at {} — {} · Koluvu",
            job.title, job.company, city_view.name
        )),
    );
    let short_summary: String = job.summary.chars().take(118).collect();
    c.insert(
        "description".into(),
        json!(format!(
            "{} at {} in {} ({}). {} {} Open role posted {}.",
            job.title,
            job.company,
            city_view.name,
            mode_label(&job.mode),
            salary_label(job),
            short_summary,
            posted_label(job.posted_days).to_lowercase()
        )),
    );
    c.insert("job".into(), json!(view));
    c.insert("city".into(), city_json(&city_view));
    c.insert("similar".into(), json!(similar_views));
    c.insert("signed_in".into(), json!(user.is_some()));
    c.insert("next_enc".into(), json!(urlencode(&path)));
    c.insert(
        "jsonld".into(),
        json!(
            job_posting_jsonld(&st, job, &format!("{}{}", site_origin(), path))
                .to_string()
                .replace('<', "\\u003c")
        ),
    );
    c.insert(
        "og_image".into(),
        json!(format!("{}{}", site_origin(), city_view.image)),
    );
    c.insert("body_class".into(), json!("page-job"));
    let _ = uri;
    render(&st, "job.html", &c)
}
