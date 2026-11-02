import { Header } from "@/components/header";
import { requireUser } from "@/lib/auth";
import { CV_BUCKET, cvPath } from "@/lib/rules";
import { createClient } from "@/lib/supabase/server";
import { Member } from "./member";

export default async function Home() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("profiles")
    .select("name, majors, grad_year, tracks, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  let profile = null;
  if (row) {
    const { data } = await supabase.storage.from(CV_BUCKET).createSignedUrl(cvPath(user.id), 3600);
    profile = {
      name: row.name,
      majors: row.majors,
      gradYear: row.grad_year,
      tracks: row.tracks,
      cvUrl: data?.signedUrl ?? null,
      updated: new Date(row.updated_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "America/Montreal",
      }),
    };
  }

  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Member userId={user.id} profile={profile} />
      </main>
    </>
  );
}
