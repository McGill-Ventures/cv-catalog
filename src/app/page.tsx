import Link from "next/link";
import { SignOut } from "@/components/sign-out";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

export default async function Home() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, bio, tracks")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <p>{user.email}</p>
        <div className="flex gap-4">
          {user.isAdmin && (
            <Link href="/admin" className="underline">
              Admin
            </Link>
          )}
          <SignOut />
        </div>
      </div>
      <ProfileForm userId={user.id} profile={profile} />
    </main>
  );
}
