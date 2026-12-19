import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { setUserRole } from "../actions";
import type { Profile } from "@/lib/types";

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string; q?: string }> }) {
  const { error, ok, q } = await searchParams;
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();
  let query = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200);
  if (q) query = query.or(`email.ilike.%${q.replace(/[%,()]/g, "")}%,full_name.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data } = await query;
  const users = (data ?? []) as Profile[];

  return (
    <div>
      <h1 className="text-3xl font-bold text-stone-900">Users and roles</h1>
      <p className="mt-1 max-w-2xl text-sm text-stone-600">
        Everyone starts as a learner after their first Google sign-in. Make someone a tutor here once they have signed in.
      </p>
      <form className="mt-4 flex max-w-md gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search name or email" className="input" aria-label="Search users" />
        <button className="btn-secondary" type="submit">Search</button>
      </form>
      <div className="mt-4"><Flash error={error} ok={ok} /></div>
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full divide-y divide-stone-200">
          <thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Country</th><th className="th">Joined</th><th className="th">Role</th></tr></thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="td font-medium">{u.full_name ?? "Unnamed"}</td>
                <td className="td">{u.email}</td>
                <td className="td">{u.country ?? "—"}</td>
                <td className="td">{new Date(u.created_at).toISOString().slice(0, 10)}</td>
                <td className="td">
                  {u.id === admin.id ? (
                    <span className="badge">admin (you)</span>
                  ) : (
                    <form action={setUserRole} className="flex items-center gap-2">
                      <input type="hidden" name="user_id" value={u.id} />
                      <select name="role" defaultValue={u.role} className="input w-auto py-1.5" aria-label={`Role for ${u.email}`}>
                        <option value="learner">learner</option>
                        <option value="tutor">tutor</option>
                        <option value="admin">admin</option>
                      </select>
                      <SubmitButton className="btn-secondary px-3 py-1.5" pendingText="…">Save</SubmitButton>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td className="td text-stone-500" colSpan={5}>No users found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
