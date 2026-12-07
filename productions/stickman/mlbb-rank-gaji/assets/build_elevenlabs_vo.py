#!/usr/bin/env python3
"""Generate Indonesian VO + word timings via ElevenLabs for mlbb-rank-gaji."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import wave
from pathlib import Path

PROD_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = PROD_DIR.parent.parent.parent
sys.path.insert(0, str(ROOT_DIR / "scripts"))

from tts_elevenlabs import synthesize_elevenlabs  # noqa: E402

GAP_SEC = 0.38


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


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def main() -> None:
    ffmpeg, env = find_ffmpeg()
    script_path = PROD_DIR / "script.json"
    lines = [str(x).strip() for x in json.loads(script_path.read_text(encoding="utf-8")) if str(x).strip()]

    audio_dir = PROD_DIR / "audio"
    tmp_dir = audio_dir / "_el_parts"
    audio_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    all_words = []
    part_wavs = []
    cursor = 0.0

    for idx, line in enumerate(lines):
        part_mp3 = tmp_dir / f"part_{idx:03d}.mp3"
        part_wav = tmp_dir / f"part_{idx:03d}.wav"

        _dur, raw_words, _hit = synthesize_elevenlabs(text=line, out_file=part_mp3)

        subprocess.run(
            [ffmpeg, "-y", "-v", "error", "-i", str(part_mp3), "-ac", "1", "-ar", "44100", str(part_wav)],
            env=env,
            check=True,
        )
        dur = wav_duration(part_wav)

        tokens = line.split()
        if len(raw_words) == len(tokens):
            for tok, rw in zip(tokens, raw_words):
                all_words.append({
                    "w": tok,
                    "s": round(cursor + rw["startSec"], 3),
                    "e": round(cursor + rw["endSec"], 3),
                    "line": idx,
                })
        else:
            for rw in raw_words:
                all_words.append({
                    "w": rw["text"],
                    "s": round(cursor + rw["startSec"], 3),
                    "e": round(cursor + rw["endSec"], 3),
                    "line": idx,
                })

        part_wavs.append(part_wav)
        cursor += dur
        if idx < len(lines) - 1 and GAP_SEC > 0:
            gap_wav = tmp_dir / f"gap_{idx:03d}.wav"
            subprocess.run(
                [ffmpeg, "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{GAP_SEC:.3f}", str(gap_wav)],
                env=env,
                check=True,
            )
            part_wavs.append(gap_wav)
            cursor += GAP_SEC

    concat_txt = tmp_dir / "concat.txt"
    concat_txt.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in part_wavs),
        encoding="utf-8",
    )
    vo_wav = audio_dir / "vo.wav"
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-ac", "1", "-ar", "44100", str(vo_wav)],
        env=env,
        check=True,
    )
    shutil.rmtree(tmp_dir, ignore_errors=True)

    vo_words = [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in all_words]
    (audio_dir / "vo.words.json").write_text(json.dumps(vo_words, ensure_ascii=False, indent=2), encoding="utf-8")
    (audio_dir / "words_new.json").write_text(json.dumps(all_words, ensure_ascii=False, indent=0), encoding="utf-8")

    print(f"done: {vo_wav} ({cursor:.2f}s, {len(all_words)} words)")


if __name__ == "__main__":
    main()
