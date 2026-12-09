import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../src/content/tools';
import { STACK_AREAS } from '../src/content/stack';
import { SERVICES } from '../src/content/services';
import { ROLES } from '../src/content/experience';
import { PROJECTS } from '../src/content/projects';
import * as PROFILE_COPY from '../src/content/profile';
import { COVER_FOCUS, LAYERS } from '../src/three/graph';

/*
  The content guard: every fact keeps a source, every tool named exists with its real icon file, the brief's
  counts hold (eight areas, eight services), and nothing reads like a rating, a percentage or filler.
*/
const root = fileURLToPath(new URL('..', import.meta.url));
const inPublic = (p: string) => fs.existsSync(path.join(root, 'public', p));
const SOURCES = new Set(['linkedin', 'owner']);

const toolIds = new Set(Object.keys(TOOLS));
const named = [
  ...STACK_AREAS.flatMap((a) => a.tools),
  ...SERVICES.map((s) => s.icon).filter((i) => !i.startsWith('ui:')),
  ...ROLES.flatMap((r) => r.tools),
  ...PROJECTS.flatMap((p) => p.tools),
];

describe('tools', () => {
  it('names only tools in the registry', () => {
    expect(named.filter((id) => !toolIds.has(id))).toEqual([]);
  });

  it('has a real icon file for every tool that shows one', () => {
    const missing = Object.values(TOOLS)
      .filter((t) => t.icon && !inPublic(`assets/icons/${t.icon.file}`))
      .map((t) => t.id);
    expect(missing).toEqual([]);
  });

  it('draws the 3D stack only from icon files that exist', () => {
    const missing = LAYERS.flatMap((l) => l.tiles).filter((t) => !inPublic(`assets/icons/${t.icon}`));
    expect(missing.map((t) => t.id)).toEqual([]);
  });
});

describe('facts', () => {
  it('gives every fact a source', () => {
    const all = [...Object.values(TOOLS), ...STACK_AREAS, ...SERVICES, ...ROLES, ...PROJECTS];
    expect(all.filter((x) => !SOURCES.has(x.source))).toEqual([]);
  });

  it('keeps the brief: eight areas and eight services', () => {
    expect(STACK_AREAS).toHaveLength(8);
    expect(SERVICES).toHaveLength(8);
  });

  it('lists the roles newest first, with ISO months', () => {
    const starts = ROLES.map((r) => r.start);
    expect(starts.every((s) => /^\d{4}-\d{2}$/.test(s))).toBe(true);
    expect([...starts].sort().reverse()).toEqual(starts);
    expect(ROLES.filter((r) => r.end === null)).toHaveLength(1);
  });

  it('rates no skill, tool or service', () => {
    const text = JSON.stringify({ PROFILE_COPY, STACK_AREAS, SERVICES, TOOLS });
    expect(text).not.toMatch(/\d\s?%/);
    expect(text).not.toMatch(/\b\d(\.\d)?\s?\/\s?(5|10)\b|\b(beginner|intermediate|advanced|expert)\b/i);
  });

  it('prints a figure only as a result from the LinkedIn export', () => {
    const outside = [...ROLES, ...PROJECTS].flatMap((x) => {
      const { results, ...rest } = x;
      const figures = x.source === 'linkedin' ? [] : (results ?? []);
      return [JSON.stringify(rest), ...figures].filter((s) => /\d\s?%/.test(s));
    });
    expect(outside).toEqual([]);
  });

  it('carries no filler', () => {
    const text = JSON.stringify({ PROFILE_COPY, STACK_AREAS, SERVICES, ROLES, PROJECTS });
    expect(text).not.toMatch(/lorem|ipsum|\bTODO\b|\bTBD\b|placeholder|example\.com|\bsample\b/i);
  });
});

describe('projects', () => {
  it('has unique slugs that work as URLs', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((s) => /^[a-z0-9-]+$/.test(s))).toBe(true);
  });

  it('gives every project a cover picture on disk', () => {
    const missing = PROJECTS.flatMap((p) =>
      [720, 1440].flatMap((w) => ['avif', 'webp'].map((ext) => `${p.cover.base}-${w}.${ext}`)),
    ).filter((f) => !inPublic(f));
    expect(missing).toEqual([]);
  });

  it('names the lit layers of every rendered cover', () => {
    const rendered = PROJECTS.filter((p) => p.cover.base.startsWith('/media/projects/'));
    expect(rendered.filter((p) => !COVER_FOCUS[p.slug]).map((p) => p.slug)).toEqual([]);
  });

  it('links only to files that exist and to https addresses', () => {
    const gallery = PROJECTS.flatMap((p) => p.gallery ?? []).filter((g) => !inPublic(g.src));
    expect(gallery).toEqual([]);
    const links = PROJECTS.flatMap((p) => Object.values(p.links ?? {})).filter(Boolean) as string[];
    expect(links.filter((l) => !/^https:\/\//.test(l))).toEqual([]);
  });
});
