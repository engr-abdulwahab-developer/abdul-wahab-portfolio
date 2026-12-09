// The weight of the built site (dist/), for the two ways the hero runs: the poster path (every visitor: the app,
// its CSS and the kit's runtime) and the live 3D path (a desktop with a fine pointer and a GPU adds the scene).
//   npm run size        (after npm run build)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../dist', import.meta.url)));
if (!fs.existsSync(root)) {
  console.error('dist/ is missing: run npm run build first');
  process.exit(1);
}
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const sizeOf = (f) => {
  const buf = fs.readFileSync(f);
  return { raw: buf.length, gz: zlib.gzipSync(buf, { level: 9 }).length };
};
const kib = (n) => `${(n / 1024).toFixed(1)} KiB`;
const sum = (files) => files.reduce((a, f) => ({ raw: a.raw + f.raw, gz: a.gz + f.gz }), { raw: 0, gz: 0 });

const files = walk(root)
  .filter((f) => /\.(js|css)$/.test(f))
  .map((f) => ({ name: path.relative(root, f).split(path.sep).join('/'), ...sizeOf(f) }));
const isScene = (f) => /^_app\/SceneCanvas-/.test(f.name);
// the kit's runtime: what index.html links or the app appends (moments, diagrams, the UI loops, the motion layer)
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const linked = new Set([...html.matchAll(/(?:href|src)="\/([^"]+\.(?:js|css))"/g)].map((m) => m[1]));
const app = files.filter((f) => f.name.startsWith('_app/') && !isScene(f));
const kit = files.filter((f) => linked.has(f.name) && !f.name.startsWith('_app/'));
const scene = files.filter(isScene);

const row = (label, f) => console.log(`  ${label.padEnd(48)} ${kib(f.raw).padStart(11)} ${kib(f.gz).padStart(11)} gz`);
console.log('dist/ JavaScript and CSS');
for (const f of [...app, ...scene].sort((a, b) => b.raw - a.raw)) row(f.name, f);
row(`the kit's runtime linked by index.html (${kit.length} files)`, sum(kit));
console.log('');
const poster = sum([...app, ...kit]);
const live = sum([...app, ...kit, ...scene]);
row('poster path (phones, touch, no GPU, reduced motion)', poster);
row('live 3D path (adds the scene, loaded after idle)', live);
console.log(
  '\nThe kit-runtime line counts only the files index.html links; modules the runtime imports load as they mount.',
);
