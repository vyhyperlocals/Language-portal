import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icon";
import { BackToTop } from "./BackToTop";
import { Reveal } from "./motion/Reveal";
import { Skyline } from "./HeroArt";
import { DevanagariField } from "./canvas/DevanagariField";
import { site } from "@/config/site";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "All courses" },
      { href: "/diplomats", label: "Hindi for diplomats" },
      { href: "/business", label: "Hindi for business leaders" },
      { href: "/#path", label: "Learning path" },
      { href: "/experts", label: "Your tutor" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/demo", label: "Book a free demo class" },
      { href: "/#faq", label: "Questions and answers" },
      { href: "/login", label: "Learner and tutor login" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-navy-950 text-navy-100 print:hidden">
      <DevanagariField variant="dark" mode="dust" />
      {/* Call to action band */}
      <div className="relative border-b border-white/10 bg-gradient-to-r from-navy-800 via-navy-900 to-navy-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10">
          <Reveal>
            <p className="font-display text-2xl font-bold text-white sm:text-3xl">Ready to learn Hindi from an expert?</p>
            <p className="mt-1 text-navy-200">Book a free demo class, or call and tell us your goal.</p>
          </Reveal>
          <Reveal delay={120} className="flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center justify-center rounded-lg bg-orange-300 px-6 py-3 font-semibold text-navy-950 transition hover:-translate-y-0.5 hover:bg-orange-200 hover:shadow-lg"
            >
              Book a free demo class
            </Link>
            <a
              href={site.phone.href}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-300/60 px-6 py-3 font-semibold text-orange-100 transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              <Icon name="phone" className="h-4 w-4" />
              {site.phone.display}
            </a>
          </Reveal>
        </div>
      </div>

      {/* Decoration */}
      <Skyline className="pointer-events-none absolute -bottom-2 right-0 hidden h-44 w-[52rem] max-w-none text-orange-300/[0.07] md:block" />
      <span
        className="hindi pointer-events-none absolute -top-10 right-[6%] hidden select-none text-[16rem] font-bold leading-none text-white/[0.03] lg:block"
        aria-hidden="true"
      >
        हिंदी
      </span>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <Reveal>
          <p className="flex items-center gap-2.5 font-display text-xl font-bold text-white">
            <BrandMark className="h-10 w-10 text-xl" />
            {site.name}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Personal Hindi tuition for embassies, diplomats, business leaders and serious learners. Hindi only, taught live.
          </p>
          <p className="mt-4 inline-block rounded-lg border border-orange-300/30 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-orange-200">
            Ph.D. &amp; Former Assistant Professor
          </p>
          <p className="hindi mt-4 text-sm text-navy-300" lang="hi">विशेषज्ञों से हिंदी सीखें</p>
        </Reveal>

        {columns.map((c, i) => (
          <Reveal key={c.title} delay={(i + 1) * 90}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">{c.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block transition hover:translate-x-1 hover:text-orange-300"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}

        <Reveal delay={270}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">Contact for details</p>
          <ul className="mt-4 space-y-4 text-sm">
            <li>
              <a href={site.phone.href} className="flex items-center gap-3 transition hover:text-orange-300">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-300/50 text-orange-300">
                  <Icon name="phone" className="h-4 w-4" />
                </span>
                <span className="font-display text-lg font-bold text-white">{site.phone.display}</span>
              </a>
            </li>
            <li>
              <a
                href={site.address.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition hover:text-orange-300"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-300/50 text-orange-300">
                  <Icon name="pin" className="h-4 w-4" />
                </span>
                <span>
                  {site.address.street}
                  <br />
                  {site.address.city} – {site.address.postalCode}
                  <span className="mt-1 block text-xs text-orange-300">Open in Google Maps ↗</span>
                </span>
              </a>
            </li>
            {site.supportEmail && (
              <li>
                <a href={`mailto:${site.supportEmail}`} className="break-all transition hover:text-orange-300">
                  {site.supportEmail}
                </a>
              </li>
            )}
          </ul>
        </Reveal>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-5 pb-24 text-xs text-navy-300 md:pb-5">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="transition hover:text-orange-300">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-orange-300">Terms of Service</Link>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
