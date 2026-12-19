import Link from "next/link";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-stone-900">{site.name}</p>
          <p className="mt-2 max-w-xs text-sm text-stone-600">{site.tagline}. Learn to speak Hindi with confidence.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-stone-900">Learn</p>
          <ul className="mt-2 space-y-1.5 text-stone-600">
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
      <p className="border-t border-stone-100 px-4 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
