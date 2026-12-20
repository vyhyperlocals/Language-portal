import Link from "next/link";
import { Icon } from "./Icon";
import { site } from "@/config/site";

/** Call and demo buttons pinned to the bottom of phone screens. */
export function MobileContactBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-orange-200 bg-white/95 p-2 backdrop-blur md:hidden print:hidden">
      <a href={site.phone.href} className="btn-gold">
        <Icon name="phone" className="h-4 w-4" />
        Call {site.phone.display}
      </a>
      <Link href="/demo" className="btn-primary">
        Free demo
      </Link>
    </div>
  );
}
