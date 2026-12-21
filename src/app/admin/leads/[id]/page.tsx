import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { SEGMENTS } from "@/config/site";
import { STAGES } from "@/config/leads";
import { addLeadNote, deleteLeadNote, saveLeadFollowUp, setLeadStatus } from "../../actions";
import type { Lead, LeadNote } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: lead }, { data: notes }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);
  if (!lead) notFound();
  const l = lead as Lead;
  const list = (notes ?? []) as LeadNote[];
  const segment = SEGMENTS.find((s) => s.value === l.segment)?.label ?? l.segment;

  const row = (label: string, value: React.ReactNode) =>
    value ? (
      <div className="flex gap-3 border-b border-stone-100 py-2 text-sm last:border-0">
        <dt className="w-32 shrink-0 text-stone-500">{label}</dt>
        <dd className="min-w-0 break-words text-stone-900">{value}</dd>
      </div>
    ) : null;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link href="/admin/leads" className="text-sm text-stone-600 hover:text-orange-700">← All leads</Link>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">{l.full_name}</h1>
        <p className="text-sm text-stone-600">Arrived <LocalTime iso={l.created_at} /> · {l.kind}</p>
      </div>
      <Flash error={error} ok={ok} />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="card">
          <h2 className="font-semibold text-stone-900">Details</h2>
          <dl className="mt-2">
            {row("Email", <a href={`mailto:${l.email}`} className="underline">{l.email}</a>)}
            {row("WhatsApp", l.whatsapp && <a href={`https://wa.me/${l.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer" className="underline">{l.whatsapp}</a>)}
            {row("Country", l.country)}
            {row("Who they are", segment)}
            {row("Interested in", l.interest)}
            {row("Message", l.message && <span className="whitespace-pre-line">{l.message}</span>)}
          </dl>
          <h3 className="mt-5 text-sm font-semibold text-stone-900">How they found us</h3>
          <dl className="mt-1">
            {row("Came from page", l.source_page)}
            {row("First page seen", l.landing_page)}
            {row("Traffic source", l.utm_source ?? l.referrer)}
            {row("Campaign", [l.utm_medium, l.utm_campaign].filter(Boolean).join(" / "))}
          </dl>
          {!l.source_page && !l.landing_page && !l.referrer && !l.utm_source && <p className="mt-1 text-sm text-stone-500">Not recorded for this lead.</p>}
        </section>

        <div className="space-y-6">
          <section className="card">
            <h2 className="font-semibold text-stone-900">Stage</h2>
            <form action={setLeadStatus} className="mt-3 flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={l.id} />
              <input type="hidden" name="next" value={`/admin/leads/${l.id}?ok=Stage%20updated`} />
              <label htmlFor="stage" className="sr-only">Stage</label>
              <select id="stage" name="status" defaultValue={l.status} className="input w-auto">
                {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <SubmitButton className="btn-secondary" pendingText="…">Move</SubmitButton>
            </form>
            <form action={saveLeadFollowUp} className="mt-4 flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={l.id} />
              <div>
                <label htmlFor="follow" className="label">Follow up on</label>
                <input id="follow" name="follow_up_on" type="date" defaultValue={l.follow_up_on ?? ""} className="input" />
              </div>
              <SubmitButton className="btn-secondary" pendingText="…">Save date</SubmitButton>
            </form>
          </section>
        </div>
      </div>

      <section className="card">
        <h2 className="font-semibold text-stone-900">Notes</h2>
        <form action={addLeadNote} className="mt-3 space-y-2">
          <input type="hidden" name="id" value={l.id} />
          <label htmlFor="note" className="sr-only">New note</label>
          <textarea id="note" name="body" required rows={3} maxLength={2000} className="input" placeholder="Spoke on the phone, wants evening classes, send syllabus…" />
          <SubmitButton pendingText="Saving…">Add note</SubmitButton>
        </form>
        {list.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">No notes yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {list.map((n) => (
              <li key={n.id} className="rounded-lg bg-stone-50 p-3 ring-1 ring-stone-200">
                <p className="whitespace-pre-wrap text-sm text-stone-900">{n.body}</p>
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-stone-500">
                  <span>{n.author_name ?? "Admin"} · <LocalTime iso={n.created_at} /></span>
                  <form action={deleteLeadNote}>
                    <input type="hidden" name="id" value={n.id} />
                    <input type="hidden" name="lead_id" value={l.id} />
                    <SubmitButton className="underline hover:text-red-700" pendingText="…">Delete</SubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
