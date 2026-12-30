use crate::ats;
use crate::state::*;
use crate::store::Conversation;
use axum::extract::{Form, Multipart, Path, State};
use axum::http::{HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde::Deserialize;
use serde_json::json;
use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Instant;

fn jerr(status: StatusCode, msg: &str) -> Response {
    (status, Json(json!({"error": msg}))).into_response()
}

fn with_notice(url: &str, key: &str) -> String {
    let sep = if url.contains('?') { '&' } else { '?' };
    format!("{}{}notice={}", url, sep, key)
}

// ---------------------------------------------------------------------------
// POST /api/ats
// ---------------------------------------------------------------------------

#[derive(Deserialize)]
pub struct AtsIn {
    #[serde(default)]
    pub resume: String,
    #[serde(default)]
    pub job_description: String,
}

pub async fn api_ats(Json(input): Json<AtsIn>) -> Response {
    let resume = input.resume.trim();
    let jd = input.job_description.trim();
    let rlen = resume.chars().count();
    let jlen = jd.chars().count();
    if rlen < 40 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "Your resume is too short to score. Add at least a few lines (40 characters or more).",
        );
    }
    if jlen < 30 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "Add the job description too. It needs at least 30 characters.",
        );
    }
    if rlen > 30000 || jlen > 30000 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "That text is too long. Keep each box under 30,000 characters.",
        );
    }
    let t0 = Instant::now();
    let report = ats::analyze(resume, jd);
    let ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mut v = serde_json::to_value(&report).unwrap();
    v["elapsed_ms"] = json!((ms * 100.0).round() / 100.0);
    Json(v).into_response()
}

// ---------------------------------------------------------------------------
// GET /api/jobs/{id}
// ---------------------------------------------------------------------------

pub async fn api_job(State(st): State<Arc<AppState>>, Path(id): Path<u32>) -> Response {
    let Some(job) = st.data.job(id) else {
        return jerr(StatusCode::NOT_FOUND, "Role not found.");
    };
    Json(json!({
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "description": st.data.job_description_text(job),
    }))
    .into_response()
}

// ---------------------------------------------------------------------------
// POST /api/twinny/{slug}/ask
// ---------------------------------------------------------------------------

#[derive(Deserialize)]
pub struct AskIn {
    #[serde(default)]
    pub question: String,
    #[serde(default)]
    pub previous: String,
}

pub async fn api_ask(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(slug): Path<String>,
    Json(input): Json<AskIn>,
) -> Response {
    let q = input.question.trim().to_string();
    let qlen = q.chars().count();
    if qlen < 2 {
        return jerr(StatusCode::BAD_REQUEST, "Type a question first.");
    }
    if qlen > 300 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "Keep the question under 300 characters.",
        );
    }
    let user = {
        let db = st.db.lock().unwrap();
        db.user_by_slug(&slug).cloned()
    };
    let Some(u) = user else {
        return jerr(StatusCode::NOT_FOUND, "That Twinny does not exist.");
    };
    let viewer = current_user(&st, &headers);
    let is_owner = viewer.as_ref().map(|v| v.id == u.id).unwrap_or(false);
    if !u.tw.published && !is_owner {
        return jerr(StatusCode::FORBIDDEN, "This Twinny is private.");
    }
    let t0 = Instant::now();
    let previous: String = input.previous.chars().take(1800).collect();
    let reply = crate::dialogue::reply(&st, &u, &q, &previous).await;
    let answer = &reply.answer;
    let ms = t0.elapsed().as_secs_f64() * 1000.0;
    if !is_owner {
        let mut db = st.db.lock().unwrap();
        if let Some(owner) = db.users.get_mut(&u.id) {
            if reply.missing {
                for gap in crate::dialogue::unanswered(owner, &q, &previous) {
                    crate::twin::queue(owner, &gap, "Public profile");
                }
            }
            let id = owner.next_id;
            owner.next_id += 1;
            owner.conversations.insert(
                0,
                Conversation {
                    id,
                    question: q.chars().take(300).collect(),
                    answer: answer.chars().take(4800).collect(),
                    when: today(),
                },
            );
            owner.conversations.truncate(200);
        }
    }
    Json(json!({"answer": answer,"source":reply.source,"missing":reply.missing, "elapsed_ms": (ms * 1000.0).round() / 1000.0})).into_response()
}

// ---------------------------------------------------------------------------
// POST /jobs/actions/{action}/{id}  (save | pass | apply)
// ---------------------------------------------------------------------------

