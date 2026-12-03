---
trigger: always_on
---

# Animation Skills & Content Production Workflow

This project (`sendirian-di-dunia-3d-wannabe-v2`) combines the **Remotion 3D-Wannabe** pipeline with **claude-animation-skills** and **stickman-video-director** (`directing-stickman-videos`) in `.agents/skills/`.

## Installed Skills
- **Full Reel Engines (9:16 code-animated reels):**
  - `zach-d-films` / `zach-3d-films`: 3D cartoon "what if" explainer (three.js + slow-mo impacts + captions)
  - `stick-figure`: Stick-figure explainer reel (canvas engine + whip transitions + procedural SFX)
- **Quick Spec-to-MP4 Skills (1080x1920 @ 30fps):**
  - `graph`, `map-route`, `breakdown`, `minimalistic-graphics`, `dan-koe`, `kurzgesagt`, `low-poly`, `minecraft`

### Referensi Cepat `claude-animation-skills` (10 Command & Alur Produksi)
- **Full Reel Engines:**
  - `/zach-d-films` (atau `/zach-3d-films`): 3D cartoon "what if" explainer (`three.js` + slow-mo impact + caption).
  - `/stick-figure`: Stick-figure explainer reel (canvas engine + whip transition + procedural SFX).
- **Quick Spec-to-MP4 (`build.py` + HyperFrames):**
  - `/minimalistic-graphics`: Garis hitam-putih minimalis (steps & orbit).
  - `/map-route`: Rute peta 3D + pin drop + ETA.
  - `/breakdown`: 3D exploded view dengan leader lines & label.
  - `/graph`: Grafik garis minimalis + angka counting.
  - `/low-poly`: 3D retro PS1/N64 low-poly dengan dithering.
  - `/minecraft`: Animasi voxel blok-demi-blok.
  - `/kurzgesagt`: Flat-vector luar angkasa & planet glowing.
  - `/dan-koe`: Line art pohon bercabang hitam-putih.
- **Alur Produksi `claude-animation-skills`:**
  1. Siapkan proyek di `productions/animation/<nama>/` (spec JSON + `script.json` Bahasa Indonesia).
  2. Render visual mentah via `build.py` (HyperFrames) atau engine `/zach-d-films` / `/stick-figure`.
  3. Generate VO & word timestamps Bahasa Indonesia via `npm run skill:vo:id -- productions/animation/<nama>/script.json --voice id-ID-ArdiNeural` (`tts_edge_id.py`).
  4. Sinkronkan ke `public/previews/animation/<nama>/` via `npm run preview:sync -- animation <nama>`, daftarkan di `src/productions/registry.ts`, lalu cek di Remotion Studio (`npm run dev`).
  5. Render final ke `animation/<nama>/` via `npm run render:animation -- Animation-<Nama> animation/<nama>/<nama>_9x16.mp4`.
- **Stickman Video Director (`stickman-video-director`):**
  - `directing-stickman-videos`: Full stickman video director supporting **Model Engine (A1–A9)** and **Code Engine (B1–B9)** (B1 Minimal Line Art, B2 Colorful Hand-Drawn, B3 Retro TV, B4 Survival Thriller, B5 Avatar Explainer, B6 Dynamic Meme, B7 Pixel Theater, B8 Greek Mythology, B9 Whiteboard Animation).

## Prompt-Based Skill Routing
- Automatically select the best skill based on the user's prompt:
  - **Regular Mode (`story/` + `src/MainVideo.tsx`)**: For *Gimana Kalo Lu Hidup Sendirian di Dunia?* chapters (`part1`–`part4`) and oneshots (`oneshot_*`).
  - **`claude-animation-skills`**: For 3D "what if" explainers, quick data/map/breakdown/voxel/low-poly/flat-vector inserts, or fast 9:16 canvas stick-figure reels.
  - **`directing-stickman-videos`**: For stickman/stick-figure videos in specific director styles (B1–B9 Code Engine or A1–A9 Model Engine).

