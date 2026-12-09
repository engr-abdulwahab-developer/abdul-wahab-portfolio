import {
  Bot,
  Boxes,
  Globe,
  Layers,
  ListChecks,
  Mail,
  Network,
  ShieldCheck,
  Smartphone,
  Timer,
  Users,
  type LucideIcon,
} from 'lucide-react';

/* Interface glyphs for things that have no product mark (an architecture idea, a role). Product marks are
   always the real icons in public/assets/icons. */
const GLYPHS: Record<string, LucideIcon> = {
  bot: Bot,
  boxes: Boxes,
  globe: Globe,
  layers: Layers,
  'list-checks': ListChecks,
  mail: Mail,
  network: Network,
  'shield-check': ShieldCheck,
  smartphone: Smartphone,
  timer: Timer,
  users: Users,
};

export function Glyph({ name, size = 20 }: { name: string; size?: number }) {
  const Icon = GLYPHS[name];
  if (!Icon) throw new Error(`Glyph: unknown glyph "${name}"`);
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" focusable="false" />;
}

/** a glyph on the kit's glyph tile, the same size as a product tile */
export function GlyphTile({ name, size = 40 }: { name: string; size?: 24 | 32 | 40 | 48 }) {
  return (
    <span className={`ic-tile ic-tile--${size} ic-tile--glyph`}>
      <Glyph name={name} size={({ 24: 14, 32: 16, 40: 20, 48: 24 } as const)[size]} />
    </span>
  );
}