pub async fn job_action(
    State(st): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((action, id)): Path<(String, u32)>,
    Form(form): Form<BTreeMap<String, String>>,
) -> Response {
    let Some(job) = st.data.job(id).cloned() else {
        return not_found(
            &st,
            &headers,
            "That role is no longer open.",
            "It may have been filled. Here are three fresh roles.",
        );
    };
    if !["save", "pass", "apply"].contains(&action.as_str()) {
        return not_found(
            &st,
            &headers,
            "This page went missing.",
            "The link may be old, or the page moved. Search live roles instead.",
        );
    }
    let job_href = st.data.job_href(&job);
    let back = form
        .get("next")
        .and_then(|n| safe_next(n))
        .unwrap_or_else(|| job_href.clone());

    let Some(user) = current_user(&st, &headers) else {
        return redirect(&signin_href(&back));
    };

    let notice: &'static str = {
        let mut db = st.db.lock().unwrap();
        match action.as_str() {
            "save" => {
                let now_saved = {
                    let u = db.users.get_mut(&user.id).unwrap();
                    let fl = u.job_state.entry(id).or_default();
                    if fl.saved {
                        fl.saved = false;
                    } else {
                        fl.saved = true;
                        fl.passed = false;
                    }
                    fl.saved
                };
                if now_saved {
                    db.ensure_tracker_item(user.id, &job, &st.data, "saved");
                    "saved"
                } else {
                    if let Some(u) = db.users.get_mut(&user.id) {
                        if let Some(pos) = u
                            .tracker
                            .iter()
                            .position(|t| t.job_id == Some(id) && t.stage == "saved")
                        {
                            u.tracker.remove(pos);
                        }
                    }
                    "unsaved"
                }
            }
            "pass" => {
                {
                    let u = db.users.get_mut(&user.id).unwrap();
                    let fl = u.job_state.entry(id).or_default();
                    fl.passed = true;
                    fl.saved = false;
                    if let Some(pos) = u
                        .tracker
                        .iter()
                        .position(|t| t.job_id == Some(id) && t.stage == "saved")
                    {
                        u.tracker.remove(pos);
                    }
                }
                "passed"
            }
            _ => {
                {
                    let u = db.users.get_mut(&user.id).unwrap();
                    let fl = u.job_state.entry(id).or_default();
                    fl.applied = true;
                    fl.saved = false;
                    fl.passed = false;
                }
                db.ensure_tracker_item(user.id, &job, &st.data, "applied");
                "applied"
            }
        }
    };

    redirect(&with_notice(&back, notice))
}

// ---------------------------------------------------------------------------
// POST /api/extract  (read text from an uploaded PDF / DOCX / TXT file)
// ---------------------------------------------------------------------------

pub async fn api_extract(mut multipart: Multipart) -> Response {
    let mut file_bytes: Option<Vec<u8>> = None;
    let mut file_name = String::new();
    while let Ok(Some(field)) = multipart.next_field().await {
        if field.name().unwrap_or("") == "file" {
            file_name = field.file_name().unwrap_or("").to_string();
            match field.bytes().await {
                Ok(b) => file_bytes = Some(b.to_vec()),
                Err(_) => return jerr(StatusCode::BAD_REQUEST, "Could not read the file."),
            }
        }
    }
    let Some(bytes) = file_bytes else {
        return jerr(StatusCode::BAD_REQUEST, "Choose a file to upload.");
    };
    if bytes.is_empty() {
        return jerr(StatusCode::BAD_REQUEST, "That file is empty.");
    }
    if bytes.len() > 8_388_608 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "That file is larger than 8 MB. Try a smaller file.",
        );
    }
    let lower = file_name.to_lowercase();
    let text = if lower.ends_with(".pdf") {
        extract_pdf_text(&bytes)
    } else if lower.ends_with(".docx") {
        extract_docx_text(&bytes)
    } else if lower.ends_with(".txt") || lower.ends_with(".md") || lower.ends_with(".markdown") {
        String::from_utf8_lossy(&bytes).to_string()
    } else {
        return jerr(
            StatusCode::BAD_REQUEST,
            "Only PDF, DOCX, TXT or MD files can be read. For other formats, paste the text.",
        );
    };
    let text = text.trim().to_string();
    if text.chars().count() < 40 {
        return jerr(
            StatusCode::BAD_REQUEST,
            "No readable text was found in that file. Paste the text instead.",
        );
    }
    let text: String = text.chars().take(30000).collect();
    Json(json!({"text": text})).into_response()
}

#[cfg(target_family = "wasm")]
fn extract_pdf_text(_: &[u8]) -> String {
    // PDF.js extracts PDF text on the device before posting to this endpoint.
    String::new()
}

#[cfg(not(target_family = "wasm"))]
fn extract_pdf_text(bytes: &[u8]) -> String {
    use pdf_oxide::PdfDocument;
    let doc = match PdfDocument::from_bytes(bytes.to_vec()) {
        Ok(d) => d,
        Err(_) => return String::new(),
    };
    doc.extract_all_text().unwrap_or_default()
}

fn extract_docx_text(bytes: &[u8]) -> String {
    use std::io::{Cursor, Read};
    use zip::ZipArchive;
    let mut archive = match ZipArchive::new(Cursor::new(bytes)) {
        Ok(a) => a,
        Err(_) => return String::new(),
    };
    let mut xml = String::new();
    if let Ok(mut file) = archive.by_name("word/document.xml") {
        if file.size() > 16_000_000 {
            return String::new();
        }
        if file.read_to_string(&mut xml).is_err() {
            return String::new();
        }
    } else {
        return String::new();
    }
    let mut reader = quick_xml::Reader::from_str(&xml);
    let mut out = String::new();
    let mut in_t = false;
    let mut buf = Vec::new();
    loop {
        match reader.read_event_into(&mut buf) {
            Ok(quick_xml::events::Event::Start(e)) => {
                if e.name().as_ref() == b"w:t" {
                    in_t = true;
                }
            }
            Ok(quick_xml::events::Event::End(e)) => {
                if e.name().as_ref() == b"w:t" {
                    in_t = false;
                }
                if e.name().as_ref() == b"w:p" {
                    out.push('\n');
                }
            }
            Ok(quick_xml::events::Event::Text(t)) => {
                if in_t {
                    if let Ok(s) = t.unescape() {
                        out.push_str(&s);
                    }
                }
            }
            Ok(quick_xml::events::Event::Eof) => break,
            Err(_) => break,
            _ => {}
        }
        buf.clear();
    }
    out
}
