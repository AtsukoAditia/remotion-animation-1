#!/usr/bin/env python3
"""
3D-Wannabe Remotion Asset Pipeline (v2.0)
- Fixes ffprobe PATH bug on macOS Apple Silicon (/opt/homebrew/bin/ffprobe)
- Includes pure-Python MP3 frame duration parser fallback (NEVER truncates at 3.5s!)
- Generates procedural multi-layered SFX & seamless ambient BGM (.wav)
- Generates Indonesian Neural Voiceover (.mp3) + word-level timestamps via edge-tts
- Outputs src/generated/timeline_part{N}.json (and keeps timeline.json synced for Part 1) synced to exact TransitionSeries frame math
"""

import argparse
import asyncio
import json
import math
import os
import random
import re
import shutil
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Optional

ROOT = Path(__file__).resolve().parent.parent
STORY_DIR = ROOT / "story"
AUDIO_ROOT = ROOT / "public" / "generated" / "audio"
SFX_OUT = ROOT / "public" / "generated" / "sfx"
GENERATED_SRC_DIR = ROOT / "src" / "generated"
LEGACY_TIMELINE_OUT = GENERATED_SRC_DIR / "timeline.json"

AUDIO_ROOT.mkdir(parents=True, exist_ok=True)
SFX_OUT.mkdir(parents=True, exist_ok=True)
GENERATED_SRC_DIR.mkdir(parents=True, exist_ok=True)

SAMPLE_RATE = 44100


def write_wav(path: Path, samples: list[float]):
    """Write normalized mono float samples (-1..1) to 16-bit PCM WAV."""
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            c = max(-0.98, min(0.98, s))
            frames += struct.pack("<h", int(c * 32767))
        wf.writeframes(bytes(frames))


