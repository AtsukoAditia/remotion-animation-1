# SERIES BIBLE — "GIMANA KALO LU HIDUP SENDIRIAN DI DUNIA?"

Dokumen kanon cerita, desain karakter, evolusi visual, dan arsitektur multi-chapter untuk serial **Gimana Kalo Lu Hidup Sendirian di Dunia?**.

---

## 1. Premis & Struktur 4-Chapter

Serial ini mengikuti perjalanan **Adit** (`mc_adit`) sebagai satu-satunya manusia yang tersisa di Bumi—dimulai dari pagi hari biasa di Jakarta/kota metropolitan hingga akhir hayatnya pada Tahun ke-70 (usia 92 tahun).

| Chapter | Rentang Waktu | Umur MC | Tema Utama & Cliffhanger | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Part 1** | Hari ke-1 – Tahun ke-1 | 22 – 23 th | Kejutan dunia kosong, euforia mal/hotel, blackout hari ke-10, keran kering, kota membusuk, evakuasi ke benteng pinggiran, panel surya, **ledakan kilang & bensin basi** | Selesai (`story/part1_story.json`) |
| **Part 2** | Tahun ke-2 – Tahun ke-5+ | 24 – 27 th | Krisis bahan bakar & obat-obatan, bertani mandiri, perbaikan infrastruktur basecamp, penjinakan **Kopi** (anjing liar lokal) di Tahun ke-5 | Rencana |
| **Part 3** | Tahun ke-10 – Tahun ke-50 | 32 – 72 th | Puncak fisik survivor berotot (`part3_prime`), menjaga kewarasan lintas dekade, keturunan Kopi hingga **Generasi ke-5**, penuaan & kacamata baca dari optik (`part3_elder`) | Rencana |
| **Part 4** | Tahun ke-70 | 92 th | Masa tua penuh kebijaksanaan (`part4_final`), berjalan dengan tongkat kayu, keturunan terakhir Kopi, warisan jurnal untuk dunia yang sunyi | Rencana |

---

## 2. Kanon Part 1 (Referensi Baseline Konsistensi)

Part 1 terdiri dari **14 scene** (`~144.57 detik`, `4337 frames` @ `30 fps`):
1. `scene_01_bangun_telat` (`bedroom_morning`) — Hari ke-1 08.15: Telat kerja, lompat dari kasur.
2. `scene_02_keluar_gang` (`empty_alley`) — Hari ke-1 08.22: Gang sunyi, gerobak bubur masih ngebul tanpa orang.
3. `scene_03_tol_kosong` (`empty_highway`) — Hari ke-1 09.10: Tol kosong, chat centang satu.
4. `scene_04_euforia_mal` (`luxury_mall`) — Hari ke-3 14.00: Ambil barang gratis di mal mewah.
5. `scene_05_hotel_bintang_lima` (`hotel_suite`) — Hari ke-7 17.45: Presidential suite, warning lampu berkedip.
6. `scene_06_blackout_total` (`blackout_city`) — Hari ke-10 21.15: Batu bara habis, kota gelap gulita (`power: false`).
7. `scene_07_keran_kering` (`bathroom_dry`) — Hari ke-12 07.30: Pompa air mati, menara seluler mati.
8. `scene_08_kota_membusuk` (`supermarket_rotting`) — Bulan ke-1 10.30: Kulkas membusuk, tikus & bakteri.
9. `scene_09_hewan_liar_jalan` (`wild_animals_street`) — Bulan ke-2 17.50: Kawanan anjing/hewan kabur berburu.
10. `scene_10_infografis_logistik` (`infographic_board`) — Strategi Survival: Tinggalkan kota, cari air bersih & harta abadi (madu, garam, beras vakum, kaleng).
11. `scene_11_evakuasi_pinggiran` (`suburban_fortress`) — Bulan ke-4 11.15: Basecamp pinggiran berpagar tinggi + sumur manual.
12. `scene_12_pasang_panel_surya` (`solar_installation`) — Bulan ke-8 16.30: Rakit panel surya + baterai litium (`power: true`).
13. `scene_13_malam_tenang_jurnal` (`cozy_living_room_night`) — Tahun ke-1 23.15: Ruang tamu hangat, menulis jurnal harian, jendela bergetar.
14. `scene_14_ledakan_bensin_basi` (`night_explosion`) — Tahun ke-1 23.40: Kilang meledak oranye, mobil mogok karena bensin basi -> End-card `LANJUT PART 2`.

---

## 3. Spesifikasi Karakter & Evolusi Visual

### A. Adit (`mc_adit` -> `ageStage` Evolusi)
- **Proporsi Dasar (`Character3D.tsx`):** Kepala besar ekspresif gaya Pixar 2.5D, alis tebal ekspresif, pupil dinamis (`lookX`, `lookY`), lip-sync berbasis `words[]`.
- **Palet Warna Kanon (`story/characters.json`):**
  - Kulit: `#F2C5A8` -> `#DFAA8B` -> `#B87E62` (blush `#D97F6C`)
  - Rambut awal: `#1A1A1D` (highlight `#3A3C44`)
  - Mata: `#3B2314`
  - Hoodie default: `#D6CECE` -> `#BDB1B1` -> `#8E8282` (tali `#F8FAFC`)
  - Celana: `#58565E` -> `#454348` -> `#2B2A2F` (lipatan `#DDD9D6`)
  - Sepatu: `#BCBABB` (sol `#F5F5F5`)

