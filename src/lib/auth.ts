import "server-only";
import { redirect } from "next/navigation";
import { isAdminEmail } from "./rules.ts";
import { createClient } from "./supabase/server.ts";

export type User = { id: string; email: string; isAdmin: boolean };

export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || typeof claims.email !== "string") return null;
  return { id: claims.sub, email: claims.email, isAdmin: isAdminEmail(claims.email) };
}

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (!user.isAdmin) redirect("/");
  return user;
}
