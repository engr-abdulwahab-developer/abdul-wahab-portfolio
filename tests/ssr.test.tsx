import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from '../src/App';
import { PATHS, matchRoute } from '../src/routes';
import { MAIN_ACTION } from '../src/content/site';

/* The server render of every route: what the prerender writes and the client hydrates. */
const render = (url: string) => renderToString(<App url={url} />);
const text = (html: string) => html.replace(/<[^>]+>/g, ' ');

describe('server render', () => {
  it.each([...PATHS, '/404/'])('renders %s with one h1 and no empty values', (url) => {
    const html = render(url);
    expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(text(html)).not.toMatch(/\bundefined\b|\bNaN\b|\[object Object\]/);
  });

  it('serves the hero poster as the first paint, never a canvas', () => {
    const html = render('/');
    expect(html).toContain('<picture');
    expect(html).toContain('/media/hero/stack-wide-1600.webp');
    expect(html).toMatch(/fetchPriority="high"|fetchpriority="high"/);
    expect(html).not.toContain('<canvas');
    expect(html).not.toContain('data-scene');
  });

  it('names the main action the same on every primary button of the home page', () => {
    const html = render('/');
    const labels = [...html.matchAll(/<(a|button) [^>]*class="btn btn--primary[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)].map(
      (m) => text(m[2]).replace(/\s+/g, ' ').trim(),
    );
    expect(labels.length).toBeGreaterThanOrEqual(3);
    expect(new Set(labels)).toEqual(new Set([MAIN_ACTION.label]));
  });

  it('gives every external link rel="noopener"', () => {
    for (const url of PATHS) {
      const html = render(url);
      const external = [...html.matchAll(/<a [^>]*href="https?:\/\/[^"]+"[^>]*>/g)].map((m) => m[0]);
      expect(external.filter((a) => !/rel="[^"]*noopener/.test(a))).toEqual([]);
    }
  });

  it('prints the build year in the footer', () => {
    // React separates neighbouring text nodes with <!-- --> in server HTML.
    expect(render('/').replaceAll('<!-- -->', '')).toContain(`© ${__BUILD_YEAR__}`);
  });
});

describe('routes', () => {
  it('matches every page and nothing else', () => {
    expect(matchRoute('/')).toEqual({ name: 'home' });
    expect(matchRoute('/index.html')).toEqual({ name: 'home' });
    expect(matchRoute('/projects/?type=web')).toEqual({ name: 'projects' });
    expect(matchRoute('/projects')).toEqual({ name: 'projects' });
    expect(matchRoute('/projects/enterprise-backends/')).toEqual({ name: 'project', slug: 'enterprise-backends' });
    expect(matchRoute('/projects/not-a-project/')).toEqual({ name: 'notFound' });
    expect(matchRoute('/privacy/')).toEqual({ name: 'privacy' });
    expect(matchRoute('/wp-admin/')).toEqual({ name: 'notFound' });
  });
});
