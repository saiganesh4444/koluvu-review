//! A single Axum writer commits an atomic workspace snapshot in SQLite.
//! Ephemeral session tokens never enter the snapshot.
use crate::{state::AppState, store::Db};
use axum::{
    extract::{Request, State},
    http::{Method, StatusCode},
    middleware::Next,
    response::{IntoResponse, Response},
};
use rusqlite::{Connection, OptionalExtension};
use std::sync::{Arc, Mutex};

pub struct Storage(Mutex<Connection>);
impl Storage {
    pub fn open() -> (Self, Db) {
        let demo = std::env::var("KOLUVU_DEMO").as_deref() == Ok("1");
        let path = std::env::var("KOLUVU_DATABASE").unwrap_or_else(|_| {
            if demo {
                "koluvu-demo.sqlite3".into()
            } else {
                "koluvu.sqlite3".into()
            }
        });
        let conn = Connection::open(path).expect("open workspace database");
        conn.execute_batch("PRAGMA secure_delete=ON; PRAGMA locking_mode=EXCLUSIVE; CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), snapshot BLOB NOT NULL); BEGIN EXCLUSIVE; COMMIT;").expect("lock workspace database, run only one server per file");
        let bytes: Option<Vec<u8>> = conn
            .query_row("SELECT snapshot FROM workspace WHERE id=1", [], |r| {
                r.get(0)
            })
            .optional()
            .expect("read workspace");
        let mut db: Db = bytes
            .map(|b| serde_json::from_slice(&b).expect("invalid workspace data"))
            .unwrap_or_else(Db::seed);
        if db
            .demo
            .unwrap_or_else(|| db.emails.contains_key("demo@koluvu.ai"))
            != demo
        {
            panic!("Keep demo data in its own database")
        }
        db.demo = Some(demo);
        if demo && !db.demo_employer_seeded {
            if db.user_by_email("scout@example.test").is_none() {
                db.create_user("Scout Demo", "scout@example.test", "koluvu-demo");
            }
            db.demo_employer_seeded = true;
        }
        crate::scout::reconcile(&mut db);
        let store = Self(Mutex::new(conn));
        store.save(&db).expect("initialize workspace");
        (store, db)
    }
    pub(crate) fn save(&self, db: &Db) -> Result<(), Box<dyn std::error::Error>> {
        let bytes = serde_json::to_vec(db)?;
        self.0.lock().unwrap().execute("INSERT INTO workspace(id,snapshot) VALUES(1,?1) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot",[bytes])?;
        Ok(())
    }
}
pub async fn persist(State(st): State<Arc<AppState>>, req: Request, next: Next) -> Response {
    let mutating = !matches!(*req.method(), Method::GET | Method::HEAD | Method::OPTIONS);
    if mutating {
        let headers = req.headers();
        let header = |name: &str| headers.get(name).and_then(|v| v.to_str().ok());
        let origin = std::env::var("KOLUVU_PUBLIC_ORIGIN")
            .unwrap_or_else(|_| format!("http://{}", header("host").unwrap_or("")));
        if header("sec-fetch-site") == Some("cross-site")
            || header("origin").is_some_and(|s| s != origin)
        {
            return (StatusCode::FORBIDDEN, "Please submit from this site.").into_response();
        }
    }
    let writing = mutating
        && !matches!(
            req.uri().path(),
            "/api/twinny/inspect"
                | "/api/match-resume"
                | "/api/ats"
                | "/api/extract"
                | "/api/coach"
                | "/api/speak"
                | "/api/listen"
        );
    let _permit = if writing {
        Some(st.writers.lock().await)
    } else {
        None
    };
    let before = if writing {
        Some(st.db.lock().unwrap().clone())
    } else {
        None
    };
    let mut res = next.run(req).await;
    if let Some(old) = before {
        let mut db = st.db.lock().unwrap();
        crate::scout::reconcile(&mut db);
        if res.status().is_server_error() || st.storage.save(&db).is_err() {
            *db = old;
            return (
                StatusCode::SERVICE_UNAVAILABLE,
                "Unable to save. Please try again.",
            )
                .into_response();
        }
    }
    res.headers_mut()
        .insert("cache-control", "private, no-store".parse().unwrap());
    res
}
