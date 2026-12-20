import Link from "next/link";
import { PortalNav, type NavItem } from "./PortalNav";
import { BrandMark } from "./BrandMark";
import { site } from "@/config/site";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function PortalShell({
  profile,
  area,
  nav,
  children,
}: {
  profile: Profile;
  area: string;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .is("read_at", null);
  const unread = count ?? 0;

  const switchLinks = [
    { href: "/learn", label: "Learner view", show: true },
    { href: "/tutor", label: "Tutor view", show: profile.role === "tutor" || profile.role === "admin" },
    { href: "/admin", label: "Admin view", show: profile.role === "admin" },
  ].filter((l) => l.show);

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" aria-label={`${site.name} home`} className="flex items-center gap-2 font-bold text-stone-900">
            <BrandMark className="h-8 w-8 text-base" />
            <span className="hidden sm:inline">{site.name}</span>
          </Link>
          <p className="text-sm font-semibold text-stone-500">{area}</p>
          <div className="flex items-center gap-3">
            <Link
              href="/learn/notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-stone-100"
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z" />
                <path d="M10 19a2 2 0 0 0 4 0" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-[11px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium text-stone-900">{profile.full_name ?? profile.email}</p>
              <p className="text-xs capitalize text-stone-500">{profile.role}</p>
            </div>
            <form action="/auth/signout" method="post">
              <button type="submit" className="btn-secondary px-3 py-2">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-6 md:sticky md:top-6 md:self-start print:hidden">
          <PortalNav items={nav} />
          {switchLinks.length > 1 && (
            <div className="hidden md:block">
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-stone-500">Switch portal</p>
              <ul className="mt-1">
                {switchLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block rounded-lg px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
