#!/usr/bin/env python3
"""Synthesize bright, sunny A8 Studio Ghibli coastal adventure BGM and SFX for Pulau Negara."""
import math
import random
import struct
import wave
from pathlib import Path

SR = 44100
OUT_DIR = Path(__file__).resolve().parent.parent / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def write_wav(path: Path, samples: list[float]) -> None:
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            c = max(-0.96, min(0.96, s))
            buf += struct.pack("<h", int(c * 32767))
        wf.writeframes(bytes(buf))


def build_ghibli_coastal_bgm(dur: float = 86.0) -> None:
    """Bright, breezy coastal adventure underscore (C - G - Am7 - Fmaj7 warm piano/marimba arpeggio)."""
    n = int(SR * dur)
    out = [0.0] * n
    # Uplifting major progression (frequencies in Hz)
    chords = [
        [261.63, 329.63, 392.00, 523.25],  # C major
        [246.94, 392.00, 493.88, 587.33],  # G/B
        [220.00, 329.63, 392.00, 523.25],  # Am7
        [174.61, 261.63, 349.23, 440.00],  # Fmaj7
    ]
    step_dur = 0.30  # ~100 BPM eighth-note marimba/piano shimmer
    bar_dur = 2.40

    for i in range(n):
        t = i / SR
        fade_in = min(1.0, t / 1.2)
        fade_out = min(1.0, max(0.0, (dur - t) / 2.2))
        env = fade_in * fade_out

        bar_idx = int(t / bar_dur) % len(chords)
        chord = chords[bar_idx]

        # Warm sustained pad
        pad = (
            0.28 * math.sin(2 * math.pi * (chord[0] * 0.5) * t)
            + 0.18 * math.sin(2 * math.pi * chord[1] * t)
            + 0.14 * math.sin(2 * math.pi * chord[2] * t)
        )

        # Gentle plucked acoustic marimba / kalimba arpeggio notes
        step_idx = int(t / step_dur)
        note_t = t - step_idx * step_dur
        note_f = chord[step_idx % len(chord)]
        pluck_env = math.exp(-note_t * 6.8) * min(1.0, note_t / 0.008)
        pluck = (
            0.42 * math.sin(2 * math.pi * note_f * note_t)
            + 0.16 * math.sin(2 * math.pi * (note_f * 2.0) * note_t)
        ) * pluck_env

        out[i] = (pad * 0.25 + pluck * 0.34) * env
    write_wav(OUT_DIR / "ghibli_coastal_bgm.wav", out)


def build_ocean_breeze(dur: float = 4.2) -> None:
    """Gentle sunlit coastal surf wash + light sea breeze."""
    n = int(SR * dur)
    rng = random.Random(808)
    lp1 = 0.0
    lp2 = 0.0
    out = []
    for i in range(n):
        t = i / SR
        surf_swell = 0.45 + 0.55 * math.sin(math.pi * (t / dur))
        white = rng.uniform(-1.0, 1.0)
        lp1 += 0.055 * (white - lp1)
        lp2 += 0.025 * (lp1 - lp2)
        fade = min(1.0, t / 0.45) * min(1.0, max(0.0, (dur - t) / 0.65))
        out.append(0.32 * lp2 * surf_swell * fade)
    write_wav(OUT_DIR / "sfx_ocean_breeze.wav", out)


def build_paper_stamp() -> None:
    """Crisp wooden passport/office paper stamp thwack."""
    dur = 0.48
    n = int(SR * dur)
    rng = random.Random(313)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / SR
        thud = math.sin(2 * math.pi * (165.0 * math.exp(-t * 16.0) + 55.0) * t) * math.exp(-t * 14.0)
        snap = rng.uniform(-1.0, 1.0)
        lp += 0.35 * (snap - lp)
        paper_pop = lp * math.exp(-t * 36.0) * 0.75
        out.append(0.70 * (thud * 0.65 + paper_pop * 0.65))
    write_wav(OUT_DIR / "sfx_paper_stamp.wav", out)


def build_paper_flutter() -> None:
    """Airy gust of wind carrying a paper card away."""
    dur = 1.35
    n = int(SR * dur)
    rng = random.Random(404)
    lp = 0.0
    out = []
    for i in range(n):
        t = i / SR
        p = t / dur
        breeze = math.sin(math.pi * p) ** 1.3
        flutter = 0.5 + 0.5 * math.sin(2 * math.pi * 11.0 * t)
        white = rng.uniform(-1.0, 1.0)
        lp += (0.08 + 0.14 * breeze) * (white - lp)
        out.append(0.45 * lp * breeze * (0.55 + 0.45 * flutter))
    write_wav(OUT_DIR / "sfx_paper_flutter.wav", out)


def build_harbor_horn() -> None:
    """Warm coastal harbor patrol boat horn (C-major/fifth maritime brass tone)."""
    dur = 2.4
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        # Two crisp blasts: 0.0-0.8s and 1.05-2.1s
        b1 = min(1.0, t / 0.08) * math.exp(-max(0.0, t - 0.65) * 4.5) if t < 0.95 else 0.0
        t2 = max(0.0, t - 1.02)
        b2 = (min(1.0, t2 / 0.08) * math.exp(-max(0.0, t2 - 0.8) * 3.8)) if t >= 1.02 else 0.0
        env = b1 + b2
        tone = (
            0.48 * math.sin(2 * math.pi * 196.0 * t)
            + 0.32 * math.sin(2 * math.pi * 293.66 * t)
            + 0.16 * math.sin(2 * math.pi * 392.0 * t)
        )
        out.append(0.48 * tone * env)
    write_wav(OUT_DIR / "sfx_harbor_horn.wav", out)


if __name__ == "__main__":
    build_ghibli_coastal_bgm()
    build_ocean_breeze()
    build_paper_stamp()
    build_paper_flutter()
    build_harbor_horn()
    print(f"Generated sunny A8 Studio Ghibli audio & SFX in {OUT_DIR}")
