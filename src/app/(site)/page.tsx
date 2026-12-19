import Link from "next/link";
import { site } from "@/config/site";

const audiences = [
  {
    title: "Working professionals",
    body: "Hindi for meetings, calls and everyday conversation with colleagues and clients.",
    icon: "💼",
  },
  {
    title: "College students",
    body: "Structured levels from A1 to B2, with regular speaking practice for exams, exchanges and campus life.",
    icon: "🎓",
  },
  {
    title: "Diplomats and embassy staff",
    body: "Formal register, protocol vocabulary and confident speaking for official settings.",
    icon: "🏛️",
  },
  {
    title: "NRIs and heritage learners",
    body: "Move from understanding Hindi at home to speaking it with family and friends.",
    icon: "🏡",
  },
  {
    title: "International learners and expats",
    body: "Start from zero with instruction in English. The Devanagari script is taught step by step.",
    icon: "🌍",
  },
];

const steps = [
  { n: "1", title: "Book a free demo class", body: "Meet a tutor, try a live class and tell us your goal. We recommend the right level." },
  { n: "2", title: "Join live small-group classes", body: "Speak from day one. Classes run in cohorts with a tutor, and times are shown in your own time zone." },
  { n: "3", title: "Practise and track progress", body: "Use recorded lessons, class recordings and your learning dashboard between classes." },
];

const features = [
  { title: "Live classes", body: "Small groups led by a tutor, so you speak far more than you listen." },
  { title: "Recorded lessons", body: "Watch and revise at your own pace, any time, on any device." },
  { title: "Class recordings", body: "Missed a session? The recording appears on your dashboard." },
  { title: "Speaking and script practice", body: "Hindi audio, Devanagari reading and Roman-script support for beginners." },
];

const faqs = [
  {
    q: "Do I need to know the Devanagari script?",
    a: "No. Beginner courses teach the script from the first lesson, and lessons show Roman transliteration alongside Devanagari so you can start speaking right away.",
  },
  {
    q: "Which level should I choose?",
    a: "Our courses follow levels A1 to B2. Book a free demo class and your tutor will recommend where to start.",
  },
  {
    q: "What if I live in a different time zone?",
    a: "Live class times are displayed in your own time zone. Tell us where you are when you book a demo and we will suggest suitable cohorts.",
  },
  {
    q: "What if I miss a live class?",
    a: "Tutors add the recording to your dashboard after the class, so you can catch up.",
  },
  {
    q: "How do I pay?",
    a: "Online payment is being added. Until then, book a demo or send us a message and we will help you enrol.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-orange-50 to-stone-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="badge">{site.tagline}</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
              Speak Hindi with confidence, wherever you are.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-600">
              Small-group live classes, recorded lessons and a personal learning dashboard, built for working
              professionals, students, diplomats, NRIs and international learners.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className="btn-primary px-6 py-3 text-base">
                Book a free demo class
              </Link>
              <Link href="/courses" className="btn-secondary px-6 py-3 text-base">
                Browse courses
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md" aria-hidden="true">
            <div className="rounded-3xl border border-orange-200 bg-white p-8 shadow-xl">
              <p className="hindi text-6xl font-bold text-orange-600">नमस्ते</p>
              <p className="mt-1 text-sm text-stone-500">namaste · hello</p>
              <div className="mt-6 space-y-4 border-t border-stone-100 pt-6">
                <div>
                  <p className="hindi text-2xl text-stone-900">आप कैसे हैं?</p>
                  <p className="text-sm text-stone-500">aap kaise hain? · How are you?</p>
                </div>
                <div>
                  <p className="hindi text-2xl text-stone-900">मेरा नाम ___ है।</p>
                  <p className="text-sm text-stone-500">mera naam ___ hai · My name is ___.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="who-its-for" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <h2 className="text-3xl font-bold text-stone-900">Who it&apos;s for</h2>
        <p className="mt-2 max-w-2xl text-stone-600">
          Different learners need different Hindi. Pick the path that matches your goal.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {audiences.map((a) => (
            <div key={a.title} className="card">
              <p className="text-2xl" aria-hidden="true">{a.icon}</p>
              <h3 className="mt-3 text-lg font-semibold text-stone-900">{a.title}</h3>
              <p className="mt-1 text-sm text-stone-600">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <h2 className="text-3xl font-bold text-stone-900">How it works</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="card">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-stone-900">{s.title}</h3>
              <p className="mt-1 text-sm text-stone-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="text-3xl font-bold text-stone-900">Everything in one place</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl bg-orange-50 p-5 ring-1 ring-orange-100">
              <h3 className="font-semibold text-stone-900">{f.title}</h3>
              <p className="mt-1 text-sm text-stone-700">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 pt-20">
        <h2 className="text-3xl font-bold text-stone-900">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-stone-900 marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span className="text-orange-600 transition group-open:rotate-45" aria-hidden="true">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-stone-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="rounded-3xl bg-stone-900 px-8 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to speak your first sentence?</h2>
          <p className="mx-auto mt-3 max-w-xl text-stone-300">
            Book a free demo class. No payment needed, and you will get a level recommendation.
          </p>
          <Link href="/demo" className="btn-primary mt-6 px-6 py-3 text-base">
            Book a free demo class
          </Link>
        </div>
      </section>
    </>
  );
}
