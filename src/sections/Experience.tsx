import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { EXPERIENCE } from '../content/profile';
import { ROLES } from '../content/experience';
import { careerScale } from '../lib/career';
import { ToolChip } from '../components/TechIcon';

const SCALE = careerScale(ROLES, __BUILD_MONTH__);

/*
  Experience (#experience): the five LinkedIn roles, newest first, as a career timeline drawn to scale in a small
  window on the lit ground (cards.md: a fragment on a panel). Each row is a tab (title and company) beside its
  bar on one axis of years; the open role's details stand beside the window in page type. Every details panel
  stays in the layout, stacked in one grid cell, so the section never changes height when another role opens;
  the closed ones are inert and hidden from assistive tech. Keyboard: the arrows move between roles and open
  them, Home and End jump to the first and last (roving tabindex).
*/
export function Experience() {
  const [open, setOpen] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (i: number) => {
    const n = (i + ROLES.length) % ROLES.length;
    setOpen(n);
    tabs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(i + 1),
      ArrowRight: () => go(i + 1),
      ArrowUp: () => go(i - 1),
      ArrowLeft: () => go(i - 1),
      Home: () => go(0),
      End: () => go(ROLES.length - 1),
    };
    const fn = keys[e.key];
    if (!fn) return;
    e.preventDefault();
    fn();
  };

  const firstYear = SCALE.years[0]?.year;
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-h">{EXPERIENCE.h2}</h2>
        </div>
        <div className="grid grid--top roles">
          <div className="panel roles__visual span-5">
            <div className="ui ui-panel career">
              <div className="ui-head career__head">
                <div className="ui-title">Career</div>
                <span className="ui-spacer" />
                <div className="ui-meta">{firstYear} to now</div>
              </div>
              <div className="career__axis" aria-hidden="true">
                {SCALE.years.map((y) => (
                  <span
                    key={y.year}
                    className={`career__year${y.year % 2 ? ' career__year--odd' : ''}`}
                    style={{ '--x': y.at / SCALE.months } as CSSProperties}
                  >
                    {y.year}
                  </span>
                ))}
              </div>
              <div className="career__list" role="tablist" aria-orientation="vertical" aria-label="Roles, newest first">
                <svg
                  className="career__chart"
                  viewBox={`0 0 ${SCALE.months} ${ROLES.length}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  {SCALE.years.map((y) => (
                    <line
                      key={y.year}
                      className="career__tick"
                      x1={y.at}
                      x2={y.at}
                      y1={0}
                      y2={ROLES.length}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {SCALE.bars.map((b, i) => (
                    <line
                      key={b.id}
                      className={`career__bar${open === i ? ' is-open' : ''}`}
                      x1={b.from}
                      x2={b.to}
                      y1={i + 0.5}
                      y2={i + 0.5}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
                {ROLES.map((role, i) => (
                  <button
                    key={role.id}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    className="career__row"
                    type="button"
                    role="tab"
                    id={`role-tab-${role.id}`}
                    aria-controls={`role-${role.id}`}
                    aria-selected={open === i}
                    tabIndex={open === i ? 0 : -1}
                    onClick={() => setOpen(i)}
                    onKeyDown={(e) => onKey(e, i)}
                  >
                    <span className="career__title">{role.title}</span>
                    <span className="career__company">{role.company}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="roles__panels span-6 start-7">
            {ROLES.map((role, i) => (
              <div
                key={role.id}
                className={`roles__panel${open === i ? ' is-open' : ''}`}
                role="tabpanel"
                id={`role-${role.id}`}
                aria-labelledby={`role-tab-${role.id}`}
                aria-hidden={open === i ? undefined : true}
                inert={open !== i}
                tabIndex={open === i ? 0 : -1}
              >
                <h3 className="roles__head">
                  {role.title} at {role.company}
                </h3>
                <p className="roles__meta">{role.meta}</p>
                <ul className="checks roles__duties">
                  {role.duties.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                {role.results && (
                  <ul className="roles__results">
                    {role.results.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
                {role.tools.length > 0 && (
                  <ul className="ic-chip-row roles__tools" aria-label={`Tools at ${role.company}`}>
                    {role.tools.map((id) => (
                      <ToolChip id={id} key={id} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
