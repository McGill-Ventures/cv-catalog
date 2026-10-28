import Link from "next/link";
import { SignOut } from "@/components/sign-out";
import { requireUser } from "@/lib/auth";

export default async function Home() {
  const user = await requireUser();
  return (
    <main className="mx-auto flex max-w-xl items-center justify-between gap-4 p-6">
      <p>{user.email}</p>
      <div className="flex gap-4">
        {user.isAdmin && (
          <Link href="/admin" className="underline">
            Admin
          </Link>
        )}
        <SignOut />
      </div>
    </main>
  );
}
