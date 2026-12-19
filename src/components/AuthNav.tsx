"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Login / Dashboard button. Client-side so public pages can stay static. */
export function AuthNav() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    createClient()
      .auth.getUser()
      .then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  return signedIn ? (
    <Link href="/dashboard" className="btn-primary">
      My dashboard
    </Link>
  ) : (
    <Link href="/login" className="btn-secondary">
      Log in
    </Link>
  );
}
