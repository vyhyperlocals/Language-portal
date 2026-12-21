import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { SEGMENTS } from "@/config/site";
import { STAGES, nextStage, stageLabel } from "@/config/leads";
import { setLeadStatus } from "../actions";
import type { Lead } from "@/lib/types";

const daysAgo = (iso: string) => Math.max(0, Math.floor((Date.now() - +new Date(iso)) / 86400000));

export default async function AdminLeads({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(500);
  const leads = (data ?? []) as Lead[];
  const today = new Date().toISOString().slice(0, 10);
  const overdue = leads.filter((l) => l.follow_up_on && l.follow_up_on <= today && !["converted", "closed"].includes(l.status));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Leads</h1>
          <p className="mt-1 text-sm text-stone-600">Everyone who asked for a demo class or a seat, moved from left to right as you talk to them.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/leads/sources" className="btn-secondary">Where leads come from</Link>
          <a href="/admin/leads/export" className="btn-secondary" download>Download CSV</a>
        </div>
      </div>
      <Flash error={error} ok={ok} />

      {overdue.length > 0 && (
        <p role="status" className="rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-900 ring-1 ring-orange-200">
          <strong>{overdue.length}</strong> lead{overdue.length === 1 ? " is" : "s are"} due for a follow-up today or earlier:{" "}
          {overdue.slice(0, 5).map((l, i) => (
            <span key={l.id}>{i > 0 && ", "}<Link href={`/admin/leads/${l.id}`} className="font-semibold underline">{l.full_name}</Link></span>
          ))}
          {overdue.length > 5 && ` and ${overdue.length - 5} more`}.
        </p>
      )}

      <div className="-mx-4 overflow-x-auto px-4 pb-4" tabIndex={0} role="region" aria-label="Lead pipeline">
        <div className="grid min-w-[72rem] grid-cols-6 gap-3">
          {STAGES.map((stage) => {
            const items = leads.filter((l) => l.status === stage.value);
            return (
              <section key={stage.value} aria-labelledby={`col-${stage.value}`} className="rounded-xl bg-stone-100/70 p-2.5">
                <h2 id={`col-${stage.value}`} className="flex items-baseline justify-between px-1 text-sm font-bold text-navy-900">
                  {stage.label}
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-stone-700 ring-1 ring-stone-200">{items.length}</span>
                </h2>
                <p className="px-1 text-xs text-stone-600">{stage.hint}</p>
                <ul className="mt-2 space-y-2">
                  {items.map((l) => {
                    const next = nextStage(l.status);
                    const due = l.follow_up_on && l.follow_up_on <= today && !["converted", "closed"].includes(l.status);
                    return (
                      <li key={l.id} className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-stone-200">
                        <Link href={`/admin/leads/${l.id}`} className="block">
                          <span className="block font-semibold text-stone-900 hover:text-orange-700">{l.full_name}</span>
                          <span className="block truncate text-xs text-stone-600">{l.interest ?? SEGMENTS.find((s) => s.value === l.segment)?.label ?? l.email}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
                            {daysAgo(l.created_at) === 0 ? "today" : `${daysAgo(l.created_at)} d ago`}
                            {l.country && <span>· {l.country}</span>}
                            {due && <span className="rounded bg-orange-100 px-1.5 py-0.5 font-semibold text-orange-800">follow up</span>}
                          </span>
                        </Link>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {next && (
                            <form action={setLeadStatus}>
                              <input type="hidden" name="id" value={l.id} />
                              <input type="hidden" name="status" value={next} />
                              <input type="hidden" name="next" value="/admin/leads" />
                              <SubmitButton className="rounded-md bg-navy-900 px-2 py-1 text-xs font-semibold text-white hover:bg-navy-800" pendingText="…">
                                → {stageLabel(next)}
                              </SubmitButton>
                            </form>
                          )}
                          {l.status !== "closed" && l.status !== "converted" && (
                            <form action={setLeadStatus}>
                              <input type="hidden" name="id" value={l.id} />
                              <input type="hidden" name="status" value="closed" />
                              <input type="hidden" name="next" value="/admin/leads" />
                              <SubmitButton className="rounded-md px-2 py-1 text-xs text-stone-600 ring-1 ring-stone-300 hover:bg-stone-50" pendingText="…">Close</SubmitButton>
                            </form>
                          )}
                        </div>
                      </li>
                    );
                  })}
                  {items.length === 0 && <li className="px-1 py-3 text-xs text-stone-600">Empty</li>}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