def generate_all_sfx():
    """Synthesize rich procedural SFX & seamless BGM loops (Zero external downloads)."""
    print("[1/3] Men-generate SFX & BGM prosedural (WAV)...")

    # 1. pop.wav
    dur = 0.14
    n = int(SAMPLE_RATE * dur)
    pop, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 340.0 + 820.0 * (t / dur)
        ph += 2 * math.pi * f / SAMPLE_RATE
        env = math.sin(math.pi * (t / dur)) * math.exp(-t * 14.0)
        pop.append(0.55 * math.sin(ph) * env)
    write_wav(SFX_OUT / "pop.wav", pop)

    # 2. ding.wav (warm metallic chime)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    ding = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 5.2) * min(1.0, t / 0.006)
        v = (
            0.50 * math.sin(2 * math.pi * 880.0 * t)
            + 0.30 * math.sin(2 * math.pi * 1318.5 * t)
            + 0.15 * math.sin(2 * math.pi * 1760.0 * t)
            + 0.08 * math.sin(2 * math.pi * 2637.0 * t)
        )
        ding.append(0.45 * v * env)
    write_wav(SFX_OUT / "ding.wav", ding)

    # 3. whoosh.wav (cinematic camera whip-pan)
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    whoosh, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(42)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        env = (math.sin(math.pi * p) ** 1.7)
        noise = rng.uniform(-1.0, 1.0)
        alpha = 0.03 + 0.24 * math.sin(math.pi * p)
        lp1 += alpha * (noise - lp1)
        lp2 += (alpha * 0.6) * (lp1 - lp2)
        sub = 0.22 * math.sin(2 * math.pi * (95.0 - 45.0 * p) * t)
        whoosh.append(0.65 * (lp2 * 1.4 + sub) * env)
    write_wav(SFX_OUT / "whoosh.wav", whoosh)

    # 4. power_down.wav (city grid blackout + click)
    dur = 1.25
    n = int(SAMPLE_RATE * dur)
    pdown, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        click = (0.7 * math.exp(-t * 140.0)) if t < 0.03 else 0.0
        f = 260.0 * math.exp(-t * 2.3) + 32.0
        ph += 2 * math.pi * f / SAMPLE_RATE
        env = min(1.0, t / 0.015) * math.exp(-t * 1.7)
        raw = math.sin(ph) + 0.4 * math.sin(2 * ph) + 0.2 * math.sin(3 * ph)
        pdown.append(0.48 * raw * env + click)
    write_wav(SFX_OUT / "power_down.wav", pdown)

    # 5. spark.wav (electrical arc crackle)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    spark = []
    rng = random.Random(77)
    for i in range(n):
        t = i / SAMPLE_RATE
        burst = 1.0 if ((0.0 < t < 0.14) or (0.20 < t < 0.36) or (0.42 < t < 0.52)) else 0.1
        buzz = math.sin(2 * math.pi * 120.0 * t) * 0.3
        crackle = rng.uniform(-1.0, 1.0) if rng.random() < 0.35 else 0.0
        env = math.exp(-t * 2.5) * burst
        spark.append(0.45 * (crackle * 0.75 + buzz) * env)
    write_wav(SFX_OUT / "spark.wav", spark)

    # 6. boom.wav (refinery explosion impact + rumble)
    dur = 1.9
    n = int(SAMPLE_RATE * dur)
    boom, lp, ph = [], 0.0, 0.0
    rng = random.Random(99)
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 120.0 * math.exp(-t * 3.8) + 26.0
        ph += 2 * math.pi * f / SAMPLE_RATE
        sub = math.sin(ph) * math.exp(-t * 2.2)
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.055 * (noise - lp)
        rumble = lp * math.exp(-t * 1.65)
        punch = math.exp(-t * 35.0) * math.sin(2 * math.pi * 65.0 * t)
        attack = min(1.0, t / 0.008)
        boom.append(0.82 * attack * (0.60 * sub + 0.65 * rumble + 0.45 * punch))
    write_wav(SFX_OUT / "boom.wav", boom)

    # 7. car_sputter.wav (failed engine cranking)
    dur = 1.3
    n = int(SAMPLE_RATE * dur)
    sputter, lp = [], 0.0
    rng = random.Random(123)
    for i in range(n):
        t = i / SAMPLE_RATE
        crank_rate = 5.5 - 2.2 * (t / dur)
        pulse = max(0.0, math.sin(2 * math.pi * crank_rate * t)) ** 2
        motor = math.sin(2 * math.pi * (82.0 + 18.0 * pulse) * t)
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.14 * (noise - lp)
        env = min(1.0, t / 0.04) * max(0.0, 1.0 - (t / dur) ** 2)
        sputter.append(0.55 * (0.65 * motor + 0.55 * lp) * (0.35 + 0.65 * pulse) * env)
    write_wav(SFX_OUT / "car_sputter.wav", sputter)

    # 8. heartbeat.wav (dramatic low double-thump)
    dur = 0.9
    n = int(SAMPLE_RATE * dur)
    hb = []
    for i in range(n):
        t = i / SAMPLE_RATE
        b1 = math.exp(-((t - 0.12) / 0.055) ** 2) * math.sin(2 * math.pi * 52.0 * t)
        b2 = 0.78 * math.exp(-((t - 0.34) / 0.05) ** 2) * math.sin(2 * math.pi * 46.0 * t)
        hb.append(0.75 * (b1 + b2))
    write_wav(SFX_OUT / "heartbeat.wav", hb)

    # 9. bgm_chill.wav (12s warm ambient chords + soft bass)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 392.00],  # G6
    ]
    bgm_chill = []
    for i in range(n):
        t = i / SAMPLE_RATE
        bar = int(t // 3.0) % len(chords)
        bt = t % 3.0
        env = min(1.0, bt / 0.12) * math.exp(-bt * 0.55)
        pad = 0.0
        for f in chords[bar]:
            pad += math.sin(2 * math.pi * f * t) + 0.12 * math.sin(4 * math.pi * f * t)
        bass = 0.45 * math.sin(2 * math.pi * (chords[bar][0] * 0.5) * t) * min(1.0, bt / 0.08)
        fade_loop = min(1.0, t / 0.05) * min(1.0, (dur - t) / 0.05)
        bgm_chill.append(0.065 * (pad + bass) * env * fade_loop)
    write_wav(SFX_OUT / "bgm_chill.wav", bgm_chill)

    # 10. bgm_tense.wav (12s dark cinematic sub drone + slow tension pulse)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    bgm_tense = []
    for i in range(n):
        t = i / SAMPLE_RATE
        pulse = 0.5 + 0.5 * math.sin(2 * math.pi * 0.5 * t)
        tick_phase = t % 0.75
        tick = 0.18 * math.exp(-tick_phase * 95.0) * math.sin(2 * math.pi * 1400.0 * tick_phase)
        drone = (
            0.55 * math.sin(2 * math.pi * 55.0 * t)
            + 0.35 * math.sin(2 * math.pi * 82.41 * t)
            + 0.22 * math.sin(2 * math.pi * 130.81 * t) * pulse
        )
        fade_loop = min(1.0, t / 0.05) * min(1.0, (dur - t) / 0.05)
        bgm_tense.append((0.10 * drone + 0.05 * tick) * fade_loop)
    write_wav(SFX_OUT / "bgm_tense.wav", bgm_tense)

    # 11. bgm_epic.wav (12s warm hopeful cinematic swell for basecamp)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    chords_epic = [
        [293.66, 369.99, 440.00, 587.33],  # D
        [246.94, 293.66, 369.99, 493.88],  # Bm
        [196.00, 246.94, 293.66, 392.00],  # G
        [220.00, 277.18, 329.63, 440.00],  # A
    ]
    bgm_epic = []
    for i in range(n):
        t = i / SAMPLE_RATE
        bar = int(t // 3.0) % len(chords_epic)
        bt = t % 3.0
        swell = math.sin(math.pi * min(1.0, bt / 3.0)) ** 0.75
        s = sum(math.sin(2 * math.pi * f * t) for f in chords_epic[bar])
        bass = 0.55 * math.sin(2 * math.pi * (chords_epic[bar][0] * 0.5) * t)
        fade_loop = min(1.0, t / 0.05) * min(1.0, (dur - t) / 0.05)
        bgm_epic.append(0.06 * (s + bass) * (0.35 + 0.65 * swell) * fade_loop)
    write_wav(SFX_OUT / "bgm_epic.wav", bgm_epic)

    # 12. alarm_ring.wav (urgent twin-bell morning alarm ring bursts)
    dur = 1.05
    n = int(SAMPLE_RATE * dur)
    alarm = []
    for i in range(n):
        t = i / SAMPLE_RATE
        burst_gate = 1.0 if ((t % 0.34) < 0.24) else 0.0
        hammer = 0.55 + 0.45 * math.sin(2 * math.pi * 22.0 * t)
        bell = (
            0.55 * math.sin(2 * math.pi * 1760.0 * t)
            + 0.35 * math.sin(2 * math.pi * 2349.0 * t)
            + 0.20 * math.sin(2 * math.pi * 3520.0 * t)
        )
        env = min(1.0, t / 0.01) * min(1.0, (dur - t) / 0.04)
        alarm.append(0.55 * bell * hammer * burst_gate * env)
    write_wav(SFX_OUT / "alarm_ring.wav", alarm)

    # 13. bed_jump.wav (mattress spring bounce + blanket rustle whoosh + thump)
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    bjump, lp, ph = [], 0.0, 0.0
    rng = random.Random(201)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        freq = 95.0 + 170.0 * math.sin(math.pi * min(1.0, p * 1.3))
        ph += 2 * math.pi * freq / SAMPLE_RATE
        spring_boing = 0.45 * math.sin(ph) * math.exp(-t * 6.5)
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.16 * (noise - lp)
        rustle = 0.55 * lp * math.sin(math.pi * p) * math.exp(-t * 3.0)
        thump = 0.42 * math.sin(2 * math.pi * 68.0 * t) * math.exp(-((t - 0.18) / 0.045) ** 2)
        bjump.append(0.75 * (spring_boing + rustle + thump))
    write_wav(SFX_OUT / "bed_jump.wav", bjump)

    # 14. door_open.wav (latch click + wooden creak + air draft)
    dur = 0.58
    n = int(SAMPLE_RATE * dur)
    door, lp, ph = [], 0.0, 0.0
    rng = random.Random(303)
    for i in range(n):
        t = i / SAMPLE_RATE
        latch = 0.72 * math.exp(-((t - 0.03) / 0.008) ** 2) * math.sin(2 * math.pi * 1250.0 * t)
        creak_env = math.exp(-((t - 0.24) / 0.12) ** 2)
        creak_f = 220.0 + 95.0 * math.sin(2 * math.pi * 6.0 * t)
        ph += 2 * math.pi * creak_f / SAMPLE_RATE
        creak = 0.34 * (math.sin(ph) + 0.45 * math.sin(2 * ph)) * creak_env
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.09 * (noise - lp)
        draft = 0.48 * lp * math.sin(math.pi * min(1.0, max(0.0, (t - 0.12) / (dur - 0.12))))
        door.append(0.70 * (latch + creak + draft))
    write_wav(SFX_OUT / "door_open.wav", door)

    # 15. wind_eerie.wav (desolate empty alley howling wind)
    dur = 2.2
    n = int(SAMPLE_RATE * dur)
    wind, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(404)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        env = math.sin(math.pi * p) ** 0.85
        noise = rng.uniform(-1.0, 1.0)
        alpha = 0.025 + 0.025 * math.sin(2 * math.pi * 0.6 * t)
        lp1 += alpha * (noise - lp1)
        lp2 += (alpha * 0.7) * (lp1 - lp2)
        howl_f = 310.0 + 130.0 * math.sin(2 * math.pi * 0.45 * t)
        ph += 2 * math.pi * howl_f / SAMPLE_RATE
        howl = 0.16 * math.sin(ph) * (0.5 + 0.5 * math.sin(2 * math.pi * 0.7 * t))
        wind.append(0.65 * (lp2 * 2.1 + howl) * env)
    write_wav(SFX_OUT / "wind_eerie.wav", wind)

    # 16. faucet_dry.wav (metal valve squeak + dry pipe air hiss + 2 lonely water plinks)
    dur = 1.35
    n = int(SAMPLE_RATE * dur)
    faucet, lp = [], 0.0
    rng = random.Random(505)
    for i in range(n):
        t = i / SAMPLE_RATE
        # Metallic handle squeak
        squeak_env = math.exp(-((t - 0.14) / 0.06) ** 2)
        squeak = 0.25 * math.sin(2 * math.pi * (880.0 + 240.0 * t) * t) * squeak_env
        # Dry air puff through pipe
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.22 * (noise - lp)
        air_env = math.exp(-((t - 0.34) / 0.14) ** 2)
        air = 0.38 * (noise - lp * 0.6) * air_env
        # Two final water droplets (pitch rises slightly like classic water plink)
        d1_t = max(0.0, t - 0.62)
        d1 = (0.62 * math.exp(-d1_t * 28.0) * math.sin(2 * math.pi * (720.0 + 1600.0 * d1_t) * d1_t)) if t >= 0.62 else 0.0
        d2_t = max(0.0, t - 0.98)
        d2 = (0.48 * math.exp(-d2_t * 32.0) * math.sin(2 * math.pi * (780.0 + 1800.0 * d2_t) * d2_t)) if t >= 0.98 else 0.0
        faucet.append(0.75 * (squeak + air + d1 + d2))
    write_wav(SFX_OUT / "faucet_dry.wav", faucet)

    # 17. dog_growl.wav (low menacing canine snarl/growl)
    dur = 1.3
    n = int(SAMPLE_RATE * dur)
    growl, lp, ph = [], 0.0, 0.0
    rng = random.Random(606)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        env = math.sin(math.pi * p) ** 0.7
        base_f = 78.0 + 16.0 * math.sin(2 * math.pi * 1.8 * t)
        ph += 2 * math.pi * base_f / SAMPLE_RATE
        guttural = 0.5 + 0.5 * math.sin(2 * math.pi * 26.0 * t)
        saw = (math.sin(ph) + 0.5 * math.sin(2 * ph) + 0.32 * math.sin(3 * ph) + 0.18 * math.sin(4 * ph))
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.18 * (noise - lp)
        growl.append(0.56 * (0.62 * saw * guttural + 0.42 * lp) * env)
    write_wav(SFX_OUT / "dog_growl.wav", growl)

    # 18. pen_write.wav (gentle fountain/ballpoint pen strokes on journal paper)
    dur = 1.2
    n = int(SAMPLE_RATE * dur)
    pen, lp = [], 0.0
    rng = random.Random(707)
    for i in range(n):
        t = i / SAMPLE_RATE
        stroke_phase = (t % 0.24) / 0.24
        stroke_env = math.sin(math.pi * stroke_phase) ** 2 if stroke_phase < 0.78 else 0.0
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.38 * (noise - lp)
        scratch = noise - lp * 0.75
        overall_env = min(1.0, t / 0.04) * min(1.0, (dur - t) / 0.06)
        pen.append(0.42 * scratch * stroke_env * overall_env)
    write_wav(SFX_OUT / "pen_write.wav", pen)

    # 19. switch_click.wav (heavy mechanical breaker click + brief 60Hz relay hum)
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    sw = []
    for i in range(n):
        t = i / SAMPLE_RATE
        snap1 = 0.85 * math.exp(-((t - 0.025) / 0.004) ** 2) * math.sin(2 * math.pi * 1850.0 * t)
        snap2 = 0.65 * math.exp(-((t - 0.065) / 0.004) ** 2) * math.sin(2 * math.pi * 2250.0 * t)
        hum = (0.14 * math.sin(2 * math.pi * 120.0 * t) * math.exp(-(t - 0.07) * 8.0)) if t >= 0.07 else 0.0
        sw.append(0.80 * (snap1 + snap2 + hum))
    write_wav(SFX_OUT / "switch_click.wav", sw)

    # 20. liquid_sludge.wav (thick oxidized viscous fuel gel glugging out of hose)
    dur = 1.25
    n = int(SAMPLE_RATE * dur)
    sludge, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(808)
    glug_times = [0.12, 0.34, 0.56, 0.78, 0.98]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.08 * (noise - lp1)
        lp2 += 0.05 * (lp1 - lp2)
        bub = 0.0
        for gt in glug_times:
            dt = t - gt
            if 0.0 <= dt < 0.16:
                bf = 135.0 + 185.0 * (dt / 0.16)
                bub += math.exp(-dt * 22.0) * math.sin(2 * math.pi * bf * dt)
        env = min(1.0, t / 0.05) * min(1.0, (dur - t) / 0.08)
        sludge.append(0.68 * (lp2 * 1.6 + 0.55 * bub) * env)
    write_wav(SFX_OUT / "liquid_sludge.wav", sludge)

    # 21. ev_hum.wav (clean electric motor inverter hum + subtle EV chime)
    dur = 1.4
    n = int(SAMPLE_RATE * dur)
    ev, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        freq = 130.0 + 140.0 * math.sin(math.pi * min(1.0, p * 1.15))
        ph += 2 * math.pi * freq / SAMPLE_RATE
        hum = 0.45 * math.sin(ph) + 0.25 * math.sin(2 * ph) + 0.12 * math.sin(3 * ph)
        chime = 0.32 * math.sin(2 * math.pi * 1046.5 * t) * math.exp(-((t - 0.18) / 0.14) ** 2)
        env = min(1.0, t / 0.08) * min(1.0, (dur - t) / 0.14)
        ev.append(0.58 * (hum + chime) * env)
    write_wav(SFX_OUT / "ev_hum.wav", ev)

    # 22. bike_bell.wav (classic metallic twin-strike bicycle bell ring-ring!)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    bell = []
    for i in range(n):
        t = i / SAMPLE_RATE
        s1 = (math.exp(-(t - 0.04) * 14.0) * (
            0.55 * math.sin(2 * math.pi * 2180.0 * t)
            + 0.32 * math.sin(2 * math.pi * 4360.0 * t)
            + 0.18 * math.sin(2 * math.pi * 5920.0 * t)
        )) if t >= 0.04 else 0.0
        s2 = (math.exp(-(t - 0.24) * 10.0) * (
            0.55 * math.sin(2 * math.pi * 2180.0 * t)
            + 0.32 * math.sin(2 * math.pi * 4360.0 * t)
            + 0.18 * math.sin(2 * math.pi * 5920.0 * t)
        )) if t >= 0.24 else 0.0
        bell.append(0.58 * (s1 + s2))
    write_wav(SFX_OUT / "bike_bell.wav", bell)

    # 23. glass_shatter.wav (sharp structural crack + cascading glass shard tinkles)
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    glass = [0.0] * n
    rng = random.Random(909)
    # Initial crack burst
    for i in range(int(0.28 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        glass[i] += 0.65 * rng.uniform(-1.0, 1.0) * math.exp(-t * 24.0)
    # 28 shimmering falling glass shards
    for s in range(28):
        start_t = 0.05 + rng.uniform(0.0, 1.05)
        start_i = int(start_t * SAMPLE_RATE)
        f1 = rng.uniform(2200.0, 6200.0)
        f2 = f1 * rng.uniform(1.32, 1.75)
        shard_len = int(rng.uniform(0.12, 0.38) * SAMPLE_RATE)
        amp = rng.uniform(0.14, 0.34)
        for j in range(shard_len):
            idx = start_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = math.exp(-dt * 18.0) * min(1.0, dt / 0.002)
            glass[idx] += amp * env * (0.65 * math.sin(2 * math.pi * f1 * dt) + 0.35 * math.sin(2 * math.pi * f2 * dt))
    write_wav(SFX_OUT / "glass_shatter.wav", glass)

    # 24. hoe_dirt.wav (rhythmic farming hoe earth impact + soil scatter)
    dur = 1.15
    n = int(SAMPLE_RATE * dur)
    hoe, lp = [], 0.0
    rng = random.Random(1010)
    strikes = [0.10, 0.62]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.24 * (noise - lp)
        val = 0.0
        for st in strikes:
            dt = t - st
            if 0.0 <= dt < 0.42:
                thud = 0.72 * math.exp(-dt * 26.0) * math.sin(2 * math.pi * (88.0 - 38.0 * min(1.0, dt * 6.0)) * dt)
                grit = 0.54 * (noise - lp * 0.5) * math.exp(-dt * 11.0)
                val += thud + grit
        hoe.append(0.75 * val)
    write_wav(SFX_OUT / "hoe_dirt.wav", hoe)

    # 25. rain_ambient.wav (gentle afternoon rain shower + soft water droplet pings)
    dur = 3.0
    n = int(SAMPLE_RATE * dur)
    rain, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(1111)
    drops = [(rng.uniform(0.1, 2.85), rng.uniform(680.0, 1380.0)) for _ in range(18)]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.18 * (noise - lp1)
        lp2 += 0.06 * (lp1 - lp2)
        hiss = (lp1 - lp2 * 0.45) * 0.42
        drop_sum = 0.0
        for dt0, df in drops:
            dt = t - dt0
            if 0.0 <= dt < 0.09:
                drop_sum += 0.24 * math.exp(-dt * 42.0) * math.sin(2 * math.pi * (df + 650.0 * dt) * dt)
        fade = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.12)
        rain.append(0.65 * (hiss + drop_sum) * fade)
    write_wav(SFX_OUT / "rain_ambient.wav", rain)

    # 26. puppy_whimper.wav (sympathetic soft puppy whimper)
    dur = 1.05
    n = int(SAMPLE_RATE * dur)
    whimper, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        val = 0.0
        for st, wdur, f0, f1 in [(0.08, 0.34, 590.0, 390.0), (0.52, 0.42, 640.0, 370.0)]:
            dt = t - st
            if 0.0 <= dt < wdur:
                p = dt / wdur
                f = f0 + (f1 - f0) * p + 12.0 * math.sin(2 * math.pi * 11.0 * dt)
                ph += 2 * math.pi * f / SAMPLE_RATE
                env = math.sin(math.pi * p) ** 1.1
                tone = 0.72 * math.sin(ph) + 0.28 * math.sin(2 * ph) + 0.1 * math.sin(3 * ph)
                val += 0.58 * tone * env
        whimper.append(val)
    write_wav(SFX_OUT / "puppy_whimper.wav", whimper)

    # 27. dog_happy_bark.wav (bright energetic cheerful double puppy bark!)
    dur = 0.78
    n = int(SAMPLE_RATE * dur)
    hbark, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        val = 0.0
        for st, bdur, peak_f in [(0.06, 0.16, 760.0), (0.34, 0.18, 840.0)]:
            dt = t - st
            if 0.0 <= dt < bdur:
                p = dt / bdur
                f = 340.0 + peak_f * math.sin(math.pi * p)
                ph += 2 * math.pi * f / SAMPLE_RATE
                env = (math.sin(math.pi * p) ** 0.85) * math.exp(-dt * 4.5)
                formant = 0.62 * math.sin(ph) + 0.36 * math.sin(2 * ph) + 0.18 * math.sin(3 * ph)
                val += 0.68 * formant * env
        hbark.append(val)
    write_wav(SFX_OUT / "dog_happy_bark.wav", hbark)

    # 28. dog_alert_bark.wav (urgent protective canine warning bark)
    dur = 0.92
    n = int(SAMPLE_RATE * dur)
    abark, ph = [], 0.0
    rng = random.Random(1212)
    for i in range(n):
        t = i / SAMPLE_RATE
        val = 0.0
        for st, bdur in [(0.05, 0.18), (0.32, 0.18), (0.60, 0.22)]:
            dt = t - st
            if 0.0 <= dt < bdur:
                p = dt / bdur
                f = 220.0 + 360.0 * math.sin(math.pi * p)
                ph += 2 * math.pi * f / SAMPLE_RATE
                env = math.sin(math.pi * p) ** 0.75
                grit = rng.uniform(-0.2, 0.2)
                tone = 0.6 * math.sin(ph) + 0.4 * math.sin(2 * ph) + 0.25 * math.sin(3 * ph) + grit
                val += 0.65 * tone * env
        abark.append(val)
    write_wav(SFX_OUT / "dog_alert_bark.wav", abark)

    # 29. metal_snap_pain.wav (sharp rusty iron clang + slip impact + dramatic low sting)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    msnap, lp = [], 0.0
    rng = random.Random(1313)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.15 * (noise - lp)
        clang = (
            0.55 * math.sin(2 * math.pi * 1340.0 * t)
            + 0.40 * math.sin(2 * math.pi * 2120.0 * t)
            + 0.25 * math.sin(2 * math.pi * 3480.0 * t)
        ) * math.exp(-t * 14.0)
        impact = 0.78 * math.sin(2 * math.pi * (95.0 * math.exp(-t * 8.0) + 32.0) * t) * math.exp(-t * 6.5)
        scrape = 0.55 * (noise - lp * 0.5) * math.exp(-t * 18.0)
        attack = min(1.0, t / 0.004)
        msnap.append(0.82 * attack * (clang + impact + scrape))
    write_wav(SFX_OUT / "metal_snap_pain.wav", msnap)

    # 30. eerie_whisper.wav (haunting psychological loneliness whisper & dissonant shimmer)
    dur = 2.1
    n = int(SAMPLE_RATE * dur)
    eerie, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(1414)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        alpha = 0.08 + 0.09 * math.sin(2 * math.pi * 1.4 * t)
        lp1 += alpha * (noise - lp1)
        lp2 += 0.03 * (lp1 - lp2)
        breath = (lp1 - lp2) * (0.55 + 0.45 * math.sin(2 * math.pi * 1.6 * t))
        ghost = 0.18 * math.sin(2 * math.pi * (277.18 + 8.0 * math.sin(2 * math.pi * 0.9 * t)) * t)
        ghost += 0.14 * math.sin(2 * math.pi * 311.13 * t)
        env = math.sin(math.pi * p) ** 0.9
        eerie.append(0.66 * (breath * 1.9 + ghost) * env)
    write_wav(SFX_OUT / "eerie_whisper.wav", eerie)

    # 31. river_stream.wav (clear babbling river current + playful water bubbles)
    dur = 2.6
    n = int(SAMPLE_RATE * dur)
    river, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(1515)
    bubbles = [(rng.uniform(0.08, 2.45), rng.uniform(520.0, 1180.0)) for _ in range(22)]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.14 * (noise - lp1)
        lp2 += 0.04 * (lp1 - lp2)
        flow = (lp1 - lp2 * 0.55) * (0.55 + 0.25 * math.sin(2 * math.pi * 1.3 * t))
        bub = 0.0
        for bt0, bf in bubbles:
            dt = t - bt0
            if 0.0 <= dt < 0.08:
                bub += 0.25 * math.exp(-dt * 44.0) * math.sin(2 * math.pi * (bf + 920.0 * dt) * dt)
        fade = min(1.0, t / 0.14) * min(1.0, (dur - t) / 0.16)
        river.append(0.62 * (flow * 1.2 + bub) * fade)
    write_wav(SFX_OUT / "river_stream.wav", river)

    # 32. birds_forest.wav (peaceful forest birdsong trills & melodic chirps)
    dur = 2.4
    n = int(SAMPLE_RATE * dur)
    birds = [0.0] * n
    rng = random.Random(1616)
    chirps = [
        (0.12, 0.14, 2400.0, 3400.0),
        (0.32, 0.16, 3200.0, 2600.0),
        (0.75, 0.22, 2100.0, 3800.0),
        (1.04, 0.15, 2950.0, 3650.0),
        (1.45, 0.24, 2600.0, 3900.0),
        (1.88, 0.18, 3300.0, 2500.0),
    ]
    for st, cdur, f0, f1 in chirps:
        st_i = int(st * SAMPLE_RATE)
        clen = int(cdur * SAMPLE_RATE)
        ph = 0.0
        for j in range(clen):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            p = dt / cdur
            f = f0 + (f1 - f0) * p + 180.0 * math.sin(2 * math.pi * 28.0 * dt)
            ph += 2 * math.pi * f / SAMPLE_RATE
            env = (math.sin(math.pi * p) ** 0.85) * 0.48
            birds[idx] += env * (0.75 * math.sin(ph) + 0.25 * math.sin(2 * ph))
    # Add ultra-soft forest breeze bed
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        lp += 0.03 * (rng.uniform(-1.0, 1.0) - lp)
        fade = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.12)
        birds[i] = (birds[i] + 0.25 * lp) * fade
    write_wav(SFX_OUT / "birds_forest.wav", birds)

    # 33. glasses_click.wav (crisp plastic/metal reading glasses hinge snap & lens clink)
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    gclick = []
    for i in range(n):
        t = i / SAMPLE_RATE
        hinge = 0.72 * math.exp(-((t - 0.03) / 0.004) ** 2) * math.sin(2 * math.pi * 2450.0 * t)
        clink = (
            0.55 * math.exp(-(t - 0.09) * 32.0) * (0.65 * math.sin(2 * math.pi * 3820.0 * t) + 0.35 * math.sin(2 * math.pi * 5420.0 * t))
            if t >= 0.09
            else 0.0
        )
        gclick.append(0.75 * (hinge + clink))
    write_wav(SFX_OUT / "glasses_click.wav", gclick)

    # 34. metal_groan.wav (ominous deep steel bridge structural groan & straining cables)
    dur = 1.85
    n = int(SAMPLE_RATE * dur)
    mgroan, ph = [], 0.0
    rng = random.Random(1717)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 92.0 + 36.0 * math.sin(2 * math.pi * 0.65 * t) - 18.0 * p
        ph += 2 * math.pi * f / SAMPLE_RATE
        creak_mod = 0.55 + 0.45 * math.sin(2 * math.pi * 9.5 * t)
        harmonic = (0.55 * math.sin(ph) + 0.38 * math.sin(2 * ph) + 0.25 * math.sin(3 * ph) + 0.16 * math.sin(5 * ph))
        lp += 0.08 * (rng.uniform(-1.0, 1.0) - lp)
        env = math.sin(math.pi * p) ** 0.7
        mgroan.append(0.68 * (harmonic * creak_mod + 0.35 * lp) * env)
    write_wav(SFX_OUT / "metal_groan.wav", mgroan)

    # 35. bridge_collapse.wav (cable whip snap + heavy steel fracture + roaring river splash)
    dur = 2.4
    n = int(SAMPLE_RATE * dur)
    bcol, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(1818)
    for i in range(n):
        t = i / SAMPLE_RATE
        # Initial cable snap + steel crunch (0.0 - 0.55s)
        snap = 0.78 * math.exp(-t * 28.0) * math.sin(2 * math.pi * (1650.0 - 900.0 * min(1.0, t * 4)) * t)
        crunch_env = math.exp(-((t - 0.28) / 0.18) ** 2)
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.16 * (noise - lp1)
        lp2 += 0.045 * (lp1 - lp2)
        crunch = 0.72 * (noise - lp1 * 0.4) * crunch_env
        # Massive impact boom + roaring river splash peaking around 0.65s
        dt_splash = max(0.0, t - 0.52)
        f_sub = 95.0 * math.exp(-dt_splash * 3.4) + 28.0
        ph += 2 * math.pi * f_sub / SAMPLE_RATE
        impact = (0.76 * math.sin(ph) * math.exp(-dt_splash * 2.2)) if t >= 0.52 else 0.0
        splash = (0.85 * lp1 * math.exp(-dt_splash * 1.45)) if t >= 0.50 else 0.0
        rumble = 0.45 * lp2 * math.exp(-t * 0.9)
        fade = min(1.0, t / 0.006) * min(1.0, (dur - t) / 0.12)
        bcol.append(0.84 * (snap + crunch + impact + splash + rumble) * fade)
    write_wav(SFX_OUT / "bridge_collapse.wav", bcol)

    # 36. page_turn.wav (crisp warm handwritten journal page flip)
    dur = 0.52
    n = int(SAMPLE_RATE * dur)
    pturn, lp = [], 0.0
    rng = random.Random(1919)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.28 * (noise - lp)
        paper_swish = (noise - lp * 0.65) * (math.sin(math.pi * p) ** 1.3)
        settle = 0.26 * math.exp(-((t - 0.42) / 0.03) ** 2) * math.sin(2 * math.pi * 190.0 * t)
        pturn.append(0.65 * (paper_swish + settle))
    write_wav(SFX_OUT / "page_turn.wav", pturn)

    # 37. box_latch.wav (heavy stainless-steel lid close + airtight gasket seal + twin metal latches)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    blatch = [0.0] * n
    rng = random.Random(2020)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Heavy steel lid thud at 0.05s
        dt_thud = max(0.0, t - 0.05)
        thud = (
            0.72 * math.sin(2 * math.pi * (145.0 * math.exp(-dt_thud * 18.0) + 46.0) * dt_thud) * math.exp(-dt_thud * 16.0)
            if t >= 0.05
            else 0.0
        )
        # Gasket air compression hiss 0.08..0.28s
        lp += 0.14 * (rng.uniform(-1.0, 1.0) - lp)
        gasket = 0.26 * (rng.uniform(-1.0, 1.0) - lp) * math.exp(-((t - 0.16) / 0.06) ** 2)
        # Twin metallic toggle latch snaps at 0.34s and 0.56s
        s1 = (
            0.78
            * math.exp(-((t - 0.34) / 0.005) ** 2)
            * (0.6 * math.sin(2 * math.pi * 1980.0 * t) + 0.4 * math.sin(2 * math.pi * 3420.0 * t))
        )
        s2 = (
            0.84
            * math.exp(-((t - 0.56) / 0.005) ** 2)
            * (0.6 * math.sin(2 * math.pi * 2140.0 * t) + 0.4 * math.sin(2 * math.pi * 3680.0 * t))
        )
        ring1 = (
            0.22 * math.exp(-(t - 0.34) * 26.0) * math.sin(2 * math.pi * 1580.0 * (t - 0.34))
            if t >= 0.34
            else 0.0
        )
        ring2 = (
            0.25 * math.exp(-(t - 0.56) * 26.0) * math.sin(2 * math.pi * 1720.0 * (t - 0.56))
            if t >= 0.56
            else 0.0
        )
        blatch[i] = 0.80 * (thud + gasket + s1 + s2 + ring1 + ring2)
    write_wav(SFX_OUT / "box_latch.wav", blatch)

    # 38. wind_chime_peaceful.wav (gentle warm wooden/metal terrace wind chimes + soft evening breeze)
    dur = 2.6
    n = int(SAMPLE_RATE * dur)
    chimes = [0.0] * n
    rng = random.Random(2121)
    notes = [
        (0.12, 523.25, 0.26),  # C5
        (0.36, 659.25, 0.22),  # E5
        (0.58, 783.99, 0.24),  # G5
        (0.88, 1046.50, 0.20), # C6
        (1.22, 880.00, 0.18),  # A5
        (1.56, 783.99, 0.20),  # G5
        (1.94, 587.33, 0.17),  # D5
    ]
    for start_t, freq, amp in notes:
        st_i = int(start_t * SAMPLE_RATE)
        clen = int(1.4 * SAMPLE_RATE)
        for j in range(clen):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.012) * math.exp(-dt * 2.7)
            tone = (
                0.70 * math.sin(2 * math.pi * freq * dt)
                + 0.22 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.4)
                + 0.08 * math.sin(2 * math.pi * freq * 3.01 * dt) * math.exp(-dt * 2.5)
            )
            chimes[idx] += amp * tone * env
    lp1, lp2 = 0.0, 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        lp1 += 0.025 * (rng.uniform(-1.0, 1.0) - lp1)
        lp2 += 0.015 * (lp1 - lp2)
        fade = min(1.0, t / 0.18) * min(1.0, (dur - t) / 0.30)
        chimes[i] = (chimes[i] + 0.16 * lp2) * fade
    write_wav(SFX_OUT / "wind_chime_peaceful.wav", chimes)

    # 39. meteor_whoosh.wav (high-altitude atmospheric satellite re-entry streak + plasma shimmer)
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    mwhoosh, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(2222)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        env = math.sin(math.pi * p) ** 1.25
        noise = rng.uniform(-1.0, 1.0)
        alpha = 0.04 + 0.28 * math.sin(math.pi * p)
        lp1 += alpha * (noise - lp1)
        lp2 += 0.08 * (lp1 - lp2)
        doppler_f = 680.0 - 460.0 * p
        ph += 2 * math.pi * doppler_f / SAMPLE_RATE
        shimmer = 0.22 * math.sin(ph) + 0.12 * math.sin(2.0 * ph)
        crackle = 0.18 * (noise - lp1) if rng.random() < 0.25 else 0.0
        mwhoosh.append(0.72 * ((lp1 - lp2 * 0.4) * 1.15 + shimmer + crackle) * env)
    write_wav(SFX_OUT / "meteor_whoosh.wav", mwhoosh)

    # 40. concrete_collapse.wav (rebar snaps + massive skyscraper concrete pancake collapse roar)
    dur = 2.65
    n = int(SAMPLE_RATE * dur)
    ccol, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(2323)
    cracks = [0.06, 0.22, 0.39, 0.58]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.12 * (noise - lp1)
        lp2 += 0.03 * (lp1 - lp2)
        crack_val = 0.0
        for ct in cracks:
            dt = t - ct
            if 0.0 <= dt < 0.16:
                crack_val += 0.65 * math.exp(-dt * 34.0) * (0.65 * noise + 0.35 * math.sin(2 * math.pi * 1120.0 * dt))
        dt_fall = max(0.0, t - 0.42)
        f_sub = 82.0 * math.exp(-dt_fall * 2.1) + 24.0
        ph += 2 * math.pi * f_sub / SAMPLE_RATE
        sub_boom = (0.75 * math.sin(ph) * math.exp(-dt_fall * 1.15)) if t >= 0.42 else 0.0
        debris_roar = (0.88 * lp1 * math.exp(-dt_fall * 0.72) + 0.52 * lp2 * math.exp(-dt_fall * 0.55)) if t >= 0.35 else 0.0
        fade = min(1.0, t / 0.01) * min(1.0, (dur - t) / 0.22)
        ccol.append(0.84 * (crack_val + sub_boom + debris_roar) * fade)
    write_wav(SFX_OUT / "concrete_collapse.wav", ccol)

    # 41. dam_flood.wav (concrete dam burst crack + roaring wall of rushing water)
    dur = 2.8
    n = int(SAMPLE_RATE * dur)
    dflood, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(2424)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.16 * (noise - lp1)
        lp2 += 0.035 * (lp1 - lp2)
        burst = 0.78 * math.exp(-t * 14.0) * (0.6 * noise + 0.4 * math.sin(2 * math.pi * 165.0 * t))
        dt_rush = max(0.0, t - 0.20)
        surge_env = min(1.0, dt_rush / 0.35) * math.exp(-dt_rush * 0.38)
        f_low = 62.0 + 14.0 * math.sin(2 * math.pi * 0.8 * t)
        ph += 2 * math.pi * f_low / SAMPLE_RATE
        water_roar = (0.85 * lp1 + 0.65 * lp2 + 0.25 * math.sin(ph)) * surge_env
        fade = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.25)
        dflood.append(0.80 * (burst + water_roar) * fade)
    write_wav(SFX_OUT / "dam_flood.wav", dflood)

    # 42. bgm_emotional_piano.wav (16s seamless bittersweet ambient felt piano progression)
    dur = 16.0
    n = int(SAMPLE_RATE * dur)
    piano = [0.0] * n
    # 4 bars x 4.0s: Fmaj7 -> G6 -> Em7 -> Am9
    progression = [
        {
            "bass": 87.31,  # F2
            "pad": [174.61, 220.00, 261.63, 329.63],
            "notes": [(0.0, 174.61), (0.65, 261.63), (1.30, 329.63), (2.00, 440.00), (2.75, 392.00), (3.35, 329.63)],
        },
        {
            "bass": 98.00,  # G2
            "pad": [196.00, 246.94, 293.66, 329.63],
            "notes": [(0.0, 196.00), (0.65, 293.66), (1.30, 329.63), (2.00, 493.88), (2.75, 440.00), (3.35, 392.00)],
        },
        {
            "bass": 82.41,  # E2
            "pad": [164.81, 196.00, 246.94, 293.66],
            "notes": [(0.0, 164.81), (0.65, 246.94), (1.30, 293.66), (2.00, 392.00), (2.75, 329.63), (3.35, 293.66)],
        },
        {
            "bass": 110.00, # A2
            "pad": [164.81, 196.00, 246.94, 261.63],
            "notes": [(0.0, 220.00), (0.65, 261.63), (1.30, 329.63), (2.00, 523.25), (2.75, 493.88), (3.35, 440.00)],
        },
    ]
    note_len = int(3.2 * SAMPLE_RATE)
    for bar_idx, bar in enumerate(progression):
        bar_offset = bar_idx * 4.0
        for rel_t, freq in bar["notes"]:
            st_i = int((bar_offset + rel_t) * SAMPLE_RATE)
            for j in range(note_len):
                idx = (st_i + j) % n
                dt = j / SAMPLE_RATE
                env = min(1.0, dt / 0.022) * math.exp(-dt * 1.18)
                felt_tone = (
                    0.72 * math.sin(2 * math.pi * freq * dt)
                    + 0.24 * math.sin(2 * math.pi * (freq * 2.0) * dt) * math.exp(-dt * 0.9)
                    + 0.08 * math.sin(2 * math.pi * (freq * 3.0) * dt) * math.exp(-dt * 1.8)
                    + 0.06 * math.sin(2 * math.pi * (freq * 1.0025) * dt)
                )
                piano[idx] += 0.16 * felt_tone * env

    for i in range(n):
        t = i / SAMPLE_RATE
        bar_idx = int(t // 4.0) % len(progression)
        bt = t % 4.0
        bar = progression[bar_idx]
        pad_env = math.sin(math.pi * (bt / 4.0)) ** 0.7
        pad_sum = sum(math.sin(2 * math.pi * pf * t) for pf in bar["pad"])
        bass_val = 0.55 * math.sin(2 * math.pi * bar["bass"] * t)
        fade_loop = min(1.0, t / 0.08) * min(1.0, (dur - t) / 0.08)
        piano[i] = max(-0.92, min(0.92, (piano[i] + 0.032 * (pad_sum + bass_val) * pad_env) * fade_loop))
    write_wav(SFX_OUT / "bgm_emotional_piano.wav", piano)

    # 43. finger_snap.wav (0.12s: sharp transient band-pass noise + 2.2kHz click)
    dur = 0.12
    n = int(SAMPLE_RATE * dur)
    snap, lp_hi, lp_lo = [], 0.0, 0.0
    rng = random.Random(5101)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp_hi += 0.58 * (noise - lp_hi)
        lp_lo += 0.22 * (noise - lp_lo)
        bp = lp_hi - lp_lo
        env_n = min(1.0, t / 0.0015) * math.exp(-t * 68.0)
        env_c = min(1.0, t / 0.001) * math.exp(-t * 95.0)
        click = (
            0.65 * math.sin(2 * math.pi * 2200.0 * t)
            + 0.28 * math.sin(2 * math.pi * 1450.0 * t)
            + 0.22 * math.sin(2 * math.pi * 3350.0 * t)
        ) * env_c
        snap.append(max(-0.95, min(0.95, 0.72 * (click + 1.45 * bp * env_n))))
    write_wav(SFX_OUT / "finger_snap.wav", snap)

    # 44. time_stop.wav (0.95s: sub-bass pitch drop 180Hz -> 32Hz + reverse-like metallic shimmer)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    tstop, ph_sub = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f_sub = 32.0 + 148.0 * math.exp(-t * 5.2)
        ph_sub += 2 * math.pi * f_sub / SAMPLE_RATE
        sub_env = min(1.0, t / 0.012) * math.exp(-t * 2.15)
        sub = math.tanh(1.35 * (0.82 * math.sin(ph_sub) + 0.28 * math.sin(2.0 * ph_sub))) * sub_env

        # Reverse-like shimmer peaking around 0.28s then cutting sharply into vacuum
        if t < 0.30:
            shim_env = ((t / 0.30) ** 2.4)
        else:
            shim_env = math.exp(-(t - 0.30) * 6.5)
        shimmer = (
            0.35 * math.sin(2 * math.pi * (880.0 - 240.0 * p) * t)
            + 0.28 * math.sin(2 * math.pi * (1318.5 - 320.0 * p) * t)
            + 0.20 * math.sin(2 * math.pi * (2110.0 - 480.0 * p) * t)
            + 0.14 * math.sin(2 * math.pi * 3140.0 * t)
        ) * shim_env
        fade = min(1.0, t / 0.006) * min(1.0, (dur - t) / 0.05)
        tstop.append(max(-0.95, min(0.95, (0.68 * sub + 0.34 * shimmer) * fade)))
    write_wav(SFX_OUT / "time_stop.wav", tstop)

    # 45. time_resume.wav (0.75s: pitch sweep up 45Hz -> 320Hz + light glass chime)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    tres, ph_up = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f_up = 45.0 + 275.0 * (p ** 1.35)
        ph_up += 2 * math.pi * f_up / SAMPLE_RATE
        up_env = min(1.0, t / 0.04) * math.exp(-max(0.0, t - 0.18) * 3.8)
        sweep = (0.75 * math.sin(ph_up) + 0.25 * math.sin(2.0 * ph_up)) * up_env

        dt_chime = max(0.0, t - 0.14)
        chime_env = (min(1.0, dt_chime / 0.008) * math.exp(-dt_chime * 5.6)) if t >= 0.14 else 0.0
        chime = (
            0.46 * math.sin(2 * math.pi * 1567.98 * dt_chime)
            + 0.32 * math.sin(2 * math.pi * 2093.00 * dt_chime)
            + 0.22 * math.sin(2 * math.pi * 2637.02 * dt_chime)
            + 0.14 * math.sin(2 * math.pi * 3135.96 * dt_chime)
        ) * chime_env
        fade = min(1.0, t / 0.008) * min(1.0, (dur - t) / 0.04)
        tres.append(max(-0.95, min(0.95, (0.48 * sweep + 0.42 * chime) * fade)))
    write_wav(SFX_OUT / "time_resume.wav", tres)

    # 46. clock_tick.wav (0.20s: sharp dry mechanical clock tick)
    dur = 0.20
    n = int(SAMPLE_RATE * dur)
    ctick = []
    rng = random.Random(6202)
    for i in range(n):
        t = i / SAMPLE_RATE
        env1 = min(1.0, t / 0.0008) * math.exp(-t * 175.0)
        tick1 = (
            0.55 * math.sin(2 * math.pi * 2650.0 * t)
            + 0.35 * math.sin(2 * math.pi * 4180.0 * t)
            + 0.25 * rng.uniform(-1.0, 1.0)
        ) * env1
        dt2 = max(0.0, t - 0.022)
        env2 = (min(1.0, dt2 / 0.0008) * math.exp(-dt2 * 210.0)) if t >= 0.022 else 0.0
        tick2 = (
            0.42 * math.sin(2 * math.pi * 3100.0 * dt2)
            + 0.20 * rng.uniform(-1.0, 1.0)
        ) * env2
        ctick.append(max(-0.95, min(0.95, 0.78 * (tick1 + 0.52 * tick2))))
    write_wav(SFX_OUT / "clock_tick.wav", ctick)

    # 47. cash_ding.wav (0.45s: bright incoming transfer / cha-ching chime 1568Hz -> 2093Hz)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    cding = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # First metallic note: G6 (1568Hz)
        env1 = min(1.0, t / 0.004) * math.exp(-t * 14.0)
        n1 = (
            0.56 * math.sin(2 * math.pi * 1568.0 * t)
            + 0.28 * math.sin(2 * math.pi * 3136.0 * t)
            + 0.14 * math.sin(2 * math.pi * 4704.0 * t)
        ) * env1
        # Second bright resolving note: C7 (2093Hz) starting at 0.105s
        dt2 = max(0.0, t - 0.105)
        env2 = (min(1.0, dt2 / 0.004) * math.exp(-dt2 * 10.5)) if t >= 0.105 else 0.0
        n2 = (
            0.62 * math.sin(2 * math.pi * 2093.0 * dt2)
            + 0.30 * math.sin(2 * math.pi * 4186.0 * dt2)
            + 0.16 * math.sin(2 * math.pi * 6279.0 * dt2)
        ) * env2
        fade = min(1.0, (dur - t) / 0.03)
        cding.append(max(-0.95, min(0.95, 0.62 * (n1 + n2) * fade)))
    write_wav(SFX_OUT / "cash_ding.wav", cding)

    # 48. price_spike.wav (0.55s: 6 rapid ascending digital blips 400Hz -> 1400Hz)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    pspike = [0.0] * n
    step_freqs = [400.0, 560.0, 740.0, 940.0, 1160.0, 1400.0]
    step_spacing = 0.082
    blip_dur = 0.078
    for s_idx, freq in enumerate(step_freqs):
        st_i = int(s_idx * step_spacing * SAMPLE_RATE)
        blen = int(blip_dur * SAMPLE_RATE)
        for j in range(blen):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.003) * math.exp(-dt * 28.0)
            tone = (
                0.70 * math.sin(2 * math.pi * freq * dt)
                + 0.25 * math.sin(2 * math.pi * (freq * 2.0) * dt)
                + 0.10 * math.sin(2 * math.pi * (freq * 3.0) * dt)
            )
            pspike[idx] += 0.55 * tone * env
    for i in range(n):
        t = i / SAMPLE_RATE
        fade = min(1.0, (dur - t) / 0.025)
        pspike[i] = max(-0.95, min(0.95, pspike[i] * fade))
    write_wav(SFX_OUT / "price_spike.wav", pspike)

    # 49. alarm_crisis.wav (0.70s: heavy sub-bass thud + twin low warning pulses)
    dur = 0.70
    n = int(SAMPLE_RATE * dur)
    acrisis, ph_sub = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Sub-bass thud sweeping 115Hz -> 34Hz
        f_sub = 34.0 + 81.0 * math.exp(-t * 9.0)
        ph_sub += 2 * math.pi * f_sub / SAMPLE_RATE
        thud = 0.78 * math.sin(ph_sub) * min(1.0, t / 0.005) * math.exp(-t * 4.5)
        # Low ominous warning double-pulse (0.06..0.32s & 0.36..0.64s)
        pulse_val = 0.0
        for st, pdur, f_warn in [(0.06, 0.26, 175.0), (0.36, 0.28, 165.0)]:
            dt = t - st
            if 0.0 <= dt < pdur:
                penv = math.sin(math.pi * (dt / pdur)) ** 0.7
                warn_wave = (
                    0.55 * math.sin(2 * math.pi * f_warn * dt)
                    + 0.32 * math.sin(2 * math.pi * (f_warn * 1.5) * dt)
                    + 0.18 * math.sin(2 * math.pi * (f_warn * 2.0) * dt)
                )
                pulse_val += 0.44 * warn_wave * penv
        fade = min(1.0, (dur - t) / 0.04)
        acrisis.append(max(-0.95, min(0.95, (thud + pulse_val) * fade)))
    write_wav(SFX_OUT / "alarm_crisis.wav", acrisis)

    # 50. paper_wind.wav (0.80s: smooth filtered noise sweep + paper flutter rustle)
    dur = 0.80
    n = int(SAMPLE_RATE * dur)
    pwind, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(6304)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        alpha_hi = 0.18 + 0.24 * math.sin(math.pi * p)
        alpha_lo = 0.04 + 0.06 * math.sin(math.pi * p)
        lp1 += alpha_hi * (noise - lp1)
        lp2 += alpha_lo * (lp1 - lp2)
        bp = lp1 - lp2 * 0.75
        flutter = 0.68 + 0.32 * math.sin(2 * math.pi * 13.5 * t) * math.sin(2 * math.pi * 21.0 * t + 0.8)
        env = (math.sin(math.pi * p) ** 1.05) * min(1.0, t / 0.04) * min(1.0, (dur - t) / 0.06)
        pwind.append(max(-0.95, min(0.95, 1.15 * bp * flutter * env)))
    write_wav(SFX_OUT / "paper_wind.wav", pwind)

    # 51. xray_scan.wav (0.60s: smooth frequency sweep + futuristic X-ray scanner hum)
    dur = 0.60
    n = int(SAMPLE_RATE * dur)
    xscan, ph_sw, ph_hm = [], 0.0, 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f_sweep = 380.0 + 1300.0 * math.sin(math.pi * min(1.0, p * 0.85))
        ph_sw += 2 * math.pi * f_sweep / SAMPLE_RATE
        sweep = (0.55 * math.sin(ph_sw) + 0.22 * math.sin(2.0 * ph_sw)) * (math.sin(math.pi * p) ** 0.75)
        f_hum = 110.0 + 18.0 * math.sin(2 * math.pi * 6.0 * t)
        ph_hm += 2 * math.pi * f_hum / SAMPLE_RATE
        hum = 0.48 * math.sin(ph_hm) + 0.30 * math.sin(1.5 * ph_hm) + 0.16 * math.sin(3.0 * ph_hm)
        env = min(1.0, t / 0.025) * min(1.0, (dur - t) / 0.08)
        xscan.append(max(-0.95, min(0.95, 0.56 * (0.68 * sweep + 0.48 * hum) * env)))
    write_wav(SFX_OUT / "xray_scan.wav", xscan)

    # 52. heartbeat_fast.wav (1.20s: 3x rapid low-pass lub-dub heartbeat)
    dur = 1.20
    n = int(SAMPLE_RATE * dur)
    hbfast, lp = [], 0.0
    beat_starts = [0.06, 0.44, 0.82]
    for i in range(n):
        t = i / SAMPLE_RATE
        raw = 0.0
        for bs in beat_starts:
            b1 = 0.90 * math.exp(-((t - bs) / 0.036) ** 2) * math.sin(2 * math.pi * 58.0 * t)
            b2 = 0.72 * math.exp(-((t - (bs + 0.12)) / 0.034) ** 2) * math.sin(2 * math.pi * 47.0 * t)
            raw += b1 + b2
        lp += 0.16 * (raw - lp)
        fade = min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.05)
        hbfast.append(max(-0.95, min(0.95, 0.84 * lp * fade)))
    write_wav(SFX_OUT / "heartbeat_fast.wav", hbfast)

    # 53. stamp_slam.wav (0.25s: crisp folder/contract slam impact)
    dur = 0.25
    n = int(SAMPLE_RATE * dur)
    sslam, lp, ph = [], 0.0, 0.0
    rng = random.Random(7401)
    for i in range(n):
        t = i / SAMPLE_RATE
        f_thump = 44.0 + 135.0 * math.exp(-t * 28.0)
        ph += 2 * math.pi * f_thump / SAMPLE_RATE
        thump = 0.82 * math.sin(ph) * math.exp(-t * 14.0)
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.28 * (noise - lp)
        paper_slap = 0.65 * (noise - lp * 0.45) * math.exp(-t * 38.0)
        attack = min(1.0, t / 0.002)
        fade = min(1.0, (dur - t) / 0.025)
        sslam.append(max(-0.95, min(0.95, 0.80 * (thump + paper_slap) * attack * fade)))
    write_wav(SFX_OUT / "stamp_slam.wav", sslam)

    # 54. alarm_short.wav (0.45s: 2x short CCTV warning beeps)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    ashort = []
    for i in range(n):
        t = i / SAMPLE_RATE
        val = 0.0
        for st, bdur in [(0.02, 0.15), (0.23, 0.16)]:
            dt = t - st
            if 0.0 <= dt < bdur:
                env = min(1.0, dt / 0.008) * min(1.0, (bdur - dt) / 0.015)
                tone = (
                    0.62 * math.sin(2 * math.pi * 1480.0 * dt)
                    + 0.34 * math.sin(2 * math.pi * 2220.0 * dt)
                )
                val += 0.56 * tone * env
        ashort.append(max(-0.95, min(0.95, val)))
    write_wav(SFX_OUT / "alarm_short.wav", ashort)

    # 55. sub_thud.wav (0.90s: gentle dramatic bass drop for plot twist)
    dur = 0.90
    n = int(SAMPLE_RATE * dur)
    sthud, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f_sub = 32.0 + 88.0 * math.exp(-t * 4.8)
        ph += 2 * math.pi * f_sub / SAMPLE_RATE
        sub = 0.85 * math.sin(ph) * math.exp(-t * 2.4)
        undertone = 0.24 * math.sin(2 * math.pi * 65.41 * t) * math.exp(-t * 3.1)
        env = min(1.0, t / 0.014) * min(1.0, (dur - t) / 0.09)
        sthud.append(max(-0.95, min(0.95, 0.82 * (sub + undertone) * env)))
    write_wav(SFX_OUT / "sub_thud.wav", sthud)

    # 56. phone_vibrate.wav (0.75s: 2 short smartphone vibration pulses, low-freq 120Hz buzz)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    pvib = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p1 = min(1.0, max(0.0, t - 0.04) / 0.015) * min(1.0, max(0.0, 0.28 - t) / 0.025) if 0.04 <= t <= 0.28 else 0.0
        p2 = min(1.0, max(0.0, t - 0.40) / 0.015) * min(1.0, max(0.0, 0.68 - t) / 0.025) if 0.40 <= t <= 0.68 else 0.0
        gate = max(p1, p2)
        buzz = (
            0.66 * math.sin(2 * math.pi * 120.0 * t)
            + 0.26 * math.sin(2 * math.pi * 240.0 * t)
            + 0.14 * math.sin(2 * math.pi * 360.0 * t)
            + 0.08 * math.sin(2 * math.pi * 60.0 * t)
        )
        pvib.append(max(-0.95, min(0.95, 0.76 * buzz * gate)))
    write_wav(SFX_OUT / "phone_vibrate.wav", pvib)

    # 57. page_flip.wav (0.30s: filtered white noise sweep resembling crisp paper page flip)
    dur = 0.30
    n = int(SAMPLE_RATE * dur)
    pflip, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(8810)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        alpha_hi = 0.22 + 0.36 * math.sin(math.pi * p)
        alpha_lo = 0.06 + 0.10 * p
        lp1 += alpha_hi * (noise - lp1)
        lp2 += alpha_lo * (lp1 - lp2)
        bp = lp1 - lp2 * 0.72
        env = (math.sin(math.pi * p) ** 1.15) * min(1.0, t / 0.015) * min(1.0, (dur - t) / 0.03)
        pflip.append(max(-0.95, min(0.95, 1.25 * bp * env)))
    write_wav(SFX_OUT / "page_flip.wav", pflip)

    # 58. camera_flash.wav (0.25s: sharp shutter click + soft flash capacitor chime)
    dur = 0.25
    n = int(SAMPLE_RATE * dur)
    cflash, lp = [], 0.0
    rng = random.Random(9921)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.42 * (noise - lp)
        shutter = (0.72 * (noise - lp * 0.4) + 0.35 * math.sin(2 * math.pi * 1950.0 * t)) * math.exp(-t * 85.0)
        dt_chime = max(0.0, t - 0.025)
        chime_env = (min(1.0, dt_chime / 0.005) * math.exp(-dt_chime * 18.0)) if t >= 0.025 else 0.0
        chime = (
            0.34 * math.sin(2 * math.pi * 2489.0 * dt_chime)
            + 0.16 * math.sin(2 * math.pi * 3733.0 * dt_chime)
        ) * chime_env
        fade = min(1.0, (dur - t) / 0.02)
        cflash.append(max(-0.95, min(0.95, 0.78 * (shutter + chime) * fade)))
    write_wav(SFX_OUT / "camera_flash.wav", cflash)

    # 59. whoosh_cold_in.wav (0.55s: icy sweeping cold breeze rush)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    wcold, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(10101)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.08 + 0.34 * p) * (noise - lp1)
        lp2 += 0.06 * (lp1 - lp2)
        ph += 2 * math.pi * (520.0 + 780.0 * p) / SAMPLE_RATE
        whistle = 0.14 * math.sin(ph) * (math.sin(math.pi * p) ** 1.4)
        env = (math.sin(math.pi * p) ** 1.3) * min(1.0, t / 0.02)
        wcold.append(max(-0.95, min(0.95, 0.72 * ((lp1 - lp2 * 0.6) * 1.4 + whistle) * env)))
    write_wav(SFX_OUT / "whoosh_cold_in.wav", wcold)

    # 60. whoosh_wind.wav (0.75s: crisp cold winter gust)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    wwind, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(10102)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.05 + 0.18 * math.sin(math.pi * p)) * (noise - lp1)
        lp2 += 0.035 * (lp1 - lp2)
        env = math.sin(math.pi * p) ** 1.1
        wwind.append(max(-0.95, min(0.95, 0.78 * (lp1 - lp2 * 0.5) * 1.3 * env)))
    write_wav(SFX_OUT / "whoosh_wind.wav", wwind)

    # 61. whoosh_transition.wav (0.45s: clean airy scene transition whoosh)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    wtran, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(10103)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.04 + 0.28 * math.sin(math.pi * p)) * (noise - lp1)
        lp2 += 0.04 * (lp1 - lp2)
        env = math.sin(math.pi * p) ** 1.4
        wtran.append(max(-0.95, min(0.95, 0.70 * (lp1 - lp2 * 0.45) * 1.35 * env)))
    write_wav(SFX_OUT / "whoosh_transition.wav", wtran)

    # 62. shiver_wind_soft.wav (0.95s: chilly trembling air draft)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    shw, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(10104)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        trem = 0.65 + 0.35 * math.sin(2 * math.pi * 11.0 * t)
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.09 * (noise - lp1)
        lp2 += 0.025 * (lp1 - lp2)
        env = (math.sin(math.pi * p) ** 0.85) * trem
        shw.append(max(-0.95, min(0.95, 0.62 * (lp1 - lp2 * 0.4) * env)))
    write_wav(SFX_OUT / "shiver_wind_soft.wav", shw)

    # 63. wind_howl_low.wav (1.80s: deep eerie winter wind howl)
    dur = 1.80
    n = int(SAMPLE_RATE * dur)
    whowl, lp1, ph = [], 0.0, 0.0
    rng = random.Random(10105)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.03 + 0.04 * math.sin(math.pi * p)) * (noise - lp1)
        ph += 2 * math.pi * (145.0 + 65.0 * math.sin(math.pi * p)) / SAMPLE_RATE
        howl = 0.25 * math.sin(ph) * (0.7 + 0.3 * math.sin(2 * math.pi * 1.8 * t))
        env = math.sin(math.pi * p) ** 0.9
        whowl.append(max(-0.95, min(0.95, 0.72 * (lp1 * 1.4 + howl) * env)))
    write_wav(SFX_OUT / "wind_howl_low.wav", whowl)

    # 64. wood_creak_heavy.wav (0.85s: strained wooden roof beam creak)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    wcreak, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        pulse = 0.45 + 0.55 * max(0.0, math.sin(2 * math.pi * (14.0 - 6.0 * p) * t))
        f = 135.0 + 48.0 * math.sin(2 * math.pi * 2.2 * t)
        ph += 2 * math.pi * f / SAMPLE_RATE
        body = 0.55 * math.sin(ph) + 0.32 * math.sin(2.0 * ph) + 0.18 * math.sin(3.1 * ph)
        env = (math.sin(math.pi * p) ** 0.7) * pulse
        wcreak.append(max(-0.95, min(0.95, 0.68 * body * env)))
    write_wav(SFX_OUT / "wood_creak_heavy.wav", wcreak)

    # 65. roof_crash_muted.wav (0.95s: muffled heavy roof/tile thud & debris rumble)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    rcrash, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(10106)
    for i in range(n):
        t = i / SAMPLE_RATE
        f_sub = 98.0 * math.exp(-t * 5.2) + 28.0
        ph += 2 * math.pi * f_sub / SAMPLE_RATE
        thud = 0.78 * math.sin(ph) * min(1.0, t / 0.008) * math.exp(-t * 3.8)
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.11 * (noise - lp1)
        lp2 += 0.04 * (lp1 - lp2)
        debris = 0.64 * lp1 * math.exp(-t * 2.4) + 0.35 * (noise - lp1) * math.exp(-t * 9.0)
        fade = min(1.0, (dur - t) / 0.08)
        rcrash.append(max(-0.95, min(0.95, 0.78 * (thud + debris) * fade)))
    write_wav(SFX_OUT / "roof_crash_muted.wav", rcrash)

    # 66. bass_thud.wav (0.75s: crisp deep cinematic bass impact)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    bthud, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f_sub = 28.0 + 96.0 * math.exp(-t * 7.5)
        ph += 2 * math.pi * f_sub / SAMPLE_RATE
        sub = 0.88 * math.sin(ph) * min(1.0, t / 0.006) * math.exp(-t * 3.0)
        fade = min(1.0, (dur - t) / 0.05)
        bthud.append(max(-0.95, min(0.95, 0.85 * sub * fade)))
    write_wav(SFX_OUT / "bass_thud.wav", bthud)

    # 67. ice_chime.wav (0.85s: sparkling crystalline ice chime)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    ichime = [0.0] * n
    for st, freq, amp in [(0.0, 1567.98, 0.42), (0.09, 2093.0, 0.38), (0.20, 2637.02, 0.34)]:
        st_i = int(st * SAMPLE_RATE)
        clen = int(0.65 * SAMPLE_RATE)
        for j in range(clen):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.004) * math.exp(-dt * 7.2)
            tone = 0.65 * math.sin(2 * math.pi * freq * dt) + 0.35 * math.sin(2 * math.pi * freq * 2.01 * dt)
            ichime[idx] += amp * tone * env
    write_wav(SFX_OUT / "ice_chime.wav", [max(-0.95, min(0.95, x)) for x in ichime])

    # 68. ice_crack_soft.wav (0.55s: crisp frosted plant & ice crackle)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    icrack = [0.0] * n
    rng = random.Random(10107)
    for st in [0.02, 0.14, 0.28, 0.38]:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.11 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            snap = (0.65 * rng.uniform(-1.0, 1.0) + 0.35 * math.sin(2 * math.pi * 2450.0 * dt)) * math.exp(-dt * 48.0)
            icrack[idx] += 0.68 * snap
    write_wav(SFX_OUT / "ice_crack_soft.wav", [max(-0.95, min(0.95, x)) for x in icrack])

    # 69. pipe_burst_crack.wav (0.75s: sharp PVC rupture snap + pressurized ice spray)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    pburst, lp = [], 0.0
    rng = random.Random(10108)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.18 * (noise - lp)
        crack = (0.8 * noise + 0.45 * math.sin(2 * math.pi * 1650.0 * t)) * math.exp(-t * 36.0)
        spray = 0.55 * (noise - lp * 0.5) * math.exp(-max(0.0, t - 0.05) * 4.5) * (1.0 if t > 0.03 else 0.0)
        thump = 0.52 * math.sin(2 * math.pi * 115.0 * t) * math.exp(-t * 18.0)
        pburst.append(max(-0.95, min(0.95, 0.76 * (crack + spray + thump))))
    write_wav(SFX_OUT / "pipe_burst_crack.wav", pburst)

    # 70. camera_shutter.wav (0.20s: crisp mechanical smartphone/SLR shutter double click)
    dur = 0.20
    n = int(SAMPLE_RATE * dur)
    cshutter = []
    rng = random.Random(10109)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        c1 = (0.72 * noise + 0.38 * math.sin(2 * math.pi * 2400.0 * t)) * math.exp(-t * 110.0)
        dt2 = max(0.0, t - 0.055)
        c2 = ((0.64 * noise + 0.32 * math.sin(2 * math.pi * 1850.0 * dt2)) * math.exp(-dt2 * 95.0)) if t >= 0.055 else 0.0
        cshutter.append(max(-0.95, min(0.95, 0.75 * (c1 + c2))))
    write_wav(SFX_OUT / "camera_shutter.wav", cshutter)

    # 71. car_horn_distant.wav (0.75s: distant muffled dual-tone traffic horn in snow)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    chorn = []
    for i in range(n):
        t = i / SAMPLE_RATE
        gate = 1.0 if (0.04 <= t <= 0.28 or 0.36 <= t <= 0.70) else 0.0
        tone = 0.52 * math.sin(2 * math.pi * 392.0 * t) + 0.44 * math.sin(2 * math.pi * 493.88 * t) + 0.14 * math.sin(2 * math.pi * 784.0 * t)
        env = min(1.0, t / 0.025) * min(1.0, (dur - t) / 0.04) * gate
        chorn.append(max(-0.95, min(0.95, 0.36 * tone * env)))
    write_wav(SFX_OUT / "car_horn_distant.wav", chorn)

    # 72. tire_skid_ice.wav (0.95s: slippery sliding tire on black ice + curb thump)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    tskid, lp1, lp2, ph = [], 0.0, 0.0, 0.0
    rng = random.Random(10110)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.32 * (noise - lp1)
        lp2 += 0.12 * (lp1 - lp2)
        f_squeal = 780.0 - 240.0 * p + 25.0 * math.sin(2 * math.pi * 9.0 * t)
        ph += 2 * math.pi * f_squeal / SAMPLE_RATE
        squeal = (0.38 * math.sin(ph) + 0.58 * (lp1 - lp2)) * (math.sin(math.pi * min(1.0, p * 1.15)) ** 0.7)
        dt_hit = max(0.0, t - 0.76)
        hit = (0.68 * math.sin(2 * math.pi * 68.0 * dt_hit) * math.exp(-dt_hit * 14.0)) if t >= 0.76 else 0.0
        tskid.append(max(-0.95, min(0.95, 0.65 * (squeal + hit))))
    write_wav(SFX_OUT / "tire_skid_ice.wav", tskid)

    # 73. electric_spark.wav (0.70s: PLN transformer arc snaps + 50Hz hum)
    dur = 0.70
    n = int(SAMPLE_RATE * dur)
    espark = []
    rng = random.Random(10111)
    for i in range(n):
        t = i / SAMPLE_RATE
        hum = (0.35 * math.sin(2 * math.pi * 100.0 * t) + 0.25 * math.sin(2 * math.pi * 300.0 * t)) * math.exp(-t * 3.0)
        burst = 1.0 if (0.0 <= t < 0.18 or 0.26 <= t < 0.45 or 0.52 <= t < 0.65) else 0.12
        zap = rng.uniform(-1.0, 1.0) if rng.random() < 0.42 else 0.0
        espark.append(max(-0.95, min(0.95, 0.62 * (hum + 0.75 * zap * burst) * min(1.0, (dur - t) / 0.04))))
    write_wav(SFX_OUT / "electric_spark.wav", espark)

    # 74. faucet_squeak.wav (0.50s: stiff metal faucet valve twist squeak)
    dur = 0.50
    n = int(SAMPLE_RATE * dur)
    fsq, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        gate = 1.0 if (0.04 <= t <= 0.18 or 0.26 <= t <= 0.42) else 0.0
        f = 920.0 + 380.0 * math.sin(2 * math.pi * 5.0 * t)
        ph += 2 * math.pi * f / SAMPLE_RATE
        squeak = (0.55 * math.sin(ph) + 0.28 * math.sin(1.98 * ph)) * gate * min(1.0, (dur - t) / 0.03)
        fsq.append(max(-0.95, min(0.95, 0.48 * squeak)))
    write_wav(SFX_OUT / "faucet_squeak.wav", fsq)

    # 75. fire_crackle_low.wav (1.40s: warm low charcoal/wood stove crackle)
    dur = 1.40
    n = int(SAMPLE_RATE * dur)
    fcrack, lp = [], 0.0
    rng = random.Random(10112)
    pop_times = [0.12, 0.34, 0.58, 0.77, 1.02, 1.24]
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.05 * (noise - lp)
        bed = 0.32 * lp * math.sin(math.pi * (t / dur)) ** 0.5
        pops = 0.0
        for pt in pop_times:
            dt = t - pt
            if 0.0 <= dt < 0.04:
                pops += 0.65 * noise * math.exp(-dt * 95.0)
        fade = min(1.0, t / 0.06) * min(1.0, (dur - t) / 0.12)
        fcrack.append(max(-0.95, min(0.95, 0.64 * (bed + pops) * fade)))
    write_wav(SFX_OUT / "fire_crackle_low.wav", fcrack)

    # 76. heartbeat_low_pulse.wav (1.10s: deep muffled anxious double heartbeat)
    dur = 1.10
    n = int(SAMPLE_RATE * dur)
    hbp = []
    for i in range(n):
        t = i / SAMPLE_RATE
        val = 0.0
        for st in (0.08, 0.56):
            b1 = 0.90 * math.exp(-((t - st) / 0.045) ** 2) * math.sin(2 * math.pi * 48.0 * t)
            b2 = 0.70 * math.exp(-((t - (st + 0.14)) / 0.04) ** 2) * math.sin(2 * math.pi * 42.0 * t)
            val += b1 + b2
        hbp.append(max(-0.95, min(0.95, 0.80 * val)))
    write_wav(SFX_OUT / "heartbeat_low_pulse.wav", hbp)

    # 77. sun_swell_cinematic.wav (1.35s: glowing golden major chord swell)
    dur = 1.35
    n = int(SAMPLE_RATE * dur)
    sswell = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        swell = (p ** 1.4) * min(1.0, (dur - t) / 0.18)
        chord = (
            0.35 * math.sin(2 * math.pi * 261.63 * t)
            + 0.30 * math.sin(2 * math.pi * 329.63 * t)
            + 0.28 * math.sin(2 * math.pi * 392.00 * t)
            + 0.25 * math.sin(2 * math.pi * 523.25 * t)
        )
        sswell.append(max(-0.95, min(0.95, 0.58 * chord * swell)))
    write_wav(SFX_OUT / "sun_swell_cinematic.wav", sswell)

    # 78. water_rush_flood.wav (1.85s: massive flash flood meltwater surge)
    dur = 1.85
    n = int(SAMPLE_RATE * dur)
    wflood, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(10113)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.16 * (noise - lp1)
        lp2 += 0.04 * (lp1 - lp2)
        env = min(1.0, t / 0.18) * min(1.0, (dur - t) / 0.25)
        roar = (0.78 * lp1 + 0.55 * lp2 + 0.22 * math.sin(2 * math.pi * (58.0 + 12.0 * math.sin(3.0 * t)) * t))
        wflood.append(max(-0.95, min(0.95, 0.72 * roar * env * (0.75 + 0.25 * math.sin(math.pi * p)))))
    write_wav(SFX_OUT / "water_rush_flood.wav", wflood)

    # 79. ding_soft.wav (0.60s: soft warm CTA bell ding)
    dur = 0.60
    n = int(SAMPLE_RATE * dur)
    dsoft = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.008) * math.exp(-t * 5.8)
        tone = 0.58 * math.sin(2 * math.pi * 783.99 * t) + 0.26 * math.sin(2 * math.pi * 1567.98 * t)
        dsoft.append(max(-0.95, min(0.95, 0.42 * tone * env)))
    write_wav(SFX_OUT / "ding_soft.wav", dsoft)

    # 80-83. Seamless Ghibli Winter BGM Moods (4 loops for chapters[].bgm_mood)
    # 80. ghibli_cold_piano_tension.wav (12s icy felt piano motif)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gpiano = [0.0] * n
    cold_bars = [
        (0.0, 220.00), (0.75, 261.63), (1.50, 329.63), (2.25, 440.00),
        (3.0, 196.00), (3.75, 246.94), (4.50, 293.66), (5.25, 392.00),
        (6.0, 174.61), (6.75, 220.00), (7.50, 261.63), (8.25, 349.23),
        (9.0, 164.81), (9.75, 246.94), (10.50, 329.63), (11.25, 392.00),
    ]
    for st, freq in cold_bars:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(2.2 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.018) * math.exp(-dt * 1.45)
            gpiano[idx] += 0.14 * (0.72 * math.sin(2 * math.pi * freq * dt) + 0.22 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.2)) * env
    write_wav(SFX_OUT / "ghibli_cold_piano_tension.wav", [max(-0.9, min(0.9, x)) for x in gpiano])

    # 81. ghibli_urgent_strings.wav (12s pulsing stringostinato)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gstr = []
    str_roots = [220.00, 196.00, 174.61, 164.81]
    for i in range(n):
        t = i / SAMPLE_RATE
        bar = int(t // 3.0) % 4
        bt = t % 0.5
        pulse = min(1.0, bt / 0.04) * math.exp(-bt * 3.8)
        f = str_roots[bar]
        val = (0.45 * math.sin(2 * math.pi * f * t) + 0.28 * math.sin(2 * math.pi * f * 1.5 * t) + 0.18 * math.sin(2 * math.pi * f * 0.5 * t))
        fade = min(1.0, t / 0.08) * min(1.0, (dur - t) / 0.08)
        gstr.append(max(-0.9, min(0.9, 0.085 * val * (0.45 + 0.55 * pulse) * fade)))
    write_wav(SFX_OUT / "ghibli_urgent_strings.wav", gstr)

    # 82. ghibli_dark_cello_drone.wav (12s low brooding winter cello drone)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gcello = []
    for i in range(n):
        t = i / SAMPLE_RATE
        swell = 0.65 + 0.35 * math.sin(2 * math.pi * (t / 3.0))
        drone = 0.58 * math.sin(2 * math.pi * 65.41 * t) + 0.34 * math.sin(2 * math.pi * 98.00 * t) + 0.16 * math.sin(2 * math.pi * 155.56 * t)
        fade = min(1.0, t / 0.10) * min(1.0, (dur - t) / 0.10)
        gcello.append(max(-0.9, min(0.9, 0.095 * drone * swell * fade)))
    write_wav(SFX_OUT / "ghibli_dark_cello_drone.wav", gcello)

    # 83. ghibli_climax_to_warm_resolve.wav (12s bright sunlit Ghibli warm resolve chords)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gwarm = []
    warm_chords = [
        [261.63, 329.63, 392.00],  # C
        [196.00, 293.66, 392.00],  # G
        [220.00, 261.63, 329.63],  # Am
        [174.61, 261.63, 349.23],  # F
    ]
    for i in range(n):
        t = i / SAMPLE_RATE
        bar = int(t // 3.0) % 4
        bt = t % 3.0
        env = min(1.0, bt / 0.15) * math.exp(-bt * 0.42)
        s = sum(math.sin(2 * math.pi * f * t) for f in warm_chords[bar])
        fade = min(1.0, t / 0.08) * min(1.0, (dur - t) / 0.08)
        gwarm.append(max(-0.9, min(0.9, 0.068 * s * env * fade)))
    write_wav(SFX_OUT / "ghibli_climax_to_warm_resolve.wav", gwarm)

    # 84. bell_drop_soft.wav (0.48s: small cat collar bell clink + soft wooden surface drop)
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    bdrop = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Initial metallic cat bell ring (high harmonic pair) + small bounce at 0.14s
        b1 = math.exp(-t * 14.0) * (
            0.48 * math.sin(2 * math.pi * 2840.0 * t)
            + 0.28 * math.sin(2 * math.pi * 4280.0 * t)
        )
        dt2 = max(0.0, t - 0.14)
        b2 = (
            math.exp(-dt2 * 18.0) * (
                0.30 * math.sin(2 * math.pi * 2920.0 * dt2)
                + 0.18 * math.sin(2 * math.pi * 4350.0 * dt2)
            )
            if t >= 0.14
            else 0.0
        )
        thud = 0.25 * math.exp(-t * 48.0) * math.sin(2 * math.pi * 210.0 * t)
        fade = min(1.0, t / 0.003) * min(1.0, (dur - t) / 0.04)
        bdrop.append(max(-0.95, min(0.95, 0.72 * (b1 + b2 + thud) * fade)))
    write_wav(SFX_OUT / "bell_drop_soft.wav", bdrop)

    # 85. low_tension_boom.wav (1.20s: dramatic deep tension boom + ominous undertone)
    dur = 1.20
    n = int(SAMPLE_RATE * dur)
    ltboom, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 28.0 + 92.0 * math.exp(-t * 5.0)
        ph += 2 * math.pi * f / SAMPLE_RATE
        sub = 0.88 * math.sin(ph) * math.exp(-t * 2.1)
        drone = 0.26 * math.sin(2 * math.pi * 55.0 * t) * math.exp(-t * 1.5)
        fade = min(1.0, t / 0.008) * min(1.0, (dur - t) / 0.08)
        ltboom.append(max(-0.95, min(0.95, 0.85 * (sub + drone) * fade)))
    write_wav(SFX_OUT / "low_tension_boom.wav", ltboom)

    # 86. door_chime_minimarket.wav (0.70s: 2-note Indonesian minimarket entry chime)
    dur = 0.70
    n = int(SAMPLE_RATE * dur)
    dchime = [0.0] * n
    for st, freq, amp in [(0.02, 1046.50, 0.46), (0.20, 783.99, 0.42)]:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.45 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.005) * math.exp(-dt * 6.5)
            tone = 0.70 * math.sin(2 * math.pi * freq * dt) + 0.22 * math.sin(2 * math.pi * freq * 2.0 * dt)
            dchime[idx] += amp * tone * env
    write_wav(SFX_OUT / "door_chime_minimarket.wav", [max(-0.95, min(0.95, x)) for x in dchime])

    # 87. morning_breeze_soft.wav (1.10s: gentle warm morning courtyard breeze)
    dur = 1.10
    n = int(SAMPLE_RATE * dur)
    mbreeze, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(20261)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.04 + 0.06 * math.sin(math.pi * p)) * (noise - lp1)
        lp2 += 0.02 * (lp1 - lp2)
        env = math.sin(math.pi * p) ** 0.9
        mbreeze.append(max(-0.95, min(0.95, 0.62 * (lp1 - lp2 * 0.35) * env)))
    write_wav(SFX_OUT / "morning_breeze_soft.wav", mbreeze)

    # 88. whoosh_soft.wav (0.45s: soft cozy storybook transition sweep)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    wsoft, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(20262)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.05 + 0.22 * math.sin(math.pi * p)) * (noise - lp1)
        lp2 += 0.04 * (lp1 - lp2)
        env = math.sin(math.pi * p) ** 1.35
        wsoft.append(max(-0.95, min(0.95, 0.68 * (lp1 - lp2 * 0.45) * 1.25 * env)))
    write_wav(SFX_OUT / "whoosh_soft.wav", wsoft)

    # 89. whoosh_bright_reveal.wav (0.65s: uplifting airy sweep + warm bright harmonic shimmer)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    wbright, lp1 = [], 0.0
    rng = random.Random(20263)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += (0.06 + 0.28 * p) * (noise - lp1)
        air = 0.52 * lp1 * (math.sin(math.pi * p) ** 1.1)
        shimmer = (
            0.22 * math.sin(2 * math.pi * 523.25 * t)
            + 0.18 * math.sin(2 * math.pi * 783.99 * t)
            + 0.14 * math.sin(2 * math.pi * 1046.50 * t)
        ) * (p ** 0.8) * min(1.0, (dur - t) / 0.12)
        wbright.append(max(-0.95, min(0.95, 0.72 * (air + shimmer))))
    write_wav(SFX_OUT / "whoosh_bright_reveal.wav", wbright)

    # 90. phone_notif_burst.wav (0.65s: 3 crisp rapid breaking-news notification pings)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    pnotif = [0.0] * n
    for st, freq in [(0.02, 1318.5), (0.20, 1568.0), (0.38, 1760.0)]:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.18 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.004) * math.exp(-dt * 18.0)
            pnotif[idx] += 0.45 * (0.72 * math.sin(2 * math.pi * freq * dt) + 0.24 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "phone_notif_burst.wav", [max(-0.95, min(0.95, x)) for x in pnotif])

    # 91. door_lock_click.wav (0.30s: crisp shop deadbolt latch lock click)
    dur = 0.30
    n = int(SAMPLE_RATE * dur)
    dlock = []
    rng = random.Random(20264)
    for i in range(n):
        t = i / SAMPLE_RATE
        c1 = (0.7 * rng.uniform(-1.0, 1.0) + 0.4 * math.sin(2 * math.pi * 1450.0 * t)) * math.exp(-t * 65.0)
        dt2 = max(0.0, t - 0.08)
        c2 = ((0.75 * rng.uniform(-1.0, 1.0) + 0.45 * math.sin(2 * math.pi * 980.0 * dt2)) * math.exp(-dt2 * 55.0)) if t >= 0.08 else 0.0
        dlock.append(max(-0.95, min(0.95, 0.72 * (c1 + c2))))
    write_wav(SFX_OUT / "door_lock_click.wav", dlock)

    # 92. page_turn_warm.wav (0.42s: soft storybook parchment turn)
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    pwarm, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(20265)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.24 * (noise - lp1)
        lp2 += 0.07 * (lp1 - lp2)
        env = math.sin(math.pi * p) ** 1.2
        pwarm.append(max(-0.95, min(0.95, 0.72 * (lp1 - lp2 * 0.65) * 1.3 * env)))
    write_wav(SFX_OUT / "page_turn_warm.wav", pwarm)

    # 93. scurry_rustle.wav (0.85s: fast rustling scurrying patter through market sacks)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    scurry, lp1 = [], 0.0
    rng = random.Random(20266)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.32 * (noise - lp1)
        patter = max(0.0, math.sin(2 * math.pi * 16.0 * t)) * 0.6 + max(0.0, math.sin(2 * math.pi * 23.0 * t + 0.9)) * 0.4
        env = math.sin(math.pi * p) ** 0.7
        scurry.append(max(-0.95, min(0.95, 0.78 * (noise - lp1 * 0.45) * patter * env)))
    write_wav(SFX_OUT / "scurry_rustle.wav", scurry)

    # 94. wood_scratch.wav (0.65s: crisp rhythmic gnawing/scratching on timber)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    wscr, lp = [], 0.0
    rng = random.Random(20267)
    for i in range(n):
        t = i / SAMPLE_RATE
        burst = max(0.0, math.sin(2 * math.pi * 9.5 * t)) ** 2
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.25 * (noise - lp)
        grain = 0.6 * (noise - lp * 0.4) + 0.35 * math.sin(2 * math.pi * 640.0 * t)
        wscr.append(max(-0.95, min(0.95, 0.70 * grain * burst * min(1.0, (dur - t) / 0.05))))
    write_wav(SFX_OUT / "wood_scratch.wav", wscr)

    # 95. grain_spill.wav (0.80s: dry white rice grains pouring cleanly onto floor)
    dur = 0.80
    n = int(SAMPLE_RATE * dur)
    gspill, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(20268)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.55 * (noise - lp1)
        lp2 += 0.18 * (lp1 - lp2)
        hiss = (noise - lp2 * 0.65)
        grains = 0.5 + 0.5 * (1.0 if rng.random() < 0.42 else 0.0)
        env = math.sin(math.pi * p) ** 0.75
        gspill.append(max(-0.95, min(0.95, 0.55 * hiss * grains * env)))
    write_wav(SFX_OUT / "grain_spill.wav", gspill)

    # 96. electric_spark_short.wav (0.45s: crisp wire short-circuit snap + electric arc)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    eshort = []
    rng = random.Random(20269)
    for i in range(n):
        t = i / SAMPLE_RATE
        gate = 1.0 if (0.0 <= t < 0.14 or 0.21 <= t < 0.38) else 0.1
        buzz = 0.40 * math.sin(2 * math.pi * 100.0 * t) + 0.28 * math.sin(2 * math.pi * 300.0 * t)
        snap = rng.uniform(-1.0, 1.0) if rng.random() < 0.45 else 0.0
        env = math.exp(-t * 3.5) * gate
        eshort.append(max(-0.95, min(0.95, 0.68 * (buzz * 0.5 + snap * 0.85) * env)))
    write_wav(SFX_OUT / "electric_spark_short.wav", eshort)

    # 97. alarm_fire_distant.wav (1.20s: distant muffled city siren wail)
    dur = 1.20
    n = int(SAMPLE_RATE * dur)
    afire, ph = [], 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / dur
        f = 580.0 + 260.0 * math.sin(2 * math.pi * 1.4 * t)
        ph += 2 * math.pi * f / SAMPLE_RATE
        wail = 0.52 * math.sin(ph) + 0.18 * math.sin(2 * ph)
        env = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.18) * (0.65 + 0.35 * math.sin(math.pi * p))
        afire.append(max(-0.95, min(0.95, 0.28 * wail * env)))
    write_wav(SFX_OUT / "alarm_fire_distant.wav", afire)

    # 98. rain_ambient_soft.wav (1.80s: gentle twilight alley rain drizzle)
    dur = 1.80
    n = int(SAMPLE_RATE * dur)
    rainsoft, lp1, lp2 = [], 0.0, 0.0
    rng = random.Random(20270)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.28 * (noise - lp1)
        lp2 += 0.06 * (lp1 - lp2)
        env = min(1.0, t / 0.12) * min(1.0, (dur - t) / 0.15)
        rainsoft.append(max(-0.95, min(0.95, 0.42 * (lp1 - lp2 * 0.4) * env)))
    write_wav(SFX_OUT / "rain_ambient_soft.wav", rainsoft)

    # 99. water_drip_echo.wav (0.65s: hollow drain water droplet plink)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    wdrip = [0.0] * n
    for st, base_f, amp in [(0.04, 780.0, 0.55), (0.28, 810.0, 0.24)]:
        st_i = int(st * SAMPLE_RATE)
        ph = 0.0
        for j in range(int(0.24 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            f = base_f + 420.0 * min(1.0, dt * 16.0)
            ph += 2 * math.pi * f / SAMPLE_RATE
            wdrip[idx] += amp * math.sin(ph) * math.exp(-dt * 24.0)
    write_wav(SFX_OUT / "water_drip_echo.wav", [max(-0.95, min(0.95, x)) for x in wdrip])

    # 100. wings_flutter_birds_chorus.wav (1.60s: gentle wing beats + joyful songbird chirps)
    dur = 1.60
    n = int(SAMPLE_RATE * dur)
    birds = [0.0] * n
    rng = random.Random(20271)
    # Soft wing flutter 0..0.45s
    lp = 0.0
    for i in range(int(0.48 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        flap = max(0.0, math.sin(2 * math.pi * 8.5 * t)) ** 2
        noise = rng.uniform(-1.0, 1.0)
        lp += 0.18 * (noise - lp)
        birds[i] += 0.42 * lp * flap * math.sin(math.pi * (t / 0.48))
    # Harmonic songbird chirps
    chirps = [(0.22, 2400.0, 0.14), (0.42, 2900.0, 0.16), (0.72, 2650.0, 0.14), (0.98, 3200.0, 0.15), (1.22, 2750.0, 0.18)]
    for st, f0, cdur in chirps:
        st_i = int(st * SAMPLE_RATE)
        ph = 0.0
        for j in range(int(cdur * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            p = dt / cdur
            f = f0 + 620.0 * math.sin(math.pi * p)
            ph += 2 * math.pi * f / SAMPLE_RATE
            env = math.sin(math.pi * p) ** 1.1
            birds[idx] += 0.34 * math.sin(ph) * env
    write_wav(SFX_OUT / "wings_flutter_birds_chorus.wav", [max(-0.95, min(0.95, x)) for x in birds])

    # 101. spray_hiss_chemical.wav (0.75s: pressurized pesticide sprayer mist hiss)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    shiss, lp1 = [], 0.0
    rng = random.Random(20272)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp1 += 0.46 * (noise - lp1)
        env = min(1.0, t / 0.02) * min(1.0, (dur - t) / 0.06)
        shiss.append(max(-0.95, min(0.95, 0.56 * (noise - lp1 * 0.35) * env)))
    write_wav(SFX_OUT / "spray_hiss_chemical.wav", shiss)

    # 102. wind_chime_gentle.wav (1.80s: soft warm terrace wind chime)
    dur = 1.80
    n = int(SAMPLE_RATE * dur)
    wcg = [0.0] * n
    for st, freq, amp in [(0.06, 659.25, 0.30), (0.28, 783.99, 0.28), (0.52, 987.77, 0.26), (0.85, 1318.51, 0.22), (1.18, 1046.50, 0.24)]:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.95 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.01) * math.exp(-dt * 3.4)
            wcg[idx] += amp * (0.72 * math.sin(2 * math.pi * freq * dt) + 0.24 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.5)) * env
    write_wav(SFX_OUT / "wind_chime_gentle.wav", [max(-0.95, min(0.95, x)) for x in wcg])

    # 103-106. Seamless Cozy Storytelling BGM Loops (4 moods)
    # 103. cozy_piano_subtle_mystery.wav (12s)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    cpiano = [0.0] * n
    mystery_notes = [
        (0.0, 261.63), (0.75, 329.63), (1.50, 392.00), (2.25, 493.88),
        (3.0, 220.00), (3.75, 293.66), (4.50, 349.23), (5.25, 440.00),
        (6.0, 174.61), (6.75, 261.63), (7.50, 329.63), (8.25, 392.00),
        (9.0, 196.00), (9.75, 246.94), (10.50, 311.13), (11.25, 392.00),
    ]
    for st, freq in mystery_notes:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(2.4 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.02) * math.exp(-dt * 1.35)
            cpiano[idx] += 0.13 * (0.72 * math.sin(2 * math.pi * freq * dt) + 0.20 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.2)) * env
    write_wav(SFX_OUT / "cozy_piano_subtle_mystery.wav", [max(-0.9, min(0.9, x)) for x in cpiano])

    # 104. documentary_rising_tension.wav (12s)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    dtension = []
    for i in range(n):
        t = i / SAMPLE_RATE
        bar = int(t // 3.0) % 4
        roots = [130.81, 123.47, 110.00, 98.00]
        bt = t % 0.5
        plk = min(1.0, bt / 0.02) * math.exp(-bt * 4.5)
        f = roots[bar]
        val = 0.55 * math.sin(2 * math.pi * f * t) + 0.30 * math.sin(2 * math.pi * f * 2.0 * t)
        fade = min(1.0, t / 0.08) * min(1.0, (dur - t) / 0.08)
        dtension.append(max(-0.9, min(0.9, 0.075 * val * (0.35 + 0.65 * plk) * fade)))
    write_wav(SFX_OUT / "documentary_rising_tension.wav", dtension)

    # 105. dark_cello_to_radiant_wonder_then_reflective.wav (12s)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    dcrw = []
    for i in range(n):
        t = i / SAMPLE_RATE
        swell = 0.55 + 0.45 * math.sin(2 * math.pi * (t / 4.0))
        val = 0.52 * math.sin(2 * math.pi * 73.42 * t) + 0.32 * math.sin(2 * math.pi * 146.83 * t) + 0.22 * math.sin(2 * math.pi * 220.00 * t)
        fade = min(1.0, t / 0.10) * min(1.0, (dur - t) / 0.10)
        dcrw.append(max(-0.9, min(0.9, 0.085 * val * swell * fade)))
    write_wav(SFX_OUT / "dark_cello_to_radiant_wonder_then_reflective.wav", dcrw)

    # 106. cozy_golden_hour_piano_resolve.wav (12s)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    cgold = [0.0] * n
    gold_notes = [
        (0.0, 261.63), (0.75, 329.63), (1.50, 392.00), (2.25, 493.88),
        (3.0, 174.61), (3.75, 261.63), (4.50, 329.63), (5.25, 440.00),
        (6.0, 196.00), (6.75, 293.66), (7.50, 392.00), (8.25, 493.88),
        (9.0, 261.63), (9.75, 329.63), (10.50, 392.00), (11.25, 523.25),
    ]
    for st, freq in gold_notes:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(2.6 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.022) * math.exp(-dt * 1.15)
            cgold[idx] += 0.14 * (0.74 * math.sin(2 * math.pi * freq * dt) + 0.22 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.1)) * env
    write_wav(SFX_OUT / "cozy_golden_hour_piano_resolve.wav", [max(-0.9, min(0.9, x)) for x in cgold])

    # ------------------------------------------------------------------
    # 107-127. Comedy-Physics SFX & Ghibli BGM (oneshot_lompat_jawa)
    # ------------------------------------------------------------------
    # 107. whistle_short.wav (0.45s: crisp PE coach trill whistle)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    whs = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.015) * (1.0 if t < 0.34 else max(0.0, (dur - t) / 0.11))
        pea = 0.78 + 0.22 * math.sin(2 * math.pi * 42.0 * t)
        val = 0.58 * math.sin(2 * math.pi * (2840 + 95 * math.sin(2 * math.pi * 42.0 * t)) * t) + 0.28 * math.sin(2 * math.pi * 3160 * t)
        whs.append(max(-0.92, min(0.92, 0.38 * pea * env * val)))
    write_wav(SFX_OUT / "whistle_short.wav", whs)

    # 108. toa_beep_static.wav (0.85s: outdoor mosque/village horn chime + brief mic static)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    rng_toa = random.Random(108)
    toa = []
    for i in range(n):
        t = i / SAMPLE_RATE
        hiss = rng_toa.uniform(-0.08, 0.08) * (1.0 if t < 0.78 else max(0.0, (dur - t) / 0.07))
        beep = 0.0
        if 0.08 <= t <= 0.28:
            bt = t - 0.08
            benv = min(1.0, bt / 0.01) * min(1.0, (0.28 - t) / 0.02)
            beep = 0.42 * (math.sin(2 * math.pi * 960.0 * bt) + 0.35 * math.sin(2 * math.pi * 1920.0 * bt)) * benv
        elif 0.36 <= t <= 0.58:
            bt = t - 0.36
            benv = min(1.0, bt / 0.01) * min(1.0, (0.58 - t) / 0.025)
            beep = 0.44 * (math.sin(2 * math.pi * 1240.0 * bt) + 0.3 * math.sin(2 * math.pi * 2480.0 * bt)) * benv
        toa.append(max(-0.92, min(0.92, hiss + beep)))
    write_wav(SFX_OUT / "toa_beep_static.wav", toa)

    # 109. clock_tick_fast.wav (1.4s: crisp rhythmic mechanical countdown ticks)
    dur = 1.4
    n = int(SAMPLE_RATE * dur)
    clk = [0.0] * n
    for k in range(7):
        st_i = int(k * 0.2 * SAMPLE_RATE)
        f0 = 1480.0 if k % 2 == 0 else 1120.0
        for j in range(int(0.06 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.002) * math.exp(-dt * 75.0)
            clk[idx] += 0.45 * (math.sin(2 * math.pi * f0 * dt) + 0.4 * math.sin(2 * math.pi * f0 * 1.9 * dt)) * env
    write_wav(SFX_OUT / "clock_tick_fast.wav", [max(-0.9, min(0.9, x)) for x in clk])

    # 110. knee_creak.wav (0.75s: comical rusty knee joint creak stick-slip pulse)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    kcr = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.04) * min(1.0, (dur - t) / 0.08)
        pulse = max(0.0, math.sin(2 * math.pi * (16.0 + 18.0 * t) * t)) ** 2
        tone = math.sin(2 * math.pi * (210.0 + 160.0 * t) * t) + 0.45 * math.sin(2 * math.pi * 640.0 * t)
        kcr.append(max(-0.9, min(0.9, 0.42 * env * pulse * tone)))
    write_wav(SFX_OUT / "knee_creak.wav", kcr)

    # 111. jump_whoosh_massive.wav (0.85s: 280M-person unified spring launch whoosh)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    rng_jmp = random.Random(111)
    jwm = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 90.0 + 520.0 * (t / dur) ** 1.4
        phase += 2 * math.pi * freq / SAMPLE_RATE
        env = min(1.0, t / 0.05) * math.exp(-max(0.0, t - 0.16) * 4.2)
        air = rng_jmp.uniform(-0.22, 0.22) * math.sin(math.pi * min(1.0, t / dur))
        jwm.append(max(-0.94, min(0.94, (0.55 * math.sin(phase) + air) * env)))
    write_wav(SFX_OUT / "jump_whoosh_massive.wav", jwm)

    # 112. whoosh_aerial.wav (0.95s: broad high-altitude cloud rush)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    rng_aer = random.Random(112)
    wae = []
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        lp = 0.88 * lp + 0.12 * rng_aer.uniform(-1.0, 1.0)
        env = math.sin(math.pi * (t / dur)) ** 1.3
        wae.append(max(-0.9, min(0.9, 0.65 * lp * env)))
    write_wav(SFX_OUT / "whoosh_aerial.wav", wae)

    # 113. massive_thud_echo.wav (1.4s: dramatic heavy landing thud + canyon echo)
    dur = 1.4
    n = int(SAMPLE_RATE * dur)
    rng_mte = random.Random(113)
    mte = []
    for i in range(n):
        t = i / SAMPLE_RATE
        hit1 = (0.75 * math.sin(2 * math.pi * (46.0 + 52.0 * math.exp(-t * 14.0)) * t) + 0.18 * rng_mte.uniform(-1.0, 1.0) * math.exp(-t * 10.0)) * math.exp(-t * 3.8)
        hit2 = 0.28 * math.sin(2 * math.pi * 42.0 * max(0.0, t - 0.32)) * math.exp(-max(0.0, t - 0.32) * 3.4) if t >= 0.32 else 0.0
        mte.append(max(-0.95, min(0.95, (hit1 + hit2) * min(1.0, t / 0.008))))
    write_wav(SFX_OUT / "massive_thud_echo.wav", mte)

    # 114. sparkle_dream.wav (1.1s: dreamy pastel harp-glissando arpeggio)
    dur = 1.1
    n = int(SAMPLE_RATE * dur)
    spk = [0.0] * n
    dream_notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98, 1760.00]
    for idx_n, freq in enumerate(dream_notes):
        st_i = int(idx_n * 0.08 * SAMPLE_RATE)
        for j in range(int(0.55 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.006) * math.exp(-dt * 5.8)
            spk[idx] += 0.22 * (math.sin(2 * math.pi * freq * dt) + 0.3 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "sparkle_dream.wav", [max(-0.9, min(0.9, x)) for x in spk])

    # 115. chime_happy.wav (0.65s: bright vacation ding-ding!)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    chh = [0.0] * n
    for st, freq in ((0.0, 659.25), (0.14, 987.77)):
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.45 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.005) * math.exp(-dt * 6.5)
            chh[idx] += 0.35 * (math.sin(2 * math.pi * freq * dt) + 0.25 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "chime_happy.wav", [max(-0.9, min(0.9, x)) for x in chh])

    # 116. record_scratch.wav (0.48s: comical vinyl screech-stop!)
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    rsc = []
    ph = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        f = 1350.0 * math.exp(-t * 6.8) + 120.0 * math.sin(2 * math.pi * 24.0 * t)
        ph += 2 * math.pi * max(60.0, f) / SAMPLE_RATE
        env = min(1.0, t / 0.01) * math.exp(-t * 5.2)
        rsc.append(max(-0.94, min(0.94, 0.56 * math.tanh(2.2 * math.sin(ph)) * env)))
    write_wav(SFX_OUT / "record_scratch.wav", rsc)

    # 117. tiny_boop.wav (0.22s: comedic microscopic blip for <1 atom shift)
    dur = 0.22
    n = int(SAMPLE_RATE * dur)
    tbp = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.006) * math.exp(-t * 16.0)
        f = 640.0 - 190.0 * (t / dur)
        tbp.append(max(-0.9, min(0.9, 0.48 * math.sin(2 * math.pi * f * t) * env)))
    write_wav(SFX_OUT / "tiny_boop.wav", tbp)

    # 118. low_rumble_tiny.wav (0.75s: faint gentle tectonic hum)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    rng_lrt = random.Random(118)
    lrt = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.1
        val = 0.55 * math.sin(2 * math.pi * 54.0 * t) + 0.25 * math.sin(2 * math.pi * 82.0 * t) + 0.06 * rng_lrt.uniform(-1.0, 1.0)
        lrt.append(max(-0.9, min(0.9, 0.35 * env * val)))
    write_wav(SFX_OUT / "low_rumble_tiny.wav", lrt)

    # 119. glass_clink_soft.wav (0.42s: delicate warteg coffee glass clink)
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    gcs = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.003) * math.exp(-t * 11.5)
        val = 0.52 * math.sin(2 * math.pi * 2420.0 * t) + 0.34 * math.sin(2 * math.pi * 3860.0 * t) + 0.18 * math.sin(2 * math.pi * 5180.0 * t)
        gcs.append(max(-0.9, min(0.9, 0.42 * env * val)))
    write_wav(SFX_OUT / "glass_clink_soft.wav", gcs)

    # 120. bone_crack_comedy.wav (0.46s: snappy cartoon lower-back crackle)
    dur = 0.46
    n = int(SAMPLE_RATE * dur)
    rng_bcc = random.Random(120)
    bcc = [0.0] * n
    for c_t, c_f in ((0.03, 980.0), (0.11, 1340.0), (0.20, 760.0)):
        st_i = int(c_t * SAMPLE_RATE)
        for j in range(int(0.055 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.002) * math.exp(-dt * 65.0)
            bcc[idx] += 0.52 * (math.sin(2 * math.pi * c_f * dt) + 0.65 * rng_bcc.uniform(-1.0, 1.0)) * env
    write_wav(SFX_OUT / "bone_crack_comedy.wav", [max(-0.92, min(0.92, x)) for x in bcc])

    # 121. flipflop_slap_rain.wav (1.4s: chaotic cascade of rubber sandals slapping asphalt)
    dur = 1.4
    n = int(SAMPLE_RATE * dur)
    rng_flp = random.Random(121)
    flp = [0.0] * n
    for s_idx in range(14):
        st_i = int((0.04 + s_idx * 0.088 + rng_flp.uniform(-0.015, 0.015)) * SAMPLE_RATE)
        f_base = rng_flp.uniform(220.0, 410.0)
        for j in range(int(0.045 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.002) * math.exp(-dt * 85.0)
            flp[idx] += 0.34 * (math.sin(2 * math.pi * f_base * dt) + 0.5 * rng_flp.uniform(-1.0, 1.0)) * env
    write_wav(SFX_OUT / "flipflop_slap_rain.wav", [max(-0.92, min(0.92, x)) for x in flp])

    # 122. stamp_sold_out.wav (0.40s: heavy wooden ink stamp slam onto shelf)
    dur = 0.40
    n = int(SAMPLE_RATE * dur)
    rng_sso = random.Random(122)
    sso = []
    for i in range(n):
        t = i / SAMPLE_RATE
        thump = 0.68 * math.sin(2 * math.pi * (145.0 * math.exp(-t * 18.0) + 55.0) * t) * math.exp(-t * 14.0)
        clack = 0.35 * rng_sso.uniform(-1.0, 1.0) * math.exp(-t * 45.0)
        sso.append(max(-0.94, min(0.94, thump + clack)))
    write_wav(SFX_OUT / "stamp_sold_out.wav", sso)

    # 123. notif_pop_triple.wav (0.75s: 3 crisp rising smartphone chat notification bubbles)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    npt = [0.0] * n
    for st, f0 in ((0.02, 587.33), (0.20, 739.99), (0.38, 932.33)):
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.14 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.006) * math.exp(-dt * 24.0)
            npt[idx] += 0.42 * math.sin(2 * math.pi * (f0 + 180.0 * dt) * dt) * env
    write_wav(SFX_OUT / "notif_pop_triple.wav", [max(-0.9, min(0.9, x)) for x in npt])

    # 124. ghibli_playful_march.wav (12s: cheerful lighthearted pizzicato march)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gpm = [0.0] * n
    march_notes = [
        (0.0, 261.63), (0.375, 329.63), (0.75, 392.00), (1.125, 329.63),
        (1.5, 293.66), (1.875, 349.23), (2.25, 440.00), (2.625, 349.23),
        (3.0, 261.63), (3.375, 392.00), (3.75, 523.25), (4.125, 392.00),
        (4.5, 293.66), (4.875, 392.00), (5.25, 246.94), (5.625, 329.63),
        (6.0, 261.63), (6.375, 329.63), (6.75, 392.00), (7.125, 493.88),
        (7.5, 440.00), (7.875, 349.23), (8.25, 392.00), (8.625, 329.63),
        (9.0, 293.66), (9.375, 349.23), (9.75, 392.00), (10.125, 246.94),
        (10.5, 261.63), (10.875, 329.63), (11.25, 392.00), (11.625, 523.25),
    ]
    for st, freq in march_notes:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(0.55 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.01) * math.exp(-dt * 4.5)
            gpm[idx] += 0.13 * (math.sin(2 * math.pi * freq * dt) + 0.25 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "ghibli_playful_march.wav", [max(-0.9, min(0.9, x)) for x in gpm])

    # 125. ghibli_epic_whimsical.wav (12s: buoyant skyward whimsical progression)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gew = [0.0] * n
    chords = [
        (0.0, (261.63, 329.63, 392.00)),
        (1.5, (293.66, 369.99, 440.00)),
        (3.0, (349.23, 440.00, 523.25)),
        (4.5, (392.00, 493.88, 587.33)),
        (6.0, (261.63, 392.00, 523.25)),
        (7.5, (220.00, 329.63, 440.00)),
        (9.0, (174.61, 261.63, 349.23)),
        (10.5, (196.00, 293.66, 392.00)),
    ]
    for st, tri in chords:
        st_i = int(st * SAMPLE_RATE)
        for k_i, freq in enumerate(tri):
            note_st = st_i + int(k_i * 0.14 * SAMPLE_RATE)
            for j in range(int(1.8 * SAMPLE_RATE)):
                idx = (note_st + j) % n
                dt = j / SAMPLE_RATE
                env = min(1.0, dt / 0.025) * math.exp(-dt * 1.45)
                gew[idx] += 0.095 * (math.sin(2 * math.pi * freq * dt) + 0.18 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "ghibli_epic_whimsical.wav", [max(-0.9, min(0.9, x)) for x in gew])

    # 126. deadpan_bass_to_comedy_chaos.wav (12s: funky dry pluck bass & offbeat comedy bells)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    dbc = [0.0] * n
    for beat_i in range(24):
        st_i = int(beat_i * 0.5 * SAMPLE_RATE)
        bass_f = [98.0, 98.0, 116.54, 130.81, 146.83, 130.81, 116.54, 110.0][beat_i % 8]
        for j in range(int(0.42 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.008) * math.exp(-dt * 6.5)
            dbc[idx] += 0.14 * (0.7 * math.sin(2 * math.pi * bass_f * dt) + 0.35 * math.sin(2 * math.pi * bass_f * 2.0 * dt)) * env
        if beat_i % 2 == 1:
            pl_f = 587.33 if beat_i % 4 == 1 else 659.25
            for j in range(int(0.18 * SAMPLE_RATE)):
                idx = (st_i + j) % n
                dt = j / SAMPLE_RATE
                env = min(1.0, dt / 0.005) * math.exp(-dt * 12.0)
                dbc[idx] += 0.065 * math.sin(2 * math.pi * pl_f * dt) * env
    write_wav(SFX_OUT / "deadpan_bass_to_comedy_chaos.wav", [max(-0.9, min(0.9, x)) for x in dbc])

    # 127. ghibli_warm_golden_resolve.wav (12s: warm nostalgic sunset Ghibli piano chord loop)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gwgr = [0.0] * n
    golden_arps = [
        (0.0, 261.63), (0.6, 329.63), (1.2, 392.00), (1.8, 493.88),
        (3.0, 220.00), (3.6, 261.63), (4.2, 329.63), (4.8, 440.00),
        (6.0, 174.61), (6.6, 261.63), (7.2, 349.23), (7.8, 440.00),
        (9.0, 196.00), (9.6, 293.66), (10.2, 392.00), (10.8, 493.88),
    ]
    for st, freq in golden_arps:
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(2.4 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.025) * math.exp(-dt * 1.15)
            gwgr[idx] += 0.125 * (0.75 * math.sin(2 * math.pi * freq * dt) + 0.20 * math.sin(2 * math.pi * freq * 2.0 * dt) * math.exp(-dt * 1.1)) * env
    write_wav(SFX_OUT / "ghibli_warm_golden_resolve.wav", [max(-0.9, min(0.9, x)) for x in gwgr])

    # 128-146. Brain Rot Aura FX & Phonk-Ghibli BGM (oneshot_belok_kiri)
    # 128. whoosh_fast.wav (0.45s: snappy sharp directional whip)
    dur = 0.45
    n = int(SAMPLE_RATE * dur)
    rng_wf = random.Random(128)
    wf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.4
        noise = rng_wf.uniform(-1.0, 1.0)
        tone = math.sin(2 * math.pi * (420.0 + 980.0 * math.sin(math.pi * t / dur)) * t)
        wf.append(max(-0.9, min(0.9, 0.55 * env * (0.65 * noise + 0.35 * tone))))
    write_wav(SFX_OUT / "whoosh_fast.wav", wf)

    # 129. bass_drop_aura.wav (0.85s: punchy 55Hz sub-bass drop + light harmonic saturation)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    bda = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.008) * math.exp(-t * 3.2)
        freq = 110.0 * math.exp(-t * 14.0) + 55.0
        raw_sig = 0.9 * math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(2 * math.pi * freq * 2.0 * t)
        sat = math.tanh(raw_sig * 1.45)
        bda.append(max(-0.92, min(0.92, 0.82 * env * sat)))
    write_wav(SFX_OUT / "bass_drop_aura.wav", bda)

    # 130. car_horn_chaos.wav (1.1s: chaotic urban Indonesian traffic klakson bursts)
    dur = 1.1
    n = int(SAMPLE_RATE * dur)
    chc = [0.0] * n
    for h_st, h_dur, f1, f2 in ((0.02, 0.22, 415.0, 523.0), (0.32, 0.14, 494.0, 622.0), (0.54, 0.38, 392.0, 493.88)):
        st_i = int(h_st * SAMPLE_RATE)
        for j in range(int(h_dur * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.01) * min(1.0, max(0.0, (h_dur - dt) / 0.02))
            chc[idx] += 0.35 * (math.sin(2 * math.pi * f1 * dt) + 0.8 * math.sin(2 * math.pi * f2 * dt)) * env
    write_wav(SFX_OUT / "car_horn_chaos.wav", [max(-0.9, min(0.9, x)) for x in chc])

    # 131. mystic_chime.wav (1.2s: shimmering mythic legend harp/bell chord)
    dur = 1.2
    n = int(SAMPLE_RATE * dur)
    mc_buf = [0.0] * n
    for c_i, freq in enumerate((523.25, 659.25, 783.99, 1046.50, 1318.51)):
        st_i = int(c_i * 0.09 * SAMPLE_RATE)
        for j in range(int(0.85 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.008) * math.exp(-dt * 3.8)
            mc_buf[idx] += 0.22 * (math.sin(2 * math.pi * freq * dt) + 0.3 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "mystic_chime.wav", [max(-0.9, min(0.9, x)) for x in mc_buf])

    # 132. water_drip_bucket.wav (0.9s: echoing kontrakan bucket water plinks)
    dur = 0.9
    n = int(SAMPLE_RATE * dur)
    wdb = [0.0] * n
    for d_st, f0 in ((0.05, 880.0), (0.48, 960.0)):
        st_i = int(d_st * SAMPLE_RATE)
        for j in range(int(0.22 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.002) * math.exp(-dt * 22.0)
            freq = f0 + 480.0 * min(1.0, dt / 0.05)
            wdb[idx] += 0.48 * math.sin(2 * math.pi * freq * dt) * env
    write_wav(SFX_OUT / "water_drip_bucket.wav", [max(-0.9, min(0.9, x)) for x in wdb])

    # 133. sad_trombone_tiny.wav (1.05s: comedic descending wah-wah-wah)
    dur = 1.05
    n = int(SAMPLE_RATE * dur)
    stt = [0.0] * n
    for st, nd, f0, f1 in ((0.02, 0.22, 311.13, 305.0), (0.27, 0.22, 293.66, 288.0), (0.52, 0.48, 277.18, 238.0)):
        st_i = int(st * SAMPLE_RATE)
        for j in range(int(nd * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            p_n = dt / nd
            f_cur = f0 + (f1 - f0) * p_n + 4.5 * math.sin(2 * math.pi * 6.0 * dt)
            env = min(1.0, dt / 0.015) * min(1.0, max(0.0, (nd - dt) / 0.04))
            stt[idx] += 0.36 * math.tanh(1.5 * math.sin(2 * math.pi * f_cur * dt)) * env
    write_wav(SFX_OUT / "sad_trombone_tiny.wav", [max(-0.9, min(0.9, x)) for x in stt])

    # 134. motor_rev_close.wav (1.2s: fast Doppler motorcycle engine rev rushing closer)
    dur = 1.2
    n = int(SAMPLE_RATE * dur)
    rng_mr = random.Random(134)
    mrc = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p_t = t / dur
        rpm_hz = 75.0 + 135.0 * (p_t ** 1.3)
        phase += 2 * math.pi * rpm_hz / SAMPLE_RATE
        env = math.sin(math.pi * p_t) ** 0.8
        buzz = math.tanh(1.8 * math.sin(phase) + 0.55 * math.sin(2.0 * phase)) + 0.14 * rng_mr.uniform(-1.0, 1.0)
        mrc.append(max(-0.9, min(0.9, 0.52 * env * buzz)))
    write_wav(SFX_OUT / "motor_rev_close.wav", mrc)

    # 135. swoosh_anime.wav (0.48s: dramatic anime time-freeze whip + treble shimmer)
    dur = 0.48
    n = int(SAMPLE_RATE * dur)
    rng_sa = random.Random(135)
    sa = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.015) * math.exp(-t * 6.8)
        sweep = math.sin(2 * math.pi * (1400.0 * math.exp(-t * 4.5) + 220.0) * t)
        sa.append(max(-0.9, min(0.9, 0.62 * env * (0.65 * sweep + 0.35 * rng_sa.uniform(-1.0, 1.0)))))
    write_wav(SFX_OUT / "swoosh_anime.wav", sa)

    # 136. bass_boosted_drop.wav (1.1s: brain-rot phonk distorted sub-bass slam + metallic ping)
    dur = 1.1
    n = int(SAMPLE_RATE * dur)
    bbd = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.005) * math.exp(-t * 2.7)
        freq = 150.0 * math.exp(-t * 18.0) + 48.0
        sub = math.tanh(2.2 * math.sin(2 * math.pi * freq * t))
        cowbell = 0.25 * math.sin(2 * math.pi * 560.0 * t) * math.exp(-t * 9.0)
        bbd.append(max(-0.94, min(0.94, 0.78 * env * sub + cowbell)))
    write_wav(SFX_OUT / "bass_boosted_drop.wav", bbd)

    # 137. glass_shatter_aura.wav (0.65s: crisp crystalline freeze-break shatter)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    rng_gsa = random.Random(137)
    gsa = [0.0] * n
    for shard in range(18):
        st_i = int(rng_gsa.uniform(0.0, 0.22) * SAMPLE_RATE)
        sf = rng_gsa.uniform(1850.0, 4800.0)
        for j in range(int(0.11 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = math.exp(-dt * 38.0)
            gsa[idx] += 0.28 * (math.sin(2 * math.pi * sf * dt) + 0.6 * rng_gsa.uniform(-1.0, 1.0)) * env
    write_wav(SFX_OUT / "glass_shatter_aura.wav", [max(-0.9, min(0.9, x)) for x in gsa])

    # 138. tire_turn_loop.wav (1.2s: stylized circling SUV tire screech & engine hum)
    dur = 1.2
    n = int(SAMPLE_RATE * dur)
    rng_ttl = random.Random(138)
    ttl = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = 0.5 + 0.4 * math.sin(2 * math.pi * 2.5 * t)
        squeal = math.sin(2 * math.pi * (880.0 + 70.0 * math.sin(2 * math.pi * 3.0 * t)) * t)
        ttl.append(max(-0.9, min(0.9, 0.34 * env * (0.65 * squeal + 0.35 * rng_ttl.uniform(-1.0, 1.0)))))
    write_wav(SFX_OUT / "tire_turn_loop.wav", ttl)

    # 139. red_carpet_whoosh.wav (0.55s: smooth velvet VIP rollout whoosh + sparkle)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    rng_rcw = random.Random(139)
    rcw = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / dur))
        rcw.append(max(-0.9, min(0.9, 0.45 * env * (0.55 * rng_rcw.uniform(-1.0, 1.0) + 0.45 * math.sin(2 * math.pi * 660.0 * t)))))
    write_wav(SFX_OUT / "red_carpet_whoosh.wav", rcw)

    # 140. camera_flash_burst.wav (0.72s: rapid paparazzi DSLR shutter & capacitor whine bursts)
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    rng_cfb = random.Random(140)
    cfb = [0.0] * n
    for f_st in (0.02, 0.19, 0.36, 0.52):
        st_i = int(f_st * SAMPLE_RATE)
        for j in range(int(0.065 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.002) * math.exp(-dt * 42.0)
            cfb[idx] += 0.52 * (0.5 * rng_cfb.uniform(-1.0, 1.0) + 0.5 * math.sin(2 * math.pi * 2900.0 * dt)) * env
    write_wav(SFX_OUT / "camera_flash_burst.wav", [max(-0.9, min(0.9, x)) for x in cfb])

    # 141. boing_barrier.wav (0.55s: cartoon elastic bounce off invisible right wall)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    bb_buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.005) * math.exp(-t * 5.2)
        freq = 220.0 + 180.0 * math.sin(2 * math.pi * 12.0 * t) * math.exp(-t * 2.5)
        bb_buf.append(max(-0.9, min(0.9, 0.62 * env * math.sin(2 * math.pi * freq * t))))
    write_wav(SFX_OUT / "boing_barrier.wav", bb_buf)

    # 142. whoosh_globe.wav (0.85s: sweeping cosmic zoom-out whoosh across continents)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    rng_wg = random.Random(142)
    wg = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.1
        f_sub = 160.0 - 90.0 * (t / dur)
        wg.append(max(-0.9, min(0.9, 0.55 * env * (0.65 * math.sin(2 * math.pi * f_sub * t) + 0.35 * rng_wg.uniform(-1.0, 1.0)))))
    write_wav(SFX_OUT / "whoosh_globe.wav", wg)

    # 143. bass_outro_clean.wav (0.9s: clean punchy sub-bass resolve sting)
    dur = 0.9
    n = int(SAMPLE_RATE * dur)
    boc = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.01) * math.exp(-t * 3.8)
        boc.append(max(-0.9, min(0.9, 0.68 * env * (math.sin(2 * math.pi * 65.41 * t) + 0.35 * math.sin(2 * math.pi * 196.0 * t)))))
    write_wav(SFX_OUT / "bass_outro_clean.wav", boc)

    # 144. ghibli_quirky_to_phonk_pulse.wav (12s: quirky pizzicato meets light cowbell/bass pulse)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    gqp = [0.0] * n
    for beat_i in range(24):
        st_i = int(beat_i * 0.5 * SAMPLE_RATE)
        b_f = [130.81, 130.81, 155.56, 174.61][beat_i % 4]
        for j in range(int(0.38 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.008) * math.exp(-dt * 7.5)
            gqp[idx] += 0.14 * math.sin(2 * math.pi * b_f * dt) * env
        cb_f = [523.25, 622.25, 698.46, 587.33][beat_i % 4]
        if beat_i % 2 == 1:
            for j in range(int(0.16 * SAMPLE_RATE)):
                idx = (st_i + j) % n
                dt = j / SAMPLE_RATE
                env = min(1.0, dt / 0.004) * math.exp(-dt * 14.0)
                gqp[idx] += 0.075 * math.sin(2 * math.pi * cb_f * dt) * env
    write_wav(SFX_OUT / "ghibli_quirky_to_phonk_pulse.wav", [max(-0.9, min(0.9, x)) for x in gqp])

    # 145. comic_sad_to_tension_riser.wav (12s: dry plucked minor bass + ticking tension hi-hat)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    cstr = [0.0] * n
    for beat_i in range(24):
        st_i = int(beat_i * 0.5 * SAMPLE_RATE)
        f_sad = [146.83, 138.59, 130.81, 110.0][beat_i % 4]
        for j in range(int(0.42 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.01) * math.exp(-dt * 5.2)
            cstr[idx] += 0.13 * math.sin(2 * math.pi * f_sad * dt) * env
    write_wav(SFX_OUT / "comic_sad_to_tension_riser.wav", [max(-0.9, min(0.9, x)) for x in cstr])

    # 146. bass_boosted_aura_hype.wav (12s: driving brain-rot phonk cowbell & punchy sub-bass groove)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    bbah = [0.0] * n
    for step_i in range(48):
        st_i = int(step_i * 0.25 * SAMPLE_RATE)
        if step_i % 2 == 0:
            sub_f = 65.41 if (step_i // 4) % 2 == 0 else 58.27
            for j in range(int(0.32 * SAMPLE_RATE)):
                idx = (st_i + j) % n
                dt = j / SAMPLE_RATE
                env = min(1.0, dt / 0.005) * math.exp(-dt * 6.8)
                bbah[idx] += 0.16 * math.tanh(1.5 * math.sin(2 * math.pi * sub_f * dt)) * env
        cow_mel = (523.25, 587.33, 622.25, 523.25, 698.46, 622.25, 587.33, 493.88)[step_i % 8]
        for j in range(int(0.12 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.003) * math.exp(-dt * 16.0)
            bbah[idx] += 0.08 * math.sin(2 * math.pi * cow_mel * dt) * env
    write_wav(SFX_OUT / "bass_boosted_aura_hype.wav", [max(-0.9, min(0.9, x)) for x in bbah])

    # 147. comedy_drop_to_warm_outro.wav (12s: light bouncy pluck warming into sunset Ghibli chords)
    dur = 12.0
    n = int(SAMPLE_RATE * dur)
    cdwo = [0.0] * n
    for idx_n, freq in enumerate((261.63, 329.63, 392.00, 493.88, 220.00, 261.63, 329.63, 440.00, 174.61, 261.63, 349.23, 392.00, 196.00, 293.66, 392.00, 523.25)):
        st_i = int(idx_n * 0.75 * SAMPLE_RATE)
        for j in range(int(1.6 * SAMPLE_RATE)):
            idx = (st_i + j) % n
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.02) * math.exp(-dt * 1.4)
            cdwo[idx] += 0.12 * (0.75 * math.sin(2 * math.pi * freq * dt) + 0.25 * math.sin(2 * math.pi * freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "comedy_drop_to_warm_outro.wav", [max(-0.9, min(0.9, x)) for x in cdwo])

    # 148-156. Electronic Powerbank Loop SFX (oneshot_powerbank_loop)
    # 148. usb_plug_click.wav (short crisp mechanical USB-C snap)
    dur = 0.22
    n = int(SAMPLE_RATE * dur)
    rng_usb = random.Random(148)
    usb_buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        snap1 = math.sin(2 * math.pi * 2400.0 * t) * math.exp(-t * 95.0)
        snap2 = math.sin(2 * math.pi * 1150.0 * max(0.0, t - 0.035)) * math.exp(-max(0.0, t - 0.035) * 75.0) if t >= 0.035 else 0.0
        click_noise = rng_usb.uniform(-1.0, 1.0) * math.exp(-t * 140.0) * 0.45
        usb_buf.append(max(-0.9, min(0.9, 0.55 * (snap1 + snap2 + click_noise))))
    write_wav(SFX_OUT / "usb_plug_click.wav", usb_buf)

    # 149. electric_hum_start.wav (0.75s: 60Hz/120Hz clean coil wake hum)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    eh_buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.08) * math.exp(-max(0.0, t - 0.35) * 4.5)
        val = 0.55 * math.sin(2 * math.pi * 60.0 * t) + 0.35 * math.sin(2 * math.pi * 120.0 * t) + 0.15 * math.sin(2 * math.pi * 480.0 * t)
        eh_buf.append(max(-0.9, min(0.9, 0.5 * env * val)))
    write_wav(SFX_OUT / "electric_hum_start.wav", eh_buf)

    # 150. whoosh_electric_loop.wav (0.65s: upward glowing synth swirl)
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    rng_wel = random.Random(150)
    wel = []
    phase_wel = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 320.0 + 680.0 * math.sin(math.pi * min(1.0, t / dur))
        phase_wel += 2 * math.pi * freq / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / dur))
        wel.append(max(-0.9, min(0.9, 0.42 * env * (0.7 * math.sin(phase_wel) + 0.3 * rng_wel.uniform(-1.0, 1.0)))))
    write_wav(SFX_OUT / "whoosh_electric_loop.wav", wel)

    # 151. digital_blip_rapid.wav (0.85s: nervous LCD digit flickers 50 -> 51 -> 49 -> 46)
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    dbr = [0.0] * n
    freqs_dbr = [880.0, 1046.5, 783.99, 987.77, 739.99, 659.25]
    for b_idx, b_freq in enumerate(freqs_dbr):
        st_i = int(b_idx * 0.13 * SAMPLE_RATE)
        for j in range(int(0.08 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.004) * math.exp(-dt * 38.0)
            dbr[idx] += 0.48 * (0.7 * math.sin(2 * math.pi * b_freq * dt) + 0.3 * math.sin(2 * math.pi * b_freq * 2.0 * dt)) * env
    write_wav(SFX_OUT / "digital_blip_rapid.wav", [max(-0.9, min(0.9, x)) for x in dbr])

    # 152. thermal_alarm_pulse.wav (0.8s: twin overheat thermometer warning beeps)
    dur = 0.8
    n = int(SAMPLE_RATE * dur)
    tap_buf = []
    for i in range(n):
        t = i / SAMPLE_RATE
        gate = 1.0 if ((t % 0.36) < 0.18) else 0.0
        tone = math.sin(2 * math.pi * 1680.0 * t) + 0.45 * math.sin(2 * math.pi * 2520.0 * t)
        env = min(1.0, t / 0.01) * min(1.0, (dur - t) / 0.04)
        tap_buf.append(max(-0.9, min(0.9, 0.42 * tone * gate * env)))
    write_wav(SFX_OUT / "thermal_alarm_pulse.wav", tap_buf)

    # 153. sizzle_heat_soft.wav (0.95s: soft thermal evaporation hiss)
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    rng_shs = random.Random(153)
    shs = []
    prev_n = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        raw_w = rng_shs.uniform(-1.0, 1.0)
        hp = raw_w - prev_n * 0.65
        prev_n = raw_w
        env = math.sin(math.pi * min(1.0, t / dur)) ** 0.75
        shs.append(max(-0.9, min(0.9, 0.28 * hp * env)))
    write_wav(SFX_OUT / "sizzle_heat_soft.wav", shs)

    # 154. battery_drain_descending.wav (0.9s: smooth falling electronic power pitch)
    dur = 0.9
    n = int(SAMPLE_RATE * dur)
    bdd = []
    phase_bdd = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 720.0 * ((140.0 / 720.0) ** (t / dur))
        phase_bdd += 2 * math.pi * freq / SAMPLE_RATE
        env = min(1.0, t / 0.02) * min(1.0, (dur - t) / 0.08)
        bdd.append(max(-0.9, min(0.9, 0.48 * env * math.sin(phase_bdd))))
    write_wav(SFX_OUT / "battery_drain_descending.wav", bdd)

    # 155. power_down_double.wav (0.75s: double blink shutdown drop)
    dur = 0.75
    n = int(SAMPLE_RATE * dur)
    pdd = [0.0] * n
    for p_idx, st_s in enumerate((0.02, 0.34)):
        st_i = int(st_s * SAMPLE_RATE)
        phase_p = 0.0
        for j in range(int(0.28 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            f_p = 440.0 * math.exp(-dt * 6.5) if p_idx == 0 else 360.0 * math.exp(-dt * 8.0)
            phase_p += 2 * math.pi * f_p / SAMPLE_RATE
            env = min(1.0, dt / 0.005) * math.exp(-dt * 7.2)
            pdd[idx] += 0.55 * math.sin(phase_p) * env
    write_wav(SFX_OUT / "power_down_double.wav", [max(-0.9, min(0.9, x)) for x in pdd])

    # 156. notif_share_chime.wav (0.55s: clean double-note share notification)
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    nsc = [0.0] * n
    for n_st, n_f in ((0.0, 783.99), (0.13, 1046.5)):
        st_i = int(n_st * SAMPLE_RATE)
        for j in range(int(0.38 * SAMPLE_RATE)):
            idx = st_i + j
            if idx >= n:
                break
            dt = j / SAMPLE_RATE
            env = min(1.0, dt / 0.006) * math.exp(-dt * 9.5)
            nsc[idx] += 0.45 * (math.sin(2 * math.pi * n_f * dt) + 0.25 * math.sin(2 * math.pi * n_f * 2.0 * dt)) * env
    write_wav(SFX_OUT / "notif_share_chime.wav", [max(-0.9, min(0.9, x)) for x in nsc])

    print(f"      -> 156 file SFX & BGM selesai di {SFX_OUT}")


def _pure_python_mp3_duration(path: Path) -> float:
    """
    Pure-Python MPEG Layer III frame parser fallback.
    Reads exact frame headers (bitrate + sample rate) so duration is accurate
    even if ffprobe is completely absent from PATH!
    """
    data = path.read_bytes()
    n = len(data)
    offset = 0
    # Skip ID3v2 header if present
    if n >= 10 and data[:3] == b"ID3":
        size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        offset = 10 + size

    bitrates_v1_l3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    bitrates_v2_l3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    sr_v1 = [44100, 48000, 32000, 0]
    sr_v2 = [22050, 24000, 16000, 0]
    sr_v25 = [11025, 12000, 8000, 0]

    total_sec = 0.0
    frames_found = 0

    while offset + 4 <= n:
        if data[offset] == 0xFF and (data[offset + 1] & 0xE0) == 0xE0:
            b1, b2 = data[offset + 1], data[offset + 2]
            version_id = (b1 >> 3) & 0x03
            layer_id = (b1 >> 1) & 0x03
            br_idx = (b2 >> 4) & 0x0F
            sr_idx = (b2 >> 2) & 0x03
            pad = (b2 >> 1) & 0x01

            if version_id != 1 and layer_id == 1 and br_idx not in (0, 15) and sr_idx != 3:
                if version_id == 3:  # MPEG1
                    br = bitrates_v1_l3[br_idx] * 1000
                    sr = sr_v1[sr_idx]
                    samples_per_frame = 1152
                    frame_len = int((144 * br) // sr + pad)
                else:  # MPEG2 / MPEG2.5
                    br = bitrates_v2_l3[br_idx] * 1000
                    sr = sr_v2[sr_idx] if version_id == 2 else sr_v25[sr_idx]
                    samples_per_frame = 576
                    frame_len = int((72 * br) // sr + pad)

                if frame_len >= 4 and offset + frame_len <= n:
                    total_sec += samples_per_frame / sr
                    frames_found += 1
                    offset += frame_len
                    continue
        offset += 1

    if frames_found > 0:
        return total_sec
    raise RuntimeError(f"Gagal menghitung durasi MP3 untuk {path}")


def get_mp3_duration(path: Path) -> float:
    """Detect exact MP3 duration via ffprobe (Apple Silicon & Intel safe) or pure-Python fallback."""
    candidates = [
        shutil.which("ffprobe"),
        "/opt/homebrew/bin/ffprobe",
        "/usr/local/bin/ffprobe",
        "/usr/bin/ffprobe",
    ]
    for ffprobe_bin in candidates:
        if ffprobe_bin and os.path.isfile(ffprobe_bin):
            try:
                out = subprocess.check_output(
                    [
                        ffprobe_bin,
                        "-v", "error",
                        "-show_entries", "format=duration",
                        "-of", "default=noprint_wrappers=1:nokey=1",
                        str(path),
                    ],
                    stderr=subprocess.DEVNULL,
                )
                val = float(out.decode().strip())
                if val > 0.1:
                    return val
            except Exception:
                pass

    # Fallback: Pure Python MP3 frame duration parser (still 100% accurate!)
    return _pure_python_mp3_duration(path)


def distribute_words_evenly(text: str, duration_sec: float) -> list[dict]:
    """Generate smooth word-level timestamps weighted by character length."""
    tokens = [w for w in text.strip().split() if w]
    if not tokens:
        return []
    weights = [max(2, len(w)) for w in tokens]
    total_w = sum(weights)
    t = 0.0
    result = []
    for tok, w in zip(tokens, weights):
        dur = (w / total_w) * duration_sec
        result.append({
            "text": tok,
            "startSec": round(t, 3),
            "endSec": round(t + dur, 3),
        })
        t += dur
    return result


def measure_mp3_speech_volume(path: Path, target_rms: float = 0.165) -> float:
    """Measure active speech RMS via afconvert (macOS) or ffmpeg and return normalized gain."""
    import hashlib  # noqa: F401
    import tempfile

    ffmpeg_bin = shutil.which("ffmpeg")
    afconvert_bin = "/usr/bin/afconvert" if os.path.isfile("/usr/bin/afconvert") else None
    if not ffmpeg_bin and not afconvert_bin:
        return 1.0

    tmp_wav = None
    try:
        fd, tmp_name = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        tmp_wav = Path(tmp_name)
        if ffmpeg_bin:
            cmd = [ffmpeg_bin, "-y", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "22050", "-f", "wav", str(tmp_wav)]
        else:
            cmd = [afconvert_bin, "-f", "WAVE", "-d", "LEI16@22050", "-c", "1", str(path), str(tmp_wav)]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        with wave.open(str(tmp_wav), "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        if len(raw) < 4:
            return 1.0
        samples = struct.unpack(f"<{len(raw) // 2}h", raw)
        norm = [s / 32768.0 for s in samples]
        peak = max((abs(v) for v in norm), default=0.0)
        active = [v for v in norm if abs(v) > 0.015]
        if len(active) < 100:
            active = norm
        rms = math.sqrt(sum(v * v for v in active) / max(1, len(active)))
        if rms <= 0.005:
            return 1.0
        gain = target_rms / rms
        if peak * gain > 0.94 and peak > 0.0:
            gain = 0.94 / peak
        return round(max(0.55, min(1.35, gain)), 3)
    except Exception:
        return 1.0
    finally:
        if tmp_wav and tmp_wav.exists():
            try:
                tmp_wav.unlink()
            except Exception:
                pass


async def synthesize_line(text: str, voice: str, rate: str, pitch: str, out_file: Path):
    import edge_tts
    import hashlib

    if rate and rate[0] not in ("+", "-"):
        rate = f"+{rate}"
    if pitch and pitch[0] not in ("+", "-"):
        pitch = f"+{pitch}"

    edge_hash = hashlib.sha256(
        json.dumps({"text": text, "voice": voice, "rate": rate, "pitch": pitch}, ensure_ascii=False).encode("utf-8")
    ).hexdigest()
    sidecar_json = out_file.with_suffix(".words.json")
    if out_file.exists() and sidecar_json.exists():
        try:
            meta = json.loads(sidecar_json.read_text(encoding="utf-8"))
            if meta.get("edgeHash") == edge_hash and meta.get("words"):
                return float(meta["durationSec"]), meta["words"], True
        except Exception:
            pass

    words = []
    audio_buf = bytearray()
    last_exc: Optional[Exception] = None
    for attempt in range(4):
        words = []
        audio_buf = bytearray()
        try:
            try:
                comm = edge_tts.Communicate(
                    text=text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary"
                )
            except TypeError:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)

            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio_buf.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append({
                        "text": chunk.get("text", ""),
                        "startSec": round(chunk["offset"] / 10_000_000, 3),
                        "endSec": round((chunk["offset"] + chunk["duration"]) / 10_000_000, 3),
                    })
            if len(audio_buf) > 100:
                break
            raise RuntimeError("edge-tts mengembalikan audio kosong.")
        except Exception as exc:
            last_exc = exc
            if attempt < 3:
                await asyncio.sleep(1.2 * (attempt + 1))
                continue
            raise

    if len(audio_buf) <= 100:
        raise last_exc or RuntimeError(f"Gagal sintesis edge-tts untuk: {out_file}")

    out_file.write_bytes(bytes(audio_buf))

    duration_sec = get_mp3_duration(out_file)

    # Ensure word timestamps exist for kinetic karaoke subtitles
    if len(words) < max(2, len(text.split()) // 2):
        words = distribute_words_evenly(text, duration_sec)

    sidecar_json.write_text(
        json.dumps({"edgeHash": edge_hash, "durationSec": duration_sec, "words": words}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    return duration_sec, words, False


async def build_all_audio(
    story: dict,
    part_num: int = 1,
    story_key: Optional[str] = None,
    write_active_timeline: bool = False,
    tts_mode: str = "auto",
):
    fps = story.get("fps", 30)
    chapter_bgm_map = {
        ch.get("chapter_id"): ch.get("bgm_mood")
        for ch in story.get("chapters", [])
        if ch.get("chapter_id") is not None and ch.get("bgm_mood")
    }

    def get_scene_id(sc: dict) -> str:
        return str(sc.get("id") or sc["scene_id"])

    def get_scene_dialogues(sc: dict) -> list[dict]:
        if isinstance(sc.get("dialogues"), list):
            return sc["dialogues"]
        el = sc.get("elevenlabs")
        if isinstance(el, dict) and el.get("text"):
            spd = float(el.get("speed", 1.0))
            rate_pct = int(round((spd - 1.0) * 100))
            sfx_events = [
                {
                    "file": str(item["cue"]),
                    "delayFrames": max(0, round(float(item.get("at_sec", 0.0)) * fps) - int(0.14 * fps)),
                    "volume": float(item.get("volume", 0.65)),
                }
                for item in sc.get("sfx", [])
                if isinstance(item, dict) and item.get("cue")
            ]
            return [
                {
                    "text": el["text"],
                    "tts_engine": "elevenlabs",
                    "rate": f"{rate_pct:+d}%",
                    "pitch": "-1Hz",
                    "voiceSettings": {
                        "stability": float(el.get("stability", 0.45)),
                        "similarity_boost": float(el.get("similarity_boost", 0.80)),
                        "style": float(el.get("style", 0.40)),
                        "speed": spd,
                        "use_speaker_boost": True,
                    },
                    "sfxEvents": sfx_events,
                }
            ]
        return []

    def resolve_line_engine(dlg: dict) -> str:
        if tts_mode in ("elevenlabs", "edge"):
            return tts_mode
        return str(dlg.get("ttsProvider") or dlg.get("tts_engine") or "edge").lower()

    uses_edge = any(
        resolve_line_engine(dlg) != "elevenlabs"
        for scene in story["scenes"]
        for dlg in get_scene_dialogues(scene)
    )
    if uses_edge:
        try:
            import edge_tts  # noqa: F401
        except ImportError:
            print("ERROR: edge-tts belum terinstall.")
            print("Jalankan: pip3 install --break-system-packages edge-tts")
            sys.exit(1)

    is_custom_story = bool(story_key) and part_num == 0
    key = story_key or f"part{part_num}"
    audio_out = AUDIO_ROOT / key
    audio_out.mkdir(parents=True, exist_ok=True)
    timeline_out = GENERATED_SRC_DIR / f"timeline_{key}.json"

    print(f"[2/3] Men-generate Voiceover Bahasa Indonesia ({key}) (hybrid edge-tts / elevenlabs)...")
    transition_frames = story.get("transitionFrames", 10)
    default_voice = story.get("defaultVoice", "id-ID-ArdiNeural")
    is_fast_pacing = story.get("pacing") == "fast"

    # Padding designed for snappy <= 2 min pacing while TransitionSeries overlaps NEVER clip dialogue
    scene_lead_pad = int(0.14 * fps)
    gap_between_lines = int(0.18 * fps) if is_fast_pacing else int(0.14 * fps)
    transition_gap_sec = story.get("transition_gap_sec")
    if transition_gap_sec is not None:
        gap_target_frames = round(float(transition_gap_sec) * fps)
        default_tail_pad = max(8, gap_target_frames + transition_frames - scene_lead_pad)
    else:
        default_tail_pad = int(0.28 * fps) if is_fast_pacing else int(0.24 * fps)

    sem = asyncio.Semaphore(3)
    tasks = []
    meta = []

    for scene in story["scenes"]:
        scene_id = get_scene_id(scene)
        scene_dialogues = get_scene_dialogues(scene)
        for d_idx, dlg in enumerate(scene_dialogues):
            fname = (
                f"{key}_{scene_id}_line_{d_idx + 1:02d}.mp3"
                if is_custom_story
                else f"{scene_id}_line_{d_idx + 1:02d}.mp3"
            )
            out_mp3 = audio_out / fname
            voice = dlg.get("voice", default_voice)
            rate = dlg.get("rate", "+30%")
            pitch = dlg.get("pitch", "-2Hz")
            tts_engine = resolve_line_engine(dlg)
            elevenlabs_voice_id = dlg.get("elevenlabs_voice_id")
            elevenlabs_settings = dlg.get("voiceSettings") or dlg.get("elevenlabs_settings")
            delivery = dlg.get("delivery")
            scene_char = scene.get("character")
            if isinstance(scene_char, dict):
                scene_mood = scene_char.get("mood") or scene_char.get("emotion")
            elif isinstance(scene.get("characters"), list) and scene["characters"]:
                scene_mood = scene["characters"][0].get("mood")
            else:
                scene_mood = None
            line_mood = (dlg.get("actor") or {}).get("mood") or scene_mood

            async def _run(
                text=dlg["text"],
                v=voice,
                r=rate,
                p=pitch,
                path=out_mp3,
                name=fname,
                engine=tts_engine,
                el_vid=elevenlabs_voice_id,
                el_cfg=elevenlabs_settings,
                el_deliv=delivery,
                el_mood=line_mood,
            ):
                async with sem:
                    if engine == "elevenlabs":
                        from tts_elevenlabs import synthesize_elevenlabs

                        dur_sec, words, cache_hit = await asyncio.to_thread(
                            synthesize_elevenlabs,
                            text,
                            path,
                            el_vid,
                            el_cfg,
                            None,
                            ROOT / "public" / "generated" / "audio" / "_elevenlabs_cache",
                            el_deliv,
                            el_mood,
                        )
                        mp3_dur = get_mp3_duration(path)
                        if mp3_dur > dur_sec:
                            dur_sec = mp3_dur
                        if len(words) < max(2, len(text.split()) // 2):
                            words = distribute_words_evenly(text, dur_sec)
                        audio_vol = await asyncio.to_thread(measure_mp3_speech_volume, path)
                        tag = "elevenlabs:cache" if cache_hit else "elevenlabs:api"
                        print(
                            f"   -> {key}/{name} [{tag}]: {dur_sec:.2f}s ({len(words)} kata, vol={audio_vol:.2f}x)",
                            flush=True,
                        )
                        return dur_sec, words, audio_vol

                    dur_sec, words, cache_hit = await synthesize_line(text, v, r, p, path)
                    audio_vol = await asyncio.to_thread(measure_mp3_speech_volume, path)
                    tag = "edge:cache" if cache_hit else "edge"
                    print(
                        f"   -> {key}/{name} [{tag}]: {dur_sec:.2f}s ({len(words)} kata, vol={audio_vol:.2f}x)",
                        flush=True,
                    )
                    return dur_sec, words, audio_vol

            tasks.append(_run())
            meta.append((scene_id, d_idx, fname))

    results = await asyncio.gather(*tasks)
    res_map = {(m[0], m[1]): res for m, res in zip(meta, results)}

    generated_files = set()
    timeline_scenes = []
    sum_scene_durations = 0

    for sc_idx, scene in enumerate(story["scenes"]):
        scene_id = get_scene_id(scene)
        scene_dialogues = get_scene_dialogues(scene)
        cur_frame = scene_lead_pad
        built_dialogues = []

        for d_idx, dlg in enumerate(scene_dialogues):
            fname = (
                f"{key}_{scene_id}_line_{d_idx + 1:02d}.mp3"
                if is_custom_story
                else f"{scene_id}_line_{d_idx + 1:02d}.mp3"
            )
            generated_files.add(fname)
            dur_sec, words, audio_vol = res_map[(scene_id, d_idx)]
            pause_before_sec = float(dlg.get("pauseBeforeSec", 0.0) or 0.0)
            if pause_before_sec > 0.0:
                if d_idx == 0:
                    cur_frame += round(pause_before_sec * fps)
                else:
                    cur_frame += max(0, round(pause_before_sec * fps) - gap_between_lines)
            # Add +2 frames safety margin so trailing syllables NEVER clip
            dur_frames = max(20, math.ceil(dur_sec * fps) + 2)

            built_dialogues.append({
                **dlg,
                "audioFile": f"generated/audio/{key}/{fname}",
                "audioVolume": audio_vol,
                "startFrame": cur_frame,
                "durationInFrames": dur_frames,
                "durationSec": round(dur_sec, 3),
                "words": words,
            })
            cur_frame += dur_frames + gap_between_lines

        if transition_gap_sec is not None and sc_idx == len(story["scenes"]) - 1:
            tail_pad = scene.get("tailPadFrames", max(8, round(0.35 * fps)))
        else:
            tail_pad = scene.get("tailPadFrames", default_tail_pad)
        scene_dur = cur_frame + tail_pad

        out_scene = {
            **scene,
            "id": scene_id,
            "durationInFrames": scene_dur,
            "dialogues": built_dialogues,
        }
        if not out_scene.get("background") and isinstance(scene.get("environment_layers"), dict):
            out_scene["background"] = scene["environment_layers"].get("midground") or scene["environment_layers"].get("background") or scene_id
        if "bgm" not in out_scene and scene.get("chapter") in chapter_bgm_map:
            out_scene["bgm"] = chapter_bgm_map[scene["chapter"]]
        if isinstance(scene.get("hud"), dict) and "top_left" in scene["hud"]:
            out_scene["snowHud"] = scene["hud"]

        timeline_scenes.append(out_scene)
        sum_scene_durations += scene_dur

    # Remove stale audio files inside this story's folder only (never touch Part 1 files)
    for stale_mp3 in audio_out.glob("*.mp3"):
        if stale_mp3.name not in generated_files:
            stale_mp3.unlink()

    total_transition_overlap = sum(
        scene.get("transitionFrames", transition_frames)
        for scene in timeline_scenes[:-1]
    )
    total_frames = sum_scene_durations - total_transition_overlap

    resolved_hud_mode = story.get("hudMode") or story.get("hud_mode")
    if not resolved_hud_mode:
        if story.get("story_id") == "oneshot_salju_indonesia":
            resolved_hud_mode = "snow_survival"
        elif story.get("story_id") == "oneshot_kucing_hilang" or story.get("visual_style") == "A4_cozy_storytelling":
            resolved_hud_mode = "cozy_ecosystem"
        elif story.get("story_id") == "oneshot_lompat_jawa":
            resolved_hud_mode = "jump_physics"
        elif story.get("story_id") == "oneshot_belok_kiri":
            resolved_hud_mode = "aura_leftturn"
        elif story.get("story_id") == "oneshot_powerbank_loop":
            resolved_hud_mode = "powerbank_loop"

    payload = {
        "seriesTitle": story.get("seriesTitle") or story.get("title") or key,
        "partLabel": story.get("partLabel") or story.get("brand_handle") or "@ANDAIKANMISALNYA",
        "ctaText": story.get("ctaText"),
        "brandHandle": story.get("brandHandle") or story.get("brand_handle"),
        "hudMode": resolved_hud_mode,
        "pacing": story.get("pacing"),
        "fps": fps,
        "transitionFrames": transition_frames,
        "defaultCharacter": story.get("defaultCharacter", "mc_adit"),
        "totalDurationInFrames": total_frames,
        "totalDurationSec": round(total_frames / fps, 2),
        "scenes": timeline_scenes,
    }
    for opt_key in (
        "storyId",
        "story_id",
        "title",
        "brand_handle",
        "format",
        "ctaFooter",
        "watermark",
        "visualStyle",
        "visual_style",
        "engine_preset",
        "resolution",
        "total_duration_sec",
        "transition_gap_sec",
        "chapters",
        "defaultVoice",
        "chapter",
        "targetWomenMilestone",
        "shadowbanSafe",
        "characterBible",
    ):
        if story.get(opt_key) is not None:
            payload[opt_key] = story[opt_key]

    with open(timeline_out, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    # Keep active timeline.json synced for Part 1 or explicit --story builds
    if part_num == 1 or write_active_timeline:
        with open(LEGACY_TIMELINE_OUT, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)

    print(
        f"[3/3] SUKSES ({key})! Total durasi bersih (termasuk transisi): "
        f"{payload['totalDurationSec']} detik ({total_frames} frames) -> {timeline_out.name}"
    )


def build_part(part_num: int, ignore_missing: bool = False, tts_mode: str = "auto"):
    story_path = STORY_DIR / f"part{part_num}_story.json"
    if not story_path.exists():
        if ignore_missing:
            print(f"[SKIP] Part {part_num}: {story_path.name} belum tersedia.")
            return
        print(f"ERROR: Story file tidak ditemukan: {story_path}")
        sys.exit(1)

    with open(story_path, "r", encoding="utf-8") as f:
        story = json.load(f)
    asyncio.run(
        build_all_audio(
            story,
            part_num,
            write_active_timeline=(part_num == 1),
            tts_mode=tts_mode,
        )
    )


def build_story(story_arg: str, ignore_missing: bool = False, tts_mode: str = "auto"):
    candidate = Path(story_arg)
    clean_name = story_arg.removesuffix(".json")
    clean_stem = Path(clean_name).name
    search_candidates = [
        candidate,
        ROOT / story_arg,
        STORY_DIR / f"{clean_name}.json",
        STORY_DIR / f"{clean_stem}.json",
        STORY_DIR / "oneshot" / f"{clean_stem}.json",
    ]
    story_path = next((p for p in search_candidates if p.is_file()), candidate)

    if not story_path.exists():
        if ignore_missing:
            print(f"[SKIP] {story_arg}: {story_path.name} belum tersedia.")
            return
        print(f"ERROR: Story file tidak ditemukan: {story_arg}")
        sys.exit(1)

    part_match = re.fullmatch(r"part(\d+)_story", story_path.stem)
    with open(story_path, "r", encoding="utf-8") as f:
        story = json.load(f)

    if part_match:
        p_num = int(part_match.group(1))
        asyncio.run(
            build_all_audio(
                story,
                part_num=p_num,
                write_active_timeline=True,
                tts_mode=tts_mode,
            )
        )
    else:
        skip_legacy_sync = (
            story_path.stem.startswith("cowo_sendiri")
            or story_path.stem in ("oneshot_wapres", "oneshot_salju_indonesia", "oneshot_kucing_hilang", "oneshot_lompat_jawa", "oneshot_belok_kiri", "oneshot_powerbank_loop")
        )
        asyncio.run(
            build_all_audio(
                story,
                part_num=0,
                story_key=story_path.stem,
                write_active_timeline=(not skip_legacy_sync),
                tts_mode=tts_mode,
            )
        )


def main():
    parser = argparse.ArgumentParser(description="3D-Wannabe Multi-Story Asset Builder")
    parser.add_argument("--sfx-only", action="store_true", help="Hanya generate SFX & BGM WAV")
    parser.add_argument(
        "--story",
        type=str,
        default="story/part1_story.json",
        help="Path atau slug story JSON di folder story/ (default: story/part1_story.json)",
    )
    parser.add_argument(
        "--part",
        choices=["1", "2", "3", "4", "all"],
        default=None,
        help="Pilih chapter part serial yang akan di-build (1|2|3|4|all)",
    )
    parser.add_argument(
        "--tts",
        choices=["auto", "elevenlabs", "edge"],
        default="auto",
        help="Engine TTS: auto (ikuti story JSON), elevenlabs, atau edge (draft hemat kuota)",
    )
    args = parser.parse_args()

    generate_all_sfx()
    if args.sfx_only:
        return

    if args.part is not None:
        if args.part == "all":
            for part_num in (1, 2, 3, 4):
                build_part(part_num, ignore_missing=True, tts_mode=args.tts)
        else:
            build_part(int(args.part), ignore_missing=False, tts_mode=args.tts)
    else:
        build_story(args.story, ignore_missing=False, tts_mode=args.tts)


if __name__ == "__main__":
    main()
