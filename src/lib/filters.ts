import { MAJORS } from "./majors.ts";
import { TRACKS } from "./rules.ts";

export type Filters = { track?: string; major?: string; year?: number; q?: string };
type Filterable = { name: string; majors: string[] | null; grad_year: number | null; tracks: string[] };

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function parseFilters(params: Params): Filters {
  const track = one(params.track);
  const major = one(params.major);
  const year = Number(one(params.year));
  return {
    track: track && (TRACKS as readonly string[]).includes(track) ? track : undefined,
    major: major && (MAJORS as readonly string[]).includes(major) ? major : undefined,
    year: Number.isInteger(year) && year > 0 ? year : undefined,
    q: one(params.q),
  };
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function applyFilters<T extends Filterable>(rows: T[], { track, major, year, q }: Filters): T[] {
  const needle = q && fold(q);
  return rows.filter(
    (r) =>
      (!track || r.tracks.includes(track)) &&
      (!major || (r.majors ?? []).includes(major)) &&
      (!year || r.grad_year === year) &&
      (!needle || fold(r.name).includes(needle)),
  );
}
