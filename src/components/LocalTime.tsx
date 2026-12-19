"use client";

import { useEffect, useState } from "react";

/** Shows a timestamp in the viewer's own time zone (learners are worldwide). */
export function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    setText(
      new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(new Date(iso)),
    );
  }, [iso]);
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text || iso.slice(0, 10)}
    </time>
  );
}
