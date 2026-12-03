import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const mode = args[0];
const name = args[1];

if (!mode || !name || !['animation', 'stickman'].includes(mode)) {
  console.error('Usage: node scripts/sync_skill_preview.mjs <animation|stickman> <production-name> [--video <path>]');
  process.exit(1);
}

const videoIdx = args.indexOf('--video');
const explicitVideo = videoIdx !== -1 ? args[videoIdx + 1] : null;

const srcDir = path.join(ROOT, 'productions', mode, name);
if (!fs.existsSync(srcDir)) {
  console.error(`ERROR: Folder produksi tidak ditemukan: ${srcDir}`);
  process.exit(1);
}

const destDir = path.join(ROOT, 'public', 'previews', mode, name);
fs.mkdirSync(destDir, { recursive: true });

function findFirstExisting(candidates) {
  for (const rel of candidates) {
    const full = path.isAbsolute(rel) ? rel : path.join(srcDir, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      return full;
    }
  }
  return null;
}

function findFirstByExt(dirs, ext) {
  for (const d of dirs) {
    const fullDir = path.join(srcDir, d);
    if (!fs.existsSync(fullDir)) continue;
    const files = fs.readdirSync(fullDir).filter((f) => f.toLowerCase().endsWith(ext));
    if (files.length > 0) {
      return path.join(fullDir, files[0]);
    }
  }
  return null;
}

const videoSrc =
  (explicitVideo ? findFirstExisting([explicitVideo]) : null) ||
  findFirstExisting([
    `${name}.mp4`,
    path.join('public', `${name}.mp4`),
    path.join('output', `${name}.mp4`),
    path.join('output', 'film.mp4'),
    path.join('output', 'final.mp4'),
  ]) ||
  findFirstByExt(['.', 'public', 'output'], '.mp4');

if (!videoSrc) {
  console.error(`ERROR: File video .mp4 tidak ditemukan di ${srcDir}`);
  process.exit(1);
}

fs.copyFileSync(videoSrc, path.join(destDir, 'video.mp4'));
console.log(`✓ video.mp4 <- ${path.relative(ROOT, videoSrc)}`);

const voSrc = findFirstExisting([
  path.join('audio', 'vo.wav'),
  'vo.wav',
  'narration.wav',
  path.join('audio', 'narration.wav'),
]);
if (voSrc) {
  fs.copyFileSync(voSrc, path.join(destDir, 'vo.wav'));
  console.log(`✓ vo.wav    <- ${path.relative(ROOT, voSrc)}`);
}

const wordsSrc = findFirstExisting([
  path.join('audio', 'vo.words.json'),
  'vo.words.json',
]);
if (wordsSrc) {
  fs.copyFileSync(wordsSrc, path.join(destDir, 'vo.words.json'));
  console.log(`✓ vo.words.json <- ${path.relative(ROOT, wordsSrc)}`);
}

const subsSrc = findFirstExisting(['subtitles.json', path.join('audio', 'subtitles.json')]);
if (subsSrc) {
  fs.copyFileSync(subsSrc, path.join(destDir, 'subtitles.json'));
  console.log(`✓ subtitles.json <- ${path.relative(ROOT, subsSrc)}`);
}

const sheetSrc = findFirstByExt(['.', 'public', 'output'], '.sheet.jpg');
if (sheetSrc) {
  fs.copyFileSync(sheetSrc, path.join(destDir, 'sheet.jpg'));
  console.log(`✓ sheet.jpg <- ${path.relative(ROOT, sheetSrc)}`);
}

console.log(`Preview siap di: public/previews/${mode}/${name}/`);
