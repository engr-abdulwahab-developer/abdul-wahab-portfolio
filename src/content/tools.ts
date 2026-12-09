import type { Tool } from './types';

/*
  Every tool named on the site. Sources: LinkedIn (skills, role descriptions, "Connected apps: the products
  you use") or Abdul's own brief. Icons are the real marks fetched with the design kit's icons.mjs
  (credits in public/assets/icons/icons-credits.json).
*/
const t = (id: string, label: string, source: Tool['source'], file?: string, w = 40, h = 40, cls?: string): Tool => ({
  id,
  label,
  source,
  icon: file ? { file, w, h, cls } : undefined,
});

export const TOOLS: Record<string, Tool> = Object.fromEntries(
  [
    t('react', 'React', 'linkedin', 'react.svg', 40, 36),
    t('react-native', 'React Native', 'linkedin', 'react.svg', 40, 36),
    t('javascript', 'JavaScript', 'linkedin', 'javascript.svg'),
    t('html5', 'HTML5', 'linkedin', 'html-5.svg', 28, 40, 'ic-tall'),
    t('css3', 'CSS3', 'linkedin', 'css.svg'),
    t('tailwind', 'Tailwind CSS', 'owner', 'tailwindcss.svg', 40, 24, 'ic-land'),
    t('bootstrap', 'Bootstrap', 'linkedin', 'bootstrap.svg', 40, 32, 'ic-land'),
    t('jquery', 'jQuery', 'linkedin', 'si-jquery.svg', 40, 40),
    t('php', 'PHP', 'linkedin', 'php.svg', 40, 21, 'ic-wide'),
    t('laravel', 'Laravel', 'linkedin', 'laravel.svg', 39, 40),
    t('nodejs', 'Node.js', 'linkedin', 'nodejs.svg', 35, 40),
    t('express', 'Express', 'linkedin', 'si-express.svg', 40, 30, 'ic-land ic-ink'),
    t('socketio', 'Socket.IO', 'linkedin', 'socket.io.svg'),
    t('stripe', 'Stripe', 'linkedin', 'stripe.svg', 40, 17, 'ic-wide'),
    t('postman', 'Postman', 'linkedin', 'postman.svg'),
    t('mysql', 'MySQL', 'linkedin', 'mysql.svg', 40, 39),
    t('mongodb', 'MongoDB', 'linkedin', 'mongodb.svg', 19, 40, 'ic-tall'),
    t('ubuntu', 'Ubuntu', 'linkedin', 'ubuntu.svg'),
    t('nginx', 'nginx', 'linkedin', 'nginx.svg', 35, 40),
    t('pm2', 'PM2', 'linkedin', 'pm2-icon.svg', 40, 33),
    t('awss3', 'AWS S3', 'linkedin', 'aws-s3.svg'),
    t('git', 'Git', 'owner', 'git-icon.svg'),
    t('github', 'GitHub', 'owner', 'github.svg', 40, 39, 'ic-ink'),
    t('copilot', 'GitHub Copilot', 'linkedin', 'github-copilot.svg', 40, 33, 'ic-ink'),
    t('replit', 'Replit Agent', 'linkedin', 'replit-icon.svg', 33, 40),
    // the contact lines: his Gmail address (approved for the site) and his LinkedIn profile
    t('gmail', 'Gmail', 'owner', 'gmail.svg', 40, 32, 'ic-land'),
    t('linkedin', 'LinkedIn', 'linkedin', 'linkedin.svg'),
  ].map((tool) => [tool.id, tool]),
);

export function tool(id: string): Tool {
  const found = TOOLS[id];
  if (!found) throw new Error(`content: unknown tool "${id}"`);
  return found;
}
