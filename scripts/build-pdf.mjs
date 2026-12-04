/**
 * Batch PDF builder for Yoonseo's Numberblocks Workbook
 * Drives local Chrome/Edge headless to render exact A4 portrait PDFs:
 *   - output/yoonseo-numberblocks-workbook-color.pdf
 *   - output/yoonseo-numberblocks-workbook-coloring.pdf
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'output');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

const chromeExe = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeExe) {
  console.error('Could not find Chrome or Edge executable.');
  process.exit(1);
}

const indexUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;

const targets = [
  {
    name: 'Color Workbook',
    url: `${indexUrl}?print=workbook&mode=color&level=1&name=${encodeURIComponent('윤서')}`,
    out: path.join(OUT_DIR, 'yoonseo-numberblocks-workbook-color.pdf')
  },
  {
    name: 'B&W Coloring Workbook',
    url: `${indexUrl}?print=workbook&mode=bw&level=1&name=${encodeURIComponent('윤서')}`,
    out: path.join(OUT_DIR, 'yoonseo-numberblocks-workbook-coloring.pdf')
  }
];

for (const t of targets) {
  console.log(`Building ${t.name} -> ${t.out}`);
  const res = spawnSync(
    chromeExe,
    [
      '--headless=new',
      '--disable-gpu',
      '--allow-file-access-from-files',
      '--no-pdf-header-footer',
      '--virtual-time-budget=6000',
      `--print-to-pdf=${t.out}`,
      t.url
    ],
    { stdio: 'inherit' }
  );
  if (res.status !== 0 || !fs.existsSync(t.out)) {
    console.error(`Failed to build ${t.name}`);
    process.exit(1);
  }
  const sizeKb = (fs.statSync(t.out).size / 1024).toFixed(1);
  console.log(`  OK (${sizeKb} KB)`);
}

console.log('All PDFs generated successfully!');
