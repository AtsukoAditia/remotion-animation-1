#!/usr/bin/env python3
"""
ElevenLabs Text-to-Speech (Indonesian) with Expressive Delivery Presets,
Word-Level Timestamps, and SHA-256 Smart Credit Cache.

Digunakan oleh scripts/build_assets.py (--tts elevenlabs atau per-dialogue).
Menggunakan stdlib Python (urllib, json, base64, hashlib) tanpa dependensi eksternal.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import shutil
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Optional

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CACHE_DIR = ROOT / "public" / "generated" / "audio" / "_elevenlabs_cache"
LEGACY_CACHE_DIR = ROOT / "public" / "generated" / "audio" / ".elevenlabs_cache"

ELEVENLABS_API_BASE = "https://api.elevenlabs.io/v1"
DEFAULT_MODEL_ID = "eleven_multilingual_v2"
DEFAULT_OUTPUT_FORMAT = "mp3_44100_128"
DEFAULT_VOICE_NAME = "Misskiners"

DEFAULT_VOICE_SETTINGS: dict[str, Any] = {
    "stability": 0.45,
    "similarity_boost": 0.80,
    "style": 0.40,
    "speed": 1.0,
    "use_speaker_boost": True,
}

DELIVERY_PRESETS: dict[str, dict[str, Any]] = {
    "nervous_hook": {
        "stability": 0.42,
        "similarity_boost": 0.78,
        "style": 0.45,
        "speed": 1.06,
    },
    "excited_gamer": {
        "stability": 0.38,
        "similarity_boost": 0.80,
        "style": 0.62,
        "speed": 1.08,
    },
    "intimate_warm": {
        "stability": 0.58,
        "similarity_boost": 0.82,
        "style": 0.35,
        "speed": 0.98,
    },
    "confident_smirk": {
        "stability": 0.48,
        "similarity_boost": 0.80,
        "style": 0.55,
        "speed": 1.04,
    },
    "exhausted_sigh": {
        "stability": 0.65,
        "similarity_boost": 0.75,
        "style": 0.30,
        "speed": 0.94,
    },
    "panic_rush": {
        "stability": 0.30,
        "similarity_boost": 0.78,
        "style": 0.70,
        "speed": 1.12,
    },
    "calm_reflective": {
        "stability": 0.72,
        "similarity_boost": 0.82,
        "style": 0.25,
        "speed": 0.96,
    },
}

MOOD_TO_DELIVERY: dict[str, str] = {
    "shock": "nervous_hook",
    "happy": "excited_gamer",
    "smirk": "confident_smirk",
    "worried": "exhausted_sigh",
    "panic": "panic_rush",
    "neutral": "calm_reflective",
}

_CACHED_VOICE_ID: Optional[str] = None
_ELEVENLABS_LOCK = threading.Lock()


def load_dotenv(env_path: Optional[Path] = None) -> None:
    """Load key=value pairs from .env into os.environ if not already set."""
    path = env_path or (ROOT / ".env")
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def get_api_key() -> str:
    """Return ELEVENLABS_API_KEY from environment/.env or raise RuntimeError."""
    load_dotenv()
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "ELEVENLABS_API_KEY belum diisi. Salin .env.example menjadi .env "
            "lalu isi ELEVENLABS_API_KEY=<api_key_anda>."
        )
    return api_key


def resolve_model_id(model_id: Optional[str] = None) -> str:
    """Resolve ElevenLabs model_id from argument, .env ELEVENLABS_MODEL_ID, or default."""
    if model_id and model_id.strip():
        return model_id.strip()
    load_dotenv()
    env_model = os.environ.get("ELEVENLABS_MODEL_ID", "").strip()
    return env_model or DEFAULT_MODEL_ID


def resolve_voice_settings(
    delivery: Optional[str] = None,
    mood: Optional[str] = None,
    custom_settings: Optional[dict[str, Any]] = None,
    model_id: Optional[str] = None,
) -> tuple[dict[str, Any], Optional[str]]:
    """Map delivery/mood to ElevenLabs voice_settings preset + optional overrides."""
    resolved_delivery = delivery
    if not resolved_delivery and mood:
        resolved_delivery = MOOD_TO_DELIVERY.get(mood)

    preset = DELIVERY_PRESETS.get(resolved_delivery or "", {})
    settings = {**DEFAULT_VOICE_SETTINGS, **preset, **(custom_settings or {})}

    # eleven_v3 expects discrete stability (0.0, 0.5, 1.0)
    if (model_id or "") == "eleven_v3" and "stability" in settings:
        raw_stab = float(settings["stability"])
        settings["stability"] = min((0.0, 0.5, 1.0), key=lambda v: abs(v - raw_stab))

    return settings, resolved_delivery


def find_voice_id_by_name(
    voice_name: str = DEFAULT_VOICE_NAME,
    api_key: Optional[str] = None,
) -> str:
    """Cari voice_id dari GET /v1/voices berdasarkan nama (case-insensitive)."""
    key = api_key or get_api_key()
    req = urllib.request.Request(
        f"{ELEVENLABS_API_BASE}/voices",
        headers={
            "xi-api-key": key,
            "Accept": "application/json",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"ElevenLabs /v1/voices error {exc.code}: {body}") from exc

    target = voice_name.lower()
    voices = data.get("voices", [])
    for v in voices:
        name = (v.get("name") or "").lower()
        if target in name:
            return v["voice_id"]

    available = ", ".join(v.get("name", "?") for v in voices[:10])
    raise RuntimeError(
        f"Voice '{voice_name}' tidak ditemukan di akun ElevenLabs Anda. "
        f"Voice tersedia (sebagian): {available}"
    )


def resolve_voice_id(voice_id: Optional[str] = None) -> str:
    """Gunakan voice_id argumen, ELEVENLABS_VOICE_ID di .env, atau cari 'Misskiners'."""
    global _CACHED_VOICE_ID
    if voice_id and voice_id.strip():
        return voice_id.strip()

    load_dotenv()
    env_vid = os.environ.get("ELEVENLABS_VOICE_ID", "").strip()
    if env_vid:
        return env_vid

    if _CACHED_VOICE_ID:
        return _CACHED_VOICE_ID

    _CACHED_VOICE_ID = find_voice_id_by_name(DEFAULT_VOICE_NAME)
    return _CACHED_VOICE_ID


def alignment_to_words(alignment: dict[str, Any]) -> list[dict[str, Any]]:
    """Konversi character-level alignment ElevenLabs menjadi word-level timestamps.

    Format output kompatibel dengan Remotion subtitle JSON di build_assets.py:
    [{"text": str, "startSec": float, "endSec": float}, ...]
    """
    chars = alignment.get("characters") or []
    starts = alignment.get("character_start_times_seconds") or []
    ends = alignment.get("character_end_times_seconds") or []

    words: list[dict[str, Any]] = []
    cur_chars: list[str] = []
    cur_start: Optional[float] = None
    cur_end: Optional[float] = None

    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if cur_chars:
                token = "".join(cur_chars)
                if not (token.startswith("[") and token.endswith("]")):
                    words.append({
                        "text": token,
                        "startSec": round(float(cur_start or 0.0), 3),
                        "endSec": round(float(cur_end or 0.0), 3),
                    })
                cur_chars = []
                cur_start = None
                cur_end = None
        else:
            if cur_start is None:
                cur_start = float(st)
            cur_end = float(en)
            cur_chars.append(ch)

    if cur_chars:
        token = "".join(cur_chars)
        if not (token.startswith("[") and token.endswith("]")):
            words.append({
                "text": token,
                "startSec": round(float(cur_start or 0.0), 3),
                "endSec": round(float(cur_end or 0.0), 3),
            })

    return words


def compute_cache_hash(
    text: str,
    voice_id: str,
    model_id: str,
    voice_settings: dict[str, Any],
) -> str:
    """Hitung SHA-256 hash dari teks + voice_id + model + voice_settings."""
    payload = json.dumps(
        {
            "text": text,
            "voice_id": voice_id,
            "model_id": model_id,
            "voice_settings": voice_settings,
            "output_format": DEFAULT_OUTPUT_FORMAT,
        },
        sort_keys=True,
        ensure_ascii=False,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def synthesize_elevenlabs(
    text: str,
    out_file: Path,
    voice_id: Optional[str] = None,
    voice_settings: Optional[dict[str, Any]] = None,
    model_id: Optional[str] = None,
    cache_dir: Path = DEFAULT_CACHE_DIR,
    delivery: Optional[str] = None,
    mood: Optional[str] = None,
) -> tuple[float, list[dict[str, Any]], bool]:
    """Generate MP3 + word-level timestamps via ElevenLabs with SHA-256 hash cache.

    Returns:
        (duration_sec, words, cache_hit)
    """
    api_key = get_api_key()
    with _ELEVENLABS_LOCK:
        vid = resolve_voice_id(voice_id)
        mid = resolve_model_id(model_id)
        settings, resolved_delivery = resolve_voice_settings(
            delivery=delivery,
            mood=mood,
            custom_settings=voice_settings,
            model_id=mid,
        )

        tts_text = text
        if mid == "eleven_v3" and resolved_delivery == "exhausted_sigh" and not text.lstrip().startswith("["):
            tts_text = f"[sighs] {text}"

        cache_hash = compute_cache_hash(tts_text, vid, mid, settings)
        cache_dir.mkdir(parents=True, exist_ok=True)
        cached_mp3 = cache_dir / f"{cache_hash}.mp3"
        cached_json = cache_dir / f"{cache_hash}.json"

        # Also check legacy cache dir if primary miss
        if not (cached_mp3.exists() and cached_json.exists()):
            legacy_mp3 = LEGACY_CACHE_DIR / f"{cache_hash}.mp3"
            legacy_json = LEGACY_CACHE_DIR / f"{cache_hash}.json"
            if legacy_mp3.exists() and legacy_json.exists():
                shutil.copy2(legacy_mp3, cached_mp3)
                shutil.copy2(legacy_json, cached_json)

        out_file.parent.mkdir(parents=True, exist_ok=True)
        sidecar_json = out_file.with_suffix(".words.json")

        if cached_mp3.exists() and cached_json.exists():
            meta = json.loads(cached_json.read_text(encoding="utf-8"))
            shutil.copy2(cached_mp3, out_file)
            sidecar_json.write_text(
                json.dumps(meta, indent=2, ensure_ascii=False),
                encoding="utf-8",
            )
            return float(meta["durationSec"]), meta["words"], True

        url = (
            f"{ELEVENLABS_API_BASE}/text-to-speech/{vid}/with-timestamps"
            f"?output_format={DEFAULT_OUTPUT_FORMAT}"
        )
        body = json.dumps({
            "text": tts_text,
            "model_id": mid,
            "voice_settings": settings,
        }).encode("utf-8")

        result = None
        last_exc: Optional[Exception] = None
        for attempt in range(3):
            req = urllib.request.Request(
                url,
                data=body,
                headers={
                    "xi-api-key": api_key,
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    result = json.loads(resp.read().decode("utf-8"))
                break
            except urllib.error.HTTPError as exc:
                err_body = exc.read().decode("utf-8", errors="replace")
                last_exc = RuntimeError(f"ElevenLabs TTS error {exc.code}: {err_body}")
                if exc.code >= 500 and attempt < 2:
                    time.sleep(1.2 * (attempt + 1))
                    continue
                raise last_exc from exc
            except urllib.error.URLError as exc:
                last_exc = RuntimeError(f"ElevenLabs connection error: {exc}")
                if attempt < 2:
                    time.sleep(1.2 * (attempt + 1))
                    continue
                raise last_exc from exc

        if result is None:
            raise last_exc or RuntimeError("ElevenLabs TTS gagal tanpa respons.")

    audio_b64 = result.get("audio_base64")
    if not audio_b64:
        raise RuntimeError("Respons ElevenLabs tidak mengandung audio_base64.")

    audio_bytes = base64.b64decode(audio_b64)
    alignment = result.get("alignment") or result.get("normalized_alignment") or {}
    words = alignment_to_words(alignment)

    duration_sec = round(words[-1]["endSec"], 3) if words else 0.0
    meta = {
        "hash": cache_hash,
        "voice_id": vid,
        "model_id": mid,
        "delivery": resolved_delivery,
        "voice_settings": settings,
        "durationSec": duration_sec,
        "words": words,
    }

    cached_mp3.write_bytes(audio_bytes)
    cached_json.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

    out_file.write_bytes(audio_bytes)
    sidecar_json.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

    return duration_sec, words, False


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate Indonesian TTS via ElevenLabs with word-level timestamps."
    )
    parser.add_argument("--text", required=True, help="Teks yang akan disintesis")
    parser.add_argument(
        "--out",
        default="public/generated/audio/_dry_run/test_elevenlabs.mp3",
        help="Path output file .mp3",
    )
    parser.add_argument("--voice-id", default=None, help="Override ElevenLabs voice_id")
    parser.add_argument("--delivery", default=None, help="Preset delivery emosional")
    args = parser.parse_args()

    out_path = Path(args.out)
    if not out_path.is_absolute():
        out_path = ROOT / out_path

    dur, words, hit = synthesize_elevenlabs(
        text=args.text,
        out_file=out_path,
        voice_id=args.voice_id,
        delivery=args.delivery,
    )
    status = "CACHE HIT" if hit else "API CALL"
    print(f"[ElevenLabs {status}] {out_path} -> {dur:.3f}s ({len(words)} kata)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
