import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { SEGMENTS } from "@/config/site";
import { setLeadStatus } from "../actions";
import type { Lead } from "@/lib/types";

export default async function AdminLeads({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(200);
  const leads = (data ?? []) as Lead[];

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Leads</h1>
      <p className="mt-1 text-sm text-stone-600">Demo class requests and seat requests from the website.</p>
      <div className="mt-4"><Flash error={error} ok={ok} /></div>
      <ul className="space-y-3">
        {leads.map((l) => (
          <li key={l.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-stone-900">{l.full_name} <span className="badge-muted ml-2">{l.kind}</span></p>
                <p className="text-sm text-stone-600">
                  <a href={`mailto:${l.email}`} className="underline">{l.email}</a>
                  {l.whatsapp && <> · WhatsApp {l.whatsapp}</>}
                  {l.country && <> · {l.country}</>}
                  {l.segment && <> · {SEGMENTS.find((s) => s.value === l.segment)?.label ?? l.segment}</>}
                </p>
                {l.interest && <p className="mt-1 text-sm text-stone-700">Interested in: {l.interest}</p>}
                {l.message && <p className="mt-1 whitespace-pre-line text-sm text-stone-700">{l.message}</p>}
                <p className="mt-1 text-xs text-stone-500">{new Date(l.created_at).toISOString().slice(0, 16).replace("T", " ")} UTC</p>
              </div>
              <form action={setLeadStatus} className="flex items-center gap-2">
                <input type="hidden" name="id" value={l.id} />
                <select name="status" defaultValue={l.status} className="input w-auto py-1.5" aria-label="Lead status">
                  <option value="new">new</option>
                  <option value="contacted">contacted</option>
                  <option value="converted">converted</option>
                  <option value="closed">closed</option>
                </select>
                <SubmitButton className="btn-secondary px-3 py-1.5" pendingText="…">Save</SubmitButton>
              </form>
            </div>
          </li>
        ))}
        {leads.length === 0 && <li className="card text-sm text-stone-600">No leads yet.</li>}
      </ul>
    </div>
  );
}
