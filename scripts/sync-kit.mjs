#!/usr/bin/env node
/*
  Copies the design kit's runtime files (design-taste-frontend, tasteskill 2.5.1), byte for byte, from the
  installed skill into public/assets/, where the site loads them as plain files. The kit is never edited:
  page-specific styling lives in src/styles/.

    node scripts/sync-kit.mjs           copy, then write scripts/kit-manifest.json (sha256 of every file)
    node scripts/sync-kit.mjs --check   fail when public/assets differs from the skill (or, without the
                                        skill folder, from the manifest)
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const kit = path.join(root, '.claude', 'skills', 'design-taste-frontend', 'assets');
const out = path.join(root, 'public', 'assets');
const manifestFile = path.join(root, 'scripts', 'kit-manifest.json');

const FRAGMENTS = ['window', 'code', 'terminal-run', 'checklist'];
const MOMENTS = ['word-highlight', 'line-carries-colour'];
const FILES = [
  'system.css',
  'ui/cards.css',
  'ui/base.css',
  'ui/ui.js',
  ...FRAGMENTS.flatMap((n) => ['fragment.css', 'fragment.html', 'fragment.js', 'meta.json'].map((f) => `ui/${n}/${f}`)),
  'motion/motion.css',
  'motion/motion.js',
  'layout/layout.css',
  'icons/icon.css',
  'diagrams/diagram.css',
  'diagrams/diagram.js',
  'diagrams/mount.js',
  'diagrams/presets.json',
  'moments/moments.js',
  'moments/lib.js',
  ...MOMENTS.flatMap((m) => ['moment.js', 'moment.css', 'meta.json'].map((f) => `moments/${m}/${f}`)),
];

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const check = process.argv.includes('--check');
const haveKit = fs.existsSync(kit);

if (check) {
  const problems = [];
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')).files : {};
  for (const f of FILES) {
    const dest = path.join(out, f);
    if (!fs.existsSync(dest)) {
      problems.push(`missing public/assets/${f}`);
      continue;
    }
    const want = haveKit ? sha(path.join(kit, f)) : manifest[f];
    if (!want) problems.push(`no reference hash for ${f}`);
    else if (sha(dest) !== want) problems.push(`public/assets/${f} differs from the kit (run npm run kit)`);
  }
  if (problems.length) {
    console.error(`sync-kit: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`sync-kit: ${FILES.length} kit files match ${haveKit ? 'the installed skill' : 'the manifest'}`);
  process.exit(0);
}

if (!haveKit) {
  console.log('sync-kit: the skill folder is not installed here; keeping the committed public/assets copy');
  process.exit(0);
}
const files = {};
for (const f of FILES) {
  const src = path.join(kit, f);
  const dest = path.join(out, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  files[f] = sha(src);
}
fs.writeFileSync(
  manifestFile,
  JSON.stringify({ kit: 'design-taste-frontend (tasteskill 2.5.1)', files }, null, 2) + '\n',
);
console.log(`sync-kit: copied ${FILES.length} kit files to public/assets/`);
