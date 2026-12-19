import Link from "next/link";
import { AuthNav } from "./AuthNav";
import { site } from "@/config/site";

const links = [
  { href: "/courses", label: "Courses" },
  { href: "/#who-its-for", label: "Who it's for" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-stone-900">
          <span className="hindi flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-base text-white">
            हि
          </span>
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-stone-700 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-orange-700">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/demo" className="btn-primary hidden sm:inline-flex">
            Book a free demo
          </Link>
          <AuthNav />
        </div>
      </div>
      <nav aria-label="Main mobile" className="flex gap-5 overflow-x-auto px-4 pb-2 text-sm font-medium text-stone-700 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-orange-700">
            {l.label}
          </Link>
        ))}
        <Link href="/demo" className="whitespace-nowrap font-semibold text-orange-700">
          Free demo
        </Link>
      </nav>
    </header>
  );
}
