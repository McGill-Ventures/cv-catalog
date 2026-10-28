import { SignOut } from "@/components/sign-out";
import { requireAdmin } from "@/lib/auth";

export default async function AdminPage() {
  await requireAdmin();
  return (
    <main className="mx-auto max-w-5xl p-6">
      <SignOut />
    </main>
  );
}
