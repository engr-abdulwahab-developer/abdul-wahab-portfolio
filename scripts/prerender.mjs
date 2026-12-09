/*
  Prerender every route to static HTML (after `vite build` and the SSR build into .ssr/).

    node scripts/prerender.mjs

  For each path the SSR entry lists, it renders the app with react-dom/static, puts the markup into the built
  index.html and the route's head tags into <!--app-head-->, swaps the <title>, and writes
  dist/<path>/index.html (the 404 page to dist/404.html). It stops the build when a page has more or fewer than
  one h1, shows "undefined" or "NaN", or carries a client-render fallback. Then it writes robots.txt, and
  sitemap.xml when SITE_URL is set (.env or the environment).
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const entry = path.join(root, '.ssr', 'entry-server.js');

const env = loadEnv('production', root, '');
const siteUrl = (env.SITE_URL || '').trim().replace(/\/+$/, '');
if (siteUrl && !/^https:\/\/[^/]+/.test(siteUrl)) {
  console.error(`prerender: SITE_URL must be an https address, got "${siteUrl}"`);
  process.exit(1);
}

const { render, PATHS, NOT_FOUND_PATH } = await import(pathToFileURL(entry).href);
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-html-->') || !template.includes('<!--app-head-->')) {
  console.error('prerender: dist/index.html has no <!--app-html--> or <!--app-head--> marker');
  process.exit(1);
}

const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* only the home page holds the two dealt moments: the other pages skip their styles and preloads */
const MOMENT_TAG = /^[ \t]*<link rel="(?:stylesheet|modulepreload)" href="\/assets\/moments\/[^"]+">\r?\n/gm;

const problems = [];
const written = [];

async function page(url, file) {
  const { html, head, route } = await render(url, siteUrl);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  if (h1 !== 1) problems.push(`${url}: ${h1} h1 elements (one expected)`);
  if (/\bundefined\b/.test(visible) || /\bundefined\b/.test(head.tags)) problems.push(`${url}: the text "undefined"`);
  if (/\bNaN\b/.test(visible)) problems.push(`${url}: the text "NaN"`);
  if (html.includes('<!--$!-->')) problems.push(`${url}: a Suspense boundary fell back to client rendering`);
  let out = template
    .replace('<!--app-html-->', () => html)
    .replace('<!--app-head-->', () => head.tags)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escText(head.title)}</title>`);
  if (route !== 'home') out = out.replace(MOMENT_TAG, '');
  const target = path.join(dist, file);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, out);
  written.push(`${file} (${route})`);
}

for (const url of PATHS) {
  const file = url === '/' ? 'index.html' : path.join(...url.split('/').filter(Boolean), 'index.html');
  await page(url, file);
}
await page(NOT_FOUND_PATH, '404.html');

if (problems.length) {
  console.error(`prerender: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

const robots = ['User-agent: *', 'Allow: /', ...(siteUrl ? [`Sitemap: ${siteUrl}/sitemap.xml`] : [])].join('\n') + '\n';
await fs.writeFile(path.join(dist, 'robots.txt'), robots);
if (siteUrl) {
  const urls = PATHS.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n');
  await fs.writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
} else {
  console.warn('prerender: SITE_URL is not set, so there is no sitemap, no canonical links and a relative share image');
}

console.log(`prerender: ${written.length} pages\n  ${written.join('\n  ')}`);
