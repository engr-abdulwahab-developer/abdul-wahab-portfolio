import { PROFILE } from '../content/profile';
import { CONTACT_CONFIG } from '../lib/contact';

const PROVIDERS: Record<string, string> = {
  formspree: 'Formspree',
  web3forms: 'Web3Forms',
  custom: 'a form service',
};

/* What the contact form does with what people type, written for the form as it is configured at build time. */
export function PrivacyPage() {
  const provider = CONTACT_CONFIG ? PROVIDERS[CONTACT_CONFIG.provider] : null;
  return (
    <main id="top">
      <section className="section privacy" aria-labelledby="privacy-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="privacy-h">Privacy for the contact form</h1>
          </div>
          <div className="measure stack-5 privacy__text">
            {provider ? (
              <p>
                The form sends your name, email, project type and message to my inbox through {provider}. Nothing else
                is sent, and nothing is sent until you press the button.
              </p>
            ) : (
              <p>
                The form sends nothing itself. It opens your own email app with your name, email, project type and
                message filled in, and you send it from there.
              </p>
            )}
            <p>
              This site sets no cookies, runs no analytics and loads its fonts and pictures from its own server. Links
              to LinkedIn and GitHub take you to those sites, under their own policies.
            </p>
            <p>
              To have a message deleted, email me at <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> and I will
              delete it.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
