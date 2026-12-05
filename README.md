# Sendirian di Dunia — 3D-Wannabe Remotion Pipeline (v2.0)

Full source code + pre-generated SFX/BGM + reference turnaround assets siap jalan di MacBook Pro M1 (VS Code / Google Antigravity IDE).

## Quick Start (MacBook Pro M1)
```bash
brew install node ffmpeg
pip3 install --break-system-packages edge-tts
npm install
npm run build:assets
npm run dev
```

## Render Output
```bash
npm run render:tiktok    # out/part1_tiktok_9x16.mp4 (1080x1920)
npm run render:youtube   # out/part1_youtube_16x9.mp4 (1920x1080)
npm run render:showcase  # out/character_showcase.mp4 (Test MC & NPC)
```

## Auto-Watch Saat Edit Cerita (Tanpa Refresh Manual)
Buka 2 terminal terpisah:
- Terminal 1: `npm run dev`
- Terminal 2: `npm run watch:story`

## Hybrid TTS: ElevenLabs + Edge-TTS (Hemat Kuota)
Pipeline mendukung mode hybrid per segmen dialog di `story/*.json` lewat properti `"tts_engine": "elevenlabs"` atau `"edge"` (default `"edge"`).

Setelah `git pull` di mesin lain (**MacBook Pro M1** atau **Windows PC kantor**):
1. Salin `.env.example` menjadi `.env`:
   - macOS/Linux: `cp .env.example .env`
   - Windows (PowerShell): `Copy-Item .env.example .env`
2. Buka `.env` dan isi `ELEVENLABS_API_KEY=<api_key_anda>`.
   - `ELEVENLABS_VOICE_ID=` boleh dikosongkan; skrip otomatis mencari voice `"Misskiners"` via API.
3. File `.env` sudah masuk `.gitignore` sehingga aman dan tidak akan ter-commit ke GitHub.
