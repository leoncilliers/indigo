import Link from "next/link";
import type { ReactNode } from "react";

import type { Profile } from "@/lib/types";
import { SignOutButton } from "@/components/sign-out-button";

interface AppShellProps {
  user: Profile;
  children: ReactNode;
}

const navItems = [
  { href: "/tqs", label: "Technical Queries" },
  { href: "/projects", label: "Projects" },
];

export function AppShell({ user, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/tqs" className="font-semibold text-zinc-900">
              Indigo TQ
            </Link>
            <nav className="flex items-center gap-2 text-sm text-zinc-800">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="rounded px-2 py-1 hover:bg-zinc-100 hover:text-zinc-900">
                  {item.label}
                </Link>
              ))}
              {user.role === "platform_admin" ? (
                <Link href="/admin/contracts/ctr-001/access" className="rounded px-2 py-1 hover:bg-zinc-100 hover:text-zinc-900">
                  Admin
                </Link>
              ) : null}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-800">{user.fullName}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
