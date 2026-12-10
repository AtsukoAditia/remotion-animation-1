#!/usr/bin/env python3
"""Prepare B2 music & SFX WAVs for oneshot_mlbb_role_dunia without touching elevenlabs_vo.mp3."""
from __future__ import annotations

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
    raise RuntimeError("ffmpeg binary not found")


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


def build_shield_chime() -> None:
    dur = 0.55
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        env = min(1.0, t / 0.015) * math.exp(-t * 7.0)
        tone = 0.5 * math.sin(2 * math.pi * 659.25 * t) + 0.35 * math.sin(2 * math.pi * 987.77 * t)
        out.append(0.45 * tone * env)
    write_wav(AUDIO_DIR / "sfx_shield_chime.wav", out)


def build_clock_tick() -> None:
    dur = 1.4
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        beat_t = t % 0.35
        env = math.exp(-beat_t * 48.0)
        f = 1200.0 if int(t / 0.35) % 2 == 0 else 950.0
        out.append(0.42 * math.sin(2 * math.pi * f * beat_t) * env)
    write_wav(AUDIO_DIR / "sfx_clock_tick.wav", out)


def build_impact_stamp() -> None:
    dur = 0.42
    rng = random.Random(303)
    lp = 0.0
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        thud = math.sin(2 * math.pi * (150 * math.exp(-t * 16) + 55) * t) * math.exp(-t * 14)
        lp += 0.35 * (rng.uniform(-1, 1) - lp)
        spark = 0.25 * math.sin(2 * math.pi * 880 * t) * math.exp(-t * 10)
        out.append(0.68 * (thud * 0.65 + lp * math.exp(-t * 36) * 0.6 + spark))
    write_wav(AUDIO_DIR / "sfx_impact_stamp.wav", out)


def build_heavy_block() -> None:
    dur = 0.45
    rng = random.Random(505)
    lp = 0.0
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        thud = math.sin(2 * math.pi * (95 * math.exp(-t * 12) + 42) * t) * math.exp(-t * 11)
        lp += 0.22 * (rng.uniform(-1, 1) - lp)
        out.append(0.65 * (thud * 0.72 + lp * math.exp(-t * 25) * 0.45))
    write_wav(AUDIO_DIR / "sfx_heavy_block.wav", out)


def build_radar_ping() -> None:
    dur = 0.55
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        env = min(1.0, t / 0.01) * math.exp(-t * 7.5)
        out.append(0.42 * math.sin(2 * math.pi * 1046.5 * t) * env)
    write_wav(AUDIO_DIR / "sfx_radar_ping.wav", out)


def build_swell(name: str, f_base: float) -> None:
    dur = 1.25
    out = []
    for i in range(int(SR * dur)):
        t = i / SR
        env = math.sin(math.pi * (t / dur)) ** 1.4
        chord = (
            0.4 * math.sin(2 * math.pi * f_base * t)
            + 0.3 * math.sin(2 * math.pi * (f_base * 1.25) * t)
            + 0.25 * math.sin(2 * math.pi * (f_base * 1.5) * t)
        )
        out.append(0.32 * chord * env)
    write_wav(AUDIO_DIR / name, out)


def main() -> None:
    ffmpeg, env = find_ffmpeg()
    conversions = [
        (LIB_AUDIO / "music" / "bgm-easy-lemon.mp3", AUDIO_DIR / "bgm_easy_lemon.wav", 105.0),
        (LIB_AUDIO / "kenney-interface" / "click_002.ogg", AUDIO_DIR / "sfx_pop.wav", None),
        (LIB_AUDIO / "kenney-interface" / "confirmation_001.ogg", AUDIO_DIR / "sfx_ding_gold.wav", None),
        (LIB_AUDIO / "kenney-interface" / "confirmation_002.ogg", AUDIO_DIR / "sfx_ding_soft.wav", None),
        (LIB_AUDIO / "artisticdude-swishes" / "swish-1.wav", AUDIO_DIR / "sfx_whoosh_fast.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Paper & Stationery" / "Stationery_01.wav", AUDIO_DIR / "sfx_whoosh_paper.wav", None),
        (LIB_AUDIO / "owlish-home-202" / "Money" / "Money_02.wav", AUDIO_DIR / "sfx_cash_ding.wav", None),
        (LIB_AUDIO / "record-scratch" / "160909__raccoonanimator__scratch-speed.wav", AUDIO_DIR / "sfx_record_scratch.wav", None),
    ]
    for src, dst, max_d in conversions:
        convert_to_wav(ffmpeg, env, src, dst, max_d)

    build_shield_chime()
    build_clock_tick()
    build_impact_stamp()
    build_heavy_block()
    build_radar_ping()
    build_swell("sfx_spotlight_swell.wav", 392.0)
    build_swell("sfx_warm_swell.wav", 329.63)
    print(f"Prepared {len(conversions) + 7} audio files in {AUDIO_DIR}")


if __name__ == "__main__":
    main()
