import type { Service } from './types';

/* The eight services Abdul lists in his brief; each line names only work his LinkedIn record shows. */
export const SERVICES: Service[] = [
  {
    id: 'full-stack',
    title: 'Full-stack web development',
    line: 'Laravel or MERN, from the schema to the interface.',
    icon: 'laravel',
    source: 'owner',
  },
  {
    id: 'laravel',
    title: 'Laravel backend development',
    line: 'APIs, queues, cron jobs and access control.',
    icon: 'php',
    source: 'owner',
  },
  {
    id: 'react',
    title: 'React frontend development',
    line: 'Interfaces wired to your REST APIs.',
    icon: 'react',
    source: 'owner',
  },
  {
    id: 'mobile',
    title: 'Mobile app development',
    line: 'React Native for iOS and Android.',
    icon: 'ui:smartphone',
    source: 'owner',
  },
  {
    id: 'api',
    title: 'API development and integration',
    line: 'JWT and Sanctum auth, Stripe, Postman docs.',
    icon: 'postman',
    source: 'owner',
  },
  {
    id: 'devops',
    title: 'DevOps and deployment',
    line: 'Ubuntu VPS, nginx, PM2, SMTP and AWS S3.',
    icon: 'ubuntu',
    source: 'owner',
  },
  {
    id: 'agents',
    title: 'AI agent development',
    line: 'LLM agents that call tools to automate tasks.',
    icon: 'ui:bot',
    source: 'owner',
  },
  {
    id: 'architecture',
    title: 'Technical architecture and consulting',
    line: 'Microservices, schema design, query tuning.',
    icon: 'ui:network',
    source: 'owner',
  },
];

/*
  The picture beside the services: a project plan in the kit's checklist fragment, standing still (the back of
  the page is calm). The steps are an example of how a build of his runs, each one a practice his LinkedIn
  record shows (MySQL schemas, Sanctum auth, Postman docs, React and React Native, Ubuntu with nginx and PM2).
*/
export const PLAN = {
  title: 'Project plan',
  steps: [
    { label: 'Scope the screens and the user roles', done: true },
    { label: 'Design the MySQL schema and the REST API', done: true },
    { label: 'Build the API with Sanctum auth', done: true },
    { label: 'Document the endpoints in Postman', done: false },
    { label: 'Ship the React and React Native apps', done: false },
    { label: 'Deploy on Ubuntu with nginx and PM2', done: false },
  ],
};
