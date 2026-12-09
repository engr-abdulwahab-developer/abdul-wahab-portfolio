// Lighthouse on the built site, mobile and desktop, for the home page, the projects page and one case study.
//   npm run build && npm run lh
// It serves dist/ with vite preview on port 4173, runs Lighthouse 13.7.0 through npx (downloaded on first use) once a
// page and form factor, prints the four scores and the main timings, and writes each report to qa/lighthouse/.
// Set CHROME_PATH to choose the browser Lighthouse drives.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = path.join(ROOT, 'qa', 'lighthouse');
const PORT = 4173;
const ROUTES = ['/', '/projects/', '/projects/full-stack-delivery/'];
const win = process.platform === 'win32';

const portOpen = () =>
  new Promise((resolve) => {
    const s = net.connect(PORT, '127.0.0.1', () => (s.end(), resolve(true)));
    s.on('error', () => resolve(false));
  });

fs.mkdirSync(OUT, { recursive: true });
if (await portOpen()) {
  console.error(`port ${PORT} is taken: stop the server on it first`);
  process.exit(1);
}
// bound to 127.0.0.1: vite's default host, localhost, can resolve to ::1 alone, where this script would not find it
const vite = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const server = spawn(
  process.execPath,
  [vite, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  {
    cwd: ROOT,
    stdio: 'ignore',
  },
);
const stop = () => {
  if (win) spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill();
};
try {
  for (let i = 0; i < 60 && !(await portOpen()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await portOpen())) throw new Error('vite preview did not start');
  const rows = [];
  for (const route of ROUTES) {
    for (const form of ['mobile', 'desktop']) {
      const name = `${route.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home'}-${form}`;
      const file = path.join(OUT, `${name}.json`);
      const args = [
        '-y',
        'lighthouse@13.7.0',
        `http://127.0.0.1:${PORT}${route}`,
        '--quiet',
        '--output=json',
        `--output-path=${file}`,
        '--chrome-flags=--headless=new',
        ...(form === 'desktop' ? ['--preset=desktop'] : []),
      ];
      const line = ['npx', ...args].map((a) => (/[\s"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)).join(' ');
      const run = spawnSync(line, { cwd: ROOT, stdio: 'inherit', shell: true });
      if (run.status !== 0 || !fs.existsSync(file)) {
        rows.push({ name, error: `lighthouse exited ${run.status}` });
        continue;
      }
      const r = JSON.parse(fs.readFileSync(file, 'utf8'));
      const score = (k) => Math.round((r.categories[k]?.score ?? 0) * 100);
      const ms = (k) => r.audits[k]?.numericValue;
      rows.push({
        name,
        perf: score('performance'),
        a11y: score('accessibility'),
        bp: score('best-practices'),
        seo: score('seo'),
        lcp: `${(ms('largest-contentful-paint') / 1000).toFixed(2)} s`,
        tbt: `${Math.round(ms('total-blocking-time'))} ms`,
        cls: ms('cumulative-layout-shift')?.toFixed(3),
      });
    }
  }
  console.log('\npage-form factor                       perf  a11y  best  seo   LCP      TBT     CLS');
  for (const r of rows) {
    if (r.error) console.log(`${r.name.padEnd(38)} ${r.error}`);
    else
      console.log(
        `${r.name.padEnd(38)} ${String(r.perf).padStart(4)}  ${String(r.a11y).padStart(4)}  ${String(r.bp).padStart(4)}  ${String(r.seo).padStart(3)}   ${r.lcp.padEnd(8)} ${r.tbt.padEnd(7)} ${r.cls}`,
      );
  }
  console.log(`\nreports: ${path.relative(ROOT, OUT)}`);
} finally {
  stop();
}
