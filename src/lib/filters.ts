import { MAJORS } from "./majors.ts";
import { TRACKS } from "./rules.ts";

export type Filters = { tracks: string[]; majors: string[]; years: number[]; q?: string };
export type Sort = "year" | "-year" | undefined;
type Filterable = { name: string; majors: string[] | null; grad_year: number | null; tracks: string[] };

type Params = Record<string, string | string[] | undefined>;
const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v === undefined ? [] : [v]).map((s) => s.trim());
const known = (values: string[], list: readonly string[]) => [...new Set(values.filter((v) => list.includes(v)))];

export function parseFilters(params: Params): Filters {
  return {
    tracks: known(all(params.track), TRACKS),
    majors: known(all(params.major), MAJORS),
    years: [...new Set(all(params.year).map(Number).filter((y) => Number.isInteger(y) && y > 0))],
    q: all(params.q)[0] || undefined,
  };
}

export function parseSort(params: Params): Sort {
  const sort = all(params.sort)[0];
  return sort === "year" || sort === "-year" ? sort : undefined;
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Values within one filter match with OR, and the filters combine with AND. */
export function applyFilters<T extends Filterable>(rows: T[], { tracks, majors, years, q }: Filters): T[] {
  const needle = q && fold(q);
  return rows.filter(
    (r) =>
      (!tracks.length || r.tracks.some((t) => tracks.includes(t))) &&
      (!majors.length || (r.majors ?? []).some((m) => majors.includes(m))) &&
      (!years.length || (r.grad_year !== null && years.includes(r.grad_year))) &&
      (!needle || fold(r.name).includes(needle)),
  );
}

/** Orders by graduation year when asked, keeping the given order for ties and putting unknown years last. */
export function sortByYear<T extends Pick<Filterable, "grad_year">>(rows: T[], sort: Sort): T[] {
  if (!sort) return rows;
  const dir = sort === "year" ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (a.grad_year === b.grad_year) return 0;
    if (a.grad_year === null) return 1;
    if (b.grad_year === null) return -1;
    return (a.grad_year - b.grad_year) * dir;
  });
}

export function hasFilters({ tracks, majors, years, q }: Filters): boolean {
  return Boolean(tracks.length || majors.length || years.length || q);
}
