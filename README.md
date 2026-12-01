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