## Folder Structure & Output Separation (Per Production)
1. **Render Outputs (never mix or overwrite across modes):**
   - **Regular Mode** → `out/<production-name>/` (e.g. `out/part1/tiktok_9x16.mp4`, `out/oneshot_timestop/youtube_16x9.mp4`)
   - **`claude-animation-skills`** → `animation/<production-name>/` (e.g. `animation/hachiko/hachiko_9x16.mp4`)
   - **`directing-stickman-videos`** → `stickman-videos/<production-name>/` (e.g. `stickman-videos/<name>/<name>_9x16.mp4`)
2. **Global vs. Per-Production Assets:**
   - **Global (shared):** `story/characters.json`, `src/components/Character3D.tsx`, **`src/components/characters/AditReusableRig.tsx`** (`CharacterShowcase`), **`public/assets/characters/adit_master/`**, `public/assets/reference/`, and `public/generated/sfx/`.
   - **Per-Production Sources:**
     - Regular: `story/*.json`, `public/generated/audio/<production-name>/`, `src/generated/timeline_<production-name>.json`.
     - Skill projects: `productions/animation/<production-name>/` and `productions/stickman/<production-name>/` (containing `script.json`, specs/`project.json`, `assets/` for custom characters, and `audio/`).
   - **Remotion Preview Staging:** `public/previews/<mode>/<production-name>/` (synced via `npm run preview:sync -- <animation|stickman> <production-name>`). Never dump raw `.mp4`/`.wav` files in the root of `public/`.

## Character Consistency & Global Reusable Assets
- **All characters** in any generated animation (`stickman`, `animation`, or reguler) MUST reuse the standardized global rig:
  1. Import **`AditReusableRig`** from `src/components/characters/AditReusableRig.tsx` (single source of truth backed by `story/characters.json` & `src/components/Character3D.tsx` for presets `mc_adit`, `mc_elder`, `npc_dodi`, `npc_kasir`, `npc_bima`) and reference `public/assets/characters/adit_master/` (`character_master.json`, `adit_ghibli_cel_turnaround.svg`, `adit_neutral_master.svg`).
  2. Set `artStyle` (`"ghibli_cel"` for A8/flat cel daylight, `"3d_wannabe"` for regular chapters, `"neutral"` for unbiased turnaround inspection) and `lightingPreset` (`"sunlit_left" | "sunlit_right" | "top_warm" | "sunset_rim" | "neutral"`) rather than hardcoding dark theme overrides inside the character rig.
  3. Test new presets or poses in **`CharacterShowcase`** (`npm run dev`) before production; only extra non-cast characters belong inside `productions/<mode>/<production-name>/assets/`.

## Remotion Preview & Indonesian VO/Subtitles
1. **Remotion Preview Before Render/Export:**
   - Every animation produced by `claude-animation-skills` or `directing-stickman-videos` MUST be registered in `src/productions/registry.ts` (using `SkillReelComposition.tsx` in `src/Root.tsx`) and synced to `public/previews/<mode>/<production-name>/` so the user can preview, scrub, and verify it in Remotion Studio (`npm run dev`) before final render/export.
2. **Indonesian Voiceover & Subtitles:**
   - Regular mode: `npm run build:part{N}` / `npm run build:all` (`scripts/build_assets.py`).
   - Skill modes: `npm run skill:vo:id -- productions/<mode>/<name>/script.json --voice id-ID-ArdiNeural` (generates `audio/vo.wav` + `audio/vo.words.json`, or `--stick` for `stick-figure`).
   - Keep Indonesian narration/captions consistent with `SERIES_BIBLE.md`.

## Cross-Platform Notes (Windows ↔ macOS)
- When starting or resuming work on a new machine (MacBook ↔ Windows PC), always read `.antigravity/HANDOFF.md` and `.antigravity/SERIES_MEMORY.md` first, and run `npm run sync:machine` if generated audio/dependencies are missing.
- Always invoke Python via `node scripts/run_py.mjs <script.py>` (automatically prefers `.venv` on both Windows and macOS, then falls back to `py -3.12`/`python`/`python3`).
- Always render Remotion via `node scripts/render_production.mjs <CompositionId> <outPath>` (or `npm run render:*`) so output directories are created automatically on any OS.
- Large generated audio/preview/render folders (`out/`, `animation/`, `stickman-videos/`, `public/previews/`, `public/generated/audio/`, `.venv/`) are git-ignored; run `npm run build:all` when setting up on a new machine.
