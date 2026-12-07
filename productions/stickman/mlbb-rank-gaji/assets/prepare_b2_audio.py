#!/usr/bin/env python3
"""Prepare B2-Colorful Hand-Drawn audio stems, custom B2 Foley, and semantic single-line captions."""
from __future__ import annotations

import json
import math
import os
import random
import shutil
import struct
import subprocess
import wave
from pathlib import Path

SR = 44100
PROD_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = PROD_DIR.parent.parent.parent
AUDIO_DIR = PROD_DIR / "audio"
LIB_AUDIO = AUDIO_DIR / "library" / "audio"

AUDIO_DIR.mkdir(parents=True, exist_ok=True)


def find_ffmpeg() -> tuple[str, dict]:
    env = os.environ.copy()
    on_path = shutil.which("ffmpeg")
    if on_path:
        return on_path, env
    remotion_root = ROOT_DIR / "node_modules" / "@remotion"
    for cand in sorted(remotion_root.glob("compositor-*")):
        ff = cand / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg")
        if ff.exists():
            env["DYLD_LIBRARY_PATH"] = f"{cand}:{env.get('DYLD_LIBRARY_PATH', '')}"
            env["LD_LIBRARY_PATH"] = f"{cand}:{env.get('LD_LIBRARY_PATH', '')}"
            return str(ff), env
    raise RuntimeError("ffmpeg binary not found on PATH or inside node_modules/@remotion/compositor-*")


