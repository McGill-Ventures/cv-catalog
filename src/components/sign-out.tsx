import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export function SignOut() {
  return (
    <form action={signOut}>
      <button className="underline">Sign out</button>
    </form>
  );
}
