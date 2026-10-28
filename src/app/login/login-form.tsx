"use client";

import { useState } from "react";
import { isMcgillEmail } from "@/lib/rules";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ error: initialError }: { error?: string }) {
  const [error, setError] = useState(initialError);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  // Runs in the browser so Supabase rate limits count per student, not per server IP.
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim().toLowerCase();
    if (!isMcgillEmail(email)) return setError("Use your McGill email.");
    setPending(true);
    const { error } = await createClient().auth.signInWithOtp({ email });
    setPending(false);
    if (error?.status === 429) return setError("Too many attempts. Try again in a few minutes.");
    if (error) return setError("Could not send the link. Try again.");
    setSent(true);
  }

  if (sent) return <p>Check your inbox.</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor="email">McGill email</label>
      <input id="email" name="email" type="email" required autoComplete="email" className="border px-3 py-2" />
      {error && <p role="alert">{error}</p>}
      <button disabled={pending} className="border bg-black px-3 py-2 text-white disabled:opacity-50">
        Send link
      </button>
    </form>
  );
}
