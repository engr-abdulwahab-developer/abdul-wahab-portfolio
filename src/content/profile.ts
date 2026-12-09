/*
  Who Abdul is and the copy of the home page's sections. Sources: LinkedIn export (content-source/) and his brief.
  The voice card and the fact sheet are in docs/design-plan.md; every line was linted with copy-lint.mjs.
*/
export const PROFILE = {
  name: 'Abdul Wahab',
  initial: 'A',
  /** the identity lines of the brief */
  role: 'Full-Stack Web & Mobile App Developer',
  roles2: 'DevOps Engineer | Agentic AI Developer',
  location: 'Karachi, Sindh, Pakistan',
  locality: 'Karachi',
  country: 'Pakistan',
  /** approved by Abdul for the site; LinkedIn lists a different address (see the delivery report) */
  email: 'engr.abdulwahab.developer@gmail.com',
  linkedin: 'https://www.linkedin.com/in/engr-abdul-wahab-cs/',
  linkedinLabel: 'linkedin.com/in/engr-abdul-wahab-cs',
  github: 'https://github.com/engr-abdulwahab-developer',
  githubLabel: 'github.com/engr-abdulwahab-developer',
  /** no verified CV yet: the Download CV button appears once a file is set here (public/cv/...) */
  cv: null as null | { href: string; label: string },
  /** no portrait yet: the profile card shows his initials until a photograph is set here (public/media/...) */
  portrait: null as null | { src: string; width: number; height: number },
  currentTitle: 'Full Stack Engineer',
  currentCompany: 'The Techrics',
  knowsAbout: [
    'Laravel',
    'PHP',
    'Node.js',
    'Express',
    'React',
    'React Native',
    'MySQL',
    'MongoDB',
    'REST APIs',
    'Ubuntu server administration',
    'nginx',
    'PM2',
    'AWS S3',
    'Agentic AI',
  ],
} as const;

export const HERO = {
  h1: 'Full-stack web & mobile app developer',
  lead: "I'm Abdul Wahab, Full Stack Engineer at The Techrics in Karachi, with 4+ years building web and mobile apps. I also handle their deployment and build agentic AI workflows.",
  primary: { label: 'Contact me', href: '#contact' },
  secondary: { label: 'View my work', href: '/projects/' },
  posterAlt:
    'The stack I work in, drawn as layers in depth: React and React Native clients, Laravel and Node.js APIs, MySQL and MongoDB, Ubuntu servers with nginx and PM2, and AI agents.',
};

export const ABOUT = {
  h2: 'Backend engineer, now team lead',
  text: 'For four years I built the server side of HRMS, ERP and CRM platforms at Binate Digital, in Laravel, Node.js, MySQL and MongoDB. Now I lead a small team of frontend and backend developers at The Techrics.',
  more: 'Before that I taught backend development to more than 300 students at Aptech Pakistan: PHP, Laravel, Node.js, REST API design and backend security.' as
    string | undefined,
  /** the profile card beside the text: the LinkedIn facts that do not fit the role timeline */
  card: {
    initials: 'AW',
    rows: [
      {
        name: 'Degree',
        value: 'BE in Computer System Engineering',
        sub: 'Dawood University of Engineering and Technology, 2017 to 2020',
      },
      { name: 'Prize', value: '1st position at the DUET-ACM project exhibition', sub: 'An ATM program in C++' },
      { name: 'Courses', value: 'AI For Everyone and Introduction to HTML5', sub: 'Coursera, 2019' },
    ],
  },
};

export const WEB = {
  h2: 'Laravel, Node.js and React apps',
  text: 'I build the API, the database and the interface as one piece: REST endpoints with JWT or Sanctum auth, role-based access, Stripe payments, and React on top.',
  link: { label: 'See web projects', href: '/projects/?type=web' },
};

export const MOBILE = {
  h2: 'Mobile apps in React Native',
  text: 'My mobile apps run on the same backend as the web: one REST API, one login, one database. React Native builds them for iOS and Android from one codebase.',
  link: { label: 'See mobile projects', href: '/projects/?type=mobile' },
};

export const STACK = {
  h2: 'My stack for web and mobile apps',
  link: { label: 'Filter projects by tool', href: '/projects/' },
};

export const DEVOPS = {
  h2: 'Production deploys on Ubuntu',
  text: 'I take what I build to production myself: an Ubuntu VPS, nginx as the reverse proxy, PM2 to keep Node.js running, SMTP for mail and AWS S3 for files.',
};

export const AGENTS = {
  h2: 'AI agents for development tasks',
  text: 'I build LLM-powered agents that read code, run queries and tests, and write the change, to automate development tasks and business processes.',
};

export const APPROACH = {
  label: 'How I work',
  /** his own words (LinkedIn, My Approach); the <strong> words light up in the accent */
  before: 'I write clean, maintainable code, keep learning, and use AI as a ',
  strong: 'force multiplier',
  after: ' rather than a shortcut.',
};

export const EXPERIENCE = {
  h2: 'From intern to team lead',
};

export const PROJECTS_SECTION = {
  h2: 'Apps from my last two roles',
  link: { label: 'See all projects', href: '/projects/' },
};

export const SERVICES_SECTION = {
  h2: 'Services you can hire me for',
};

export const CONTACT = {
  h2: 'Tell me about your project',
  text: 'A few lines are enough: what it does, who uses it and what you need from me.',
};

export const CLOSE = {
  h2: 'Open to projects and collaboration',
  text: "I'm also glad to talk with other developers about full-stack work, APIs and agentic AI.",
};

export const FOOTER = {
  lede: 'Full-stack web and mobile app developer, DevOps engineer and agentic AI developer, in Karachi.',
  trademarks: 'Product names and logos are trademarks of their owners.',
};
