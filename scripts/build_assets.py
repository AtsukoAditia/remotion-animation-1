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

    print(f"      -> 50 file SFX & BGM selesai di {SFX_OUT}")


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


async def synthesize_line(text: str, voice: str, rate: str, pitch: str, out_file: Path):
    import edge_tts

    words = []
    try:
        comm = edge_tts.Communicate(
            text=text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary"
        )
    except TypeError:
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)

    with open(out_file, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk.get("text", ""),
                    "startSec": round(chunk["offset"] / 10_000_000, 3),
                    "endSec": round((chunk["offset"] + chunk["duration"]) / 10_000_000, 3),
                })

    duration_sec = get_mp3_duration(out_file)

    # Ensure word timestamps exist for kinetic karaoke subtitles
    if len(words) < max(2, len(text.split()) // 2):
        words = distribute_words_evenly(text, duration_sec)

    return duration_sec, words


async def build_all_audio(
    story: dict,
    part_num: int = 1,
    story_key: Optional[str] = None,
    write_active_timeline: bool = False,
):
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

    print(f"[2/3] Men-generate Voiceover Bahasa Indonesia ({key}) (edge-tts)...")
    fps = story.get("fps", 30)
    transition_frames = story.get("transitionFrames", 10)
    default_voice = story.get("defaultVoice", "id-ID-ArdiNeural")
    is_fast_pacing = story.get("pacing") == "fast"

    # Padding designed for snappy <= 2 min pacing while TransitionSeries overlaps NEVER clip dialogue
    scene_lead_pad = int(0.14 * fps)
    gap_between_lines = int(0.18 * fps) if is_fast_pacing else int(0.14 * fps)
    default_tail_pad = int(0.28 * fps) if is_fast_pacing else int(0.24 * fps)

    sem = asyncio.Semaphore(6)
    tasks = []
    meta = []

    for scene in story["scenes"]:
        scene_id = scene["id"]
        for d_idx, dlg in enumerate(scene["dialogues"]):
            fname = (
                f"{key}_{scene_id}_line_{d_idx + 1:02d}.mp3"
                if is_custom_story
                else f"{scene_id}_line_{d_idx + 1:02d}.mp3"
            )
            out_mp3 = audio_out / fname
            voice = dlg.get("voice", default_voice)
            rate = dlg.get("rate", "+30%")
            pitch = dlg.get("pitch", "-2Hz")

            async def _run(text=dlg["text"], v=voice, r=rate, p=pitch, path=out_mp3, name=fname):
                async with sem:
                    dur_sec, words = await synthesize_line(text, v, r, p, path)
                    print(f"   -> {key}/{name}: {dur_sec:.2f}s ({len(words)} kata)", flush=True)
                    return dur_sec, words

            tasks.append(_run())
            meta.append((scene_id, d_idx, fname))

    results = await asyncio.gather(*tasks)
    res_map = {(m[0], m[1]): res for m, res in zip(meta, results)}

    generated_files = set()
    timeline_scenes = []
    sum_scene_durations = 0

    for scene in story["scenes"]:
        scene_id = scene["id"]
        cur_frame = scene_lead_pad
        built_dialogues = []

        for d_idx, dlg in enumerate(scene["dialogues"]):
            fname = (
                f"{key}_{scene_id}_line_{d_idx + 1:02d}.mp3"
                if is_custom_story
                else f"{scene_id}_line_{d_idx + 1:02d}.mp3"
            )
            generated_files.add(fname)
            dur_sec, words = res_map[(scene_id, d_idx)]
            # Add +2 frames safety margin so trailing syllables NEVER clip
            dur_frames = max(20, math.ceil(dur_sec * fps) + 2)

            built_dialogues.append({
                **dlg,
                "audioFile": f"generated/audio/{key}/{fname}",
                "startFrame": cur_frame,
                "durationInFrames": dur_frames,
                "durationSec": round(dur_sec, 3),
                "words": words,
            })
            cur_frame += dur_frames + gap_between_lines

        tail_pad = scene.get("tailPadFrames", default_tail_pad)
        scene_dur = cur_frame + tail_pad
        timeline_scenes.append({
            **scene,
            "durationInFrames": scene_dur,
            "dialogues": built_dialogues,
        })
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

    payload = {
        "seriesTitle": story["seriesTitle"],
        "partLabel": story["partLabel"],
        "ctaText": story.get("ctaText"),
        "brandHandle": story.get("brandHandle"),
        "hudMode": story.get("hudMode"),
        "pacing": story.get("pacing"),
        "fps": fps,
        "transitionFrames": transition_frames,
        "defaultCharacter": story.get("defaultCharacter", "mc_adit"),
        "totalDurationInFrames": total_frames,
        "totalDurationSec": round(total_frames / fps, 2),
        "scenes": timeline_scenes,
    }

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


def build_part(part_num: int, ignore_missing: bool = False):
    story_path = STORY_DIR / f"part{part_num}_story.json"
    if not story_path.exists():
        if ignore_missing:
            print(f"[SKIP] Part {part_num}: {story_path.name} belum tersedia.")
            return
        print(f"ERROR: Story file tidak ditemukan: {story_path}")
        sys.exit(1)

    with open(story_path, "r", encoding="utf-8") as f:
        story = json.load(f)
    asyncio.run(build_all_audio(story, part_num, write_active_timeline=(part_num == 1)))


def build_story(story_arg: str, ignore_missing: bool = False):
    candidate = Path(story_arg)
    if candidate.is_file():
        story_path = candidate
    elif (ROOT / story_arg).is_file():
        story_path = ROOT / story_arg
    else:
        clean_name = story_arg.removesuffix(".json")
        story_path = STORY_DIR / f"{clean_name}.json"

    if not story_path.exists():
        if ignore_missing:
            print(f"[SKIP] {story_arg}: {story_path.name} belum tersedia.")
            return
        print(f"ERROR: Story file tidak ditemukan: {story_path}")
        sys.exit(1)

    part_match = re.fullmatch(r"part(\d+)_story", story_path.stem)
    with open(story_path, "r", encoding="utf-8") as f:
        story = json.load(f)

    if part_match:
        p_num = int(part_match.group(1))
        asyncio.run(build_all_audio(story, part_num=p_num, write_active_timeline=True))
    else:
        asyncio.run(
            build_all_audio(
                story,
                part_num=0,
                story_key=story_path.stem,
                write_active_timeline=True,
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
    args = parser.parse_args()

    generate_all_sfx()
    if args.sfx_only:
        return

    if args.part is not None:
        if args.part == "all":
            for part_num in (1, 2, 3, 4):
                build_part(part_num, ignore_missing=True)
        else:
            build_part(int(args.part), ignore_missing=False)
    else:
        build_story(args.story, ignore_missing=False)


if __name__ == "__main__":
    main()
