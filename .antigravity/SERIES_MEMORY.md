# SERIES MEMORY — "GIMANA KALO LU HIDUP SENDIRIAN DI DUNIA?"

> Memori proyek permanen untuk serial animasi 3D-Wannabe (Remotion + React/SVG/CSS).
> Wajib dibaca sebelum menyusun cerita, komponen visual, atau aset audio Part 2, Part 3, dan Part 4.

---

## 1. Identitas Visual & Art Direction (3D-Wannabe Pixar-Inspired 2.5D)

### Prinsip Render & Teknis Inti
- **100% Procedural React / SVG / CSS di Remotion** — **ZERO AI video generator**, zero external raster sprite, zero external audio download.
- Menggunakan SVG radial/linear gradient shading, soft drop-shadow, rim lighting dinamis, depth-of-field blur, dan `spring()` physics agar terasa seperti animasi 2.5D/3D bergaya Pixar.
- Resolusi master:
  - **Master 16:9 (YouTube / Viewport):** `1920x1080`, `30 fps`.
  - **TikTok / Shorts 9:16:** `1080x1920`, `30 fps` (header merah/putih di atas + viewport 16:9 skala `0.5625` di tengah + CTA interaktif di bawah).

### Karakter Utama (MC): Adit (`mc_adit`) — Global Reusable Master Asset
Mengacu persis pada [AditReusableRig.tsx](file:///d:/Aditia/sendirian-di-dunia-3d-wannabe-v2/sendirian-di-dunia-3d-wannabe-v2/src/components/characters/AditReusableRig.tsx), [Character3D.tsx](file:///d:/Aditia/sendirian-di-dunia-3d-wannabe-v2/sendirian-di-dunia-3d-wannabe-v2/src/components/Character3D.tsx), [characters.json](file:///d:/Aditia/sendirian-di-dunia-3d-wannabe-v2/sendirian-di-dunia-3d-wannabe-v2/story/characters.json), dan aset master global di [character_master.json](file:///d:/Aditia/sendirian-di-dunia-3d-wannabe-v2/sendirian-di-dunia-3d-wannabe-v2/public/assets/characters/adit_master/character_master.json):
- **Komponen Reusable Global (`AditReusableRig`):** WAJIB dipakai di semua produksi baru (`stickman`, `animation`, dan reguler) dengan prop `characterId`, `artStyle` (`"ghibli_cel"` | `"3d_wannabe"` | `"neutral"`), dan `lightingPreset` (`"sunlit_left"` | `"sunlit_right"` | `"top_warm"` | `"sunset_rim"` | `"neutral"`), serta dapat diuji interaktif di komposisi **`CharacterShowcase`**.
- **Referensi Master Visual:** `public/assets/characters/adit_master/adit_ghibli_cel_turnaround.svg`, `public/assets/characters/adit_master/adit_neutral_master.svg`, `public/assets/reference/mc_front.png`, dan `public/assets/reference/mc_turnaround_sheet.jpg`.
- **Identitas:** Pria Asia, mulai cerita usia **22 tahun** (`hud.age: 22`).
- **Kulit:** `skinLight: #F2C5A8`, `skinMid: #DFAA8B`, `skinShadow: #B87E62`, `blush: #D97F6C`.
- **Rambut & Mata:** Rambut hitam berlayer (`hairStyle: "messy_asian"`, `hairBase: #1A1A1D`, `hairHighlight: #3A3C44`), mata cokelat gelap (`eyeColor: #3B2314`).
- **Outfit Signature (`casual_hoodie`):**
  - Hoodie abu-abu bertali putih + saku kanguru depan (`hoodieLight: #D6CECE`, `hoodieMid: #BDB1B1`, `hoodieShadow: #8E8282`, `drawstringColor: #F8FAFC`).
  - Celana charcoal dengan lipatan putih di pergelangan (`pantsLight: #58565E`, `pantsMid: #454348`, `pantsShadow: #2B2A2F`, `cuffColor: #DDD9D6`).
  - Sneakers abu-putih (`shoeColor: #BCBABB`, `soleColor: #F5F5F5`).
- **Varian Outfit Part 1:** `sleepwear`, `casual_hoodie`, `work_rush`.

### Evolusi Fisik MC Lintas Chapter (`ageStage`)
Implementasi evolusi fisik di `Character3D.tsx` & `story/characters.json`:
1. **`part1` (Usia 22–23 th | Hari ke-1 – Tahun ke-1):**
   - Rapi -> mulai tumbuh jenggot tipis (`beardLevel: 0 -> 1 -> 2`).
   - Proporsi standar (`muscleScale: 1.0`, `glasses: false`).
2. **`part2` (Usia 24–27 th | Tahun ke-2 – Tahun ke-5+):**
   - Rambut lebih gondrong/liar, badan lebih tegap karena kerja fisik & bertani/berkebun (`beardLevel: 2`, `muscleScale: 1.05`).
   - Hoodie sedikit usang atau baju kerja kebun/outdoor.
3. **`part3_prime` (Usia 32 th | Tahun ke-10):**
   - Puncak fisik survivor berotot (`muscleScale: 1.14`), rambut panjang diikat/liar, jenggot penuh (`beardLevel: 2`), pakaian outdoor/taktis survivor.
4. **`part3_elder` (Usia 72 th | Tahun ke-50):**
   - Mengacu ke preset `mc_elder` di `characters.json`: rambut & jenggot beruban (`hairBase: #9CA3AF`, `hairHighlight: #E5E7EB`), kulit sedikit lebih redup (`#E5B79A` / `#CE9B7D`), memakai **kacamata baca dari toko optik** (`glasses: true`), bahu sedikit melengkung.
5. **`part4_final` (Usia 92 th | Tahun ke-70):**
   - Rambut & jenggot putih penuh, memakai kacamata (`glasses: true`), berjalan dengan **tongkat kayu** (`pose: "walk_cane"`), pembawaan tenang dan bijaksana.

### Karakter Pendamping Tetap (Mulai Part 2): Kopi (`src/components/Dog3D.tsx`)
- **Identitas:** **Kopi**, anak anjing liar lokal berbulu cokelat-putih.
- **Arc Lintas Chapter:**
  - **Part 2 (Tahun ke-5):** Ditemukan dan dijinakkan oleh Adit sebagai sahabat pertama setelah 5 tahun kesepian.
  - **Part 3 (Tahun ke-10 – Tahun ke-50):** Garis keturunan Kopi menemani Adit lintas dekade hingga **Generasi ke-5**.
  - **Part 4 (Tahun ke-70):** Keturunan terakhir Kopi tetap setia mendampingi Adit di usia senja (92 tahun).
- **Komponen:** Dibuat khusus di `src/components/Dog3D.tsx` (SVG 3D-wannabe dengan gradasi bulu cokelat-putih, ekor bergoyang prosedural, ekspresi, dan sinkron dengan `ActorState`/scene).

---

## 2. Standar Animasi & Sinematografi Wajib

Setiap scene di seluruh chapter WAJIB memenuhi standar sinematik Part 1:
1. **3-Layer Parallax:**
   - `far`: `0.32x` camera shift + `scale(1 + (zoom - 1) * 0.55)` + rack-focus blur (`dofBlurBg`).
   - `mid`: `1.0x` camera shift + karakter (`Character3D` / `Dog3D`) + world-anchored floating badge.
   - `fore`: `1.55x` horizontal / `1.35x` vertical speed + `blur(3px)` depth-of-field.
2. **Multi-Shot Camera Keyframe per Dialog (`ShotSpec`):**
   - Setiap dialog beat punya animasi kamera sendiri (`zoomFrom`/`zoomTo`, `panXFrom`/`panXTo`, `panYFrom`/`panYTo`, `tiltDeg` Dutch tilt, `dofBlurBg` rack-focus, `shakeIntensity` impact shake, dan optional `midShot` punch-in berbasis `spring()`).
   - Ditambah handheld camera breathing (`Math.sin(frame * 0.045) * 4.2`, `Math.cos(frame * 0.038) * 3.0`).
3. **Transisi Antar-Scene (`@remotion/transitions`):**
   - `slide`, `wipe`, `fade` via `TransitionSeries` + `linearTiming({ durationInFrames })` (default `10` frames), plus custom overlay `whipPanBlur`, `blackout`, dan `shock_cut`.
4. **Partikel & Pencahayaan Dinamis:**
   - `ParticleSystem`: `none | dust | sparkles | sparks | spores | fireflies | embers`.
   - `LightingOverlay` + `rimColor` dinamis per scene (`ambientTint`, `godRays`, `vignette`, `flickerBlackout`, `explosionFlash`, dll.).
5. **HUD & Kinetic Subtitle:**
   - `HudStatus`: Time badge merah kiri atas + glassmorphic bar kanan atas (`UMUR | FISIK | MENTAL | LISTRIK`).
   - `KineticSubtitle`: Maksimal **4 kata per chunk**, warna aktif `#FACC15` dengan stroke tebal `#090D16`, **tanpa kotak hitam besar**, tidak menutupi torso karakter.
   - **Lip-sync strict:** Mulut karakter HANYA terbuka saat ada kata aktif di `words` (`isTalking`).
6. **Anti-Repetisi Scene:**
   - Tidak boleh ada scene repetitif; tiap scene wajib punya **latar background spesifik**, **aksi/pose tubuh spesifik**, **ekspresi (`mood`)**, dan **arah lirikan pupil (`lookX` / `lookY`)** yang bermakna.

---

## 3. Standar Teknis & Environment

- **Cross-platform Python:**
  - Windows: `py -3.12` (environment dengan `edge-tts` terinstall).
  - macOS / Linux: `python3`.
  - Di `package.json`, script Python dijalankan lewat `node scripts/run_py.mjs` agar otomatis memilih `py -3.12` di Windows atau `python3` di macOS/Linux.
- **Audio Builder (`scripts/build_assets.py`):**
  - Wajib mempertahankan `get_mp3_duration()` dengan `ffprobe` (termasuk path Apple Silicon `/opt/homebrew/bin/ffprobe`) + **`_pure_python_mp3_duration()`** (pure-Python MPEG Layer III frame header parser fallback) agar **0 kalimat terpotong**.
  - Voice default: `id-ID-ArdiNeural`.
  - Padding frame: `scene_lead_pad = int(0.14 * fps)` (4f), `gap_between_lines = int(0.14 * fps)` (4f), `default_tail_pad = int(0.24 * fps)` (7f), plus `+2 frames` safety margin per line dan concurrency `asyncio.Semaphore(6)` agar suku kata akhir tidak pernah terpotong oleh `TransitionSeries`.
  - Multi-part CLI: `--part 1|2|3|4|all` (default `1`) dan `--sfx-only`.
    - Input story: `story/part{N}_story.json`
    - Output VO: `public/generated/audio/part{N}/` (Part 1 mempertahankan kompatibilitas file lama di `public/generated/audio/` & `src/generated/timeline.json` hingga rebuild).
    - Output timeline: `src/generated/timeline_part{N}.json` (plus sinkronisasi ke `src/generated/timeline.json` saat `--part 1`).
- **Quality Gate Wajib Sebelum Lanjut Chapter:**
  - `npm run typecheck` (`npx tsc --noEmit`) wajib lolos dengan **0 error**.
  - `build_assets.py --part N` wajib selesai tanpa error dan menghasilkan durasi akurat untuk setiap line VO.
