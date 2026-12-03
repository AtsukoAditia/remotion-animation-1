import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node scripts/render_production.mjs <CompositionId> <outputPath> [...remotionArgs]');
  process.exit(1);
}

const [compositionId, outputPath, ...extraArgs] = args;
const resolvedOut = path.resolve(outputPath);
fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

const hasConcurrency = extraArgs.some((a) => a.startsWith('--concurrency'));
const remotionArgs = [
  'remotion',
  'render',
  'src/index.ts',
  compositionId,
  outputPath,
  ...(hasConcurrency ? [] : ['--concurrency=4']),
  ...extraArgs,
];

const res = spawnSync('npx', remotionArgs, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(res.status ?? 1);
