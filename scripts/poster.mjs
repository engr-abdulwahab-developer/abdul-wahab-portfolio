/*
  Draw the hero's posters and the project covers from the live scene's own code.

    npm run poster              everything
    npm run poster -- --hero    the three hero framings only
    npm run poster -- --covers  the project covers only

  It starts Vite's dev server on tools/poster/, opens it in the installed Chrome (headless, WebGL on
  SwiftShader: slower than a GPU, the same pixels), waits for the stage to say it is drawn, screenshots the
  canvas with its transparency and writes AVIF and WebP at each width with sharp:
    public/media/hero/stack-<wide|mid|tall>-<width>.<avif|webp>
    public/media/projects/<slug>-<720|1440>.<avif|webp>
  src/three/poster.json keeps the graph's hash: tests/poster.test.ts fails when the graph changed and the
  posters were not drawn again.
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = new Set(process.argv.slice(2));
const doHero = !args.has('--covers');
const doCovers = !args.has('--hero');

const server = await createServer({
  root,
  configFile: path.join(root, 'vite.config.ts'),
  logLevel: 'error',
  clearScreen: false,
  server: { port: 5199, strictPort: false },
});
await server.listen();
const base = server.resolvedUrls.local[0];

const graph = await server.ssrLoadModule('/src/three/graph.ts');
const { POSTER_VARIANTS, POSTER_TIME, FIT_MARGIN } = await server.ssrLoadModule('/src/three/poster-time.ts');
const { PROJECTS } = await server.ssrLoadModule('/src/content/projects.ts');

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
});

/** one frame of the stage at width x height device pixels (drawn at device scale 2), as a PNG with alpha */
async function draw({ layout, width, height, focus = null }) {
  const context = await browser.newContext({
    viewport: { width: width / 2, height: height / 2 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()));
  page.on(
    'response',
    (r) => r.status() >= 400 && !r.url().endsWith('/favicon.ico') && errors.push(`${r.status()} ${r.url()}`),
  );
  const query = new URLSearchParams({ layout, ...(focus ? { focus: focus.join(',') } : {}) });
  await page.goto(`${base}tools/poster/index.html?${query}`);
  await page.waitForFunction(() => window.__posterReady || window.__posterError, null, { timeout: 180_000 });
  const failed = await page.evaluate(() => window.__posterError);
  if (failed) throw new Error(`poster stage: ${failed}`);
  const png = await page.locator('canvas').screenshot({ type: 'png', omitBackground: true });
  await context.close();
  if (errors.length) throw new Error(`poster stage logged errors:\n  ${errors.join('\n  ')}`);
  const meta = await sharp(png).metadata();
  if (meta.width !== width || meta.height !== height)
    throw new Error(`poster: got ${meta.width}x${meta.height}, wanted ${width}x${height}`);
  return png;
}

async function write(png, widths, stem) {
  await fs.mkdir(path.dirname(stem), { recursive: true });
  const out = [];
  for (const w of widths) {
    const img = sharp(png).resize({ width: w });
    await img.clone().avif({ quality: 52, effort: 6 }).toFile(`${stem}-${w}.avif`);
    await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${stem}-${w}.webp`);
    const [a, b] = await Promise.all([fs.stat(`${stem}-${w}.avif`), fs.stat(`${stem}-${w}.webp`)]);
    out.push(
      `${path.relative(root, stem)}-${w}: avif ${(a.size / 1024).toFixed(0)} KB, webp ${(b.size / 1024).toFixed(0)} KB`,
    );
  }
  return out;
}

const report = [];
try {
  if (doHero) {
    for (const v of POSTER_VARIANTS) {
      const png = await draw({ layout: v.layout, width: v.width, height: v.height });
      report.push(...(await write(png, v.widths, path.join(root, 'public/media/hero', `stack-${v.name}`))));
    }
  }
  if (doCovers) {
    for (const p of PROJECTS) {
      const focus = graph.COVER_FOCUS[p.slug];
      if (!focus) throw new Error(`poster: no COVER_FOCUS for project "${p.slug}" (src/three/graph.ts)`);
      if (!p.cover.base.startsWith('/media/projects/')) continue; // a real screenshot replaced the render
      const png = await draw({ layout: 'row', width: 1440, height: 900, focus });
      report.push(...(await write(png, [720, 1440], path.join(root, 'public', p.cover.base))));
    }
  }
  const manifest = path.join(root, 'src/three/poster.json');
  const previous = JSON.parse(await fs.readFile(manifest, 'utf8').catch(() => '{}'));
  await fs.writeFile(
    manifest,
    JSON.stringify(
      {
        hash: graph.graphHash(),
        time: POSTER_TIME,
        margin: FIT_MARGIN,
        hero: doHero ? POSTER_VARIANTS.map((v) => v.name) : (previous.hero ?? []),
        covers: doCovers ? PROJECTS.map((p) => p.slug) : (previous.covers ?? []),
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`poster: ${report.length} files\n  ${report.join('\n  ')}`);
} finally {
  await browser.close();
  await server.close();
}
