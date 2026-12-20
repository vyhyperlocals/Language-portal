import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleButton } from "@/components/GoogleButton";
import { Flash } from "@/components/Flash";
import { getProfile, roleHome, safeNext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(next ? safeNext(next) : roleHome(profile.role));

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5 text-xl font-bold text-stone-900">
          <span
            className="hindi flex h-10 w-10 items-center justify-center rounded-xl bg-orange-700 text-xl leading-none text-white"
            aria-hidden="true"
          >
            हि
          </span>
          {site.name}
        </Link>
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-stone-900">Welcome back</h1>
          <p className="mt-1 text-sm text-stone-600">
            Learners, tutors and administrators all sign in here. Your dashboard opens automatically.
          </p>
          <div className="mt-6">
            <Flash error={error} />
            {isSupabaseConfigured ? (
              <GoogleButton next={safeNext(next)} />
            ) : (
              <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                Sign-in is not configured yet. Add the Supabase environment variables (see README) and enable
                Google sign-in.
              </p>
            )}
          </div>
          <p className="mt-6 text-xs text-stone-500">
            New here? Signing in with Google creates your learner account. Tutor and admin access is granted by an
            administrator.
          </p>
          <p className="mt-3 text-xs text-stone-500">
            By continuing you agree to our{" "}
            <Link href="/terms" className="underline hover:text-stone-900">Terms of Service</Link> and{" "}
            <Link href="/privacy" className="underline hover:text-stone-900">Privacy Policy</Link>.
          </p>
        </div>
        <p className="mt-6 text-center text-sm text-stone-600">
          <Link href="/" className="underline hover:text-stone-900">
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
