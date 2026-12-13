// Build step for Arctic Fox: compile Tailwind -> www/css/app.css, copy Chart.js -> www/js/chart.umd.js
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bin = (name) => join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);

mkdirSync(join(root, 'www', 'css'), { recursive: true });
mkdirSync(join(root, 'www', 'js'), { recursive: true });

// 1. Tailwind
if (!existsSync(bin('tailwindcss'))) {
  console.error('tailwindcss not found. Run "npm install" first.');
  process.exit(1);
}
execFileSync(
  bin('tailwindcss'),
  ['-c', 'tailwind.config.js', '-i', 'src/tailwind.css', '-o', 'www/css/app.css', '--minify'],
  { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
);

// 2. Chart.js (bundled locally, no CDN)
const candidates = ['chart.umd.js', 'chart.umd.min.js'].map((f) => join(root, 'node_modules', 'chart.js', 'dist', f));
const src = candidates.find(existsSync);
if (!src) {
  console.error('chart.js UMD build not found in node_modules/chart.js/dist. Run "npm install" first.');
  process.exit(1);
}
copyFileSync(src, join(root, 'www', 'js', 'chart.umd.js'));

console.log('Build OK: www/css/app.css and www/js/chart.umd.js are up to date.');
