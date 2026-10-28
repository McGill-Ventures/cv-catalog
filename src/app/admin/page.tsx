import { SignOut } from "@/components/sign-out";
import { requireAdmin } from "@/lib/auth";
import { byLastName, orderedTracks } from "@/lib/catalogue";
import { createAdminClient } from "@/lib/supabase/server";
import { DeleteButton } from "./delete-button";

type Row = { id: string; name: string; email: string; tracks: string[]; updated_at: string };

export default async function AdminPage() {
  await requireAdmin();
  const { data, error } = await createAdminClient().from("profiles").select("id, name, email, tracks, updated_at");
  if (error) throw error;
  const profiles = (data as Row[]).sort(byLastName);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <form method="post" action="/admin/export" target="_blank">
          <button className="underline">Export catalogue</button>
        </form>
        <SignOut />
      </div>
      <table className="w-full text-left">
        <thead>
          <tr>
            <th className="py-2 pr-4">Name</th>
            <th className="py-2 pr-4">Email</th>
            <th className="py-2 pr-4">Tracks</th>
            <th className="py-2 pr-4">Last updated</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {profiles.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="py-2 pr-4">{p.name}</td>
              <td className="py-2 pr-4">{p.email}</td>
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
