import { TRACKS } from "./rules.ts";

export type Filters = { track?: string; year?: number; q?: string };
type Filterable = { name: string; major: string | null; grad_year: number | null; tracks: string[] };

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function parseFilters(params: Params): Filters {
  const track = one(params.track);
  const year = Number(one(params.year));
  return {
    track: track && (TRACKS as readonly string[]).includes(track) ? track : undefined,
    year: Number.isInteger(year) && year > 0 ? year : undefined,
    q: one(params.q),
  };
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function applyFilters<T extends Filterable>(rows: T[], { track, year, q }: Filters): T[] {
  const needle = q && fold(q);
  return rows.filter(
    (r) =>
      (!track || r.tracks.includes(track)) &&
      (!year || r.grad_year === year) &&
      (!needle || fold(r.name).includes(needle) || fold(r.major ?? "").includes(needle)),
  );
}
