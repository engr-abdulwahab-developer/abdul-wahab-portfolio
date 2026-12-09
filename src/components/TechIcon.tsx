import { memo } from 'react';
import { tool } from '../content/tools';
import { ICON_SPRITE, ICON_SYMBOLS } from '../content/icon-sprite';

interface Props {
  id: string;
  /** the icon's height in px (the kit's ic-16 ... ic-56 sizes) */
  size?: 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48;
  /** set when no visible name stands beside the icon */
  labelled?: boolean;
  className?: string;
}

/*
  A real product mark from public/assets/icons (fetched by the kit's icons.mjs), sized by the kit's icon.css.
  It is drawn from the page's icon sprite (IconSprite, built from the same files by scripts/icon-sprite.mjs):
  vector content of the page rather than one image document per mark. The kit's img.ic rules are mirrored for
  svg.ic in index.css. A file the sprite lacks (the sprite not rebuilt after an icon was added) still shows, as
  the image it was before.
*/
export function TechIcon({ id, size = 24, labelled = false, className = '' }: Props) {
  const t = tool(id);
  if (!t.icon) return null;
  const { file, w, h, cls = '' } = t.icon;
  const scale = size / 40;
  const classes = `ic ic-${size} ${cls} ${className}`.trim().replace(/\s+/g, ' ');
  const width = Math.round(w * scale);
  const height = Math.round(h * scale);
  const symbol = ICON_SYMBOLS[file];
  if (!symbol) {
    return (
      <img
        className={classes}
        src={`/assets/icons/${file}`}
        width={width}
        height={height}
        alt={labelled ? t.label : ''}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <svg
      className={classes}
      viewBox={symbol.viewBox}
      width={width}
      height={height}
      {...(labelled ? { role: 'img', 'aria-label': t.label } : { 'aria-hidden': true })}
    >
      <use href={`#${symbol.id}`} />
    </svg>
  );
}

/** the icon on the kit's light tile (ic-tile), so a dark or violet mark reads on the dark page */
export function IconTile({ id, size = 40 }: { id: string; size?: 24 | 32 | 40 | 48 | 56 }) {
  const inner = ({ 24: 16, 32: 20, 40: 24, 48: 28, 56: 32 } as const)[size];
  return (
    <span className={`ic-tile ic-tile--${size}`}>
      <TechIcon id={id} size={inner} />
    </span>
  );
}

/** an icon and its name in the kit's chip */
export function ToolChip({ id }: { id: string }) {
  const t = tool(id);
  return (
    <li className="ic-chip">
      <TechIcon id={id} size={20} />
      {t.label}
    </li>
  );
}

/*
  The symbols every TechIcon on the page draws from, written once at the end of the page. It is hidden by size,
  not by display: none, which would stop the marks' gradients from painting. React writes it once and never
  again (the memo never re-renders).
*/
export const IconSprite = memo(
  function IconSprite() {
    return <svg className="ic-sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICON_SPRITE }} />;
  },
  () => true,
);
