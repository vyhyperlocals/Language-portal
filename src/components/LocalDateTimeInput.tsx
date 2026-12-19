"use client";

import { useState } from "react";

/** A datetime picker that submits an ISO (UTC) timestamp, read in the user's own time zone. */
export function LocalDateTimeInput({ name, required = true }: { name: string; required?: boolean }) {
  const [value, setValue] = useState("");
  const iso = value ? new Date(value).toISOString() : "";
  return (
    <>
      <input
        type="datetime-local"
        required={required}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="input"
      />
      <input type="hidden" name={name} value={iso} />
    </>
  );
}
