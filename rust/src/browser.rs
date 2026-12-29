//! Single-threaded WASI adapter. The service worker owns the browser storage,
//! runs requests in order and only commits the snapshot after successful writes.
use crate::{
    services,
    state::{self, AppState},
    store::Db,
};
use axum::{
    body::{to_bytes, Body, Bytes},
    http::{Request, StatusCode},
    response::{IntoResponse, Response},
    Router,
};
use serde::Deserialize;
use serde_json::{json, Value};
use std::{
    cell::RefCell,
    future::Future,
    sync::Arc,
    task::{Context, Poll, Waker},
};
use tower::ServiceExt;

struct Site {
    state: Arc<AppState>,
    app: Router,
    token: String,
}
thread_local! {
    static SITE: RefCell<Option<Site>> = const {RefCell::new(None)};
    static LISTINGS: RefCell<Vec<Value>> = const {RefCell::new(Vec::new())};
    static PAGES: RefCell<Vec<(String,String)>> = const {RefCell::new(Vec::new())};
    static INPUT: RefCell<Vec<u8>> = const {RefCell::new(Vec::new())};
    static OUTPUT: RefCell<Vec<u8>> = const {RefCell::new(Vec::new())};
    static BODY: RefCell<Vec<u8>> = const {RefCell::new(Vec::new())};
}

pub async fn spawn_blocking<T>(work: impl FnOnce() -> T) -> Result<T, ()> {
    Ok(work())
}
pub async fn listings() -> Vec<Value> {
    LISTINGS.with_borrow(Clone::clone)
}
pub async fn listen() -> Response {
    StatusCode::SERVICE_UNAVAILABLE.into_response()
}

pub fn portfolio(raw: String, crawl: bool) -> Option<(String, Vec<String>)> {
    let root = url::Url::parse(&raw).ok()?;
    let mut urls = vec![];
    let mut chunks = vec![];
    let pages = PAGES.take();
    for (link, body) in pages.into_iter().take(if crawl { 4 } else { 1 }) {
        let u = url::Url::parse(&link).ok()?;
        if u.scheme() != "https" || u.origin() != root.origin() {
            continue;
        }
        let text = crate::identity::short(
            &crate::knowledge::plain(&body),
            if !crawl {
                30000
            } else if urls.is_empty() {
                9000
            } else {
                5000
            },
        );
        if text.len() >= 8 {
            chunks.push(text);
            urls.push(link)
        }
    }
    (!urls.is_empty()).then(|| (chunks.join("\n"), urls))
}

// No socket, thread or timer is polled here. Incoming bodies are already buffered.
fn finish<F: Future>(f: F) -> F::Output {
    let mut f = std::pin::pin!(f);
    let mut cx = Context::from_waker(Waker::noop());
    for _ in 0..64 {
        if let Poll::Ready(v) = f.as_mut().poll(&mut cx) {
            return v;
        }
    }
    panic!("Unexpected pending browser request")
}

#[derive(Deserialize)]
struct Head {
    method: String,
    path: String,
    content_type: String,
}

fn dispatch(site: &mut Site, head: Head) -> Value {
    let req = Request::builder()
        .method(head.method.as_str())
        .uri(head.path)
        .header("content-type", head.content_type)
        .header("cookie", format!("kv_session={}", site.token))
        .body(Body::from(BODY.take()))
        .unwrap();
    let res = finish(site.app.clone().oneshot(req)).unwrap();
    let (parts, body) = res.into_parts();
    let header = |k: &str| {
        parts
            .headers
            .get(k)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
    };
    if let Some(value) = header("set-cookie").strip_prefix("kv_session=") {
        site.token = value.split(';').next().unwrap_or("").to_owned()
    }
    BODY.set(finish(to_bytes(body, 32_000_000)).unwrap().to_vec());
    json!({"status":parts.status.as_u16(),"type":header("content-type"),"location":header("location"),"disposition":header("content-disposition")})
}

// The JS bridge writes directly into INPUT and copies results before the next call.
#[no_mangle]
pub extern "C" fn reserve(n: usize) -> *mut u8 {
    INPUT.with_borrow_mut(|v| {
        v.resize(n, 0);
        v.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    OUTPUT.with_borrow(|v| v.as_ptr())
}
#[no_mangle]
pub extern "C" fn invoke(op: u32) -> usize {
    let raw = INPUT.take();
    let bytes = match op {
        0 => {
            let state = state::new_state();
            let mut token = String::new();
            if !raw.is_empty() {
                let (db, key): (Db, String) =
                    serde_json::from_slice(&raw).expect("invalid browser workspace");
                *state.db.lock().unwrap() = db;
                token = key;
            }
            let app = crate::routes().with_state(state.clone());
            SITE.set(Some(Site { state, app, token }));
            serde_json::to_vec(&services::boards()).unwrap()
        }
        1 => {
            BODY.set(raw);
            vec![]
        }
        2 => SITE.with_borrow_mut(|s| {
            let head = serde_json::from_slice(&raw).unwrap();
            serde_json::to_vec(&dispatch(s.as_mut().unwrap(), head)).unwrap()
        }),
        3 => BODY.take(),
        4 => SITE.with_borrow(|s| {
            let site = s.as_ref().unwrap();
            let mut db = site.state.db.lock().unwrap();
            crate::scout::reconcile(&mut db);
            serde_json::to_vec(&(&*db, &site.token)).unwrap()
        }),
        5 => {
            let (key, name, data): (String, String, Value) = serde_json::from_slice(&raw).unwrap();
            serde_json::to_vec(&services::decode(&key, &name, data)).unwrap()
        }
        6 => {
            LISTINGS.set(serde_json::from_slice(&raw).unwrap());
            vec![]
        }
        7 => {
            let pages: Vec<(String, String)> = serde_json::from_slice(&raw).unwrap();
            let links = pages
                .first()
                .and_then(|(url, content)| {
                    Some(crate::knowledge::links(
                        &url::Url::parse(url).ok()?,
                        content,
                    ))
                })
                .unwrap_or_default();
            PAGES.set(pages);
            serde_json::to_vec(&links).unwrap()
        }
        8 => SITE.with_borrow(|s| {
            let site = s.as_ref().unwrap();
            let db = site.state.db.lock().unwrap();
            let Some(u) = db
                .sessions
                .get(&site.token)
                .filter(|(_, expires)| *expires > crate::store::now())
                .and_then(|(id, _)| db.users.get(id))
            else {
                return vec![];
            };
            let p = &u.twin.prefs;
            let now = crate::store::now();
            serde_json::to_vec(&json!({
                "jobs":(p.alerts || p.assist) && p.status != "paused",
                "url":if p.refresh_site {&p.monitor_url} else {""},
                "refresh":p.refresh_site && now-u.extra.last_site>=86400,
                "scan":(p.alerts || p.assist) && p.status!="paused" && now-u.extra.last_scan>=900,
            }))
            .unwrap()
        }),
        _ => unreachable!(),
    };
    let len = bytes.len();
    OUTPUT.set(bytes);
    len
}
