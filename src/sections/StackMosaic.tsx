import type { CSSProperties } from 'react';
import { STACK } from '../content/profile';
import { STACK_AREAS } from '../content/stack';
import type { StackArea } from '../content/types';
import { tool } from '../content/tools';
import { IconTile } from '../components/TechIcon';
import { GlyphTile } from '../components/Glyph';

/*
  The eight areas of the brief as one mosaic (icons.md: one outline, cells divided by hairlines): each cell
  its area, one line, and a tray of the page's lit ground (cards.md, the panel) drawn from what the area holds:
  - a wall of real marks where many tools are used (frontend, backend, DevOps)
  - one or two marks set large where the area is one or two tools (mobile, databases)
  - a short named list where the area is ideas or roles more than products (AI, architecture, management)
  No ratings, no percentages. Calm: nothing moves but the hover layer.
*/
type Tray = 'wall' | 'focal' | 'list';
const trayOf = (area: StackArea): Tray => (area.points?.length ? 'list' : area.tools.length > 2 ? 'wall' : 'focal');

function Marks({ area, size }: { area: StackArea; size: 40 | 56 }) {
  return (
    <ul className="stack-cell__marks" aria-label={`Tools: ${area.title}`}>
      {area.tools.map((id) => (
        <li key={id} title={tool(id).label}>
          <IconTile id={id} size={size} />
          <span className="sr-only">{tool(id).label}</span>
        </li>
      ))}
    </ul>
  );
}

function NamedList({ area }: { area: StackArea }) {
  return (
    <ul className="ui ui-panel stack-list">
      {area.tools.map((id) => (
        <li key={id}>
          <IconTile id={id} size={24} />
          {tool(id).label}
        </li>
      ))}
      {area.points?.map((p) => (
        <li key={p.label}>
          <GlyphTile name={p.glyph} size={24} />
          {p.label}
        </li>
      ))}
    </ul>
  );
}

export function StackMosaic() {
  return (
    // two screens on a phone (the kit's --hm), where the areas stack two to a row or one across
    <section className="section" id="stack" aria-labelledby="stack-h" style={{ '--hm': 2 } as CSSProperties}>
      <div className="wrap">
        <div className="section-head section-head--row">
          <h2 id="stack-h">{STACK.h2}</h2>
          <a className="link" href={STACK.link.href}>
            {STACK.link.label}
          </a>
        </div>
        <ul className="ic-grid ic-grid--mosaic ic-grid--cols-4 stack-grid fill">
          {STACK_AREAS.map((area) => {
            const tray = trayOf(area);
            return (
              <li className={`ic-cell stack-cell stack-cell--${tray}`} key={area.id}>
                <h3 className="ic-cell__name">{area.title}</h3>
                <p className="ic-cell__meta">{area.text}</p>
                <div className="panel stack-cell__tray">
                  {tray === 'list' ? <NamedList area={area} /> : <Marks area={area} size={tray === 'wall' ? 40 : 56} />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
