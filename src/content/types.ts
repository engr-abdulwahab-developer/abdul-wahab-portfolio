/*
  The content model. Every fact on the site lives in src/content and carries its source:
    linkedin  Abdul's LinkedIn "Save to PDF" export (content-source/), word for word or lightly trimmed
    owner     something Abdul stated directly (the brief or his answers during planning)
  Nothing else may be added without a source. Missing material stays out of the page; see
  src/content/projects.ts for the project template he fills in.
*/
export type Source = 'linkedin' | 'owner';

/** a real product icon written by scripts/fetch-icons.mjs into public/assets/icons */
export interface IconFile {
  file: string;
  /** natural size at 40px, as icons.mjs printed it */
  w: number;
  h: number;
  /** icons.mjs shape and tone classes: ic-wide, ic-tall, ic-land, ic-ink */
  cls?: string;
}

export interface Tool {
  id: string;
  label: string;
  icon?: IconFile;
  source: Source;
}

export type ToolId = string;

export interface Role {
  id: string;
  company: string;
  title: string;
  kind: 'Full-time' | 'Internship';
  where: string;
  /** ISO month, e.g. 2022-09 */
  start: string;
  /** null while current */
  end: string | null;
  /** short label used in the timeline, e.g. "Sep 2022 to Sep 2026" */
  span: string;
  /** one sentence under the title */
  meta: string;
  duties: string[];
  results?: string[];
  tools: ToolId[];
  source: Source;
}

export interface StackArea {
  id: string;
  tab: string;
  title: string;
  text: string;
  tools: ToolId[];
  /** interface glyphs (lucide names) for areas with no product, such as architecture */
  points?: { glyph: string; label: string }[];
  source: Source;
}

export interface Service {
  id: string;
  title: string;
  line: string;
  /** a product icon id from the tool registry, or a lucide glyph name prefixed with ui: */
  icon: string;
  source: Source;
}

export type ProjectCategory = 'web' | 'mobile';

export interface ProjectImage {
  /** path under public/, e.g. /projects/acme/desktop-1.webp */
  src: string;
  alt: string;
  device: 'desktop' | 'tablet' | 'mobile';
  width: number;
  height: number;
}

export interface DiagramSpec {
  layout: string;
  alt: string;
  [key: string]: unknown;
}

export interface Project {
  slug: string;
  title: string;
  /** one or two sentences for cards and the case-study lead */
  summary: string;
  categories: ProjectCategory[];
  /** the filter's application type, e.g. "Enterprise platform" */
  appType: string;
  /** "role-work": described from a LinkedIn role; "project": a named project Abdul supplied */
  kind: 'role-work' | 'project';
  company?: string;
  role: string;
  period: string;
  /** sort key, ISO month of the start */
  start: string;
  purpose?: string;
  features?: string[];
  contributions?: string[];
  architecture?: {
    backend?: string;
    apis?: string;
    database?: string;
    thirdParty?: string;
    realtime?: string;
    diagram?: DiagramSpec;
  };
  deployment?: string;
  ai?: string;
  results?: string[];
  recognition?: string[];
  tools: ToolId[];
  links?: { live?: string; github?: string; appStore?: string; googlePlay?: string };
  gallery?: ProjectImage[];
  /** the card picture: a render of the hero's stack focused on this project's tools (scripts/poster.mjs) */
  cover: { base: string; alt: string };
  source: Source;
}
