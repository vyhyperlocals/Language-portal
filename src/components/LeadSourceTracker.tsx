"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Remembers, in this browser only, where a visitor first arrived and which page they were on last, so the demo
 * form can tell us which page produced the enquiry. Nothing is sent anywhere until the visitor submits the form.
 */
export function LeadSourceTracker() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (!window.localStorage.getItem("hu_first")) {
        const q = new URLSearchParams(window.location.search);
        let ref = "";
        try {
          const host = new URL(document.referrer).hostname;
          if (host && host !== window.location.hostname) ref = host.replace(/^www\./, "");
        } catch {
          /* no referrer */
        }
        window.localStorage.setItem(
          "hu_first",
          JSON.stringify({
            landing: pathname,
            referrer: ref,
            utm_source: q.get("utm_source") ?? "",
            utm_medium: q.get("utm_medium") ?? "",
            utm_campaign: q.get("utm_campaign") ?? "",
          }),
        );
      }
      // The demo form itself does not count as "the page that sent the lead".
      if (pathname !== "/demo") window.sessionStorage.setItem("hu_last", pathname);
    } catch {
      /* storage blocked: the form still works, just without the page */
    }
  }, [pathname]);

  return null;
}
