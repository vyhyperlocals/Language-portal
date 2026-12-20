import Link from "next/link";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <span
              className="hindi flex h-8 w-8 items-center justify-center rounded-lg bg-orange-700 text-base leading-none text-white"
              aria-hidden="true"
            >
              हि
            </span>
            {site.name}
          </p>
          <p className="mt-3 max-w-xs text-sm text-stone-600">
            {site.tagline}. Hindi only, taught live in small groups.
          </p>
          <p className="hindi mt-3 text-sm text-stone-500">विशेषज्ञों से हिंदी सीखें</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-stone-900">Learn</p>
          <ul className="mt-2 space-y-1.5 text-stone-600">
            <li><Link href="/experts" className="hover:text-orange-700">Meet the experts</Link></li>
            <li><Link href="/courses" className="hover:text-orange-700">All courses</Link></li>
            <li><Link href="/demo" className="hover:text-orange-700">Book a free demo class</Link></li>
            <li><Link href="/login" className="hover:text-orange-700">Learner and tutor login</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-stone-900">Contact</p>
          <ul className="mt-2 space-y-1.5 text-stone-600">
            {site.supportEmail && (
              <li><a href={`mailto:${site.supportEmail}`} className="hover:text-orange-700">{site.supportEmail}</a></li>
            )}
            <li><Link href="/demo" className="hover:text-orange-700">Send us a message</Link></li>
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-stone-100 px-4 py-4 text-xs text-stone-500">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <Link href="/privacy" className="hover:text-orange-700">Privacy Policy</Link>
        <Link href="/terms" className="hover:text-orange-700">Terms of Service</Link>
      </div>
    </footer>
  );
}
