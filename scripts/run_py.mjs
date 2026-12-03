import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/run_py.mjs <script.py> [...args]');
  process.exit(1);
}

const candidates =
  process.platform === 'win32'
    ? [
        { cmd: 'py', prefix: ['-3.12'] },
        { cmd: 'python', prefix: [] },
        { cmd: 'python3', prefix: [] },
      ]
    : [
        { cmd: 'python3.9', prefix: [] },
        { cmd: '/opt/homebrew/bin/python3.9', prefix: [] },
        { cmd: 'python3', prefix: [] },
        { cmd: 'python', prefix: [] },
      ];

for (const { cmd, prefix } of candidates) {
  const probe = spawnSync(cmd, [...prefix, '--version'], { stdio: 'ignore' });
  if (probe.status === 0) {
    const res = spawnSync(cmd, [...prefix, ...args], { stdio: 'inherit' });
    process.exit(res.status ?? 1);
  }
}

console.error('ERROR: Python 3 tidak ditemukan. Pastikan py -3.12 (Windows) atau python3 (macOS/Linux) terinstall.');
process.exit(1);
