"use client";

import { useEffect, useState } from "react";

export function TimezoneInput({ defaultValue }: { defaultValue?: string | null }) {
  const [zones, setZones] = useState<string[]>([]);
  const [value, setValue] = useState(defaultValue ?? "");
  useEffect(() => {
    try {
      setZones(Intl.supportedValuesOf("timeZone"));
      if (!defaultValue) setValue(Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch {
      /* older browsers: plain text input */
    }
  }, [defaultValue]);
  return (
    <>
      <input
        name="timezone"
        list="tz-list"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="input"
        placeholder="Asia/Kolkata"
      />
      <datalist id="tz-list">
        {zones.map((z) => (
          <option key={z} value={z} />
        ))}
      </datalist>
    </>
  );
}
