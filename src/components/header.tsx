import Image from "next/image";
import Link from "next/link";
import type { User } from "@/lib/auth";
import { SignOut } from "./sign-out";

export function Header({ user }: { user: User }) {
  return (
    <header className="border-b border-purple-100">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" aria-label="McGill Ventures CV Catalogue">
          <Image src="/logo.png" alt="McGill Ventures" width={170} height={20} priority />
        </Link>
        <nav className="flex items-center gap-5 font-heading text-sm">
          <span className="hidden text-purple-900/60 sm:inline">{user.email}</span>
          {user.isAdmin && (
            <Link href="/admin" className="hover:text-purple-600">
              Admin
            </Link>
          )}
          <SignOut />
        </nav>
      </div>
    </header>
  );
}
