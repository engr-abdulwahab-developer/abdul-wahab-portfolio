import type { Project } from './types';

/*
  PROJECTS

  Abdul's LinkedIn export lists no projects, so the two entries below describe the work of his last two roles
  (kind: 'role-work'), using only what LinkedIn states: no client names, no screenshots, no links.

  To add a real project, copy PROJECT_TEMPLATE below into PROJECTS and fill in what is true. Leave out any field
  you cannot vouch for: every case-study part with no data is omitted from the page. Screenshots go in
  public/projects/<slug>/ (webp, 1600px wide for desktop, 1200 for tablet, 750 for phones). The card picture
  is rendered from the hero's 3D stack with `npm run poster` until real screenshots replace it.

  const PROJECT_TEMPLATE: Project = {
    slug: 'my-app',                        // the URL: /projects/my-app/
    title: 'My App',
    summary: 'One or two sentences: what it is and who uses it.',
    categories: ['web'],                   // 'web', 'mobile' or both
    appType: 'SaaS',                       // the filter's category, e.g. 'E-commerce', 'Enterprise platform'
    kind: 'project',
    company: 'Client or employer, if you may name it',
    role: 'Your role',
    period: 'Jan 2026 to Mar 2026',
    start: '2026-01',
    purpose: 'Why it exists and what problem it solves.',
    features: ['Feature one', 'Feature two'],
    contributions: ['What you built yourself'],
    architecture: { backend: '', apis: '', database: '', thirdParty: '', realtime: '' },
    deployment: 'Hosting, CI/CD',
    ai: 'AI integrations, if any',
    results: ['A measured result, with its unit and how it was measured'],
    tools: ['laravel', 'react'],           // ids from src/content/tools.ts
    links: { live: 'https://…', github: 'https://github.com/…', appStore: '', googlePlay: '' },
    gallery: [{ src: '/projects/my-app/desktop-1.webp', alt: 'What the screen shows', device: 'desktop', width: 1600, height: 1000 }],
    cover: { base: '/media/projects/my-app', alt: 'What the cover shows' },
    source: 'owner',
  };
*/
export const PROJECTS: Project[] = [
  {
    slug: 'enterprise-backends',
    title: 'HRMS, ERP and CRM backends',
    summary:
      'Binate Digital, 2022 to 2026. Backend services for three enterprise platforms: REST APIs with Sanctum, Stripe payments, Socket.IO and file sharing over AWS S3.',
    categories: ['web'],
    appType: 'Enterprise platforms',
    kind: 'role-work',
    company: 'Binate Digital',
    role: 'Back End Developer, in a team of backend developers',
    period: 'Sep 2022 to Sep 2026',
    start: '2022-09',
    purpose:
      'I built and supported the backend services of HRMS, ERP and CRM applications for four years, working with a team of backend developers on API design, database optimisation and system architecture.',
    features: [
      'REST API endpoints with JWT and Laravel Sanctum authentication.',
      'Role-based access control for each user role in the application.',
      'Stripe payments: payment intents, webhooks and transaction handling.',
      'A microservices setup that shares files between services through AWS S3 uploads.',
      'Real-time data over Socket.IO, with local caching to spare the database.',
      'Laravel cron jobs for background and scheduled work.',
      'Error handling, logging and monitoring for the backend services.',
      'API documentation in Postman for the frontend and QA teams.',
    ],
    architecture: {
      backend: 'Laravel and Node.js services',
      apis: 'REST, authenticated with JWT and Laravel Sanctum',
      database: 'MySQL and MongoDB',
      thirdParty: 'Stripe for payments, AWS S3 for files',
      realtime: 'Socket.IO',
      diagram: {
        layout: 'hub',
        alt: 'Laravel and Node.js backend services read and write MySQL and MongoDB, take payments through Stripe, share files over AWS S3, push real-time data with Socket.IO and are documented in Postman.',
        center: { label: 'Backend services', icon: 'laravel' },
        spokes: [
          { label: 'MySQL', icon: '/assets/icons/si-mysql.svg' },
          { label: 'MongoDB', icon: 'mongodb' },
          { label: 'Stripe', icon: 'stripe' },
          { label: 'AWS S3', icon: 'logos:aws-s3' },
          { label: 'Socket.IO', icon: 'logos:socket.io' },
          { label: 'Postman', icon: 'postman' },
        ],
      },
    },
    results: [
      'API response times cut by 60%, through indexing and restructured MySQL and MongoDB queries.',
      'Database load cut by 40%, by caching locally in the Socket.IO data flow.',
      'System responsiveness up 45%, by moving work into Laravel cron jobs.',
      'N+1 queries removed with eager loading and caching.',
    ],
    tools: ['laravel', 'php', 'nodejs', 'mysql', 'mongodb', 'socketio', 'stripe', 'awss3', 'postman'],
    cover: {
      base: '/media/projects/enterprise-backends',
      alt: 'The 3D stack turned to its API and data layers: Laravel and Node.js over MySQL and MongoDB, with Stripe, AWS S3 and Socket.IO lit.',
    },
    source: 'linkedin',
  },
  {
    slug: 'full-stack-delivery',
    title: 'Full-stack web and mobile apps',
    summary:
      'The Techrics, 2026 to now. MERN and Laravel apps that I build, deploy on Ubuntu with nginx and PM2, and deliver with the team I lead.',
    categories: ['web', 'mobile'],
    appType: 'Business applications',
    kind: 'role-work',
    company: 'The Techrics',
    role: 'Full Stack Engineer, project manager and team lead',
    period: 'Sep 2026 to now',
    start: '2026-09',
    purpose:
      'At The Techrics I take business applications from design to production, and coordinate the frontend and backend developers who build them with me.',
    features: [
      'Full-stack web and mobile applications on MongoDB, Express, React and Node.js.',
      'Laravel applications on MySQL.',
      'Secure REST APIs with authentication and role-based access control.',
    ],
    contributions: [
      'Design, development and deployment across the stack.',
      'Project manager and team lead for a small team of frontend and backend developers.',
    ],
    architecture: {
      backend: 'Node.js with Express, and Laravel',
      apis: 'REST, with authentication and role-based access control',
      database: 'MongoDB and MySQL',
      diagram: {
        layout: 'lanes',
        alt: 'On an Ubuntu VPS, nginx takes each request and passes it to the Node.js API kept running by PM2, to the Laravel app on MySQL, or to the built React frontend.',
        input: { label: 'Requests', icon: 'ui:globe', meta: 'HTTPS' },
        core: { label: 'nginx', icon: 'nginx' },
        lanes: [
          { label: 'Node.js on PM2', icon: 'nodejs', meta: 'Express API', done: true },
          { label: 'Laravel', icon: 'laravel', meta: 'MySQL', done: true },
          { label: 'React frontend', icon: 'react', meta: 'Static build', done: true },
        ],
      },
    },
    deployment:
      'I own production deployments end to end: Ubuntu VPS setup, nginx as the reverse proxy, PM2 for process management and SMTP for mail.',
    recognition: ['Certificate of Appreciation from The Techrics.'],
    tools: ['mongodb', 'express', 'react', 'nodejs', 'laravel', 'mysql', 'ubuntu', 'nginx', 'pm2'],
    cover: {
      base: '/media/projects/full-stack-delivery',
      alt: 'The 3D stack turned to its client and server layers: React, Node.js and Laravel lit over Ubuntu, nginx and PM2.',
    },
    source: 'linkedin',
  },
];

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

// Diagram nodes are dark on this page: MySQL's colour mark (#00546B) vanishes there, so diagrams name the Simple Icons
// mark in MySQL's lighter brand blue by path (diagram.js would read si:mysql as mysql.svg).
export const MOBILE_DIAGRAM = {
  layout: 'bowtie',
  alt: 'A React web app and React Native apps for iOS and Android share one REST API, which reads and writes MySQL, MongoDB and AWS S3.',
  sources: [
    { label: 'Web app', icon: 'react', sub: 'React' },
    { label: 'iOS app', icon: 'apple', sub: 'React Native' },
    { label: 'Android app', icon: 'android', sub: 'React Native' },
  ],
  core: { label: 'REST API', icon: 'laravel' },
  targets: [
    { label: 'MySQL', icon: '/assets/icons/si-mysql.svg', sub: 'Records' },
    { label: 'MongoDB', icon: 'mongodb', sub: 'Documents' },
    { label: 'AWS S3', icon: 'logos:aws-s3', sub: 'Files' },
  ],
};
