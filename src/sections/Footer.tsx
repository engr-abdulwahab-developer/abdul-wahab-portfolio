import { useSyncExternalStore } from 'react';
import { CLOSE, FOOTER, PROFILE } from '../content/profile';
import { MAIN_ACTION } from '../content/site';
import { MArrow } from '../components/Arrow';
import { SocialIcon } from '../components/SocialIcon';
import { homeHref } from '../lib/links';

const noop = () => () => {};
const thisYear = () => new Date().getFullYear();
const buildYear = () => __BUILD_YEAR__;

/*
  footer.closing (system.css): the dealt close-type (the h2, a line, the big button across the wrap) and
  the dealt footer-columns, in one last screen. The year is the build's on the server and the visitor's
  after hydration.
*/
export function Footer({ onHome }: { onHome: boolean }) {
  const year = useSyncExternalStore(noop, thisYear, buildYear);
  const h = (hash: string) => homeHref(hash, onHome);

  const columns = [
    {
      title: 'Site',
      links: [
        { label: 'Home', href: onHome ? '#top' : '/' },
        { label: 'About', href: h('#about') },
        { label: 'Experience', href: h('#experience') },
        { label: 'Services', href: h('#services') },
      ],
    },
    {
      title: 'Expertise',
      links: [
        { label: 'Web apps', href: h('#expertise') },
        { label: 'Mobile apps', href: h('#mobile') },
        { label: 'DevOps', href: h('#devops') },
        { label: 'Agentic AI', href: h('#agentic-ai') },
      ],
    },
    {
      title: 'Work',
      links: [
        { label: 'All projects', href: '/projects/' },
        { label: 'Web apps', href: '/projects/?type=web' },
        { label: 'Mobile apps', href: '/projects/?type=mobile' },
      ],
    },
    {
      title: 'Contact',
      links: [
        { label: 'Email', href: `mailto:${PROFILE.email}` },
        { label: 'LinkedIn', href: PROFILE.linkedin },
        { label: 'GitHub', href: PROFILE.github },
      ],
    },
  ];

  return (
    <footer className="footer closing" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">{CLOSE.h2}</h2>
            <p>{CLOSE.text}</p>
          </div>
          <a className="btn btn--primary btn--xl btn--wide" href={h(MAIN_ACTION.href)}>
            {MAIN_ACTION.label}
            <MArrow />
          </a>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href={onHome ? '#top' : '/'}>
                <span className="mark mark--initial" data-initial={PROFILE.initial} aria-hidden="true" />
                {PROFILE.name}
              </a>
              <p className="footer__lede">{FOOTER.lede}</p>
            </div>
            {columns.map((col) => (
              <div className="span-2 footer__col" key={col.title}>
                <h3>{col.title}</h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label + l.href}>
                      <a href={l.href} rel={l.href.startsWith('http') ? 'noopener' : undefined}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer__legal">
            {/* one line of text and the socials: a middle item set between them by space-between lands off the
                footer's columns at some widths (21px off at 1024) */}
            <span>
              © {year} {PROFILE.name} &nbsp; <a href="/privacy/">Privacy</a> &nbsp; {FOOTER.trademarks}
            </span>
            <div className="socials">
              <a href={PROFILE.linkedin} rel="noopener" aria-label="LinkedIn profile">
                <SocialIcon name="linkedin" />
              </a>
              <a href={PROFILE.github} rel="noopener" aria-label="GitHub profile">
                <SocialIcon name="github" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
