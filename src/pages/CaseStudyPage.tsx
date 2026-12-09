import type { ReactNode } from 'react';
import { PROJECTS, projectBySlug } from '../content/projects';
import type { Project } from '../content/types';
import { ProjectCard, ProjectCover } from '../components/ProjectCard';
import { ToolChip } from '../components/TechIcon';
import { Diagram } from '../components/Diagram';
import { Gallery } from '../components/Lightbox';

const PLATFORMS: Record<string, string> = { web: 'Web', mobile: 'iOS and Android' };

const LINKS: { key: keyof NonNullable<Project['links']>; label: string }[] = [
  { key: 'live', label: 'Open the live site' },
  { key: 'github', label: 'View the code on GitHub' },
  { key: 'appStore', label: 'Get it on the App Store' },
  { key: 'googlePlay', label: 'Get it on Google Play' },
];

function Screen({
  id,
  title,
  children,
  className = '',
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`section case ${className}`.trim()} id={id} aria-labelledby={`${id}-h`}>
      <div className="wrap grid grid--top">
        <h2 id={`${id}-h`} className="span-5">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/*
  A case study: one screen a part, and a part with no data is left out (src/content/projects.ts holds the
  template). Parts: the head (facts, links, stack, picture), what it does and its features, the
  architecture with its diagram, the screens, the next project. What it does and my role share one screen.
*/
export function CaseStudyPage({ slug }: { slug: string }) {
  const p = projectBySlug(slug);
  if (!p) return null;
  const links = LINKS.filter((l) => p.links?.[l.key]);
  const arch = p.architecture;
  const archRows = arch
    ? ([
        ['Backend', arch.backend],
        ['APIs', arch.apis],
        ['Database', arch.database],
        ['Third-party services', arch.thirdParty],
        ['Real-time', arch.realtime],
      ].filter(([, v]) => v) as [string, string][])
    : [];
  const roleTitle = p.contributions?.length ? 'My role' : p.results?.length ? 'Results' : 'Deployment';
  const hasRole = Boolean(p.contributions?.length || p.deployment || p.results?.length || p.recognition?.length);
  const hasWhat = Boolean(p.purpose || p.features?.length);
  // what the app does and what I did on it share one screen when both are short: apart, each held a third of one (the
  // kit's sparse). One screen beside its h2 holds about 900 characters of this copy at 1440 (measured on the two case
  // studies: 765 fit, 1,030 ran past the screen), so a longer pair keeps a screen each
  const copyLength = [p.purpose, p.features, p.contributions, p.deployment, p.ai, p.results, p.recognition]
    .flat()
    .filter(Boolean)
    .join('').length;
  const pair = hasWhat && hasRole && copyLength <= 900;
  const what = hasWhat ? (
    <>
      {p.purpose && <p className="t-lead">{p.purpose}</p>}
      {p.features?.length ? (
        <div className="stack-4">
          <h3 className="t-card">Features I built</h3>
          <ul className="checks">
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  ) : null;
  const role = hasRole ? (
    <>
      {p.contributions?.length ? (
        <div className="stack-4">
          {pair && <h3 className="t-card">My role</h3>}
          <ul className="checks">
            {p.contributions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {p.deployment && (
        <div className="stack-2">
          <h3 className="t-card">Deployment</h3>
          <p>{p.deployment}</p>
        </div>
      )}
      {p.ai && (
        <div className="stack-2">
          <h3 className="t-card">AI</h3>
          <p>{p.ai}</p>
        </div>
      )}
      {p.results?.length ? (
        <div className="stack-4">
          {(pair || roleTitle !== 'Results') && <h3 className="t-card">Results</h3>}
          <ul className="rows case-results">
            {p.results.map((r) => (
              <li key={r}>
                <p>{r}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {p.recognition?.length ? (
        <div className="stack-2">
          <h3 className="t-card">Recognition</h3>
          {p.recognition.map((r) => (
            <p key={r}>{r}</p>
          ))}
        </div>
      ) : null}
    </>
  ) : null;
  const next = PROJECTS.length > 1 ? PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length] : null;

  return (
    <main id="top">
      <section className="section case case-head" aria-labelledby="case-h">
        <div className="wrap grid grid--top">
          <div className="span-6 stack-5">
            <p className="t-label">
              <a className="case-head__back" href="/projects/">
                Projects
              </a>
            </p>
            <h1 id="case-h">{p.title}</h1>
            <p className="t-lead">{p.summary}</p>
            <ul className="rows rows--spec case-facts">
              {p.company && (
                <li>
                  <span className="rows__name">Company</span>
                  <span className="rows__value">{p.company}</span>
                </li>
              )}
              <li>
                <span className="rows__name">Role</span>
                <span className="rows__value">{p.role}</span>
              </li>
              <li>
                <span className="rows__name">Period</span>
                <span className="rows__value">{p.period}</span>
              </li>
              <li>
                <span className="rows__name">Platforms</span>
                <span className="rows__value">{p.categories.map((c) => PLATFORMS[c]).join(', ')}</span>
              </li>
              <li>
                <span className="rows__name">Category</span>
                <span className="rows__value">{p.appType}</span>
              </li>
            </ul>
            {links.length > 0 && (
              <div className="btn-row">
                {links.map((l, i) => (
                  <a
                    key={l.key}
                    className={`btn ${i === 0 ? 'btn--primary' : 'btn--secondary'}`}
                    href={p.links![l.key]}
                    rel="noopener"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="span-6 start-7 stack-5">
            <div className="case-head__media">
              <ProjectCover project={p} sizes="(min-width: 1024px) 628px, 100vw" eager />
            </div>
            <ul className="ic-chip-row" aria-label="Stack">
              {p.tools.map((id) => (
                <ToolChip id={id} key={id} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      {what && (
        <Screen id="what" title={pair ? 'What it does and my role' : 'What it does'}>
          <div className="span-6 start-7 stack-6">
            {what}
            {pair && role}
          </div>
        </Screen>
      )}

      {arch && (archRows.length > 0 || arch.diagram) && (
        <Screen id="architecture" title="Architecture">
          <div className="span-5 case-arch">
            <ul className="rows rows--spec case-facts">
              {archRows.map(([k, v]) => (
                <li key={k}>
                  <span className="rows__name">{k}</span>
                  <span className="rows__value">{v}</span>
                </li>
              ))}
            </ul>
          </div>
          {arch.diagram && (
            <div className="panel split-visual span-6 start-7">
              <Diagram spec={arch.diagram} />
            </div>
          )}
        </Screen>
      )}

      {role && !pair && (
        <Screen id="role" title={roleTitle}>
          <div className="span-6 start-7 stack-6">{role}</div>
        </Screen>
      )}

      {p.gallery?.length ? (
        <section className="section case" id="screens" aria-labelledby="screens-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="screens-h">Screens</h2>
            </div>
            <Gallery images={p.gallery} title={p.title} />
          </div>
        </section>
      ) : null}

      {next && (
        <section className="section case" id="next" aria-labelledby="next-h">
          <div className="wrap grid grid--top">
            <h2 id="next-h" className="span-5">
              Next project
            </h2>
            <ul className="span-6 start-7">
              <li>
                <ProjectCard project={next} />
              </li>
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
