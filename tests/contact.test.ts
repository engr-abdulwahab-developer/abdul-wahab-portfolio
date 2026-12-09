import { describe, expect, it, vi } from 'vitest';
import { FIELD_ERRORS, mailtoHref, readConfig, send, validate, type ContactMessage } from '../src/lib/contact';

const message: ContactMessage = {
  name: 'Sara Ahmed',
  email: 'sara@company.pk',
  projectType: 'Web app',
  message: 'We need a Laravel API and a React admin for our HR team.',
};
const env = (vars: Record<string, string>) => vars as unknown as ImportMetaEnv;
const answer = (status: number, json: unknown = {}) =>
  vi.fn(async () => new Response(JSON.stringify(json), { status, headers: { 'Content-Type': 'application/json' } }));

describe('validate', () => {
  it('accepts a complete message', () => {
    expect(validate(message)).toEqual({});
  });

  it('names every field to fix', () => {
    expect(validate({ name: ' ', email: 'sara@', projectType: '', message: 'Hi' })).toEqual(FIELD_ERRORS);
  });
});

describe('readConfig', () => {
  it('sends nothing without a provider', () => {
    expect(readConfig(env({}))).toBeNull();
    expect(readConfig(env({ VITE_CONTACT_PROVIDER: 'formspree' }))).toBeNull();
  });

  it('refuses an endpoint that is not https', () => {
    expect(
      readConfig(env({ VITE_CONTACT_PROVIDER: 'custom', VITE_CONTACT_ENDPOINT: 'http://example.org/x' })),
    ).toBeNull();
  });

  it('reads formspree, web3forms and a custom endpoint', () => {
    expect(
      readConfig(env({ VITE_CONTACT_PROVIDER: 'Formspree', VITE_CONTACT_ENDPOINT: 'https://formspree.io/f/abc' })),
    ).toEqual({
      provider: 'formspree',
      action: 'https://formspree.io/f/abc',
      endpoint: 'https://formspree.io/f/abc',
    });
    expect(readConfig(env({ VITE_CONTACT_PROVIDER: 'web3forms', VITE_CONTACT_KEY: 'k-1' }))?.endpoint).toBe(
      'https://api.web3forms.com/submit',
    );
    expect(
      readConfig(env({ VITE_CONTACT_PROVIDER: 'custom', VITE_CONTACT_ENDPOINT: 'https://api.site.dev/contact' }))
        ?.provider,
    ).toBe('custom');
  });
});

describe('send', () => {
  const formspree = {
    provider: 'formspree' as const,
    action: 'https://formspree.io/f/abc',
    endpoint: 'https://formspree.io/f/abc',
  };
  const web3forms = {
    provider: 'web3forms' as const,
    action: 'x',
    endpoint: 'https://api.web3forms.com/submit',
    key: 'k-1',
  };

  it('posts the message as JSON and resolves on a 2xx', async () => {
    const fetcher = answer(200);
    await send(formspree, message, fetcher);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://formspree.io/f/abc');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toMatchObject({
      name: 'Sara Ahmed',
      email: 'sara@company.pk',
      project_type: 'Web app',
    });
  });

  it('rejects when the provider answers an error', async () => {
    await expect(send(formspree, message, answer(500))).rejects.toThrow(/500/);
  });

  it('waits for web3forms to confirm, with its key', async () => {
    const fetcher = answer(200, { success: true });
    await send(web3forms, message, fetcher);
    const [, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).access_key).toBe('k-1');
    await expect(send(web3forms, message, answer(200, { success: false }))).rejects.toThrow(/confirm/);
  });

  it('gives up after the timeout', async () => {
    const hang = vi.fn(
      (_: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) =>
          init.signal?.addEventListener('abort', () => reject(new Error('aborted'))),
        ),
    );
    await expect(send(formspree, message, hang as unknown as typeof fetch, 20)).rejects.toThrow(/aborted/);
  });
});

describe('mailtoHref', () => {
  it('fills in the subject and the body, encoded', () => {
    const href = mailtoHref('me@site.dev', message);
    expect(href.startsWith('mailto:me@site.dev?subject=')).toBe(true);
    expect(decodeURIComponent(href.split('subject=')[1].split('&')[0])).toBe('Portfolio: Web app from Sara Ahmed');
    expect(decodeURIComponent(href.split('body=')[1])).toContain('sara@company.pk');
  });
});
