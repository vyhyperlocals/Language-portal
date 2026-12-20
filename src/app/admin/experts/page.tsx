import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { createExpert } from "../actions";
import type { ExpertProfile } from "@/lib/types";

export default async function AdminExperts({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("expert_profiles")
    .select("*")
    .order("position")
    .order("created_at", { ascending: false });
  const experts = (data ?? []) as ExpertProfile[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Experts</h1>
        <p className="mt-1 text-sm text-stone-600">
          Public profiles of your tutors. Only published profiles appear on the website.
        </p>
      </div>
      <Flash error={error} ok={ok} />
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200">
          <thead>
            <tr>
              <th className="th">Name</th>
              <th className="th">Headline</th>
              <th className="th">Order</th>
              <th className="th">Status</th>
              <th className="th"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {experts.map((e) => (
              <tr key={e.id}>
                <td className="td font-medium">{e.full_name}</td>
                <td className="td text-stone-600">{e.headline ?? "–"}</td>
                <td className="td">{e.position}</td>
                <td className="td"><span className={e.is_published ? "badge" : "badge-muted"}>{e.is_published ? "published" : "draft"}</span></td>
                <td className="td text-right"><Link href={`/admin/experts/${e.id}`} className="font-semibold text-orange-700 hover:underline">Edit</Link></td>
              </tr>
            ))}
            {experts.length === 0 && <tr><td className="td text-stone-500" colSpan={5}>No experts yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">New expert</h2>
        <form action={createExpert} className="card mt-3 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label htmlFor="full_name" className="label">Full name</label>
            <input id="full_name" name="full_name" required maxLength={120} className="input" placeholder="As it should appear on the website" />
          </div>
          <div className="sm:col-span-3"><SubmitButton pendingText="Creating…">Create draft profile</SubmitButton></div>
        </form>
      </section>
    </div>
  );
}
