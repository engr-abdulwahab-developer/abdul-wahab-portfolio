import { CONTACT, PROFILE } from '../content/profile';
import { ContactForm } from '../components/ContactForm';
import { IconTile } from '../components/TechIcon';

const LINES = [
  { id: 'gmail', name: 'Email', href: `mailto:${PROFILE.email}`, label: PROFILE.email, external: false },
  { id: 'linkedin', name: 'LinkedIn', href: PROFILE.linkedin, label: PROFILE.linkedinLabel, external: true },
  { id: 'github', name: 'GitHub', href: PROFILE.github, label: PROFILE.githubLabel, external: true },
] as const;

/* Contact (#contact): the form beside the three direct lines, each a working link with the product's real mark. */
export function Contact() {
  return (
    <section className="section" id="contact" aria-labelledby="contact-h">
      <div className="wrap grid grid--top">
        <div className="span-5 split-col">
          <div className="section-head">
            <h2 id="contact-h">{CONTACT.h2}</h2>
            <p>{CONTACT.text}</p>
          </div>
          <ul className="rows contact-lines split-col__end">
            {LINES.map((l) => (
              <li key={l.id}>
                <span className="contact-lines__icon">
                  <IconTile id={l.id} size={40} />
                </span>
                <span className="contact-lines__text">
                  <span className="rows__name">{l.name}</span>
                  <a className="contact-lines__link" href={l.href} rel={l.external ? 'noopener' : undefined}>
                    {l.label}
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="span-6 start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
