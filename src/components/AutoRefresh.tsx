"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-reads the page data every so often so new chat replies appear without a manual reload. */
export function AutoRefresh({ everySeconds = 20 }: { everySeconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      // Do not interrupt someone who is typing a message.
      const active = document.activeElement;
      if (active instanceof HTMLTextAreaElement && active.value.trim() !== "") return;
      router.refresh();
    }, everySeconds * 1000);
    return () => window.clearInterval(id);
  }, [router, everySeconds]);
  return null;
}
