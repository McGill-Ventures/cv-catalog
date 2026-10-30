import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function signIn() {
  "use server";
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=signin");
  redirect(data.url);
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-3 p-6">
      {error === "signin" && <p role="alert">Could not sign in. Try again.</p>}
      <form action={signIn}>
        <button className="w-full border bg-black px-3 py-2 text-white">Continue with Google</button>
      </form>
    </main>
  );
}
