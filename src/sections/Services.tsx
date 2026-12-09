import type { CSSProperties } from 'react';
import { SERVICES_SECTION } from '../content/profile';
import { PLAN, SERVICES } from '../content/services';
import type { Service } from '../content/types';
import { IconTile } from '../components/TechIcon';
import { GlyphTile } from '../components/Glyph';

function ServiceRow({ service }: { service: Service }) {
  const glyph = service.icon.startsWith('ui:') ? service.icon.slice(3) : null;
  return (
    <li>
      <span className="services__icon">
        {glyph ? <GlyphTile name={glyph} size={32} /> : <IconTile id={service.icon} size={32} />}
      </span>
      <span className="rows__name">{service.title}</span>
      <p>{service.line}</p>
    </li>
  );
}

const TICK = (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="m4.5 8.2 2.3 2.3 4.7-5" />
  </svg>
);

/*
  Services (#services), the kit's services-list: the eight services of the brief as ruled rows, each with its
  real mark and one line, beside one picture, a project plan in the kit's checklist fragment on the lit ground.
  The plan stands still (no data-ui, so the kit's loop never starts): the back of the page is calm.
*/
export function Services() {
  const done = PLAN.steps.filter((s) => s.done).length;
  return (
    <section className="section" id="services" aria-labelledby="services-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="services-h">{SERVICES_SECTION.h2}</h2>
        </div>
        <div className="grid grid--top services">
          <ul className="rows services__rows span-5">
            {SERVICES.map((s) => (
              <ServiceRow service={s} key={s.id} />
            ))}
          </ul>
          <div className="panel panel--flow services__visual span-6 start-7">
            <div className="stage">
              <div className="at-center services__at">
                <div className="ui ui-panel ui-checks services__plan">
                  <div className="ui-checks__head">
                    <div className="ui-title">{PLAN.title}</div>
                    <span className="ui-spacer" />
                    <div className="ui-meta">
                      {done} of {PLAN.steps.length} done
                    </div>
                  </div>
                  <div className="ui-checks__bar" aria-hidden="true">
                    <i style={{ '--k': done / PLAN.steps.length } as CSSProperties} />
                  </div>
                  <ul className="ui-checks__list">
                    {PLAN.steps.map((s) => (
                      <li className={`ui-check${s.done ? ' is-done' : ''}`} key={s.label}>
                        <span className="ui-check__box">{TICK}</span>
                        <span className="ui-check__label">
                          {s.label}
                          {s.done && <span className="sr-only"> (done)</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
