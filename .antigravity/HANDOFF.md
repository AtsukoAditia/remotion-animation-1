# Antigravity Cross-Machine Handoff (Windows PC ↔ MacBook)

> **Catatan untuk Antigravity:** Baca file ini bersama `.antigravity/SERIES_MEMORY.md` dan `.agents/rules/animation-skills.md` setiap kali melanjutkan sesi di mesin baru (MacBook / Windows).

---

## 1. Status Terakhir Proyek
- **Repo:** `https://github.com/AtsukoAditia/vid-series-1.git` (branch `main`)
- **Last Completed Milestone:**
  1. **Global Reusable Character Asset (`AditReusableRig`):**
     - Komponen: `src/components/characters/AditReusableRig.tsx` (membungkus `src/components/Character3D.tsx` + `story/characters.json`).
     - Aset Master: `public/assets/characters/adit_master/` (`character_master.json`, `adit_ghibli_cel_turnaround.svg`, `adit_neutral_master.svg`).
     - Terintegrasi ke komposisi **`CharacterShowcase`** (`src/MainVideo.tsx` & `src/Root.tsx`) dengan prop `artStyle`: `"ghibli_cel"` | `"3d_wannabe"` | `"neutral"` dan `lightingPreset`.
  2. **Proyek Aktif (`productions/stickman/pulau-negara/` — Style A8: Studio Ghibli):**
     - Komposisi Remotion: **`Stickman-PulauNegara`** (`1080×1920`, `30 fps`, `2505 frames` / `83.50 detik`).
     - Source: `src/components/StickmanPulauNegara.tsx` + `src/components/pulauNegara/` (`ghibliPalette.ts`, `GhibliAtmosphere.tsx`, `GhibliCaptions.tsx`, `PulauNegaraScenes1to4.tsx`, `PulauNegaraScenes5to8.tsx`).
     - Audio VO (`vo.wav` = `82.232s`, `242` kata, `id-ID-ArdiNeural` `--rate +16% --gap 0.08`) & BGM/SFX coastal Ghibli (`build_ghibli_audio.py`).
     - **Status:** Sudah siap preview di `npm run dev`. **BELUM di-render final** ke `stickman-videos/pulau-negara/pulau_negara_9x16.mp4` (menunggu review owner di MacBook).

## 2. Langkah Sinkronisasi Pertama di Mesin Baru (MacBook / Windows)
Jalankan 1 perintah ini setelah `git pull origin main`:
```bash
npm run sync:machine
```
Script `scripts/sync_workspace.mjs` otomatis:
1. Mengecek/install `npm install` bila `node_modules/` belum ada.
2. Mengecek Python + `edge-tts` (membuat `.venv` jika perlu).
3. Men-generate `public/generated/sfx/*.wav` (`npm run build:sfx`) jika belum ada.
4. Men-generate ulang `vo.wav` + Ghibli coastal SFX untuk `productions/stickman/pulau-negara/` dan menyinkronkannya ke `public/previews/stickman/pulau-negara/`.
5. Menjalankan `npm run typecheck`.

## 3. Lanjut Kerja Setelah Sync
1. Jalankan `npm run dev` dan cek **`CharacterShowcase`** serta **`Stickman-PulauNegara`**.
2. Jika sudah sesuai, render final MP4:
   ```bash
   npm run render:stickman -- Stickman-PulauNegara stickman-videos/pulau-negara/pulau_negara_9x16.mp4
   ```
3. **Aturan Wajib:** Jangan menimpa produksi lama (`story/*.json`, `out/`, `productions/animation/`, `animation/`). Seluruh karakter baru wajib memakai `AditReusableRig`.
