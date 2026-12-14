import json
import math
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
WORDS_PATH = BASE / "audio" / "vo.words.json"
TIMELINE_PATH = BASE / "timeline.json"

words = json.loads(WORDS_PATH.read_text(encoding="utf-8"))
fps = 30
total_sec = 84.0
total_frames = int(round(total_sec * fps))

# Find scene end indices by matching the last word of each scene
scene_defs = [
    ("s01_hook_kalung_hutang", "jelas."),
    ("s02_beban_kecil_vs_besar", "air."),
    ("s03_efek_sosial_terlihat", "bungkuk."),
    ("s04_tekanan_dan_keseimbangan", "sendiri."),
    ("s05_pelunasan_dan_lega", "lagi."),
    ("s06_outro_cta", "sekarang!"),
]

scenes = []
subtitles = []
word_cursor = 0

KEYWORDS = {
    "hutang", "beban", "fisik", "leher", "kalung", "anjing.", "jelas.",
    "kerikil.", "tegak.", "gali", "lubang", "galon", "air.",
    "mewah,", "seratus", "kilo", "bungkuk.",
    "mimpi", "cicilan", "berat.", "ketarik", "sendiri.",
    "lunasin", "rontok.", "lepas,", "bernapas", "lega", "lagi.",
    "paling", "berat?", "komen", "tag", "sekarang!"
}

for idx, (scene_id, end_token) in enumerate(scene_defs):
    start_idx = word_cursor
    end_idx = start_idx
    while end_idx < len(words) - 1:
        if words[end_idx]["w"].lower() == end_token.lower():
            break
        end_idx += 1

    start_sec = 0.0 if idx == 0 else scenes[-1]["endSec"]
    end_sec = total_sec if idx == len(scene_defs) - 1 else round(words[end_idx]["e"] + 0.25, 3)

    start_frame = int(round(start_sec * fps))
    end_frame = total_frames if idx == len(scene_defs) - 1 else int(round(end_sec * fps))
    scenes.append({
        "sceneId": scene_id,
        "startSec": round(start_sec, 3),
        "endSec": round(end_sec, 3),
        "durationSec": round(end_sec - start_sec, 3),
        "startFrame": start_frame,
        "durationInFrames": end_frame - start_frame,
    })

    # Chunk scene words into crisp 4-6 word single-line subtitles
    chunk = []
    for wi in range(start_idx, end_idx + 1):
        chunk.append(words[wi])
        w_text = words[wi]["w"]
        is_punct = w_text.endswith((".", ",", "?", "!"))
        if len(chunk) >= 5 or (is_punct and len(chunk) >= 3) or wi == end_idx:
            text = " ".join(c["w"] for c in chunk)
            hl = [c["w"] for c in chunk if c["w"].lower() in KEYWORDS]
            subtitles.append({
                "id": f"cue-{len(subtitles)+1:03d}",
                "sceneId": scene_id,
                "startSec": round(chunk[0]["s"], 3),
                "endSec": round(chunk[-1]["e"] + 0.12, 3),
                "text": text,
                "highlight": hl,
            })
            chunk = []

    word_cursor = end_idx + 1

timeline = {
    "fps": fps,
    "width": 1080,
    "height": 1920,
    "totalDurationSec": total_sec,
    "totalDurationInFrames": total_frames,
    "scenes": scenes,
    "subtitles": subtitles,
}
TIMELINE_PATH.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Built timeline.json: {len(scenes)} scenes, {len(subtitles)} subtitles, {total_sec}s ({total_frames} frames)")
