import type { StackArea } from './types';

/*
  The eight areas the brief names, each filled only with tools from LinkedIn or the brief. No ratings. A title
  names the thing worked on (Ubuntu servers, APIs, the team), in the words of his own skills list where it has them.
*/
export const STACK_AREAS: StackArea[] = [
  {
    id: 'frontend',
    tab: 'Frontend',
    title: 'Frontend development',
    text: 'React interfaces and responsive layouts for desktop, tablet and mobile.',
    tools: ['react', 'javascript', 'html5', 'css3', 'tailwind', 'bootstrap', 'jquery'],
    source: 'linkedin',
  },
  {
    id: 'backend',
    tab: 'Backend',
    title: 'Backend development',
    text: 'REST APIs in Laravel 9 to 11 and Express, with JWT and Sanctum auth.',
    tools: ['php', 'laravel', 'nodejs', 'express', 'socketio', 'stripe', 'postman'],
    source: 'linkedin',
  },
  {
    id: 'mobile',
    tab: 'Mobile',
    title: 'Mobile app development',
    text: 'React Native apps on the same REST APIs and login as the web apps.',
    tools: ['react-native'],
    source: 'linkedin',
  },
  {
    id: 'databases',
    tab: 'Databases',
    title: 'Database development',
    text: 'Schema design, indexing and faster queries in MySQL and MongoDB.',
    tools: ['mysql', 'mongodb'],
    source: 'linkedin',
  },
  {
    id: 'devops',
    tab: 'DevOps',
    title: 'DevOps on Ubuntu servers',
    text: 'An Ubuntu VPS with nginx as the reverse proxy, PM2 for Node.js and SMTP for mail.',
    tools: ['ubuntu', 'nginx', 'pm2', 'awss3', 'git', 'github'],
    source: 'linkedin',
  },
  {
    id: 'ai',
    tab: 'AI',
    title: 'Agentic AI development',
    text: 'LLM agents that call tools, and Copilot and Replit Agent in my own coding.',
    tools: ['copilot', 'replit'],
    points: [{ glyph: 'bot', label: 'LLM agents with tool use' }],
    source: 'linkedin',
  },
  {
    id: 'architecture',
    tab: 'Architecture',
    title: 'Software and API architecture',
    text: 'How I split an app into services, layers, roles and background jobs.',
    tools: [],
    points: [
      { glyph: 'boxes', label: 'Microservices' },
      { glyph: 'layers', label: 'MVC and design patterns' },
      { glyph: 'shield-check', label: 'Role-based access control' },
      { glyph: 'timer', label: 'Background jobs' },
    ],
    source: 'linkedin',
  },
  {
    id: 'management',
    tab: 'Project management',
    title: 'Project and team management',
    text: 'Project manager and team lead at The Techrics, with API docs in Postman.',
    tools: ['postman'],
    points: [
      { glyph: 'users', label: 'Team lead' },
      { glyph: 'list-checks', label: 'Project manager' },
    ],
    source: 'linkedin',
  },
];
