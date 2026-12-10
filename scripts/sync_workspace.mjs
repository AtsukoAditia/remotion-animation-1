import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function run(cmd, args, cwd = ROOT) {
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: isWin,
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function runPython(args, cwd = ROOT) {
  return run('node', [path.join(ROOT, 'scripts', 'run_py.mjs'), ...args], cwd);
}

console.log('=== Sinkronisasi Workspace Antigravity (Windows <-> macOS) ===');

// 1. Node dependencies
if (!fs.existsSync(path.join(ROOT, 'node_modules'))) {
  console.log('[1/5] Menginstall dependencies Node (npm install)...');
  run('npm', ['install']);
} else {
  console.log('[1/5] node_modules sudah tersedia.');
}

// 2. Python edge-tts check (auto-create .venv if missing edge_tts)
const probeEdge = spawnSync(
  'node',
  [path.join(ROOT, 'scripts', 'run_py.mjs'), '-c', 'import edge_tts'],
  { cwd: ROOT, stdio: 'ignore' }
);

if (probeEdge.status !== 0) {
  console.log('[2/5] edge-tts belum terdeteksi, menyiapkan .venv & install edge-tts...');
  const venvDir = path.join(ROOT, '.venv');
  if (!fs.existsSync(venvDir)) {
    const pyBin = isWin ? 'py' : 'python3';
    const pyArgs = isWin ? ['-3.12', '-m', 'venv', venvDir] : ['-m', 'venv', venvDir];
    const venvRes = spawnSync(pyBin, pyArgs, { cwd: ROOT, stdio: 'inherit' });
    if (venvRes.status !== 0) {
      run(isWin ? 'python' : 'python3', ['-m', 'venv', venvDir]);
    }
  }
  const pipBin = isWin
    ? path.join(venvDir, 'Scripts', 'pip.exe')
    : path.join(venvDir, 'bin', 'pip');
  run(pipBin, ['install', 'edge-tts']);
} else {
  console.log('[2/5] Python + edge-tts siap.');
}

// 3. Global SFX
const sfxCheck = path.join(ROOT, 'public', 'generated', 'sfx', 'ding.wav');
if (!fs.existsSync(sfxCheck)) {
  console.log('[3/5] Membangun global SFX (npm run build:sfx)...');
  run('npm', ['run', 'build:sfx']);
} else {
  console.log('[3/5] Global SFX sudah tersedia.');
}

// 4. Stickman Pulau Negara audio & preview staging
const pulauDir = path.join(ROOT, 'productions', 'stickman', 'pulau-negara');
const pulauAudioDir = path.join(pulauDir, 'audio');
const pulauPreviewDir = path.join(ROOT, 'public', 'previews', 'stickman', 'pulau-negara');
fs.mkdirSync(pulauAudioDir, { recursive: true });
fs.mkdirSync(pulauPreviewDir, { recursive: true });

if (!fs.existsSync(path.join(pulauAudioDir, 'vo.wav'))) {
  console.log('[4/5] Generate VO Bahasa Indonesia untuk Pulau Negara...');
  runPython(
    [
      path.join(ROOT, '.agents', 'kit', 'tts_edge_id.py'),
      'script.json',
      '--voice',
      'id-ID-ArdiNeural',
      '--rate',
      '+16%',
      '--gap',
      '0.08',
      '--stick',
    ],
    pulauDir
  );
}

if (!fs.existsSync(path.join(pulauAudioDir, 'ghibli_coastal_bgm.wav'))) {
  console.log('[4/5] Generate BGM & SFX A8 Studio Ghibli untuk Pulau Negara...');
  runPython([path.join(pulauDir, 'assets', 'build_ghibli_audio.py')]);
}

for (const file of fs.readdirSync(pulauAudioDir)) {
  if (file.endsWith('.wav') || file === 'vo.words.json') {
    fs.copyFileSync(path.join(pulauAudioDir, file), path.join(pulauPreviewDir, file));
  }
}
console.log('[4/5] Preview audio Pulau Negara tersinkron ke public/previews/stickman/pulau-negara/.');

// 4b. Sinkronkan preview audio untuk produksi stickman lainnya (mlbb-rank-gaji, mlbb-role-dunia)
for (const stickName of ['mlbb-rank-gaji', 'mlbb-role-dunia']) {
  const prodDir = path.join(ROOT, 'productions', 'stickman', stickName);
  const audioDir = path.join(prodDir, 'audio');
  const previewDir = path.join(ROOT, 'public', 'previews', 'stickman', stickName);
  if (!fs.existsSync(audioDir)) continue;
  fs.mkdirSync(previewDir, { recursive: true });
  for (const file of fs.readdirSync(audioDir)) {
    const srcPath = path.join(audioDir, file);
    if (fs.statSync(srcPath).isFile() && (file.endsWith('.wav') || file.endsWith('.mp3') || file.endsWith('.json'))) {
      fs.copyFileSync(srcPath, path.join(previewDir, file));
    }
  }
  console.log(`[4/5] Preview audio ${stickName} tersinkron ke public/previews/stickman/${stickName}/.`);
}

// 5. TypeScript check
console.log('[5/5] Menjalankan npm run typecheck...');
run('npm', ['run', 'typecheck']);

console.log('\n✓ Sinkronisasi selesai! Jalankan `npm run dev` untuk preview di Remotion Studio.');
