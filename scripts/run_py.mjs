import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/run_py.mjs <script.py> [...args]');
  process.exit(1);
}

const venvPython =
  process.platform === 'win32'
    ? path.join(ROOT, '.venv', 'Scripts', 'python.exe')
    : path.join(ROOT, '.venv', 'bin', 'python3');

const candidates = [];
if (fs.existsSync(venvPython)) {
  candidates.push({ cmd: venvPython, prefix: [] });
}

if (process.platform === 'win32') {
  candidates.push(
    { cmd: 'py', prefix: ['-3.12'] },
    { cmd: 'python', prefix: [] },
    { cmd: 'python3', prefix: [] },
  );
} else {
  candidates.push(
    { cmd: 'python3', prefix: [] },
    { cmd: '/opt/homebrew/bin/python3', prefix: [] },
    { cmd: 'python3.9', prefix: [] },
    { cmd: '/opt/homebrew/bin/python3.9', prefix: [] },
    { cmd: 'python', prefix: [] },
  );
}

for (const { cmd, prefix } of candidates) {
  const probe = spawnSync(cmd, [...prefix, '--version'], { stdio: 'ignore' });
  if (probe.status === 0) {
    const res = spawnSync(cmd, [...prefix, ...args], { stdio: 'inherit' });
    process.exit(res.status ?? 1);
  }
}

console.error('ERROR: Python 3 tidak ditemukan. Pastikan .venv, py -3.12 (Windows), atau python3 (macOS/Linux) terinstall.');
process.exit(1);
