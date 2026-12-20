import type { Metadata } from "next";
import { DemoForm } from "@/components/DemoForm";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { SEGMENTS, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Book a free demo class",
  description: "Try a live Hindi lesson with an experienced academic for free and get a level recommendation.",
};

const next = [
  "We contact you to find a time that suits your schedule and time zone.",
  "You join a short live lesson and meet your tutor.",
  "You get a level recommendation and the course options that fit your goal.",
];

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; expert?: string; segment?: string }>;
}) {
  const { course, expert, segment } = await searchParams;
  const segmentValue = SEGMENTS.find((s) => s.value === segment)?.value;
  const cleanExpert = expert?.slice(0, 120);
  const interest = course ?? (cleanExpert ? `Free demo with ${cleanExpert}` : undefined);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <p className="eyebrow">Free demo class</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-navy-900">Meet your tutor before you commit</h1>
        <p className="mt-4 text-stone-600">
          Tell us a little about you. We will contact you to schedule a live demo class and recommend the right level.
          You can also use this form to request a seat in a course, or simply call us.
        </p>
        {cleanExpert && (
          <p className="mt-5 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-900 ring-1 ring-orange-100">
            You are asking for a demo with <strong>{cleanExpert}</strong>.
          </p>
        )}
        <h2 className="mt-8 text-lg font-semibold text-stone-900">What happens next</h2>
        <ol className="mt-4 space-y-4">
          {next.map((t, i) => (
            <Reveal as="li" key={t} delay={i * 110} variant="left" className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="text-stone-700">{t}</span>
            </Reveal>
          ))}
        </ol>
        <p className="mt-6 text-sm text-stone-500">No payment is needed for the demo class.</p>
        <ul className="mt-6 space-y-3 rounded-2xl bg-white p-5 text-sm ring-1 ring-orange-200">
          <li className="flex items-center gap-3">
            <Icon name="phone" className="h-5 w-5 shrink-0 text-orange-700" />
            <a href={site.phone.href} className="font-semibold text-navy-900 hover:text-orange-700">{site.phone.display}</a>
          </li>
          <li className="flex items-start gap-3">
            <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" />
            <span className="text-stone-700">{site.address.line}</span>
          </li>
        </ul>
      </div>
      <div>
        <DemoForm interest={interest} kind={course ? "enroll" : "demo"} segment={segmentValue} />
      </div>
    </div>
  );
}
