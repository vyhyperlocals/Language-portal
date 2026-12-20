import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedExperts } from "@/lib/experts";
import { ExpertCard } from "@/components/ExpertCard";
import { Reveal } from "@/components/motion/Reveal";
import { DevanagariField } from "@/components/canvas/DevanagariField";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Meet the Hindi experts",
  description: "Meet the experienced academic who teaches our Hindi lessons: background, specialities and open cohorts.",
};
export const dynamic = "force-dynamic";

export default async function ExpertsPage() {
  const experts = await getPublishedExperts();

  return (
    <>
    <section className="hero-bg relative overflow-hidden border-b border-orange-200">
      <DevanagariField variant="light" density={0.7} />
      <div className="relative mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow">{experts.length === 1 ? "Your tutor" : "Your tutors"}</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">
        {experts.length === 1 ? "Meet your Hindi tutor" : "Meet the Hindi experts"}
      </h1>
      <p className="section-lead">
        You learn live from an experienced academic, so you should know who is teaching you. Every profile shows
        background and what they teach best.
      </p>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">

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
            {experts.map((e, i) => (
              <Reveal key={e.id} delay={(i % 3) * 90} className="h-full">
                <ExpertCard expert={e} />
              </Reveal>
            ))}
          </div>
          <div className="mt-14 rounded-2xl bg-orange-50 p-8 text-center ring-1 ring-orange-100">
            <h2 className="font-display text-2xl font-bold text-navy-900">Not sure where to start?</h2>
            <p className="mx-auto mt-2 max-w-xl text-stone-700">
              Book a free demo class or call {site.phone.display}. Tell us your goal and we will recommend the right level.
            </p>
            <Link href="/demo" className="btn-primary mt-5 px-6 py-3 text-base">
              Book a free demo class
            </Link>
          </div>
        </>
      )}
    </div>
    </>
  );
}
