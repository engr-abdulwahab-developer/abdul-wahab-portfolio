import { PROJECTS_SECTION } from '../content/profile';
import { PROJECTS } from '../content/projects';
import { ProjectCard } from '../components/ProjectCard';

/* Projects (#projects): the newest two, with the 3D hover, and the way to all of them; a list, as on /projects/. */
export function FeaturedProjects() {
  const featured = [...PROJECTS].sort((a, b) => b.start.localeCompare(a.start)).slice(0, 2);
  return (
    <section className="section" id="projects" aria-labelledby="projects-h">
      <div className="wrap">
        <div className="section-head section-head--split">
          <div>
            <h2 id="projects-h">{PROJECTS_SECTION.h2}</h2>
          </div>
          <a className="link" href={PROJECTS_SECTION.link.href}>
            {PROJECTS_SECTION.link.label}
          </a>
        </div>
        <ul className="grid project-grid">
          {featured.map((p) => (
            <li className="span-6" key={p.slug}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
