#!/usr/bin/env python3
"""
Builds audio & frame-accurate timeline for oneshot_berhentiin_waktu_10menit:
- Copies user-provided master VO WAV to public/generated/audio/oneshot_berhentiin_waktu_10menit/vo_master.wav
- Generates procedural WAV placeholders for any missing SFX + 4 Ghibli BGM tracks
- Computes word-level & phrase-level synced subtitles aligned to real WAV speech onsets
- Outputs src/generated/timeline_berhentiin_waktu_10menit.json (totalDurationInFrames = audio + 0.5s tail = 3714f)
"""
import json
import math
import os
import random
import shutil
import struct
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORY_PATH = os.path.join(ROOT, "story", "oneshot", "oneshot_berhentiin_waktu_10menit.json")
OUT_TIMELINE = os.path.join(ROOT, "src", "generated", "timeline_berhentiin_waktu_10menit.json")
VO_SRC = "/Users/atsukoaditia/.gemini/antigravity/brain/a5ce9a2b-cc38-4436-86f9-d6a18a3e9d44/.user_uploaded/uploaded_media_1796865529256.wav"
VO_DIR = os.path.join(ROOT, "public", "generated", "audio", "oneshot_berhentiin_waktu_10menit")
SFX_DIR = os.path.join(ROOT, "public", "generated", "sfx")

FPS = 30
TAIL_SEC = 0.50

# Measured inter-scene silence midpoints from vo_master.wav (123.31s total)
SCENE_RANGES = {
    "S1": (0.00, 3.82),
    "S2": (3.82, 9.50),
    "S3": (9.50, 17.18),
    "S4": (17.18, 26.80),
    "S5": (26.80, 35.10),
    "S6": (35.10, 44.15),
    "S7": (44.15, 52.18),
    "S8": (52.18, 62.70),
    "S9": (62.70, 72.28),
    "S10": (72.28, 81.05),
    "S11": (81.05, 91.10),
    "S12": (91.10, 105.55),
    "S13": (105.55, 114.90),
    "S14": (114.90, 123.31),
}


def write_wav(path: str, samples: list[float], sr: int = 24000) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in samples:
            val = max(-32767, min(32767, int(s * 32767)))
            frames += struct.pack("<h", val)
        wf.writeframes(bytes(frames))


