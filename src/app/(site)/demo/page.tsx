import type { Metadata } from "next";
import { DemoForm } from "@/components/DemoForm";

export const metadata: Metadata = {
  title: "Book a free demo class",
  description: "Try a live Hindi class with an expert tutor for free and get a level recommendation.",
};

const next = [
  "A tutor contacts you to find a time that suits your time zone.",
  "You join a short live class and meet your expert tutor.",
  "You get a level recommendation and the course options that fit your goal.",
];

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; expert?: string }>;
}) {
  const { course, expert } = await searchParams;
  const cleanExpert = expert?.slice(0, 120);
  const interest = course ?? (cleanExpert ? `Free demo with ${cleanExpert}` : undefined);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <p className="eyebrow">Free demo class</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-stone-900">Meet an expert before you commit</h1>
        <p className="mt-4 text-stone-600">
          Tell us a little about you. A tutor will contact you to schedule a live demo class and recommend the right
          level. You can also use this form to request a seat in a course.
        </p>
        {cleanExpert && (
          <p className="mt-5 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-900 ring-1 ring-orange-100">
            You are asking for a demo with <strong>{cleanExpert}</strong>.
          </p>
        )}
        <h2 className="mt-8 text-lg font-semibold text-stone-900">What happens next</h2>
        <ol className="mt-4 space-y-4">
          {next.map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="text-stone-700">{t}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-stone-500">No payment is needed for the demo class.</p>
      </div>
      <div>
        <DemoForm interest={interest} kind={course ? "enroll" : "demo"} />
      </div>
    </div>
  );
}
