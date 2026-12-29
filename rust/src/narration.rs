//! Original Twinny narration only. The tour clips are lossless cuts of the
//! recording. A deployment may supply a trusted local renderer for
//! this exact catalogue voice. No system default or secondary voice is used.
use axum::{
    body::Bytes,
    http::{header, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde_json::{json, Value};
use std::{env, net::SocketAddr, sync::OnceLock};

const ORIGINAL: &str = "voice_vc_e73ffe29789c_482231ac34ed4f7c";
const SCRIPT: [&str; 5] = [
    "Hi, I’m Twinny, your career companion. Let’s get you ready for your next interview.",
    "Start by choosing a job. I’ll show you which skills match the role, and what to work on next.",
    "In the interview coach, try a practice question. Write your answer, then check the feedback for ways to improve.",
    "Your four-week plan breaks the work into small steps. Tick them off as you go.",
    "Before you share your profile, preview my answers to recruiter questions. You decide which details to include.",
];
const AUDIO: [&[u8]; 5] = [
    include_bytes!("../assets/tour/0.wav"),
    include_bytes!("../assets/tour/1.wav"),
    include_bytes!("../assets/tour/2.wav"),
    include_bytes!("../assets/tour/3.wav"),
    include_bytes!("../assets/tour/4.wav"),
];

fn original_clip(text: &str) -> Option<&'static [u8]> {
    let normal = text.trim().replace('\'', "’");
    SCRIPT.iter().position(|s| *s == normal).map(|n| AUDIO[n])
}

// This is a contract for an operator-provided adapter, not a hosted service.
// The application never forwards user content to a default network provider.
static RENDERER: OnceLock<SocketAddr> = OnceLock::new();
#[cfg(not(target_family = "wasm"))]
fn client(timeout: u64) -> ureq::Agent {
    ureq::Agent::config_builder()
        .proxy(None)
        .max_redirects(0)
        .timeout_global(Some(std::time::Duration::from_secs(timeout)))
        .build()
        .into()
}
#[cfg(not(target_family = "wasm"))]
fn probe(addr: SocketAddr) -> Option<SocketAddr> {
    if !addr.ip().is_loopback() {
        return None;
    }
    let v: Value = client(2)
        .get(format!("http://{addr}/voice"))
        .call()
        .ok()?
        .body_mut()
        .read_json()
        .ok()?;
    (v["voice_id"].as_str() == Some(ORIGINAL)).then_some(addr)
}
#[cfg(not(target_family = "wasm"))]
pub async fn init() {
    let Ok(setting) = env::var("KOLUVU_TOUR_RENDERER") else {
        return;
    };
    let addr = tokio::task::spawn_blocking(move || probe(setting.parse().ok()?))
        .await
        .ok()
        .flatten();
    if let Some(a) = addr {
        let _ = RENDERER.set(a);
    } else {
        eprintln!("Original narrator unavailable. Only recorded lines will play.");
    }
}
pub fn live() -> bool {
    RENDERER.get().is_some()
}

fn approved_wav(voice: &str, audio: &[u8]) -> bool {
    voice == ORIGINAL
        && (46..=8_000_000).contains(&audio.len())
        && audio.len() % 2 == 0
        && &audio[0..4] == b"RIFF"
        && &audio[8..16] == b"WAVEfmt "
        && &audio[16..24] == b"\x10\x00\x00\x00\x01\x00\x01\x00"
        && (8000..=96000).contains(&u32::from_le_bytes(audio[24..28].try_into().unwrap()))
        && &audio[32..40] == b"\x02\x00\x10\x00data"
        && u32::from_le_bytes(audio[40..44].try_into().unwrap()) as usize == audio.len() - 44
}

#[cfg(not(target_family = "wasm"))]
fn render(addr: SocketAddr, text: String) -> Option<Vec<u8>> {
    let mut res = client(45)
        .post(format!("http://{addr}/speak"))
        .send_json(json!({"voice_id":ORIGINAL,"text":text}))
        .ok()?;
    let voice = res.headers().get("x-voice-id")?.to_str().ok()?.to_owned();
    let audio = res
        .body_mut()
        .with_config()
        .limit(8_000_000)
        .read_to_vec()
        .ok()?;
    approved_wav(&voice, &audio).then_some(audio)
}

pub async fn speak(body: Bytes) -> Response {
    let Ok(text) = std::str::from_utf8(&body) else {
        return StatusCode::BAD_REQUEST.into_response();
    };
    if text.trim().is_empty() || body.len() > 2200 {
        return StatusCode::BAD_REQUEST.into_response();
    }
    if let Some(clip) = original_clip(text) {
        return ([(header::CONTENT_TYPE, "audio/wav")], clip).into_response();
    }
    #[cfg(not(target_family = "wasm"))]
    if let Some(&addr) = RENDERER.get() {
        let requested = text.to_owned();
        if let Ok(Some(audio)) = tokio::task::spawn_blocking(move || render(addr, requested)).await
        {
            return ([(header::CONTENT_TYPE, "audio/wav")], audio).into_response();
        }
    }
    (StatusCode::UNPROCESSABLE_ENTITY,Json(json!({"code":"original_voice_unavailable","error":"This line has no original narration. Read the text instead."}))).into_response()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn five_original_clips_are_complete() {
        for (i, text) in SCRIPT.iter().enumerate() {
            let wav = original_clip(text).unwrap();
            assert!(approved_wav(ORIGINAL, wav));
            assert_eq!(wav.len() - 44, [5835, 6990, 7310, 5875, 8130][i] * 96);
        }
    }
    #[test]
    fn unknown_text_cannot_masquerade_as_tour_audio() {
        assert!(original_clip("Hi, I’m Twinny").is_none());
        assert!(original_clip(&format!("{} extra", SCRIPT[1])).is_none());
        assert!(!approved_wav("other", AUDIO[0]));
        assert!(!approved_wav(ORIGINAL, &AUDIO[0][..48]));
    }
}
