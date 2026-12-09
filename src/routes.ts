import { PROJECTS } from './content/projects';

export type Route =
  | { name: 'home' }
  | { name: 'projects' }
  | { name: 'project'; slug: string }
  | { name: 'privacy' }
  | { name: 'notFound' };

/** every path the prerender writes; the 404 page goes to 404.html */
export const PATHS = ['/', '/projects/', ...PROJECTS.map((p) => `/projects/${p.slug}/`), '/privacy/'];

export function matchRoute(url: string): Route {
  const path = url
    .split(/[?#]/)[0]
    .replace(/\/index\.html$/, '/')
    .replace(/\/?$/, '/');
  if (path === '/') return { name: 'home' };
  if (path === '/projects/') return { name: 'projects' };
  if (path === '/privacy/') return { name: 'privacy' };
  const m = path.match(/^\/projects\/([a-z0-9-]+)\/$/);
  if (m && PROJECTS.some((p) => p.slug === m[1])) return { name: 'project', slug: m[1] };
  return { name: 'notFound' };
}
