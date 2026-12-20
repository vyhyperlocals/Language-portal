import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { deleteTemplate, saveTemplate } from "../actions";

interface Row {
  id: string;
  owner_id: string | null;
  title: string;
  body: string;
}

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const profile = await requireRole(["tutor", "admin"]);
  const { ok, error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("reply_templates").select("id, owner_id, title, body").order("title");
  const rows = (data ?? []) as Row[];
  const mine = rows.filter((r) => r.owner_id === profile.id);
  const shared = rows.filter((r) => r.owner_id === null);

  const list = (items: Row[], canDelete: boolean) => (
    <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
      {items.map((t) => (
        <li key={t.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">{t.title}</p>
            <p className="hindi mt-1 whitespace-pre-wrap text-sm text-stone-700">{t.body}</p>
          </div>
          {canDelete && (
            <form action={deleteTemplate}>
              <input type="hidden" name="id" value={t.id} />
              <SubmitButton className="text-sm text-stone-600 underline hover:text-red-700" pendingText="…">Delete</SubmitButton>
            </form>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy-900">Quick replies</h1>
        <p className="mt-1 text-stone-600">Saved answers you can drop into a conversation or into speaking feedback. Write <code className="rounded bg-stone-100 px-1">{"{name}"}</code> where the learner&apos;s first name should go.</p>
      </div>
      <Flash error={error} ok={ok} />

      <form action={saveTemplate} className="card space-y-3">
        <h2 className="font-semibold text-stone-900">Add a quick reply</h2>
        <div>
          <label htmlFor="tpl-title" className="label">Title</label>
          <input id="tpl-title" name="title" required maxLength={80} className="input" placeholder="e.g. Check your verb endings" />
        </div>
        <div>
          <label htmlFor="tpl-body" className="label">Message</label>
          <textarea id="tpl-body" name="body" required rows={4} maxLength={2000} className="input hindi" placeholder="Hello {name}, …" />
        </div>
        {profile.role === "admin" && (
          <label className="flex items-center gap-2 text-sm text-stone-800">
            <input type="checkbox" name="shared" /> Share with every tutor
          </label>
        )}
        <SubmitButton>Save quick reply</SubmitButton>
      </form>

      <section>
        <h2 className="text-xl font-semibold text-stone-900">Your quick replies</h2>
        <div className="mt-3">{mine.length ? list(mine, true) : <p className="card text-sm text-stone-600">You have not added any yet.</p>}</div>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-stone-900">Shared with the team</h2>
        <div className="mt-3">{shared.length ? list(shared, profile.role === "admin") : <p className="card text-sm text-stone-600">None yet.</p>}</div>
      </section>
    </div>
  );
}
