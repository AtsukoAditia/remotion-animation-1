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
  2. **Proyek Aktif & Terbaru di `main`:**
     - **`story/oneshot_belok_kiri.json` (`OneShotBelokKiri9x16`):** OneShot 9:16 Ghibli style (`src/components/OneShotBelokKiri9x16.tsx`, `BelokKiriBackgrounds.tsx`). Rebuild audio/timeline: `npm run build:belokkiri` (atau `:draft`).
     - **`story/oneshot/oneshot_berhentiin_waktu_10menit.json` (`OneShotBerhentiinWaktu`):** OneShot 9:16 Ghibli + Three.js (`src/components/OneShotBerhentiinWaktu.tsx`, `src/components/three_ghibli/`). Rebuild audio/timeline: `node scripts/run_py.mjs scripts/build_berhentiin_waktu_assets.py`.
     - **`story/oneshot_powerbank_loop.json` (`OneShotPowerbank9x16`):** OneShot 9:16 Ghibli + `DualPowerbankRig` (`src/components/OneShotPowerbank9x16.tsx`, `src/components/props/DualPowerbankRig.tsx`). Rebuild audio/timeline: `npm run build:powerbank` (atau `:draft`).
     - **`productions/stickman/mlbb-role-dunia/` (Style B2 — `Stickman-MlbbRoleDunia`):** Stickman B2 Paper World, audio library + ElevenLabs VO (`prepare_role_audio.py`, `build_role_timeline.py`).
     - **`productions/stickman/mlbb-rank-gaji/` (Style B2 — `Stickman-MlbbRankGaji`):** Stickman B2 Paper World, audio library + ElevenLabs VO (`build_elevenlabs_vo.py` / `prepare_b2_audio.py`).
     - **`story/oneshot/oneshot_lompat_jawa.json` (`OneShotLompatJawa9x16`):** OneShot 9:16 Ghibli style + `WargaCrowd`.
     - **`story/oneshot/oneshot_kucing_hilang.json` (`OneShotKucing9x16`):** OneShot 9:16 Cozy style (`src/components/backgrounds/cozy/`).
     - **`story/oneshot/oneshot_salju_indonesia.json` (`OneShotSalju9x16`), `oneshot_wapres.json` (`OneShotWapresFull9x16`), `oneshot_tembus_pandang.json` (`OneShotXRayFull9x16`), `story/pria_sendiri_didunia/` (`cowo_sendiri_part1..4`).**
     - **`productions/stickman/pulau-negara/` (Style A8 — `Stickman-PulauNegara`):** `1080×1920`, `30 fps`, `2505 frames` / `83.50 detik`, audio VO & BGM/SFX coastal Ghibli (`build_ghibli_audio.py`).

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
