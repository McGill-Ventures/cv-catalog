import Link from "next/link";
import { SignOut } from "@/components/sign-out";
import { requireAdmin } from "@/lib/auth";
import { byLastName, orderedTracks } from "@/lib/catalogue";
import { applyFilters, parseFilters } from "@/lib/filters";
import { TRACKS } from "@/lib/rules";
import { createAdminClient } from "@/lib/supabase/server";
import { DeleteButton } from "./delete-button";

type Row = {
  id: string;
  name: string;
  email: string;
  majors: string[] | null;
  grad_year: number | null;
  tracks: string[];
  updated_at: string;
};

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const filters = parseFilters(await searchParams);
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, name, email, majors, grad_year, tracks, updated_at");
  if (error) throw error;
  const all = data as Row[];
  const profiles = applyFilters(all, filters).sort(byLastName);
  const years = [...new Set(all.map((p) => p.grad_year).filter((y) => y !== null))].sort();
  const majors = [...new Set(all.flatMap((p) => p.majors ?? []))].sort((a, b) => a.localeCompare(b, "en"));

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <form method="post" action="/admin/export" target="_blank">
          <button className="underline">Export catalogue</button>
        </form>
        <SignOut />
      </div>

      <form className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          Interest
          <select name="track" defaultValue={filters.track ?? ""} className="border px-2 py-1">
            <option value="">All</option>
            {TRACKS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Major
          <select name="major" defaultValue={filters.major ?? ""} className="border px-2 py-1">
            <option value="">All</option>
            {majors.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Graduation year
          <select name="year" defaultValue={filters.year ?? ""} className="border px-2 py-1">
            <option value="">All</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Name
          <input name="q" defaultValue={filters.q ?? ""} className="border px-2 py-1" />
        </label>
        <button className="border bg-black px-3 py-1 text-white">Filter</button>
        <Link href="/admin" className="underline">
          Clear
        </Link>
      </form>

      <p>
        {profiles.length} of {all.length}
      </p>

      <table className="w-full text-left">
        <thead>
          <tr>
            <th className="py-2 pr-4">Name</th>
            <th className="py-2 pr-4">Email</th>
            <th className="py-2 pr-4">Major</th>
            <th className="py-2 pr-4">Year</th>
            <th className="py-2 pr-4">Interests</th>
            <th className="py-2 pr-4">Last updated</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {profiles.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="py-2 pr-4">{p.name}</td>
              <td className="py-2 pr-4">{p.email}</td>
              <td className="py-2 pr-4">{p.majors?.join(" & ")}</td>
              <td className="py-2 pr-4">{p.grad_year}</td>
              <td className="py-2 pr-4">{orderedTracks(p.tracks).join(", ")}</td>
              <td className="py-2 pr-4">
                {new Date(p.updated_at).toLocaleDateString("en-CA", { timeZone: "America/Toronto" })}
              </td>
              <td className="py-2">
                <div className="flex gap-4">
                  <a href={`/admin/cv/${p.id}`} target="_blank" rel="noopener noreferrer" className="underline">
                    Open CV
                  </a>
                  <DeleteButton id={p.id} name={p.name} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
