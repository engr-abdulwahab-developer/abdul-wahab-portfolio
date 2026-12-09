/*
  Site-wide settings and the navigation. Sections drive both main and the nav, so a section that is not
  rendered (no data) never leaves a dead link.
*/
export const NAV = [
  { label: 'Home', href: '#top', id: 'top' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Expertise', href: '#expertise', id: 'expertise' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Services', href: '#services', id: 'services' },
] as const;

/** home sections that mark a nav word while on screen: the Expertise word covers six of them */
export const SPY_GROUPS: Record<string, string> = {
  top: 'top',
  about: 'about',
  expertise: 'expertise',
  mobile: 'expertise',
  stack: 'expertise',
  devops: 'expertise',
  'agentic-ai': 'expertise',
  approach: 'expertise',
  experience: 'experience',
  projects: 'projects',
  services: 'services',
  contact: 'contact',
};

export const MAIN_ACTION = { label: 'Contact me', href: '#contact' } as const;

export const SITE = {
  name: 'Abdul Wahab',
  /** set SITE_URL at build time (see .env.example); empty means relative URLs and no sitemap */
  locale: 'en',
  themeColor: '#161c1a',
  /** the share picture: the hero's first screen at 1440x900, as shoot.mjs takes it (tiles/desktop-sec-01-a.jpg) */
  share: {
    src: '/share.jpg',
    width: 1440,
    height: 900,
    alt: "The first screen of Abdul Wahab's portfolio: the heading Full-stack web and mobile app developer over his stack in 3D, from the web and mobile clients through the API and services to the databases.",
  },
};

export interface RouteMeta {
  title: string;
  description: string;
}

export const META: Record<string, RouteMeta> = {
  home: {
    title: 'Abdul Wahab: full-stack web and mobile app developer in Karachi',
    description:
      'Abdul Wahab builds Laravel, Node.js, React and React Native apps, deploys them on Ubuntu with nginx and PM2, and builds agentic AI workflows.',
  },
  projects: {
    title: 'Projects by Abdul Wahab: web apps, mobile apps and backends',
    description:
      'Case studies of the HRMS, ERP and CRM backends and the full-stack apps Abdul Wahab has built, with the stack, his role and the results.',
  },
  privacy: {
    title: 'Privacy for the contact form: Abdul Wahab',
    description: 'What the contact form on this site collects, where it goes and how to have a message deleted.',
  },
  notFound: {
    title: 'Page not found: Abdul Wahab',
    description: 'This page does not exist. Open the home page or view the projects.',
  },
};