| `ageStage` | Chapter | Usia | Rambut & Jenggot | Fisik & Aksesori | Pakaian / Pose Khas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `part1` | Part 1 | 22–23 th | Hitam rapi -> jenggot tipis (`beardLevel: 0->2`) | `muscleScale: 1.0`, tanpa kacamata | `sleepwear`, `casual_hoodie`, `work_rush` |
| `part2` | Part 2 | 24–27 th | Rambut lebih gondrong/liar, `beardLevel: 2` | `muscleScale: 1.05` (lebih tegap) | Hoodie sedikit usang / baju kerja kebun |
| `part3_prime` | Part 3 (Awal) | 32 th | Rambut panjang diikat/liar, jenggot penuh | `muscleScale: 1.14` (puncak berotot) | Pakaian outdoor survivor |
| `part3_elder` | Part 3 (Akhir) | 72 th | Rambut & jenggot beruban (`#9CA3AF` / `#E5E7EB`) | `glasses: true` (kacamata optik), bahu agak melengkung | Pakaian hangat earth-tone (`mc_elder`) |
| `part4_final` | Part 4 | 92 th | Rambut & jenggot putih penuh | `glasses: true`, postur menua bijaksana | `pose: "walk_cane"` (tongkat kayu) |

### B. Kopi (`src/components/Dog3D.tsx`) — Mulai Part 2
- **Visual:** Anak anjing liar lokal cokelat-putih (Part 2) -> anjing dewasa setia -> garis keturunan hingga **Generasi ke-5** (Part 3) -> keturunan terakhir di Tahun ke-70 (Part 4).
- **Peran Naratif:** Penjaga kewarasan Adit setelah bertahun-tahun tanpa suara manusia lain; hadir di adegan eksplorasi, basecamp, dan momen emosional.

---

## 4. Aturan Desain Scene & Sinematografi

1. **Struktur Scene JSON (`story/part{N}_story.json`):**
   - `seriesTitle`, `partLabel`, `fps: 30`, `transitionFrames: 10`, `defaultVoice: "id-ID-ArdiNeural"`, `defaultCharacter: "mc_adit"`.
   - Tiap scene wajib mendefinisikan: `id`, `background`, `timeBadge`, `bgm`, `transition`, `particles`, `lighting`, `hud` (`age`, `phys`, `mental`, `power`), dan array `dialogues[]`.
2. **Aturan Anti-Repetisi:**
   - Dilarang mengulang latar + pose + sudut kamera identik secara berurutan.
   - Setiap dialog beat wajib mengatur `shot` (zoom, pan, tilt, dof, optional `midShot` / `shakeIntensity`) dan `actor` (`view`, `facing`, `x`, `y`, `moveToX`, `mood`, `pose`, `lookX`, `lookY`, optional `midChange`).
3. **Aturan Audio & SFX:**
   - Seluruh SFX & BGM disimpan di `public/generated/sfx/*.wav` dan disintesis secara prosedural via `scripts/build_assets.py`.
   - Volume seimbang: BGM `0.26` (loop), VO `1.0`, primary SFX `0.65`, exit SFX `0.68`.
   - Durasi tiap line wajib dihitung dari file MP3 asli (`ffprobe` + `_pure_python_mp3_duration()` fallback) ditambah `+2 frames` margin agar tidak pernah terpotong.

---

## 5. Arsitektur Multi-Chapter (Remotion & Build Pipeline)

### Struktur File & Output
- **Story JSON:** `story/part1_story.json`, `story/part2_story.json`, `story/part3_story.json`, `story/part4_story.json`
- **Voiceover Audio:**
  - Part 1 (kompatibilitas): `public/generated/audio/` & `public/generated/audio/part1/`
  - Part 2–4: `public/generated/audio/part{N}/`
- **Timeline JSON:**
  - `src/generated/timeline_part{N}.json` (plus `src/generated/timeline.json` sebagai mirror Part 1)
- **Komposisi Terdaftar di `src/Root.tsx`:**
  - `Part1_TikTok9x16` (`1080x1920`) & `Part1_Master16x9` (`1920x1080`)
  - `Part2_TikTok9x16` & `Part2_Master16x9` (aktif otomatis saat `timeline_part2.json` berisi scene)
  - `Part3_TikTok9x16` & `Part3_Master16x9` (aktif otomatis saat `timeline_part3.json` berisi scene)
  - `Part4_TikTok9x16` & `Part4_Master16x9` (aktif otomatis saat `timeline_part4.json` berisi scene)
  - `FullSeries_YouTube16x9` (`1920x1080`, gabungan utuh Part 1–4 yang aktif)
  - Legacy aliases: `TikTok9x16`, `Master16x9`, `CharacterShowcase`

### Perintah Build & Render
- Build aset per part: `npm run build:part1`, `npm run build:part2`, `npm run build:part3`, `npm run build:part4`, `npm run build:all`
- Render per part: `npm run render:part{N}:tiktok`, `npm run render:part{N}:youtube`
- Render gabungan YouTube: `npm run render:fullseries`
- Typecheck wajib: `npm run typecheck` (0 error)
