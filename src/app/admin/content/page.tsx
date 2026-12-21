import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { FaqEditor } from "@/components/FaqEditor";
import { getHomeContent } from "@/lib/site-content";
import { resetHomeContent, saveHomeContent } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminContent({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole(["admin"]);
  const { ok, error } = await searchParams;
  const { hero, faqs, customHero, customFaqs } = await getHomeContent();

  const field = (id: string, label: string, value: string, max: number, hint?: string) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} defaultValue={value} maxLength={max} className="input" />
      {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Home page text</h1>
        <p className="mt-1 text-sm text-stone-600">
          Change the headline area and the questions and answers on the home page without touching code. Changes show on the site straight away.{" "}
          {customHero || customFaqs ? "You are using your own text." : "Right now the built-in text is showing."}
        </p>
      </div>
      <Flash error={error} ok={ok} />

      <form action={saveHomeContent} className="space-y-8">
        <section className="card space-y-4">
          <h2 className="font-display text-xl font-bold text-navy-900">Top of the home page</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {field("eyebrow", "Small line above", hero.eyebrow, 40)}
            {field("word", "Big word", hero.word, 24, "Shown in capital letters, in gold")}
            {field("subtitle", "Line below", hero.subtitle, 80)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("ribbonLine1", "Gold ribbon, line 1", hero.ribbonLine1, 80)}
            {field("ribbonLine2", "Gold ribbon, line 2", hero.ribbonLine2, 80)}
            {field("pillTitle", "Navy banner, main line", hero.pillTitle, 120)}
            {field("pillSub", "Navy banner, small line", hero.pillSub, 60)}
            {field("primaryCta", "Main button", hero.primaryCta, 60)}
            {field("cardCaption", "Caption under the books", hero.cardCaption, 120)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="quote" className="label">Card quote (up to 3 lines, one per line)</label>
              <textarea id="quote" name="quote" rows={3} defaultValue={hero.quote.join("\n")} className="input" />
            </div>
            <div>
              <label htmlFor="points" className="label">Four ticks under the buttons (one per line)</label>
              <textarea id="points" name="points" rows={4} defaultValue={hero.points.join("\n")} className="input" />
            </div>
          </div>
          <p className="text-xs text-stone-500">A field left empty goes back to the built-in text, so the page never breaks.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-navy-900">Frequently asked questions</h2>
          <FaqEditor initial={faqs} />
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-stone-200 pt-5">
          <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
          <Link href="/" target="_blank" className="btn-secondary">View home page</Link>
        </div>
      </form>

      <form action={resetHomeContent} className="border-t border-stone-200 pt-5">
        <p className="text-sm text-stone-600">Want to start again? This throws away your edits and brings back the built-in text.</p>
        <SubmitButton className="mt-2 text-sm text-red-700 underline" pendingText="…">Restore the built-in text</SubmitButton>
      </form>
    </div>
  );
}
