import Link from "next/link";
import { Header } from "@/components/header";
import { ui } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { byLastName, orderedTracks } from "@/lib/catalogue";
import { ChevronDownIcon } from "@/components/icons";
import { type Filters, type Sort, applyFilters, parseFilters, parseSort, sortByYear } from "@/lib/filters";
import { createAdminClient } from "@/lib/supabase/server";
import { DeleteButton } from "./delete-button";
import { AdminFilters } from "./filters";

type Row = {
  id: string;
  name: string;
  email: string;
  majors: string[] | null;
  grad_year: number | null;
  tracks: string[];
  updated_at: string;
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return (words[0][0] + (words.length > 1 ? words.at(-1)![0] : "")).toUpperCase();
};

function query(filters: Filters, sort: Sort): string {
  const params = new URLSearchParams();
  for (const t of filters.tracks) params.append("track", t);
  for (const m of filters.majors) params.append("major", m);
  for (const y of filters.years) params.append("year", String(y));
  if (filters.q) params.set("q", filters.q);
  if (sort) params.set("sort", sort);
  return params.size ? `/admin?${params}` : "/admin";
}

const NEXT_SORT: Record<string, Sort> = { none: "year", year: "-year", "-year": undefined };

const date = (iso: string, style: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString("en-US", { ...style, timeZone: "America/Montreal" });

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const user = await requireAdmin();
  const params = await searchParams;
  const filters = parseFilters(params);
  const sort = parseSort(params);
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, name, email, majors, grad_year, tracks, updated_at");
  if (error) throw error;
  const all = data as Row[];
  const profiles = sortByYear(applyFilters(all, filters).sort(byLastName), sort);
  const years = [...new Set(all.map((p) => p.grad_year).filter((y) => y !== null))].sort();
  const majors = [...new Set(all.flatMap((p) => p.majors ?? []))].sort((a, b) => a.localeCompare(b, "en"));
  const filtered = profiles.length !== all.length;

  return (
    <>
      <Header user={user} wide />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <h1 className={ui.title}>Profiles</h1>
            <span className="text-[15px] text-slate-500 tabular-nums">
              {filtered ? `${profiles.length} of ${all.length}` : all.length}
            </span>
          </div>
          <form method="post" action="/admin/export" target="_blank">
            {filters.tracks.map((t) => (
              <input key={t} type="hidden" name="track" value={t} />
            ))}
            {filters.majors.map((m) => (
              <input key={m} type="hidden" name="major" value={m} />
            ))}
            {filters.years.map((y) => (
              <input key={y} type="hidden" name="year" value={y} />
            ))}
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            <button disabled={profiles.length === 0} className={ui.primary}>
              {filtered ? `Export ${profiles.length} ${profiles.length === 1 ? "profile" : "profiles"}` : "Export catalogue"}
            </button>
          </form>
        </div>

        <AdminFilters filters={filters} sort={sort} majors={majors} years={years} />

        {profiles.length === 0 ? (
          <div className="rounded-xl border border-slate-200 px-4 py-16 text-center text-slate-500">
            {all.length ? "No profiles match these filters." : "No profiles yet."}{" "}
            {filtered && (
              <Link href="/admin" className="font-semibold text-slate-900 hover:underline">
                Clear filters
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[64rem] table-fixed text-left text-[15px]">
              <thead className="border-b border-slate-200 bg-slate-50 text-[13px] font-medium text-slate-500">
                <tr>
                  <th className="w-[27%] px-4 py-3 font-medium">Name</th>
                  <th className="w-[19%] px-4 py-3 font-medium">Major</th>
                  <th
                    className="w-[7%] px-4 py-3 font-medium"
                    aria-sort={sort === "year" ? "ascending" : sort === "-year" ? "descending" : undefined}
                  >
                    <Link
                      href={query(filters, NEXT_SORT[sort ?? "none"])}
                      scroll={false}
                      className={`inline-flex items-center gap-1 hover:text-slate-900 ${sort ? "text-slate-900" : ""}`}
                    >
                      Year
                      <ChevronDownIcon
                        className={`size-3.5 ${sort === "year" ? "rotate-180" : ""} ${sort ? "" : "opacity-40"}`}
                      />
                    </Link>
                  </th>
                  <th className="w-[23%] px-4 py-3 font-medium">Interests</th>
                  <th className="w-[9%] px-4 py-3 font-medium">Updated</th>
                  <th className="w-[15%] px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-[13px] font-semibold text-purple-900"
                        >
                          {initials(p.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">{p.name}</div>
                          <a href={`mailto:${p.email}`} title={p.email} className="block truncate text-sm text-slate-500 hover:text-slate-900">
                            {p.email}
                          </a>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {p.majors?.length ? p.majors.join(" & ") : <span className="text-slate-400">None</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-700 tabular-nums">
                      {p.grad_year ?? <span className="text-slate-400">None</span>}
                    </td>
                    <td className="px-4 py-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {orderedTracks(p.tracks).map((t) => (
                          <li key={t} className={ui.tag}>
                            {t}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                      <time dateTime={p.updated_at} title={date(p.updated_at, { dateStyle: "long" })}>
                        {date(p.updated_at, { month: "short", day: "numeric" })}
                      </time>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-4">
                        <a
                          href={`/admin/cv/${p.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${p.name}'s CV`}
                          className={ui.secondarySmall}
                        >
                          Open CV
                        </a>
                        <DeleteButton id={p.id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
