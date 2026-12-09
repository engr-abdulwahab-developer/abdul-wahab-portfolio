import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../src/content/tools';
import { ICON_SPRITE, ICON_SYMBOLS } from '../src/content/icon-sprite';

/*
  The marks are drawn from a sprite built from the icon files (scripts/icon-sprite.mjs). When an icon file or the
  registry changes and the sprite is not built again, a mark would fall back to its image or draw the old one:
  this fails first.
*/
const root = fileURLToPath(new URL('..', import.meta.url));

describe('icon sprite', () => {
  it('was built from the icon files as they are', () => {
    const run = spawnSync(process.execPath, ['scripts/icon-sprite.mjs', '--check'], { cwd: root, encoding: 'utf8' });
    expect(run.stderr).toBe('');
    expect(run.status).toBe(0);
  });

  it('holds a symbol for every mark the registry names, and only real files', () => {
    for (const tool of Object.values(TOOLS)) {
      if (!tool.icon) continue;
      const symbol = ICON_SYMBOLS[tool.icon.file];
      expect(symbol, `${tool.id}: ${tool.icon.file} has no symbol`).toBeTruthy();
      expect(ICON_SPRITE).toContain(`<symbol id="${symbol.id}" viewBox="${symbol.viewBox}">`);
      expect(fs.existsSync(`${root}/public/assets/icons/${tool.icon.file}`)).toBe(true);
    }
  });

  it('gives every id inside a mark its own prefix, so no two marks share one', () => {
    const ids = [...ICON_SPRITE.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const ref of ICON_SPRITE.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(ref[1]);
  });
});
