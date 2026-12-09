import { useRef, useState, type FormEvent } from 'react';
import { PROFILE } from '../content/profile';
import { MAIN_ACTION } from '../content/site';
import {
  CONTACT_CONFIG,
  FIELD_ERRORS,
  PROJECT_TYPES,
  mailtoHref,
  send,
  validate,
  type ContactMessage,
  type FieldErrors,
  type FieldName,
} from '../lib/contact';

const SENT = 'Your message is in my inbox.';
const SENDING = 'Sending your message.';
const FAILED = `The message did not send. Your text is still here: try again, or email me at ${PROFILE.email}.`;
const MAILTO = `Your email app opens with the message filled in. Send it from there, or write to ${PROFILE.email}.`;

/*
  The kit's booking form (system.md, Forms): labels you can see, errors in words under each field shown only
  after a failed submit (aria-invalid, aria-describedby, focus on the first field to fix), one status line.
  With a provider configured it POSTs (and works without script); "Your message is in my inbox." shows only
  after the provider confirms. Without one it hands the message to the visitor's email app and says so.
  The button is the main action, word for word.
*/
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const config = CONTACT_CONFIG;

  const read = (f: HTMLFormElement): ContactMessage => {
    const data = new FormData(f);
    const get = (k: string) => String(data.get(k) ?? '');
    return { name: get('name'), email: get('email'), projectType: get('project_type'), message: get('message') };
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (busy) return;
    // the field people never see: a filled one is a bot, dropped without a word
    if (String(new FormData(f).get('company') ?? '').length > 0) return;
    const message = read(f);
    const found = validate(message);
    setErrors(found);
    const first = (Object.keys(FIELD_ERRORS) as FieldName[]).find((k) => found[k]);
    if (first) {
      setStatus('');
      f.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    if (!config) {
      setStatus(MAILTO);
      window.location.href = mailtoHref(PROFILE.email, message);
      return;
    }
    setBusy(true);
    setStatus(SENDING);
    try {
      await send(config, message);
      f.reset();
      setStatus(SENT);
    } catch (error) {
      console.error(error);
      setStatus(FAILED);
    } finally {
      setBusy(false);
    }
  };

  const field = (name: FieldName) => ({
    'data-field': name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': `f-${name}-err`,
  });
  const error = (name: FieldName) => (
    <p className="field__error" id={`f-${name}-err`} hidden={!errors[name]}>
      {errors[name] ?? FIELD_ERRORS[name]}
    </p>
  );

  return (
    <form
      ref={form}
      className="form contact-form"
      action={config ? config.action : `mailto:${PROFILE.email}`}
      method="post"
      encType={config ? undefined : 'text/plain'}
      data-endpoint={config ? config.endpoint : undefined}
      data-sent={config ? SENT : undefined}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="contact-h"
    >
      {config?.provider === 'web3forms' && <input type="hidden" name="access_key" value={config.key} />}
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input id="f-name" name="name" type="text" autoComplete="name" required {...field('name')} />
        {error('name')}
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input
          id="f-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          {...field('email')}
        />
        {error('email')}
      </div>
      <div className="field field--full">
        <label htmlFor="f-projectType">Project type</label>
        <select id="f-projectType" name="project_type" required defaultValue="" {...field('projectType')}>
          <option value="" disabled>
            Choose one
          </option>
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {error('projectType')}
      </div>
      <div className="field field--full">
        <label htmlFor="f-message">Message</label>
        <textarea id="f-message" name="message" rows={9} required {...field('message')} />
        {error('message')}
      </div>
      <div className="contact-form__trap" aria-hidden="true">
        <label htmlFor="f-company">Company</label>
        <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="btn-row">
        <button className="btn btn--primary" type="submit" disabled={busy}>
          {MAIN_ACTION.label}
        </button>
      </div>
      <p className="form__status" role="status" data-form-status="">
        {status}
      </p>
    </form>
  );
}
