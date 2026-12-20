import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedExperts } from "@/lib/experts";
import { ExpertCard } from "@/components/ExpertCard";

export const metadata: Metadata = {
  title: "Meet the Hindi experts",
  description: "Meet the expert tutors who teach our live Hindi classes: their background, specialities and open cohorts.",
};
export const dynamic = "force-dynamic";

export default async function ExpertsPage() {
  const experts = await getPublishedExperts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow">Your tutors</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">Meet the Hindi experts</h1>
      <p className="section-lead">
        You learn live from a real expert, so you should know who they are. Every tutor has a profile with their
        background and what they teach best.
      </p>

      {experts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-stone-900">Our expert profiles are being added.</p>
          <p className="mx-auto mt-2 max-w-md text-stone-600">
            In the meantime, book a free demo class and we will match you with a tutor and recommend your level.
          </p>
          <Link href="/demo" className="btn-primary mt-6 px-6 py-3 text-base">
            Book a free demo class
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {experts.map((e) => (
              <ExpertCard key={e.id} expert={e} />
            ))}
          </div>
          <div className="mt-14 rounded-2xl bg-orange-50 p-8 text-center ring-1 ring-orange-100">
            <h2 className="text-2xl font-bold text-stone-900">Not sure who to pick?</h2>
            <p className="mx-auto mt-2 max-w-xl text-stone-700">
              Book a free demo class. Tell us your goal and we will match you with the right expert and level.
            </p>
            <Link href="/demo" className="btn-primary mt-5 px-6 py-3 text-base">
              Book a free demo class
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
