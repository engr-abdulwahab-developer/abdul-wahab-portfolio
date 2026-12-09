import { describe, expect, it } from 'vitest';
import { headFor } from '../src/lib/seo';
import { META } from '../src/content/site';
import { PROFILE } from '../src/content/profile';

const ld = (tags: string) => JSON.parse(tags.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);

describe('head tags', () => {
  it('gives the home page its title, description and a Person', () => {
    const head = headFor({ name: 'home' }, '/');
    expect(head.title).toBe(META.home.title);
    expect(head.tags).toContain(`<meta name="description" content="${META.home.description}">`);
    const person = ld(head.tags)['@graph'][0];
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe(PROFILE.name);
    expect(person.sameAs).toEqual([PROFILE.linkedin, PROFILE.github]);
  });

  it('writes absolute canonical and share URLs only with SITE_URL', () => {
    const without = headFor({ name: 'home' }, '/');
    expect(without.tags).not.toContain('rel="canonical"');
    const withUrl = headFor({ name: 'projects' }, '/projects/', 'https://abdulwahab.dev/');
    expect(withUrl.tags).toContain('<link rel="canonical" href="https://abdulwahab.dev/projects/">');
    expect(withUrl.tags).toContain('<meta property="og:image" content="https://abdulwahab.dev/share.jpg">');
  });

  it('keeps the 404 page out of search', () => {
    const head = headFor({ name: 'notFound' }, '/404/', 'https://abdulwahab.dev');
    expect(head.tags).toContain('<meta name="robots" content="noindex">');
    expect(head.tags).not.toContain('rel="canonical"');
  });

  it('describes a case study as a creative work by the Person', () => {
    const head = headFor({ name: 'project', slug: 'enterprise-backends' }, '/projects/enterprise-backends/');
    const work = ld(head.tags);
    expect(work['@type']).toBe('CreativeWork');
    expect(work.creator).toEqual({ '@id': '#person' });
  });

  it('escapes what it prints', () => {
    const head = headFor({ name: 'home' }, '/');
    expect(head.tags).not.toMatch(/content="[^"]*<[^"]*"/);
  });
});
