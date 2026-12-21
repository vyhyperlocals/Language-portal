import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { CopyButton } from "@/components/CopyButton";
import { MediaLibraryUpload } from "@/components/MediaLibraryUpload";
import { SubmitButton } from "@/components/SubmitButton";
import { LocalTime } from "@/components/LocalTime";
import { deleteMedia } from "../actions";

export const dynamic = "force-dynamic";

interface FileRow {
  path: string;
  name: string;
  size: number;
  created: string;
  url: string;
}

const KINDS = ["video", "audio", "image", "doc"] as const;
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default async function AdminMedia({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole(["admin"]);
  const { ok, error } = await searchParams;
  const supabase = await createClient();
  const bucket = supabase.storage.from("course-media");

  // Files live in <kind>/<year>/<file>.
  const files: FileRow[] = [];
  for (const kind of KINDS) {
    const { data: years } = await bucket.list(kind, { limit: 50 });
    for (const y of years ?? []) {
      if (y.id) continue; // a file directly under the kind folder
      const { data: items } = await bucket.list(`${kind}/${y.name}`, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
      for (const f of items ?? []) {
        if (!f.id) continue;
        const path = `${kind}/${y.name}/${f.name}`;
        files.push({
          path,
          name: f.name,
          size: Number((f.metadata as { size?: number } | null)?.size ?? 0),
          created: f.created_at ?? "",
          url: bucket.getPublicUrl(path).data.publicUrl,
        });
      }
    }
  }
  files.sort((a, b) => b.created.localeCompare(a.created));

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Media library</h1>
        <p className="mt-1 text-sm text-stone-600">
          Videos, audio, pictures and PDFs for your lessons. Anyone with a file&apos;s link can open it, so keep private material out of here.
        </p>
      </div>
      <Flash error={error} ok={ok} />
      <MediaLibraryUpload />

      {files.length === 0 ? (
        <p className="card text-sm text-stone-600">No files yet.</p>
      ) : (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
          {files.map((f) => (
            <li key={f.path} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="block truncate font-medium text-stone-900 hover:text-orange-700">{f.name}</a>
                <p className="text-xs text-stone-500">
                  {f.path.split("/")[0]} · {size(f.size)}{f.created && <> · <LocalTime iso={f.created} /></>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <CopyButton text={f.url} />
                <form action={deleteMedia}>
                  <input type="hidden" name="path" value={f.path} />
                  <SubmitButton className="px-2 text-sm text-stone-600 underline hover:text-red-700" pendingText="…">Delete</SubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
