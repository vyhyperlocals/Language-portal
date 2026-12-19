import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { formatPrice } from "@/lib/format";
import { LEVELS, LEVEL_LABELS } from "@/config/site";
import { createCourse } from "../actions";
import type { Course } from "@/lib/types";

export default async function AdminCourses({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
  const courses = (data ?? []) as Course[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Courses</h1>
        <p className="mt-1 text-sm text-stone-600">Draft courses are visible only to admins until published.</p>
      </div>
      <Flash error={error} ok={ok} />
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200">
          <thead><tr><th className="th">Title</th><th className="th">Level</th><th className="th">Price</th><th className="th">Status</th><th className="th"><span className="sr-only">Edit</span></th></tr></thead>
          <tbody className="divide-y divide-stone-100">
            {courses.map((c) => (
              <tr key={c.id}>
                <td className="td font-medium">{c.title}</td>
                <td className="td">{c.level}</td>
                <td className="td">{formatPrice(c)}</td>
                <td className="td"><span className={c.status === "published" ? "badge" : "badge-muted"}>{c.status}</span></td>
                <td className="td text-right"><Link href={`/admin/courses/${c.id}`} className="font-semibold text-orange-700 hover:underline">Edit</Link></td>
              </tr>
            ))}
            {courses.length === 0 && <tr><td className="td text-stone-500" colSpan={5}>No courses yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">New course</h2>
        <form action={createCourse} className="card mt-3 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label">Title</label>
            <input id="title" name="title" required maxLength={200} className="input" />
          </div>
          <div>
            <label htmlFor="level" className="label">Level</label>
            <select id="level" name="level" className="input" defaultValue="A1">
              {LEVELS.map((l) => <option key={l} value={l}>{l} · {LEVEL_LABELS[l]}</option>)}
            </select>
          </div>
          <div className="sm:col-span-3"><SubmitButton pendingText="Creating…">Create draft course</SubmitButton></div>
        </form>
      </section>
    </div>
  );
}
