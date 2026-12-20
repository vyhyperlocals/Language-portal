import Link from "next/link";
import { AuthNav } from "./AuthNav";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icon";
import { site } from "@/config/site";

const links = [
  { href: "/experts", label: "Experts", short: "Experts" },
  { href: "/courses", label: "Courses", short: "Courses" },
  { href: "/#path", label: "Learning path", short: "Path" },
  { href: "/#faq", label: "FAQ", short: "FAQ" },
  { href: "/#contact", label: "Contact", short: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-30 border-b border-orange-200 bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold text-navy-900">
          <BrandMark />
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-stone-700 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-orange-700">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={site.phone.href}
            className="hidden items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-orange-700 xl:inline-flex"
          >
            <Icon name="phone" className="h-4 w-4 text-orange-700" />
            {site.phone.display}
          </a>
          <Link href="/demo" className="btn-primary hidden sm:inline-flex">
            Book a free demo
          </Link>
          <AuthNav />
        </div>
      </div>
      <nav
        aria-label="Main mobile"
        className="flex gap-4 overflow-x-auto px-4 pb-2.5 text-sm font-medium text-stone-700 lg:hidden"
      >
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-orange-700">
            {l.short}
          </Link>
        ))}
      </nav>
    </header>
  );
}
