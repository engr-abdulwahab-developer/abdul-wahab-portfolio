import { useEffect, useRef, type RefObject } from 'react';
import type { Project } from '../content/types';
import { ToolChip } from './TechIcon';

/** the card picture: a render of the hero's 3D stack turned to this project's layers (scripts/poster.mjs) */
export function ProjectCover({ project, sizes, eager = false }: { project: Project; sizes: string; eager?: boolean }) {
  const b = project.cover.base;
  return (
    <picture>
      <source type="image/avif" srcSet={`${b}-720.avif 720w, ${b}-1440.avif 1440w`} sizes={sizes} />
      <img
        src={`${b}-720.webp`}
        srcSet={`${b}-720.webp 720w, ${b}-1440.webp 1440w`}
        sizes={sizes}
        width={1440}
        height={900}
        alt={project.cover.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}

/*
  The 3D hover the brief asks for: on a fine pointer the card turns toward the pointer, 6 degrees at most,
  its picture and its words on separate depth layers, a soft light following the pointer. Keyboard focus
  lifts the card without turning it; touch screens and reduced motion get the plain card.
*/
function useTilt(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || calm.matches) return;
    const MAX = 6;
    let frame = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const x = (last.clientX - r.left) / r.width;
      const y = (last.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${((x - 0.5) * 2 * MAX).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - y) * 2 * MAX).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      last = e;
      el.classList.add('is-tilting');
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => {
      last = null;
      el.classList.remove('is-tilting');
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref]);
}

interface Props {
  project: Project;
  sizes?: string;
  level?: 2 | 3;
}

/** a project as an open card: the picture, then the title (the link, stretched over the card), one line, tools */
export function ProjectCard({ project, sizes = '(min-width: 1024px) 628px, 100vw', level = 3 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useTilt(ref);
  const Title = level === 2 ? 'h2' : 'h3';
  return (
    <article ref={ref} className="project-card">
      <div className="project-card__media">
        <ProjectCover project={project} sizes={sizes} />
      </div>
      <div className="project-card__body">
        <Title className="project-card__title">
          <a className="project-card__link" href={`/projects/${project.slug}/`}>
            {project.title}
          </a>
        </Title>
        <p className="project-card__text">{project.summary}</p>
        <ul className="ic-chip-row project-card__tools" aria-label="Stack">
          {project.tools.slice(0, 5).map((id) => (
            <ToolChip id={id} key={id} />
          ))}
        </ul>
      </div>
    </article>
  );
}