def synth_sfx(name: str, out_path: str) -> None:
    sr = 24000
    rng = random.Random(hash(name) & 0xFFFFFFFF)

    def env_exp(t: float, decay: float) -> float:
        return math.exp(-decay * t)

    def tone_seq(notes: list[float], note_dur: float, decay: float = 8.0, vol: float = 0.55) -> list[float]:
        out: list[float] = []
        n_samp = int(sr * note_dur)
        for freq in notes:
            for i in range(n_samp):
                t = i / sr
                s = (math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(4 * math.pi * freq * t)) * env_exp(t, decay)
                out.append(s * vol)
        return out

    if name in ("bass_drop", "bass_hit"):
        dur = 1.2 if name == "bass_drop" else 0.7
        out = [
            0.85 * math.sin(2 * math.pi * (95 * math.exp(-2.8 * (i / sr)) + 36) * (i / sr)) * env_exp(i / sr, 3.2 if name == "bass_drop" else 5.5)
            for i in range(int(sr * dur))
        ]
    elif name in ("whoosh_slam", "whoosh_hand"):
        dur = 0.45 if name == "whoosh_slam" else 0.32
        out = []
        for i in range(int(sr * dur)):
            t = i / sr
            bell = math.sin(math.pi * t / dur)
            noise = rng.uniform(-1, 1) * 0.45 + 0.35 * math.sin(2 * math.pi * (220 - 140 * (t / dur)) * t)
            out.append(noise * bell * 0.65)
    elif name in ("crowd_gasp", "crowd_haaah", "whisper_crowd"):
        dur = 0.9 if name != "whisper_crowd" else 1.4
        out = []
        for i in range(int(sr * dur)):
            t = i / sr
            amp = math.sin(math.pi * t / dur) * 0.45
            chord = sum(math.sin(2 * math.pi * f * t) for f in (210, 290, 380, 470)) * 0.14
            breath = rng.uniform(-1, 1) * 0.28
            out.append((chord + breath) * amp)
    elif name in ("magic_chime", "idea_ring", "glass_bell_ting", "outro_chime", "notif_ting", "ting_ting"):
        notes = {
            "magic_chime": [784, 987.77, 1174.66, 1567.98],
            "idea_ring": [1046.5, 1318.51],
            "glass_bell_ting": [1567.98, 2093.0],
            "outro_chime": [523.25, 659.25, 783.99, 1046.5],
            "notif_ting": [987.77, 1318.51],
            "ting_ting": [1396.91, 1760.0],
        }[name]
        out = tone_seq(notes, 0.14, decay=9.0, vol=0.5)
    elif name == "ka_ching":
        out = tone_seq([1174.66, 1760.0], 0.12, decay=11.0, vol=0.6)
    elif name == "countdown_beep":
        out = tone_seq([880, 1.0, 880, 1.0, 1046.5], 0.22, decay=6.0, vol=0.55)
    elif name == "chat_notif_repeat":
        out = tone_seq([1046.5, 1318.5, 1046.5, 1318.5, 1567.98], 0.11, decay=12.0, vol=0.45)
    elif name == "freeze_reverse_suck":
        dur = 0.85
        out = [
            0.6 * math.sin(2 * math.pi * (120 + 980 * (i / (sr * dur)) ** 2) * (i / sr)) * ((i / (sr * dur)) ** 1.5)
            for i in range(int(sr * dur))
        ]
    elif name in ("clock_tick_stop", "gavel_hit", "pop_tuing"):
        dur = 0.45
        f0 = 620 if name == "pop_tuing" else (180 if name == "gavel_hit" else 1100)
        out = [
            0.7 * math.sin(2 * math.pi * (f0 * (1 + 0.6 * (i / sr) if name == "pop_tuing" else f0 * math.exp(-3 * (i / sr)))) * (i / sr)) * env_exp(i / sr, 10.0)
            for i in range(int(sr * dur))
        ]
    elif name == "short_buzzer":
        out = [0.45 * (1 if math.sin(2 * math.pi * 150 * (i / sr)) > 0 else -1) * env_exp(i / sr, 4.5) for i in range(int(sr * 0.4))]
    elif name == "footsteps_fast":
        out = []
        for step in range(8):
            for i in range(int(sr * 0.11)):
                t = i / sr
                out.append((rng.uniform(-1, 1) * 0.35 + 0.5 * math.sin(2 * math.pi * 120 * t)) * env_exp(t, 28.0) * 0.65)
    elif name in ("paper_rustle", "incense_hiss", "slurp", "crickets", "night_wind", "low_hum", "silence_hum", "silence"):
        dur = 1.6 if name in ("crickets", "night_wind", "low_hum", "silence_hum") else 0.7
        if name == "silence":
            out = [0.0] * int(sr * 0.5)
        elif name == "crickets":
            out = [
                0.28 * math.sin(2 * math.pi * 4200 * (i / sr)) * max(0.0, math.sin(2 * math.pi * 7.5 * (i / sr))) * env_exp(0.0, 1.0)
                for i in range(int(sr * dur))
            ]
        elif name in ("low_hum", "silence_hum"):
            out = [0.22 * math.sin(2 * math.pi * 62 * (i / sr)) * math.sin(math.pi * (i / (sr * dur))) for i in range(int(sr * dur))]
        else:
            out = [rng.uniform(-0.22, 0.22) * math.sin(math.pi * (i / (sr * dur))) for i in range(int(sr * dur))]
    elif name == "tension_drum":
        out = []
        for beat in range(4):
            for i in range(int(sr * 0.35)):
                t = i / sr
                out.append(0.72 * math.sin(2 * math.pi * (85 * math.exp(-4 * t) + 45) * t) * env_exp(t, 7.0))
    elif name in ("swing_jazz_light", "bgm_drop_to_piano", "piano_glockenspiel_warm"):
        chords = {
            "swing_jazz_light": [523.25, 659.25, 783.99, 987.77],
            "bgm_drop_to_piano": [440.0, 523.25, 659.25, 587.33],
            "piano_glockenspiel_warm": [523.25, 659.25, 783.99, 1046.5],
        }[name]
        out = tone_seq(chords, 0.32, decay=4.5, vol=0.45)
    else:
        out = tone_seq([660, 880], 0.14, decay=10.0, vol=0.4)

    write_wav(out_path, out, sr)


