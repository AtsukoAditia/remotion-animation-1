import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error(
    'Usage: node scripts/render_production.mjs <CompositionId> <outputPath> [...remotionArgs]\n' +
      '   or: node scripts/render_production.mjs <out|animation|stickman-videos> <CompositionId> <productionName> <fileName> [...remotionArgs]'
  );
  process.exit(1);
}

const KNOWN_OUT_ROOTS = new Set(['out', 'animation', 'stickman-videos']);
let compositionId;
let outputPath;
let extraArgs;

if (
  KNOWN_OUT_ROOTS.has(args[0]) &&
  args.length >= 4 &&
  !args[2].startsWith('--') &&
  !args[3].startsWith('--')
) {
  const [rootDir, compId, prodName, fileName, ...rest] = args;
  compositionId = compId;
  outputPath = path.posix.join(rootDir, prodName, fileName);
  extraArgs = rest;
} else {
  [compositionId, outputPath, ...extraArgs] = args;
}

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
