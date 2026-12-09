/*
  The contact form's delivery. Nothing is sent anywhere unless a provider is configured at build time
  (.env, see .env.example):

    VITE_CONTACT_PROVIDER=formspree   VITE_CONTACT_ENDPOINT=https://formspree.io/f/<form id>
    VITE_CONTACT_PROVIDER=web3forms   VITE_CONTACT_KEY=<access key>
    VITE_CONTACT_PROVIDER=custom      VITE_CONTACT_ENDPOINT=https://<your endpoint> (accepts a JSON POST, answers 2xx)

  Unconfigured, the form opens the visitor's email app with the message filled in (mailto), and never says
  a message was sent.
*/
export type ProviderId = 'formspree' | 'web3forms' | 'custom';

export interface ContactConfig {
  provider: ProviderId;
  /** where a plain HTML POST goes when script is off */
  action: string;
  endpoint: string;
  key?: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export type FieldName = keyof ContactMessage;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const FIELD_ERRORS: Record<FieldName, string> = {
  name: 'Write your name.',
  email: 'Write an email address with an @, like name@example.com.',
  projectType: 'Choose the kind of project.',
  message: 'Write a few lines about the project, 20 characters or more.',
};

export const PROJECT_TYPES = [
  'Web app',
  'Mobile app',
  'API or backend',
  'DevOps and deployment',
  'AI agent',
  'Something else',
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validate(m: ContactMessage): FieldErrors {
  const errors: FieldErrors = {};
  if (m.name.trim().length < 2) errors.name = FIELD_ERRORS.name;
  if (!EMAIL.test(m.email.trim())) errors.email = FIELD_ERRORS.email;
  if (!m.projectType) errors.projectType = FIELD_ERRORS.projectType;
  if (m.message.trim().length < 20) errors.message = FIELD_ERRORS.message;
  return errors;
}

export function readConfig(env: ImportMetaEnv): ContactConfig | null {
  const provider = (env.VITE_CONTACT_PROVIDER ?? '').trim().toLowerCase();
  const endpoint = (env.VITE_CONTACT_ENDPOINT ?? '').trim();
  const key = (env.VITE_CONTACT_KEY ?? '').trim();
  const https = /^https:\/\/\S+$/;
  if (provider === 'formspree' && https.test(endpoint)) return { provider, action: endpoint, endpoint };
  if (provider === 'custom' && https.test(endpoint)) return { provider, action: endpoint, endpoint };
  if (provider === 'web3forms' && key) {
    const url = 'https://api.web3forms.com/submit';
    return { provider, action: url, endpoint: url, key };
  }
  return null;
}

export const CONTACT_CONFIG = readConfig(import.meta.env);

/** POSTs the message as JSON; resolves when the provider confirms, rejects otherwise (or after `timeoutMs`) */
export async function send(
  config: ContactConfig,
  m: ContactMessage,
  fetcher: typeof fetch = fetch,
  timeoutMs = 15000,
): Promise<void> {
  const body: Record<string, string> = {
    name: m.name.trim(),
    email: m.email.trim(),
    project_type: m.projectType,
    message: m.message.trim(),
  };
  if (config.provider === 'web3forms') {
    body.access_key = config.key ?? '';
    body.subject = `Portfolio: ${m.projectType} from ${body.name}`;
  }
  if (config.provider === 'formspree') body._subject = `Portfolio: ${m.projectType} from ${body.name}`;

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  try {
    const res = await fetcher(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: abort.signal,
    });
    if (!res.ok) throw new Error(`contact: the provider answered ${res.status}`);
    if (config.provider === 'web3forms') {
      const data = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (data.success !== true) throw new Error('contact: web3forms did not confirm');
    }
  } finally {
    clearTimeout(timer);
  }
}

/** the mailto: link that carries the message into the visitor's own email app */
export function mailtoHref(to: string, m: ContactMessage): string {
  const subject = `Portfolio: ${m.projectType} from ${m.name.trim()}`;
  const body = `${m.message.trim()}\n\n${m.name.trim()}\n${m.email.trim()}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
