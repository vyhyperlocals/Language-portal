import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { emailRoute } from "@/lib/email";
import { sendTestEmail } from "../actions";

export const dynamic = "force-dynamic";

const routeText = {
  google: "Google (a Gmail account, free). Emails come from that Gmail address.",
  cloudflare: "Cloudflare Email Service. Until the account is on the Workers Paid plan it can only reach verified addresses.",
  none: "Not set up. Learners get in-app notifications only.",
} as const;

export default async function EmailCheck({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const admin = await requireRole(["admin"]);
  const { ok, error } = await searchParams;
  const route = emailRoute();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Email check</h1>
        <p className="mt-1 text-sm text-stone-600">Learners get an email when a tutor replies or sends speaking feedback. This page shows how those emails are sent and lets you try it.</p>
      </div>
      <Flash error={error} ok={ok} />
      <section className="card">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Sending with</p>
        <p className="mt-1 text-lg font-semibold text-stone-900">{route === "google" ? "Google" : route === "cloudflare" ? "Cloudflare" : "Nothing yet"}</p>
        <p className="mt-1 text-sm text-stone-700">{routeText[route]}</p>
        <form action={sendTestEmail} className="mt-4">
          <SubmitButton pendingText="Sending…" className="btn-primary">Send me a test email</SubmitButton>
          <p className="mt-2 text-xs text-stone-600">Goes to {admin.email}.</p>
        </form>
      </section>
      <section className="card text-sm text-stone-700">
        <h2 className="font-semibold text-stone-900">Using a free Gmail account</h2>
        <p className="mt-1">The setup takes about five minutes and is written out step by step in <code className="rounded bg-stone-100 px-1">docs/email-with-google.md</code> in the project. Google allows about 100 recipients a day on a normal Gmail account and about 1,500 on Google Workspace.</p>
      </section>
    </div>
  );
}
