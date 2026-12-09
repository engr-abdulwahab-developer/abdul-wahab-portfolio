#!/usr/bin/env node
/*
  Self-hosts the dealt type pairing (Geist + Geist Mono, both variable) as Latin woff2 files in public/fonts/
  and writes src/styles/fonts.css. Run once; the files are committed, so builds never call Google Fonts.
    node scripts/fetch-fonts.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSS_URL =
  'https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&display=swap';
// a current desktop browser user agent, so the API answers with woff2
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

const css = await (await fetch(CSS_URL, { headers: { 'user-agent': UA } })).text();
const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g)].map((m) => ({
  subset: m[1],
  body: m[2],
}));
const latin = blocks.filter((b) => b.subset === 'latin');
if (!latin.length) throw new Error('fetch-fonts: no latin block in the Google Fonts response');

const outDir = path.join(root, 'public', 'fonts');
fs.mkdirSync(outDir, { recursive: true });
let fontsCss =
  '/* Geist and Geist Mono (SIL Open Font License 1.1), Latin subset, self-hosted by scripts/fetch-fonts.mjs */\n';
for (const b of latin) {
  const family = b.body.match(/font-family:\s*'([^']+)'/)[1];
  const weight = b.body.match(/font-weight:\s*([^;]+);/)[1].trim();
  const src = b.body.match(/url\(([^)]+)\)/)[1];
  const range = b.body.match(/unicode-range:\s*([^;]+);/)[1].trim();
  const file = `${family.toLowerCase().replace(/\s+/g, '-')}-latin.woff2`;
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  fs.writeFileSync(path.join(outDir, file), buf);
  console.log(`fetch-fonts: ${file} ${(buf.length / 1024).toFixed(1)} KiB (${family} ${weight})`);
  fontsCss += `@font-face {\n  font-family: "${family}";\n  font-style: normal;\n  font-weight: ${weight};\n  font-display: swap;\n  src: url("/fonts/${file}") format("woff2");\n  unicode-range: ${range};\n}\n`;
}
fs.writeFileSync(path.join(root, 'src', 'styles', 'fonts.css'), fontsCss);
console.log('fetch-fonts: wrote src/styles/fonts.css');
