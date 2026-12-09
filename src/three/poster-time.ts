/** the comets' clock when the poster was drawn; the live scene starts here, so the crossfade matches */
export const POSTER_TIME = 4.2;

/** the poster variants: [name, layout, width, height, the widths written] */
export const POSTER_VARIANTS = [
  { name: 'wide', layout: 'row', width: 2880, height: 1200, widths: [960, 1600, 2400] },
  { name: 'mid', layout: 'row', width: 1600, height: 1000, widths: [800, 1600] },
  { name: 'tall', layout: 'column', width: 1000, height: 1250, widths: [500, 1000] },
] as const;

/** the margins the stack keeps inside its frame, across and down (the live scene uses the same) */
export const FIT_MARGIN: [number, number] = [0.94, 0.92];
