import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ui } from "@/components/ui";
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
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="flex w-full max-w-sm flex-col items-center gap-10">
        <Image src="/logo.png" alt="McGill Ventures" width={220} height={26} priority />
        <form action={signIn} className="flex w-full flex-col gap-3">
          {error === "signin" && (
            <p role="alert" className={`${ui.error} text-center`}>
              Could not sign in. Try again.
            </p>
          )}
          <button className={`${ui.primary} w-full`}>Continue with Google</button>
        </form>
      </div>
    </main>
  );
}
