#!/usr/bin/env python3
"""Indonesian Neural Voiceover + word timings via edge-tts for /zach-d-films and /stick-figure.

Usage (from inside a reel project folder):
    python .agents/skills/kit/tts_edge_id.py script.json [--voice id-ID-ArdiNeural] [--rate +5%] [--stick] [--preview]

Reads script.json (a JSON array of sentences, or a plain text file).
Generates:
  - audio/vo.wav (mono 44100 Hz WAV)
  - audio/vo.words.json ([{"w", "s", "e"}] for zach-d-films/engine/captions.py)
  - If --stick is passed: audio/words_new.json, audio/words_ref.json (if missing),
    audio/warp.json, web/words.js, and web/warp.js for stick-figure.
  - If --preview is passed: audio.m4a in the project root for zach-d-films browser preview.
"""
import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import wave
from pathlib import Path


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def distribute_words(text: str, dur: float, offset: float = 0.0, line_idx: int = 0) -> list[dict]:
    tokens = [w for w in text.strip().split() if w]
    if not tokens:
        return []
    weights = [max(2, len(w)) for w in tokens]
    total_w = sum(weights)
    t = offset
    out = []
    for tok, wt in zip(tokens, weights):
        d = (wt / total_w) * dur
        out.append({"w": tok, "s": round(t, 3), "e": round(t + d, 3), "line": line_idx})
        t += d
    return out


async def synthesize_sentence(text: str, voice: str, rate: str, pitch: str, mp3_path: Path) -> list[dict]:
    import edge_tts

    words = []
    try:
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    except TypeError:
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)

    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "w": chunk.get("text", ""),
                    "s": chunk["offset"] / 10_000_000.0,
                    "e": (chunk["offset"] + chunk["duration"]) / 10_000_000.0,
                })
    return words


async def build_vo(args):
    try:
        import edge_tts  # noqa: F401
    except ImportError:
        sys.exit("edge-tts tidak ditemukan. Jalankan: pip install edge-tts")

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("ffmpeg tidak ditemukan di PATH.")

    script_path = Path(args.script)
    raw = script_path.read_text(encoding="utf-8")
    if script_path.suffix == ".json":
        lines = [str(x).strip() for x in json.loads(raw) if str(x).strip()]
    else:
        lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]

    audio_dir = Path("audio")
    tmp_dir = audio_dir / "_parts"
    audio_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    all_words = []
    part_wavs = []
    cursor = 0.0
    gap = args.gap

    for idx, line in enumerate(lines):
        part_mp3 = tmp_dir / f"part_{idx:03d}.mp3"
        part_wav = tmp_dir / f"part_{idx:03d}.wav"
        raw_words = await synthesize_sentence(line, args.voice, args.rate, args.pitch, part_mp3)

        subprocess.run(
            [ffmpeg, "-y", "-v", "error", "-i", str(part_mp3), "-ac", "1", "-ar", "44100", str(part_wav)],
            check=True,
        )
        dur = wav_duration(part_wav)

        tokens = line.split()
        if len(raw_words) >= max(1, len(tokens) // 2):
            # Align raw_words text back to script punctuation if count matches
            if len(raw_words) == len(tokens):
                for tok, rw in zip(tokens, raw_words):
                    all_words.append({
                        "w": tok,
                        "s": round(cursor + rw["s"], 3),
                        "e": round(cursor + rw["e"], 3),
                        "line": idx,
                    })
            else:
                for rw in raw_words:
                    all_words.append({
                        "w": rw["w"],
                        "s": round(cursor + rw["s"], 3),
                        "e": round(cursor + rw["e"], 3),
                        "line": idx,
                    })
        else:
            all_words.extend(distribute_words(line, dur, offset=cursor, line_idx=idx))

        part_wavs.append(part_wav)
        cursor += dur
        if idx < len(lines) - 1 and gap > 0:
            gap_wav = tmp_dir / f"gap_{idx:03d}.wav"
            subprocess.run(
                [ffmpeg, "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{gap:.3f}", str(gap_wav)],
                check=True,
            )
            part_wavs.append(gap_wav)
            cursor += gap

    concat_txt = tmp_dir / "concat.txt"
    concat_txt.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in part_wavs),
        encoding="utf-8",
    )
    vo_wav = audio_dir / "vo.wav"
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-ac", "1", "-ar", "44100", str(vo_wav)],
        check=True,
    )
    shutil.rmtree(tmp_dir, ignore_errors=True)

    # Strip "line" for vo.words.json (zach-d-films format)
    vo_words = [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in all_words]
    (audio_dir / "vo.words.json").write_text(json.dumps(vo_words, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.stick:
        (audio_dir / "words_new.json").write_text(json.dumps(all_words, ensure_ascii=False, indent=0), encoding="utf-8")
        ref_path = audio_dir / "words_ref.json"
        if not ref_path.exists():
            shutil.copy(audio_dir / "words_new.json", ref_path)
        old = json.loads(ref_path.read_text(encoding="utf-8"))
        anchors = [[o["s"], n["s"]] for o, n in zip(old, all_words)]
        clean = [anchors[0]] if anchors else []
        for p in anchors[1:]:
            if p[0] > clean[-1][0] + 1e-3 and p[1] > clean[-1][1] + 1e-3:
                clean.append(p)
        warp = {"anchors": clean, "old_end": old[-1]["e"] if old else cursor, "new_end": round(cursor, 3)}
        (audio_dir / "warp.json").write_text(json.dumps(warp), encoding="utf-8")
        web_dir = Path("web")
        if web_dir.exists():
            (web_dir / "words.js").write_text("const WORDS=" + json.dumps(all_words, ensure_ascii=False) + ";", encoding="utf-8")
            (web_dir / "warp.js").write_text("window.WARP=" + json.dumps(warp) + ";", encoding="utf-8")

    if args.preview:
        subprocess.run(
            [ffmpeg, "-y", "-v", "error", "-i", str(vo_wav), "-c:a", "aac", "-b:a", "128k", "audio.m4a"],
            check=True,
        )

    print(f"done: {vo_wav} ({cursor:.2f}s, {len(all_words)} words)")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("script", help="Path to script.json or script.txt")
    p.add_argument("--voice", default="id-ID-ArdiNeural", help="edge-tts voice (default: id-ID-ArdiNeural)")
    p.add_argument("--rate", default="+4%", help="Speaking rate (default: +4%%)")
    p.add_argument("--pitch", default="+0Hz", help="Pitch offset (default: +0Hz)")
    p.add_argument("--gap", type=float, default=0.18, help="Silence gap between sentences in seconds")
    p.add_argument("--stick", action="store_true", help="Also emit stick-figure words_new.json/warp.json/web/words.js")
    p.add_argument("--preview", action="store_true", help="Also emit audio.m4a for zach-d-films browser preview")
    args = p.parse_args()
    asyncio.run(build_vo(args))


if __name__ == "__main__":
    main()
