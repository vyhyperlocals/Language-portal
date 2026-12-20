import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icon";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-orange-200 bg-white print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2.5 font-display text-lg font-bold text-navy-900">
            <BrandMark className="h-8 w-8 text-base" />
            {site.name}
          </p>
          <p className="mt-3 max-w-xs text-sm text-stone-600">
            {site.tagline}. Personal Hindi tuition for embassies, diplomats, business leaders and serious learners.
          </p>
          <p className="hindi mt-3 text-sm text-stone-500">विशेषज्ञों से हिंदी सीखें</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-navy-900">Learn</p>
          <ul className="mt-2 space-y-1.5 text-stone-600">
            <li><Link href="/experts" className="hover:text-orange-700">Your tutor</Link></li>
            <li><Link href="/courses" className="hover:text-orange-700">All courses</Link></li>
            <li><Link href="/diplomats" className="hover:text-orange-700">Hindi for diplomats</Link></li>
            <li><Link href="/business" className="hover:text-orange-700">Hindi for business leaders</Link></li>
            <li><Link href="/demo" className="hover:text-orange-700">Book a free demo class</Link></li>
            <li><Link href="/login" className="hover:text-orange-700">Learner and tutor login</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-navy-900">Contact for details</p>
          <ul className="mt-2 space-y-2 text-stone-600">
            <li>
              <a href={site.phone.href} className="inline-flex items-center gap-2 font-semibold text-navy-900 hover:text-orange-700">
                <Icon name="phone" className="h-4 w-4 text-orange-700" />
                {site.phone.display}
              </a>
            </li>
            <li>
              <a href={site.address.mapUrl} className="inline-flex gap-2 hover:text-orange-700" target="_blank" rel="noopener noreferrer">
                <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
                <span>{site.address.line}</span>
              </a>
            </li>
            {site.supportEmail && (
              <li><a href={`mailto:${site.supportEmail}`} className="hover:text-orange-700">{site.supportEmail}</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-stone-100 px-4 py-4 pb-20 text-xs text-stone-500 md:pb-4">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <Link href="/privacy" className="hover:text-orange-700">Privacy Policy</Link>
        <Link href="/terms" className="hover:text-orange-700">Terms of Service</Link>
      </div>
    </footer>
  );
}
