import Image from "next/image";
import Link from "next/link";
import type { User } from "@/lib/auth";
import { SignOut } from "./sign-out";

export function Header({ user, wide = false }: { user: User; wide?: boolean }) {
  return (
    <header className="border-b border-slate-200">
      <div className={`mx-auto flex h-16 items-center ${wide ? "max-w-6xl" : "max-w-3xl"} justify-between gap-4 px-4 sm:px-6`}>
        <Link href="/" aria-label="McGill Ventures CV Catalogue">
          <Image src="/logo.png" alt="McGill Ventures" width={160} height={19} priority />
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <span className="hidden text-slate-500 sm:inline">{user.email}</span>
          {user.isAdmin && (
            <Link href="/admin" className="hover:text-slate-900">
              Admin
            </Link>
          )}
          <SignOut />
        </nav>
      </div>
    </header>
  );
}
