import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { markNotificationsRead } from "../actions";

interface Row {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  read_at: string | null;
  created_at: string;
}

export default async function NotificationsPage() {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, href, read_at, created_at")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(60);
  const rows = (data ?? []) as Row[];
  const unread = rows.filter((r) => !r.read_at).length;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Notifications</h1>
          <p className="mt-1 text-sm text-stone-600">Replies from your tutor and new learner questions show up here.</p>
        </div>
        {unread > 0 && (
          <form action={markNotificationsRead}>
            <input type="hidden" name="next" value="/learn/notifications" />
            <SubmitButton className="btn-secondary" pendingText="…">Mark all as read</SubmitButton>
          </form>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="card text-sm text-stone-600">Nothing yet. When your tutor replies to a question, you will see it here.</p>
      ) : (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
          {rows.map((n) => (
            <li key={n.id}>
              <form action={markNotificationsRead}>
                <input type="hidden" name="id" value={n.id} />
                <input type="hidden" name="next" value={n.href ?? "/learn/notifications"} />
                <button type="submit" className={`block w-full px-4 py-3 text-left transition hover:bg-stone-50 ${n.read_at ? "" : "bg-orange-50/60"}`}>
                  <span className="flex items-start gap-3">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read_at ? "bg-stone-300" : "bg-orange-600"}`} aria-label={n.read_at ? "Read" : "Unread"} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-stone-900">{n.title}</span>
                      {n.body && <span className="hindi mt-0.5 line-clamp-2 block text-sm text-stone-700">{n.body}</span>}
                      <span className="mt-1 block text-xs text-stone-500"><LocalTime iso={n.created_at} /></span>
                    </span>
                  </span>
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
