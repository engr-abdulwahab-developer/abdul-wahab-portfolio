import { useMemo, useSyncExternalStore } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { PROJECTS } from '../content/projects';
import { tool } from '../content/tools';
import type { ProjectCategory } from '../content/types';
import { ProjectCard } from '../components/ProjectCard';

type TypeFilter = 'all' | ProjectCategory;

const TYPES: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web apps' },
  { id: 'mobile', label: 'Mobile apps' },
];

const ALL_TOOLS = [...new Set(PROJECTS.flatMap((p) => p.tools))].sort((a, b) =>
  tool(a).label.localeCompare(tool(b).label),
);
const CATEGORIES = [...new Set(PROJECTS.map((p) => p.appType))].sort();
const BY_DATE = [...PROJECTS].sort((a, b) => b.start.localeCompare(a.start));

interface Filters {
  type: TypeFilter;
  tools: string[];
  category: string;
}
const NONE: Filters = { type: 'all', tools: [], category: '' };

function fromSearch(search: string): Filters {
  const q = new URLSearchParams(search);
  const type = q.get('type');
  return {
    type: type === 'web' || type === 'mobile' ? type : 'all',
    tools: (q.get('tools') ?? '').split(',').filter((t) => ALL_TOOLS.includes(t)),
    category: CATEGORIES.includes(q.get('category') ?? '') ? (q.get('category') as string) : '',
  };
}

function toSearch(f: Filters): string {
  const q = new URLSearchParams();
  if (f.type !== 'all') q.set('type', f.type);
  if (f.tools.length) q.set('tools', f.tools.join(','));
  if (f.category) q.set('category', f.category);
  const s = q.toString().replace(/%2C/g, ',');
  return s ? `?${s}` : '';
}

/*
  /projects/: every project, filtered by type (web, mobile), by the tools used (any of the chosen) and by the
  kind of application. The server renders the unfiltered list; after hydration the filters are read from
  the address (?type=web&tools=laravel,mysql&category=...) and kept in it, so a filtered view can be linked.
*/
/* the address is the filter state: read with useSyncExternalStore (the server and hydration see no filter) */
const CHANGE = 'projects:filters';
const subscribe = (notify: () => void) => {
  window.addEventListener('popstate', notify);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener(CHANGE, notify);
  };
};
const readSearch = () => window.location.search;
const serverSearch = () => '';

function setFilters(update: (f: Filters) => Filters) {
  const next = update(fromSearch(window.location.search));
  window.history.replaceState(null, '', `${window.location.pathname}${toSearch(next)}`);
  window.dispatchEvent(new Event(CHANGE));
}

export function ProjectsPage() {
  const search = useSyncExternalStore(subscribe, readSearch, serverSearch);
  const filters = useMemo(() => fromSearch(search), [search]);

  const shown = useMemo(
    () =>
      BY_DATE.filter(
        (p) =>
          (filters.type === 'all' || p.categories.includes(filters.type)) &&
          (!filters.tools.length || filters.tools.some((t) => p.tools.includes(t))) &&
          (!filters.category || p.appType === filters.category),
      ),
    [filters],
  );
  const filtered = filters.type !== 'all' || filters.tools.length > 0 || filters.category !== '';
  const toggleTool = (id: string) =>
    setFilters((f) => ({ ...f, tools: f.tools.includes(id) ? f.tools.filter((t) => t !== id) : [...f.tools, id] }));

  return (
    <main id="top">
      <section className="section projects-page" aria-labelledby="projects-h">
        <div className="wrap">
          <div className="section-head">
            <h1 id="projects-h">Web and mobile projects</h1>
            <p>Filter by type or tool. Each entry opens a case study with the stack, my role and the results.</p>
          </div>

          <div className="filters">
            <div className="filters__group" role="group" aria-labelledby="filter-type">
              <span className="filters__label" id="filter-type">
                Type
              </span>
              <div className="tabs">
                {TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="tab"
                    aria-pressed={filters.type === t.id}
                    onClick={() => setFilters((f) => ({ ...f, type: t.id }))}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="filters__group" role="group" aria-labelledby="filter-tools">
              <span className="filters__label" id="filter-tools">
                Tools
              </span>
              <div className="tabs">
                {ALL_TOOLS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="tab"
                    aria-pressed={filters.tools.includes(id)}
                    onClick={() => toggleTool(id)}
                  >
                    {tool(id).label}
                  </button>
                ))}
              </div>
            </div>
            <div className="filters__group filters__group--select">
              <label className="filters__label" htmlFor="filter-category">
                Category
              </label>
              <span className="field">
                <select
                  id="filter-category"
                  value={filters.category}
                  onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                >
                  <option value="">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </span>
            </div>
          </div>

          <div className="filters__foot">
            <p className="filters__count" role="status">
              {shown.length === 1 ? '1 project' : `${shown.length} projects`}
            </p>
            {filtered && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setFilters(() => NONE)}>
                Clear filters
              </button>
            )}
          </div>

          <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation} strict>
              <m.ul className="grid projects-grid" layout>
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((p) => (
                    <m.li
                      key={p.slug}
                      className="span-4"
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                      <ProjectCard
                        project={p}
                        level={2}
                        sizes="(min-width: 1024px) 411px, (min-width: 640px) 50vw, 100vw"
                      />
                    </m.li>
                  ))}
                </AnimatePresence>
              </m.ul>
            </LazyMotion>
          </MotionConfig>

          {shown.length === 0 && (
            <div className="projects-empty">
              <p>No project matches these filters.</p>
              <button type="button" className="btn btn--primary" onClick={() => setFilters(() => NONE)}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