def convert_to_wav(ffmpeg: str, env: dict, src: Path, dst: Path, max_dur: float | None = None) -> None:
    cmd = [ffmpeg, "-y", "-v", "error", "-i", str(src)]
    if max_dur is not None:
        cmd.extend(["-t", f"{max_dur:.3f}"])
    cmd.extend(["-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(dst)])
    subprocess.run(cmd, env=env, check=True)


def write_wav(path: Path, samples: list[float]) -> None:
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            c = max(-0.95, min(0.95, s))
            buf += struct.pack("<h", int(c * 32767))
        wf.writeframes(bytes(buf))


def build_stamp_thud() -> None:
    """Crisp wooden-rubber ink stamp slap for B2 DITOLAK comic beat."""
    dur = 0.42
    n = int(SR * dur)
    rng = random.Random(2026)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / SR
        thud = math.sin(2 * math.pi * (145.0 * math.exp(-t * 18.0) + 52.0) * t) * math.exp(-t * 16.0)
        white = rng.uniform(-1.0, 1.0)
        lp += 0.38 * (white - lp)
        paper_snap = lp * math.exp(-t * 40.0) * 0.85
        out.append(0.75 * (thud * 0.68 + paper_snap * 0.62))
    write_wav(AUDIO_DIR / "sfx_stamp_thud.wav", out)


def build_alarm_ring() -> None:
    """Gentle vintage B2 twin-bell alarm ring for Reset Season morning beat."""
    dur = 1.15
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        # Two short comical clapper bursts: 0.0..0.44s and 0.56..1.05s
        b1 = (1.0 if t < 0.42 else math.exp(-(t - 0.42) * 18.0)) if t < 0.52 else 0.0
        b2 = (min(1.0, (t - 0.54) / 0.02) * math.exp(-max(0.0, t - 0.85) * 10.0)) if t >= 0.54 else 0.0
        clapper = 0.55 + 0.45 * math.sin(2 * math.pi * 24.0 * t)
        bell = (
            0.46 * math.sin(2 * math.pi * 1567.98 * t)
            + 0.34 * math.sin(2 * math.pi * 2093.0 * t)
            + 0.22 * math.sin(2 * math.pi * 2637.0 * t)
        )
        out.append(0.36 * bell * clapper * (b1 + b2))
    write_wav(AUDIO_DIR / "sfx_alarm_ring.wav", out)


def build_warm_room_tone(dur: float = 107.0) -> None:
    """Ultra-subtle warm paper-room air tone so silent gaps never feel dead-digital."""
    n = int(SR * dur)
    rng = random.Random(77)
    lp1 = 0.0
    lp2 = 0.0
    out = []
    for i in range(n):
        t = i / SR
        white = rng.uniform(-1.0, 1.0)
        lp1 += 0.02 * (white - lp1)
        lp2 += 0.01 * (lp1 - lp2)
        env = min(1.0, t / 0.8) * min(1.0, max(0.0, (dur - t) / 1.2))
        out.append(0.045 * lp2 * env)
    write_wav(AUDIO_DIR / "ambience_room_warm.wav", out)


def build_semantic_cues() -> list[dict]:
    """Curate human-reviewed single-line B2 semantic phrases aligned 1:1 to words_new.json."""
    words_path = AUDIO_DIR / "words_new.json"
    words = json.loads(words_path.read_text(encoding="utf-8"))

    # Exact semantic phrase word-counts summing cleanly to all 282 spoken words
    # (preserving noun phrases, prepositions, names, and comedic pauses).
    phrase_texts = [
        # Line 0 (21w)
        "Andaikan misalnya",
        "jabatan dan lowongan kerja",
        "itu ditentukan",
        "dari rank Mobile Legends kamu,",
        "makin tinggi poin ranknya,",
        "makin tebal juga gajinya.",
        # Line 1 (23w)
        "Bayangin pagi-pagi",
        "kamu buka situs",
        "lowongan kerja,",
        "tapi syarat pengalaman",
        "diganti jadi syarat tier.",
        "Warrior sampai Elite",
        "cuma lolos jadi",
        "anak magang fotokopi.",
        # Line 2 (29w)
        "Master mentok",
        "di staf admin,",
        "Grandmaster udah bisa",
        "pegang supervisor,",
        "Epic sampai Legend",
        "dipanggil manajer muda,",
        "sedangkan Mythical,",
        "Mythical Honor,",
        "sampai Mythical Glory",
        "langsung duduk di kursi",
        "kepala divisi.",
        # Line 3 (25w)
        "Pas interview kerja",
        "di kantor,",
        "HRD nggak nanya",
        "kelebihan dan kekurangan",
        "kamu lagi.",
        "Mereka langsung minta",
        "cek profil akun,",
        "win rate hero,",
        "sampai jumlah MVP.",
        # Line 4 (28w)
        "Masalahnya,",
        "gimana kalau semalam",
        "sebelum interview",
        "kamu kena lose streak",
        "delapan kali",
        "gara-gara dapet tim",
        "dark system?",
        "Begitu riwayat merahnya",
        "kelihatan,",
        "lamaran kamu langsung",
        "dicap ditolak",
        "tanpa kompromi.",
        # Line 5 (39w)
        "Sementara di lantai",
        "paling atas,",
        "ruang rapat direksi",
        "bukan diisi lulusan",
        "kampus ternama,",
        "melainkan para sepuh",
        "rank tertinggi",
        "Mythical Immortal",
        "dengan poin minimal seratus",
        "yang gajinya puluhan juta.",
        "Bahkan orang terkaya",
        "di dunia",
        "punya lebih dari",
        "lima ribu poin.",
        # Line 6 (31w)
        "Otomatis budaya nongkrong",
        "di kantor juga",
        "berubah total.",
        "Jam makan siang",
        "bukan bahas proyek,",
        "tapi mabar satu tim",
        "biar bintang nggak turun.",
        "Bahkan jasa joki rank",
        "bisa setara pabrik",
        "ijazah palsu.",
        # Line 7 (35w)
        "Tapi ada satu mimpi buruk",
        "yang bikin semua pekerja",
        "panik tiap tiga bulan sekali:",
        "reset season.",
        "Baru kemarin kamu",
        "nikmatin gaji manajer,",
        "eh besok paginya",
        "bangun tidur",
        "pangkat semua orang",
        "langsung turun",
        "balik ke Epic.",
        # Line 8 (31w)
        "Kalau beneran kayak gitu,",
        "kantor bakal penuh",
        "orang jago main Fanny",
        "tapi bingung bikin",
        "laporan keuangan.",
        "Dan anak magang paling rajin",
        "tetap kalah gaji",
        "sama yang jago push rank",
        "sambil rebahan.",
        # Line 9 (37w)
        "Untungnya di dunia nyata",
        "kerja keras nggak diukur",
        "dari jumlah bintang",
        "di layar hape.",
        "Tapi jujur aja,",
        "kalau aturan ini berlaku",
        "hari ini,",
        "dengan rank terakhir kamu",
        "sekarang,",
        "kira-kira kamu dapat",
        "jabatan apa?",
        "Tulis di kolom komentar.",
    ]

    expected_tokens = [tok for p in phrase_texts for tok in p.split()]
    actual_tokens = [w["w"] for w in words]
    if expected_tokens != actual_tokens:
        raise ValueError(
            f"Semantic phrase tokens ({len(expected_tokens)}) mismatch words_new.json ({len(actual_tokens)}):\n"
            f"expected={expected_tokens[:10]} actual={actual_tokens[:10]}"
        )

    cues = []
    cursor = 0
    for idx, phrase in enumerate(phrase_texts):
        n_tok = len(phrase.split())
        chunk = words[cursor : cursor + n_tok]
        cursor += n_tok
        start = round(chunk[0]["s"], 3)
        raw_end = chunk[-1]["e"]
        next_s = words[cursor]["s"] if cursor < len(words) else None
        if next_s is not None:
            end = round(max(raw_end, min(raw_end + 0.14, next_s - 0.015)), 3)
        else:
            end = round(raw_end + 0.35, 3)
        cues.append({
            "id": f"cue-{idx + 1:03d}",
            "startSec": start,
            "endSec": end,
            "line": chunk[0].get("line", 0),
            "text": phrase,
        })

    out_path = AUDIO_DIR / "subtitles.json"
    out_path.write_text(json.dumps(cues, ensure_ascii=False, indent=2), encoding="utf-8")
    return cues


def main() -> None:
    ffmpeg, env = find_ffmpeg()
    conversions = [
        (LIB_AUDIO / "music" / "bgm-easy-lemon.mp3", AUDIO_DIR / "bgm_easy_lemon.wav", 114.5),
        (LIB_AUDIO / "kenney-interface" / "click_001.ogg", AUDIO_DIR / "sfx_click_1.wav", None),
        (LIB_AUDIO / "kenney-interface" / "click_002.ogg", AUDIO_DIR / "sfx_click_2.wav", None),
        (LIB_AUDIO / "kenney-interface" / "click_003.ogg", AUDIO_DIR / "sfx_click_3.wav", None),
        (LIB_AUDIO / "kenney-interface" / "confirmation_001.ogg", AUDIO_DIR / "sfx_confirm_1.wav", None),
        (LIB_AUDIO / "kenney-interface" / "confirmation_002.ogg", AUDIO_DIR / "sfx_confirm_2.wav", None),
        (LIB_AUDIO / "kenney-interface" / "confirmation_003.ogg", AUDIO_DIR / "sfx_confirm_3.wav", None),
        (LIB_AUDIO / "kenney-interface" / "error_004.ogg", AUDIO_DIR / "sfx_error.wav", None),
        (LIB_AUDIO / "artisticdude-swishes" / "swish-1.wav", AUDIO_DIR / "sfx_swish_1.wav", None),
        (LIB_AUDIO / "artisticdude-swishes" / "swish-2.wav", AUDIO_DIR / "sfx_swish_2.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Paper & Stationery" / "Stationery_01.wav", AUDIO_DIR / "sfx_paper_1.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Paper & Stationery" / "Stationery_02.wav", AUDIO_DIR / "sfx_paper_2.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Paper & Stationery" / "Stationery_03.wav", AUDIO_DIR / "sfx_paper_3.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Paper & Stationery" / "Stationery_04.wav", AUDIO_DIR / "sfx_paper_4.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Money" / "Money_01.wav", AUDIO_DIR / "sfx_money_1.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Money" / "Money_02.wav", AUDIO_DIR / "sfx_money_2.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Phone" / "Phone1.wav", AUDIO_DIR / "sfx_phone.wav", None),
        (LIB_AUDIO / "record-scratch" / "160909__raccoonanimator__scratch-speed.wav", AUDIO_DIR / "sfx_record_scratch.wav", None),
        (LIB_AUDIO / "joedeshon-slide-whistle" / "79671__joedeshon__slide-whistle-down-01.wav", AUDIO_DIR / "sfx_slide_down.wav", None),
    ]
    for src, dst, af in conversions:
        if not src.exists():
            raise FileNotFoundError(f"Missing exported library asset: {src}")
        convert_to_wav(ffmpeg, env, src, dst, af)

    build_stamp_thud()
    build_alarm_ring()
    build_warm_room_tone(114.5)
    cues = build_semantic_cues()
    print(f"Prepared {len(conversions) + 3} B2 audio WAVs and {len(cues)} semantic cues in {AUDIO_DIR}")


if __name__ == "__main__":
    main()
