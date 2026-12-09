import { describe, expect, it } from 'vitest';
import { careerScale } from '../src/lib/career';
import { ROLES } from '../src/content/experience';

describe('the career timeline', () => {
  const scale = careerScale(ROLES, '2026-12');
  const bar = (id: string) => {
    const found = scale.bars.find((b) => b.id === id);
    if (!found) throw new Error(`no bar for ${id}`);
    return found;
  };

  it('runs from January of the first role to the end of the month the site was built', () => {
    expect(scale.years[0]).toEqual({ year: 2020, at: 0 });
    expect(scale.years.at(-1)).toEqual({ year: 2026, at: 72 });
    expect(scale.months).toBe(84);
  });

  it('draws every role to scale, counting its end month whole', () => {
    expect(bar('zaaviyah')).toMatchObject({ from: 4, to: 8, current: false });
    expect(bar('binate').to - bar('binate').from).toBe(49);
    expect(bar('techrics')).toMatchObject({ from: 80, to: 84, current: true });
    expect(scale.bars.map((b) => b.id)).toEqual(ROLES.map((r) => r.id));
  });

  it('refuses a date that is not an ISO month', () => {
    expect(() => careerScale([{ ...ROLES[0], start: 'Sep 2026' }], '2026-12')).toThrow(/ISO month/);
  });
});
