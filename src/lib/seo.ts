import { META, SITE } from '../content/site';
import { PROFILE } from '../content/profile';
import { PROJECTS, projectBySlug } from '../content/projects';
import type { Route } from '../routes';

/*
  Each page's head: title, description, canonical link, share tags and JSON-LD (a Person on the home page,
  the projects as creative works). Absolute URLs need SITE_URL; without it the canonical link and og:url are
  left out and the share image is a root-relative path (scripts/prerender.mjs warns about it).
*/
export interface Head {
  title: string;
  tags: string;
}

const SHARE = SITE.share;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

function person(base: string) {
  return {
    '@type': 'Person',
    '@id': base ? `${base}/#person` : '#person',
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    description: `${PROFILE.role}. ${PROFILE.roles2.replace(' | ', ' and ')}.`,
    worksFor: { '@type': 'Organization', name: PROFILE.currentCompany },
    address: { '@type': 'PostalAddress', addressLocality: PROFILE.locality, addressCountry: 'PK' },
    email: `mailto:${PROFILE.email}`,
    sameAs: [PROFILE.linkedin, PROFILE.github],
    knowsAbout: [...PROFILE.knowsAbout],
    ...(base ? { url: `${base}/` } : {}),
  };
}

function work(slug: string, base: string) {
  const p = projectBySlug(slug)!;
  return {
    '@type': 'CreativeWork',
    name: p.title,
    description: p.summary,
    genre: p.appType,
    keywords: p.tools.join(', '),
    creator: { '@id': base ? `${base}/#person` : '#person' },
    ...(base ? { url: `${base}/projects/${p.slug}/`, image: `${base}${p.cover.base}-1440.webp` } : {}),
  };
}

export function headFor(route: Route, path: string, siteUrl = ''): Head {
  const base = siteUrl.replace(/\/+$/, '');
  const abs = (p: string) => (base ? `${base}${p}` : p);
  let title: string;
  let description: string;
  let type = 'website';
  let ld: unknown = null;

  if (route.name === 'project') {
    const p = projectBySlug(route.slug)!;
    title = `${p.title}: a case study by ${PROFILE.name}`;
    description = p.summary;
    type = 'article';
    ld = { '@context': 'https://schema.org', ...work(p.slug, base) };
  } else {
    const meta = META[route.name];
    title = meta.title;
    description = meta.description;
    if (route.name === 'home') {
      type = 'profile';
      ld = {
        '@context': 'https://schema.org',
        '@graph': [
          person(base),
          { '@type': 'WebSite', name: SITE.name, inLanguage: SITE.locale, ...(base ? { url: `${base}/` } : {}) },
        ],
      };
    } else if (route.name === 'projects') {
      ld = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        hasPart: PROJECTS.map((p) => work(p.slug, base)),
      };
    }
  }

  const tags = [
    `<meta name="description" content="${esc(description)}">`,
    base && route.name !== 'notFound' ? `<link rel="canonical" href="${esc(abs(path))}">` : '',
    route.name === 'notFound' ? '<meta name="robots" content="noindex">' : '',
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    base && route.name !== 'notFound' ? `<meta property="og:url" content="${esc(abs(path))}">` : '',
    `<meta property="og:image" content="${esc(abs(SHARE.src))}">`,
    `<meta property="og:image:width" content="${SHARE.width}">`,
    `<meta property="og:image:height" content="${SHARE.height}">`,
    `<meta property="og:image:alt" content="${esc(SHARE.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ld ? `<script type="application/ld+json">${json(ld)}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { title, tags };
}
