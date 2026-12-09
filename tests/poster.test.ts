import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import manifest from '../src/three/poster.json';
import { graphHash, buildLayout, edgePaths, LAYERS, EDGES } from '../src/three/graph';
import { FIT_MARGIN, POSTER_TIME, POSTER_VARIANTS } from '../src/three/poster-time';
import { PROJECTS } from '../src/content/projects';

/*
  The posters are pictures of the live scene (scripts/poster.mjs). When the graph, the clock or the framing
  changes and nobody draws them again, the first paint and the live scene stop matching: this fails.
*/
const root = fileURLToPath(new URL('..', import.meta.url));

describe('posters', () => {
  it('were drawn from the current graph, clock and framing', () => {
    expect(manifest.hash).toBe(graphHash());
    expect(manifest.time).toBe(POSTER_TIME);
    expect(manifest.margin).toEqual(FIT_MARGIN);
  });

  it('exist at every width the page asks for', () => {
    const files = [
      ...POSTER_VARIANTS.flatMap((v) =>
        v.widths.flatMap((w) => ['avif', 'webp'].map((x) => `media/hero/stack-${v.name}-${w}.${x}`)),
      ),
      ...PROJECTS.filter((p) => p.cover.base.startsWith('/media/projects/')).flatMap((p) =>
        [720, 1440].flatMap((w) => ['avif', 'webp'].map((x) => `${p.cover.base.slice(1)}-${w}.${x}`)),
      ),
    ];
    expect(files.filter((f) => !fs.existsSync(path.join(root, 'public', f)))).toEqual([]);
  });
});

describe('the stack graph', () => {
  it('places every tile on its panel in both layouts', () => {
    for (const kind of ['row', 'column'] as const) {
      const layout = buildLayout(kind);
      expect(layout.panels).toHaveLength(LAYERS.length);
      expect(layout.tiles).toHaveLength(LAYERS.flatMap((l) => l.tiles).length);
      expect(edgePaths(layout)).toHaveLength(EDGES.length);
    }
  });

  it('joins only tiles that exist', () => {
    const ids = new Set(LAYERS.flatMap((l) => l.tiles.map((t) => t.id)));
    expect(EDGES.filter(([a, b]) => !ids.has(a) || !ids.has(b))).toEqual([]);
  });
});
