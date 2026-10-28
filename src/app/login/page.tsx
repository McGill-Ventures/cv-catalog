import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-sm p-6">
      <LoginForm error={error === "link" ? "Link expired. Send a new one." : undefined} />
    </main>
  );
}