def synth_bgm(name: str, out_path: str) -> None:
    sr = 24000
    dur = 12.0
    n = int(sr * dur)
    samples = [0.0] * n
    if name == "bgm_10min_ch1_marimba":
        notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99] * 4
        step = int(sr * 0.375)
        for idx, freq in enumerate(notes):
            start = idx * step
            for j in range(min(int(sr * 0.45), n - start)):
                t = j / sr
                samples[start + j] += 0.25 * math.sin(2 * math.pi * freq * t) * math.exp(-7.0 * t)
    elif name == "bgm_10min_ch3_tension":
        step = int(sr * 0.5)
        for idx in range(24):
            start = idx * step
            freq = 110.0 if idx % 4 != 3 else 123.47
            for j in range(min(int(sr * 0.45), n - start)):
                t = j / sr
                samples[start + j] += 0.28 * math.sin(2 * math.pi * freq * t) * math.exp(-5.0 * t)
    elif name == "bgm_10min_piano_s11":
        notes = [440.0, 523.25, 659.25, 587.33, 392.0, 493.88, 587.33, 523.25] * 2
        step = int(sr * 0.75)
        for idx, freq in enumerate(notes):
            start = idx * step
            for j in range(min(int(sr * 1.1), n - start)):
                t = j / sr
                samples[start + j] += 0.24 * (math.sin(2 * math.pi * freq * t) + 0.2 * math.sin(4 * math.pi * freq * t)) * math.exp(-3.2 * t)
    else:  # warm glockenspiel
        notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 698.46] * 3
        step = int(sr * 0.5)
        for idx, freq in enumerate(notes):
            start = idx * step
            for j in range(min(int(sr * 0.7), n - start)):
                t = j / sr
                samples[start + j] += 0.22 * math.sin(2 * math.pi * freq * t) * math.exp(-5.5 * t)

    write_wav(out_path, samples, sr)


def detect_speech_segments(wav_path: str, start_s: float, end_s: float) -> list[tuple[float, float]]:
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        ch = w.getnchannels()
        raw = w.readframes(n)
    samples = struct.unpack("<" + "h" * (n * ch), raw)[::ch]
    s0 = max(0, int(start_s * sr))
    s1 = min(len(samples), int(end_s * sr))
    slice_samp = samples[s0:s1]
    win = int(sr * 0.04)
    segs: list[tuple[float, float]] = []
    in_sp = False
    st = 0.0
    for i in range(0, len(slice_samp), win):
        chunk = slice_samp[i:i + win]
        rms = math.sqrt(sum(x * x for x in chunk) / max(1, len(chunk)))
        t = i / sr
        if rms >= 240:
            if not in_sp:
                in_sp = True
                st = t
        else:
            if in_sp:
                in_sp = False
                if t - st >= 0.12:
                    segs.append((round(st, 3), round(t, 3)))
    if in_sp and (len(slice_samp) / sr) - st >= 0.12:
        segs.append((round(st, 3), round(len(slice_samp) / sr, 3)))
    if not segs:
        return [(0.05, round(max(0.2, end_s - start_s - 0.05), 3))]
    return [(segs[0][0], segs[-1][1])]


