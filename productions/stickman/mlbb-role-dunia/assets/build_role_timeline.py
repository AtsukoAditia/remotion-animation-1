#!/usr/bin/env python3
"""Audio-first timeline & word-level alignment builder for oneshot_mlbb_role_dunia.

Reads the pre-generated ElevenLabs master MP3 (`audio/elevenlabs_vo.mp3`) — NEVER regenerates TTS —
extracts exact duration via ffprobe, maps each verified acoustic speech burst to spoken words
and clean single-line B2 subtitles (without any [...] tags), and updates `storyline.json` + `timeline.json`.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
from pathlib import Path

PROD_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = PROD_DIR.parent.parent.parent
AUDIO_DIR = PROD_DIR / "audio"
MP3_PATH = AUDIO_DIR / "elevenlabs_vo.mp3"

FPS = 30
TOTAL_DURATION_SEC = 105.0  # 104.359s master MP3 + 0.641s clean outro tail
TOTAL_FRAMES = int(round(TOTAL_DURATION_SEC * FPS))  # 3150 frames


def find_ffprobe() -> tuple[str, dict]:
    env = os.environ.copy()
    on_path = shutil.which("ffprobe")
    if on_path:
        return on_path, env
    remotion_root = ROOT_DIR / "node_modules" / "@remotion"
    for cand in sorted(remotion_root.glob("compositor-*")):
        fp = cand / ("ffprobe.exe" if os.name == "nt" else "ffprobe")
        if fp.exists():
            env["DYLD_LIBRARY_PATH"] = f"{cand}:{env.get('DYLD_LIBRARY_PATH', '')}"
            env["LD_LIBRARY_PATH"] = f"{cand}:{env.get('LD_LIBRARY_PATH', '')}"
            return str(fp), env
    raise RuntimeError("ffprobe not found on PATH or inside node_modules/@remotion/compositor-*")


def probe_duration_sec(mp3_path: Path) -> float:
    ffprobe, env = find_ffprobe()
    out = subprocess.check_output(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(mp3_path),
        ],
        env=env,
        text=True,
    ).strip()
    return float(out)


# Verified acoustic speech bursts from elevenlabs_vo.mp3 (20ms RMS envelope + ear check).
# Non-verbal chuckles/breaths (13.32-14.24, 35.58-35.78, 54.50-54.58) stay in audio but are omitted from text.
SPEECH_PHRASES: list[dict] = [
    # Scene 1: s01_hook_sistem_dunia (0.000s -> 20.300s)
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 0.160,
        "e": 2.840,
        "text": "Salah pilih role di game bisa bikin tim kalah telak.",
        "cues": [
            {"text": "Salah pilih role di game", "highlight": ["role"]},
            {"text": "bisa bikin tim kalah telak.", "highlight": ["kalah telak."]},
        ],
    },
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 3.360,
        "e": 8.000,
        "text": "Tapi, andaikan misalnya role di Mobile Legends jadi sistem pembagian peran di kantor, satu negara,",
        "cues": [
            {"text": "Tapi, andaikan misalnya", "highlight": ["andaikan"]},
            {"text": "role ML jadi sistem di kantor,", "highlight": ["sistem di kantor,"]},
            {"text": "satu negara,", "highlight": ["satu negara,"]},
        ],
    },
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 8.260,
        "e": 10.460,
        "text": "sampai seluruh dunia,",
        "cues": [
            {"text": "sampai seluruh dunia,", "highlight": ["seluruh dunia,"]},
        ],
    },
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 10.860,
        "e": 13.020,
        "text": "anak roamer bakal jadi orang paling dicari.",
        "cues": [
            {"text": "anak roamer paling dicari.", "highlight": ["roamer", "dicari."]},
        ],
    },
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 14.640,
        "e": 16.580,
        "text": "Bayangin, bukan cuma urusan bagi meja divisi lagi,",
        "cues": [
            {"text": "Bayangin, bukan cuma bagi meja,", "highlight": ["Bayangin,"]},
        ],
    },
    {
        "scene": "s01_hook_sistem_dunia",
        "s": 16.940,
        "e": 20.100,
        "text": "tapi seluruh roda peradaban jalan berdasarkan role lu.",
        "cues": [
            {"text": "tapi seluruh roda peradaban", "highlight": ["roda peradaban"]},
            {"text": "jalan berdasarkan role lu.", "highlight": ["role lu."]},
        ],
    },
    # Scene 2: s02_roamer_penyelamat_dunia (20.300s -> 39.180s)
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 20.520,
        "e": 21.640,
        "text": "Pertama, roamer.",
        "cues": [
            {"text": "Pertama, roamer.", "highlight": ["roamer."]},
        ],
    },
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 22.200,
        "e": 27.260,
        "text": "Di level kantor, dia jadi HR sekaligus support yang muter ke semua divisi nutupin masalah.",
        "cues": [
            {"text": "Di kantor jadi HR & support", "highlight": ["HR & support"]},
            {"text": "muter ke semua divisi", "highlight": ["semua divisi"]},
            {"text": "nutupin masalah.", "highlight": ["nutupin masalah."]},
        ],
    },
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 27.820,
        "e": 28.920,
        "text": "Di level negara dan dunia?",
        "cues": [
            {"text": "Di level negara dan dunia?", "highlight": ["negara dan dunia?"]},
        ],
    },
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 29.460,
        "e": 31.980,
        "text": "Roamer jadi kepala krisis, diplomat penyelamat,",
        "cues": [
            {"text": "Jadi kepala krisis & diplomat,", "highlight": ["kepala krisis", "diplomat,"]},
        ],
    },
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 32.280,
        "e": 35.220,
        "text": "dan pengawal utama yang bikin semua pihak tetap aman.",
        "cues": [
            {"text": "pengawal utama yang bikin", "highlight": ["pengawal utama"]},
            {"text": "semua pihak tetap aman.", "highlight": ["tetap aman."]},
        ],
    },
    {
        "scene": "s02_roamer_penyelamat_dunia",
        "s": 36.060,
        "e": 38.980,
        "text": "Tanpa roamer, tim auto buta map dan berantakan.",
        "cues": [
            {"text": "Tanpa roamer,", "highlight": ["Tanpa roamer,"]},
            {"text": "tim auto buta map & berantakan.", "highlight": ["buta map"]},
        ],
    },
    # Scene 3: s03_jungler_eksekutor_objektif (39.180s -> 54.720s)
    {
        "scene": "s03_jungler_eksekutor_objektif",
        "s": 39.380,
        "e": 40.340,
        "text": "Lanjut ke jungler.",
        "cues": [
            {"text": "Lanjut ke jungler.", "highlight": ["jungler."]},
        ],
    },
    {
        "scene": "s03_jungler_eksekutor_objektif",
        "s": 40.800,
        "e": 45.940,
        "text": "Di kantor dia jadi project manager paling tegas yang nge-secure target sebelum deadline disambar orang.",
        "cues": [
            {"text": "Di kantor jadi PM paling tegas", "highlight": ["PM paling tegas"]},
            {"text": "nge-secure target sebelum", "highlight": ["nge-secure target"]},
            {"text": "deadline disambar orang.", "highlight": ["deadline"]},
        ],
    },
    {
        "scene": "s03_jungler_eksekutor_objektif",
        "s": 46.440,
        "e": 49.920,
        "text": "Di skala global, jungler adalah pemegang kendali momen krusial.",
        "cues": [
            {"text": "Di skala global, jungler pegang", "highlight": ["skala global,"]},
            {"text": "kendali momen krusial.", "highlight": ["momen krusial."]},
        ],
    },
    {
        "scene": "s03_jungler_eksekutor_objektif",
        "s": 50.300,
        "e": 54.020,
        "text": "Pas objektif besar dipertaruhkan, dialah yang menentukan arah kemenangan.",
        "cues": [
            {"text": "Pas objektif besar dipertaruhkan,", "highlight": ["objektif besar"]},
            {"text": "penentu arah kemenangan!", "highlight": ["arah kemenangan!"]},
        ],
    },
    # Scene 4: s04_marksman_late_game_stage (54.720s -> 71.250s)
    {
        "scene": "s04_marksman_late_game_stage",
        "s": 54.940,
        "e": 57.220,
        "text": "Nah, marksman nih yang sering bikin kaget.",
        "cues": [
            {"text": "Nah, marksman sering bikin kaget.", "highlight": ["marksman", "kaget."]},
        ],
    },
    {
        "scene": "s04_marksman_late_game_stage",
        "s": 57.720,
        "e": 60.040,
        "text": "Di awal kelihatan kalem dan butuh perlindungan.",
        "cues": [
            {"text": "Di awal kalem & butuh kawalan.", "highlight": ["butuh kawalan."]},
        ],
    },
    {
        "scene": "s04_marksman_late_game_stage",
        "s": 60.500,
        "e": 64.360,
        "text": "Persis kayak tim riset atau negosiasi yang pelan-pelan nyusun kekuatan.",
        "cues": [
            {"text": "Kayak tim riset & negosiasi", "highlight": ["tim riset"]},
            {"text": "pelan-pelan nyusun kekuatan.", "highlight": ["nyusun kekuatan."]},
        ],
    },
    {
        "scene": "s04_marksman_late_game_stage",
        "s": 64.940,
        "e": 66.540,
        "text": "Tapi begitu masuk fase akhir,",
        "cues": [
            {"text": "Begitu masuk fase akhir,", "highlight": ["fase akhir,"]},
        ],
    },
    {
        "scene": "s04_marksman_late_game_stage",
        "s": 66.840,
        "e": 71.040,
        "text": "marksman maju ke garis depan dan jadi penentu kemenangan terbesar di panggung dunia.",
        "cues": [
            {"text": "marksman maju ke garis depan,", "highlight": ["garis depan,"]},
            {"text": "penentu di panggung dunia!", "highlight": ["panggung dunia!"]},
        ],
    },
    # Scene 5: s05_exp_dan_mid_laner (71.250s -> 88.100s)
    {
        "scene": "s05_exp_dan_mid_laner",
        "s": 71.460,
        "e": 73.880,
        "text": "Jangan lupakan EXP laner dan mid laner.",
        "cues": [
            {"text": "Jangan lupakan EXP & Mid laner.", "highlight": ["EXP", "Mid laner."]},
        ],
    },
    {
        "scene": "s05_exp_dan_mid_laner",
        "s": 74.440,
        "e": 76.880,
        "text": "EXP laner berdiri sendirian di garis depan,",
        "cues": [
            {"text": "EXP laner berdiri sendirian,", "highlight": ["EXP laner"]},
        ],
    },
    {
        "scene": "s05_exp_dan_mid_laner",
        "s": 77.260,
        "e": 81.200,
        "text": "nahan tekanan berat dan menjaga benteng tetap kokoh tanpa banyak drama.",
        "cues": [
            {"text": "jaga benteng tetap kokoh", "highlight": ["benteng tetap kokoh"]},
            {"text": "tanpa banyak drama.", "highlight": ["tanpa banyak drama."]},
        ],
    },
    {
        "scene": "s05_exp_dan_mid_laner",
        "s": 81.780,
        "e": 87.840,
        "text": "Sementara mid laner jadi pengatur ritme dan komunikasi lintas wilayah yang bikin rotasi seluruh tim tetap nyambung.",
        "cues": [
            {"text": "Mid laner atur ritme & komunikasi", "highlight": ["Mid laner", "ritme"]},
            {"text": "biar rotasi tim tetap nyambung.", "highlight": ["rotasi tim"]},
        ],
    },
    # Scene 6: s06_kebanggaan_semua_role (88.100s -> 98.140s)
    {
        "scene": "s06_kebanggaan_semua_role",
        "s": 88.400,
        "e": 90.120,
        "text": "Lucunya, di dunia ini,",
        "cues": [
            {"text": "Lucunya, di dunia ini,", "highlight": ["Lucunya,"]},
        ],
    },
    {
        "scene": "s06_kebanggaan_semua_role",
        "s": 90.460,
        "e": 92.400,
        "text": "enggak ada lagi istilah role enggak berguna.",
        "cues": [
            {"text": "nggak ada role nggak berguna.", "highlight": ["nggak berguna."]},
        ],
    },
    {
        "scene": "s06_kebanggaan_semua_role",
        "s": 92.960,
        "e": 97.940,
        "text": "Setiap role punya kebanggaan sendiri yang bikin lu layak disombongin ke temen satu tongkrongan lu.",
        "cues": [
            {"text": "Setiap role punya kebanggaan,", "highlight": ["kebanggaan,"]},
            {"text": "layak disombongin ke tongkrongan!", "highlight": ["tongkrongan!"]},
        ],
    },
    # Scene 7: s07_outro_cta_komen_tag (98.140s -> 105.000s)
    {
        "scene": "s07_outro_cta_komen_tag",
        "s": 98.320,
        "e": 100.380,
        "text": "Kira-kira konten apa lagi yang harus gua buat?",
        "cues": [
            {"text": "Konten apa lagi yang gua buat?", "highlight": ["Konten apa lagi"]},
        ],
    },
    {
        "scene": "s07_outro_cta_komen_tag",
        "s": 100.760,
        "e": 104.160,
        "text": "Komen ya, dan tag temen lu yang role-nya paling sering lu andelin.",
        "cues": [
            {"text": "Komen & tag temen andalan lu!", "highlight": ["Komen & tag", "andalan lu!"]},
        ],
    },
]

SCENE_BOUNDS = [
    ("s01_hook_sistem_dunia", 0.0, 20.30),
    ("s02_roamer_penyelamat_dunia", 20.30, 39.18),
    ("s03_jungler_eksekutor_objektif", 39.18, 54.72),
    ("s04_marksman_late_game_stage", 54.72, 71.25),
    ("s05_exp_dan_mid_laner", 71.25, 88.10),
    ("s06_kebanggaan_semua_role", 88.10, 98.14),
    ("s07_outro_cta_komen_tag", 98.14, TOTAL_DURATION_SEC),
]


def distribute_tokens_in_burst(tokens: list[str], start: float, end: float, scene_id: str) -> list[dict]:
    weights = [max(2, len(t.strip(".,!?\"'"))) for t in tokens]
    total_w = sum(weights) or 1
    dur = max(0.05, end - start)
    cursor = start
    out = []
    for tok, wt in zip(tokens, weights):
        d = (wt / total_w) * dur
        out.append({
            "w": tok,
            "s": round(cursor, 3),
            "e": round(cursor + d, 3),
            "sceneId": scene_id,
        })
        cursor += d
    return out


def main() -> None:
    if not MP3_PATH.exists():
        raise FileNotFoundError(f"Master audio missing: {MP3_PATH}")

    mp3_dur = round(probe_duration_sec(MP3_PATH), 6)
    print(f"Probed elevenlabs_vo.mp3: {mp3_dur:.6f}s")

    words: list[dict] = []
    cues_all: list[dict] = []
    cue_idx = 0

    for item in SPEECH_PHRASES:
        s = item["s"]
        e = item["e"]
        scene_id = item["scene"]
        raw_tokens = [t for t in item["text"].split() if t]
        words.extend(distribute_tokens_in_burst(raw_tokens, s, e, scene_id))

        cue_defs = item["cues"]
        cue_weights = [max(4, len(c["text"])) for c in cue_defs]
        total_cw = sum(cue_weights) or 1
        cur_c = s
        for cdef, cw in zip(cue_defs, cue_weights):
            cd = (cw / total_cw) * (e - s)
            cue_idx += 1
            cue_entry = {
                "id": f"cue-{cue_idx:03d}",
                "sceneId": scene_id,
                "startSec": round(cur_c, 3),
                "endSec": round(cur_c + cd, 3),
                "text": cdef["text"],
                "highlight": cdef.get("highlight", []),
            }
            cues_all.append(cue_entry)
            cur_c += cd

    # Build frame-accurate Scene Timing map summing cleanly to TOTAL_FRAMES (3150)
    scenes_timeline = []
    frame_cursor = 0
    for idx, (sid, st, en) in enumerate(SCENE_BOUNDS):
        if idx == len(SCENE_BOUNDS) - 1:
            dur_frames = TOTAL_FRAMES - frame_cursor
        else:
            end_frame = round(en * FPS)
            dur_frames = end_frame - frame_cursor
        scene_cues = [
            {
                "id": c["id"],
                "startSec": round(max(0.0, c["startSec"] - st), 3),
                "endSec": round(max(0.0, c["endSec"] - st), 3),
                "globalStartSec": c["startSec"],
                "globalEndSec": c["endSec"],
                "text": c["text"],
                "highlight": c["highlight"],
            }
            for c in cues_all
            if c["sceneId"] == sid
        ]
        scenes_timeline.append({
            "sceneId": sid,
            "startSec": round(st, 3),
            "endSec": round(en, 3),
            "durationSec": round(en - st, 3),
            "startFrame": frame_cursor,
            "durationInFrames": dur_frames,
            "subtitles": scene_cues,
        })
        frame_cursor += dur_frames

    assert frame_cursor == TOTAL_FRAMES, f"Frame mismatch: {frame_cursor} != {TOTAL_FRAMES}"

    # Update storyline.json with exact audio-first scene bounds and synced subtitles
    storyline_path = PROD_DIR / "storyline.json"
    storyline = json.loads(storyline_path.read_text(encoding="utf-8"))
    storyline["estimated_duration_sec"] = TOTAL_DURATION_SEC
    storyline["actual_audio_duration_sec"] = mp3_dur
    storyline["total_frames"] = TOTAL_FRAMES
    storyline["audio_master"]["actual_duration_sec"] = mp3_dur
    storyline["audio_master"]["whisper_whisper_note"] = "Aligned from ffprobe + 20ms RMS acoustic speech bursts (0 API calls)"

    tl_by_id = {s["sceneId"]: s for s in scenes_timeline}
    for sc in storyline["scenes"]:
        sid = sc["scene_id"]
        if sid in tl_by_id:
            tl = tl_by_id[sid]
            sc["start_sec"] = tl["startSec"]
            sc["end_sec"] = tl["endSec"]
            sc["duration_sec"] = tl["durationSec"]
            sc["start_frame"] = tl["startFrame"]
            sc["duration_in_frames"] = tl["durationInFrames"]
            sc["subtitles"] = [
                {
                    "start_sec": c["startSec"],
                    "end_sec": c["endSec"],
                    "text": c["text"],
                    "highlight": c["highlight"],
                }
                for c in tl["subtitles"]
            ]

    storyline_path.write_text(json.dumps(storyline, ensure_ascii=False, indent=2), encoding="utf-8")

    # Save timeline.json & words.json & subtitles.json
    timeline_payload = {
        "schema": "oneshot-mlbb-role-dunia-timeline-v1",
        "compositionId": "Stickman-MlbbRoleDunia",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "audioMasterFile": "elevenlabs_vo.mp3",
        "audioMasterDurationSec": mp3_dur,
        "totalDurationSec": TOTAL_DURATION_SEC,
        "totalDurationInFrames": TOTAL_FRAMES,
        "whisperSectionNotes": {
            "whisperStartSec": 88.40,
            "whisperEndSec": 90.12,
            "whisperPhrase": "Lucunya, di dunia ini,"
        },
        "scenes": scenes_timeline,
        "subtitles": cues_all,
    }
    (PROD_DIR / "timeline.json").write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    (AUDIO_DIR / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")
    (AUDIO_DIR / "subtitles.json").write_text(json.dumps(cues_all, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Synced {len(scenes_timeline)} scenes -> {TOTAL_DURATION_SEC}s ({TOTAL_FRAMES} frames @ {FPS}fps)")
    print(f"Saved {len(words)} words and {len(cues_all)} clean single-line subtitles (0 [...] tags).")


if __name__ == "__main__":
    main()
