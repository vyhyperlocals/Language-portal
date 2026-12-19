import type { Metadata } from "next";
import { DemoForm } from "@/components/DemoForm";

export const metadata: Metadata = {
  title: "Book a free demo class",
  description: "Try a live Hindi class for free and get a level recommendation from a tutor.",
};

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-extrabold text-stone-900">Book a free demo class</h1>
      <p className="mt-2 text-stone-600">
        Tell us a little about you. A tutor will contact you to schedule a demo class and recommend the right level.
        You can also use this form to request a seat in a course.
      </p>
      <div className="mt-8">
        <DemoForm interest={course} />
      </div>
    </div>
  );
}