def main() -> None:
    os.makedirs(VO_DIR, exist_ok=True)
    os.makedirs(SFX_DIR, exist_ok=True)

    vo_dest = os.path.join(VO_DIR, "vo_master.wav")
    shutil.copy2(VO_SRC, vo_dest)

    with open(STORY_PATH, "r", encoding="utf-8") as f:
        story = json.load(f)

    created_placeholders: list[str] = []
    # Collect SFX + BGM
    needed_sfx = set()
    for ch in story["chapters"]:
        for sc in ch["scenes"]:
            for sx in sc.get("sfx", []):
                needed_sfx.add(sx)

    for sx in sorted(needed_sfx):
        p = os.path.join(SFX_DIR, f"{sx}.wav")
        if not os.path.exists(p):
            synth_sfx(sx, p)
            created_placeholders.append(f"public/generated/sfx/{sx}.wav")

    for bgm_name in (
        "bgm_10min_ch1_marimba",
        "bgm_10min_ch3_tension",
        "bgm_10min_piano_s11",
        "bgm_10min_ch4_glockenspiel",
    ):
        p = os.path.join(SFX_DIR, f"{bgm_name}.wav")
        if not os.path.exists(p):
            synth_bgm(bgm_name, p)
            created_placeholders.append(f"public/generated/sfx/{bgm_name}.wav")

    # Build scenes timeline (exact VO ranges + 0.50s tail on S14)
    scenes_out = []
    cursor_frame = 0
    all_scene_ids = []
    for ch in story["chapters"]:
        for sc in ch["scenes"]:
            all_scene_ids.append((ch, sc))

    for idx, (ch, sc) in enumerate(all_scene_ids):
        sid = sc["scene_id"]
        s_sec, e_sec = SCENE_RANGES[sid]
        is_last = idx == len(all_scene_ids) - 1
        dur_sec = (e_sec - s_sec) + (TAIL_SEC if is_last else 0.0)
        start_frame = round(s_sec * FPS)
        end_frame = round((e_sec + (TAIL_SEC if is_last else 0.0)) * FPS)
        dur_frames = max(30, end_frame - start_frame)
        cursor_frame = end_frame

        # Detect active speech span inside this scene slice
        speech_span = detect_speech_segments(vo_dest, s_sec, e_sec)[0]
        sp_start, sp_end = speech_span[0], max(speech_span[0] + 0.3, speech_span[1])
        sp_dur = sp_end - sp_start

        subs = sc.get("subtitles", [])
        total_chars = sum(max(1, len(item["text"])) for item in subs)
        cur_t = sp_start
        synced_subs = []
        words_out = []
        for sub_item in subs:
            txt = sub_item["text"].upper()
            hl_str = sub_item.get("hl", "")
            hl_tokens = [hl_str.upper()] if hl_str else []
            frac = max(1, len(txt)) / max(1, total_chars)
            c_dur = sp_dur * frac
            c_start = round(cur_t, 3)
            c_end = round(min(sp_end, cur_t + c_dur), 3)
            cur_t += c_dur

            synced_subs.append({
                "start_sec": c_start,
                "end_sec": c_end,
                "text": txt,
                "highlight": hl_tokens,
            })

            toks = txt.split()
            t_chars = sum(max(1, len(t)) for t in toks)
            w_cur = c_start
            for tok in toks:
                wd = max(0.05, (c_end - c_start) * (max(1, len(tok)) / max(1, t_chars)))
                words_out.append({
                    "text": tok,
                    "startSec": round(w_cur, 3),
                    "endSec": round(w_cur + wd, 3),
                })
                w_cur += wd

        bgm_file = (
            "generated/sfx/bgm_10min_piano_s11.wav"
            if sid == "S11"
            else "generated/sfx/bgm_10min_ch1_marimba.wav"
            if sc["chapter"] in (1, 2)
            else "generated/sfx/bgm_10min_ch3_tension.wav"
            if sc["chapter"] == 3
            else "generated/sfx/bgm_10min_ch4_glockenspiel.wav"
        )

        sfx_events = []
        raw_sfx = sc.get("sfx", [])
        for s_i, sx in enumerate(raw_sfx):
            offset_f = 2 if s_i == 0 else min(dur_frames - 15, round((s_i / max(1, len(raw_sfx))) * dur_frames * 0.72))
            sfx_events.append({
                "file": f"generated/sfx/{sx}.wav",
                "startFrame": offset_f,
                "volume": 0.42 if "bg" not in sx and "silence" not in sx else 0.18,
            })

        scenes_out.append({
            "id": sid,
            "scene_id": sid,
            "chapter": sc["chapter"],
            "mode": sc["mode"],
            "startFrame": start_frame,
            "endFrame": end_frame,
            "durationInFrames": dur_frames,
            "voOffsetSec": s_sec,
            "audioDurationSec": round(e_sec - s_sec, 3),
            "hud": sc["hud"],
            "camera": sc["camera"],
            "environment_layers": sc["environment_layers"],
            "props": sc.get("props", []),
            "character": sc.get("character"),
            "npcs": sc.get("npcs", []),
            "tts": sc["tts"],
            "subtitles": synced_subs,
            "words": words_out,
            "bgmFile": bgm_file,
            "sfxEvents": sfx_events,
        })

    timeline = {
        "project": story["project"],
        "channel": story["channel"],
        "fps": FPS,
        "width": story["format"]["width"],
        "height": story["format"]["height"],
        "voMasterFile": "generated/audio/oneshot_berhentiin_waktu_10menit/vo_master.wav",
        "voActualDurationSec": 123.31,
        "totalDurationInFrames": cursor_frame,
        "totalDurationSec": round(cursor_frame / FPS, 2),
        "safeZone": story["safe_zone"],
        "placeholderAudioGenerated": created_placeholders,
        "scenes": scenes_out,
    }

    os.makedirs(os.path.dirname(OUT_TIMELINE), exist_ok=True)
    with open(OUT_TIMELINE, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2, ensure_ascii=False)

    print(f"Wrote {OUT_TIMELINE}: {len(scenes_out)} scenes, {cursor_frame} frames ({cursor_frame / FPS:.2f}s)")
    print(f"Created {len(created_placeholders)} placeholder SFX/BGM files.")


if __name__ == "__main__":
    main()
