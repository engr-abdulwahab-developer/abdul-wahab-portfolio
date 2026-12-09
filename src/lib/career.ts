import type { Role } from '../content/types';

/*
  The career timeline to scale: months from January of the first role's year to the end of the month the
  site was built (a current role runs to that "now"). An end month counts whole, as LinkedIn writes it:
  "May to Aug 2020" is four months.
*/
export interface CareerScale {
  /** months on the axis */
  months: number;
  /** a tick and label at each January */
  years: { year: number; at: number }[];
  /** each role's bar, in the order of the roles given */
  bars: { id: string; from: number; to: number; current: boolean }[];
}

const monthIndex = (iso: string): number => {
  const m = /^(\d{4})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`career: "${iso}" is not an ISO month (YYYY-MM)`);
  return Number(m[1]) * 12 + Number(m[2]) - 1;
};

export function careerScale(roles: readonly Role[], now: string): CareerScale {
  if (!roles.length) return { months: 0, years: [], bars: [] };
  const first = Math.min(...roles.map((r) => monthIndex(r.start)));
  const origin = Math.floor(first / 12) * 12;
  const end = Math.max(monthIndex(now) + 1, ...roles.map((r) => (r.end ? monthIndex(r.end) + 1 : 0)));
  const years: CareerScale['years'] = [];
  for (let at = 0; origin + at < end; at += 12) years.push({ year: (origin + at) / 12, at });
  const bars = roles.map((r) => ({
    id: r.id,
    from: monthIndex(r.start) - origin,
    to: (r.end ? monthIndex(r.end) + 1 : end) - origin,
    current: r.end === null,
  }));
  return { months: end - origin, years, bars };
}
