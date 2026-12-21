import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";

type Row = Pick<Lead, "status" | "source_page" | "landing_page" | "referrer" | "utm_source" | "created_at">;

const RANGES = [
  { id: "30", label: "Last 30 days", days: 30 },
  { id: "90", label: "Last 90 days", days: 90 },
  { id: "365", label: "Last year", days: 365 },
  { id: "all", label: "All time", days: 0 },
] as const;

function tally(rows: Row[], key: (r: Row) => string) {
  const m = new Map<string, { total: number; won: number }>();
  for (const r of rows) {
    const k = key(r);
    const e = m.get(k) ?? { total: 0, won: 0 };
    e.total++;
    if (r.status === "converted") e.won++;
    m.set(k, e);
  }
  return [...m.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

export default async function LeadSources({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const active = RANGES.find((r) => r.id === range) ?? RANGES[0];
  const supabase = await createClient();
  let q = supabase.from("leads").select("status, source_page, landing_page, referrer, utm_source, created_at").order("created_at", { ascending: false }).limit(5000);
  if (active.days) q = q.gte("created_at", new Date(Date.now() - active.days * 86400000).toISOString());
  const { data } = await q;
  const rows = (data ?? []) as Row[];

  const byPage = tally(rows, (r) => r.source_page ?? "Not recorded");
  const byLanding = tally(rows, (r) => r.landing_page ?? "Not recorded");
  const bySource = tally(rows, (r) => r.utm_source ?? r.referrer ?? "Direct or unknown");
  const tracked = rows.filter((r) => r.source_page).length;

  const table = (title: string, note: string, items: { name: string; total: number; won: number }[]) => (
    <section className="card">
      <h2 className="font-semibold text-stone-900">{title}</h2>
      <p className="text-xs text-stone-600">{note}</p>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">No leads in this period.</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
              <th scope="col" className="pb-1 font-semibold">Page or source</th>
              <th scope="col" className="pb-1 text-right font-semibold">Leads</th>
              <th scope="col" className="pb-1 text-right font-semibold">Enrolled</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((i) => (
              <tr key={i.name}>
                <th scope="row" className="py-1.5 pr-3 text-left font-normal text-stone-900">
                  <span className="break-all">{i.name}</span>
                  <span className="mt-1 block h-1.5 rounded-full bg-stone-100"><span className="block h-full rounded-full bg-orange-500" style={{ width: `${(i.total / items[0].total) * 100}%` }} /></span>
                </th>
                <td className="py-1.5 text-right font-semibold text-stone-900">{i.total}</td>
                <td className="py-1.5 text-right text-stone-700">{i.won}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/leads" className="text-sm text-stone-600 hover:text-orange-700">← Pipeline</Link>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">Where leads come from</h1>
        <p className="mt-1 text-sm text-stone-600">
          {rows.length} lead{rows.length === 1 ? "" : "s"} in this period, {tracked} with a recorded page. Pages are recorded from the day this was switched on, so older leads show as &ldquo;Not recorded&rdquo;.
        </p>
      </div>
      <nav aria-label="Time range" className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <Link key={r.id} href={`/admin/leads/sources?range=${r.id}`} aria-current={r.id === active.id ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${r.id === active.id ? "bg-navy-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-orange-50"}`}>
            {r.label}
          </Link>
        ))}
      </nav>
      <div className="grid gap-5 lg:grid-cols-2">
        {table("Page that sent the lead", "The last page of our site someone was on before opening the demo form.", byPage)}
        {table("First page they landed on", "The first page of our site they saw in that browser.", byLanding)}
        {table("Traffic source", "From the campaign tag (utm_source) or the website they came from.", bySource)}
      </div>
    </div>
  );
}
