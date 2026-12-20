import Link from "next/link";
import { LEVEL_LABELS, LEVEL_PATH } from "@/config/site";
import { getPublishedExperts } from "@/lib/experts";
import { ExpertCard } from "@/components/ExpertCard";
import { Icon, type IconName } from "@/components/Icon";

// Experts come from the database, so render on every request.
export const dynamic = "force-dynamic";

const heroPoints = [
  "Small live groups",
  "A clear A1 to B2 path",
  "Class recordings on your dashboard",
  "Times shown in your time zone",
];

const whyExperts: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "mic",
    title: "Fixed while you speak",
    body: "Hindi has sounds English does not, like the retroflex ट and ड, or the extra puff of air in ख that क lacks. An expert hears the slip and corrects it on the spot.",
  },
  {
    icon: "bulb",
    title: "The reason behind the grammar",
    body: "Gender, postpositions, verb endings that change with who is speaking. Your tutor explains the pattern so you stop memorising and start using it.",
  },
  {
    icon: "users",
    title: "The right register",
    body: "आप, तुम or तू? Choosing well is the difference between polite and awkward. Experts teach it through real situations, not a word list.",
  },
  {
    icon: "compass",
    title: "A path, not a pile of lessons",
    body: "Levels from A1 to B2 and a clear next step, so every class builds on the last and you always know what to practise.",
  },
];

const goodFit = [
  "You want a real person to correct your pronunciation and answer your questions.",
  "You would rather speak in a small group than tap through exercises alone.",
  "You want a clear path and a tutor who tells you what to practise next.",
  "You are happy to attend live classes. Recordings cover the ones you miss.",
];

const notFit = [
  "You only want a free, self-paced app with no tutor.",
  "You are looking for a language other than Hindi. We teach Hindi only.",
  "You never want to attend a live class.",
];

const audiences: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "briefcase",
    title: "Working professionals",
    body: "Hindi for meetings, calls and everyday conversation with colleagues and clients.",
  },
  {
    icon: "cap",
    title: "College students",
    body: "Structured levels with regular speaking practice for exams, exchanges and campus life.",
  },
  {
    icon: "landmark",
    title: "Diplomats and embassy staff",
    body: "Formal register, protocol vocabulary and confident speaking for official settings.",
  },
  {
    icon: "home",
    title: "NRIs and heritage learners",
    body: "Move from understanding Hindi at home to speaking it with family and friends.",
  },
  {
    icon: "globe",
    title: "International learners and expats",
    body: "Start from zero with instruction in English. The Devanagari script is taught step by step.",
  },
];

const steps = [
  {
    n: "1",
    title: "Book a free demo class",
    body: "Meet an expert tutor, try a live class and tell us your goal.",
  },
  {
    n: "2",
    title: "Get matched to a level",
    body: "Your tutor recommends where to start, and we place you in a small group that fits your schedule.",
  },
  {
    n: "3",
    title: "Learn live, practise anywhere",
    body: "Join live classes, then revise with lessons and recordings and track your progress on your dashboard.",
  },
];

const faqs = [
  {
    q: "Who will teach me?",
    a: "Hindi experts. Each tutor has a profile on the Experts page so you can see who you will learn from. Your free demo class is with one of them, and they will recommend your level.",
  },
  {
    q: "Is this self-paced?",
    a: "The heart of it is live, expert-led classes. Recorded lessons and class recordings help you revise between sessions, but a tutor is always at the centre.",
  },
  {
    q: "Do you teach other languages?",
    a: "No. We teach only Hindi, which lets our tutors go deep on pronunciation, grammar and how Hindi is really spoken.",
  },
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

export default async function HomePage() {
  const experts = await getPublishedExperts(3);

  return (
    <>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden">
        <span
          className="watermark absolute -right-8 -top-16 hidden text-[24rem] font-bold md:block"
          aria-hidden="true"
        >
          हि
        </span>
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
          <div>
            <p className="badge">Live classes · Expert tutors · Hindi only</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Learn Hindi from experts, <span className="text-orange-700">live.</span>
            </h1>
            <p className="hindi mt-3 text-xl font-semibold text-orange-800">विशेषज्ञों से हिंदी सीखें</p>
            <p className="mt-5 max-w-xl text-lg text-stone-600">
              Small-group classes with expert tutors who correct your pronunciation as you speak, explain the reason
              behind the grammar and take you from your first words to confident conversation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className="btn-primary px-6 py-3 text-base">
                Book a free demo class
              </Link>
              <Link href="/experts" className="btn-secondary px-6 py-3 text-base">
                Meet the experts
              </Link>
            </div>
            <ul className="mt-8 grid max-w-xl gap-x-6 gap-y-2 text-sm text-stone-700 sm:grid-cols-2">
              {heroPoints.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Icon name="check" className="h-4 w-4 shrink-0 text-orange-700" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Illustration of a class: decorative */}
          <div className="mx-auto w-full max-w-md" aria-hidden="true">
            <div className="rounded-3xl border border-orange-200 bg-white p-7 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="badge">Example class</span>
                <span className="text-xs text-stone-500">A1 · Beginner</span>
              </div>
              <p className="hindi mt-6 text-6xl font-bold text-orange-700">नमस्ते</p>
              <p className="text-sm text-stone-500">namaste · hello</p>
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
            <div className="relative -mt-5 max-w-[17.5rem] rounded-2xl bg-stone-900 p-4 text-sm text-stone-100 shadow-xl sm:-ml-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-orange-300">Expert tip</p>
              <p className="mt-1 leading-relaxed">
                <span className="hindi font-semibold text-white">कल</span> means both yesterday and tomorrow. The
                verb tells you which: <span className="hindi text-white">कल मैं गया था</span> or{" "}
                <span className="hindi text-white">कल मैं जाऊँगा</span>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why experts */}
      <section id="why-experts" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">Why an expert</p>
        <h2 className="section-title mt-2">Hindi looks simple until you try to speak it</h2>
        <p className="section-lead">
          An expert shows you what apps and textbooks skip: how it should sound, why it works that way and how people
          really say it.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyExperts.map((w) => (
            <div key={w.title} className="card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-700 ring-1 ring-orange-100">
                <Icon name={w.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-stone-900">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Is this for you */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-orange-50 p-7 ring-1 ring-orange-100">
            <h2 className="text-2xl font-bold text-stone-900">This is for you if&hellip;</h2>
            <ul className="mt-5 space-y-3">
              {goodFit.map((t) => (
                <li key={t} className="flex gap-3 text-stone-800">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-700 text-white">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-7 ring-1 ring-stone-200">
            <h2 className="text-2xl font-bold text-stone-900">It may not be for you if&hellip;</h2>
            <ul className="mt-5 space-y-3">
              {notFit.map((t) => (
                <li key={t} className="flex gap-3 text-stone-700">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-200 text-stone-600">
                    <Icon name="x" className="h-3.5 w-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-stone-600">
              Not sure? A free demo class is the quickest way to find out.
            </p>
          </div>
        </div>
      </section>

      {/* Experts (only once at least one profile is published) */}
      {experts.length > 0 && (
        <section id="experts" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Your tutors</p>
              <h2 className="section-title mt-2">Meet your Hindi experts</h2>
              <p className="section-lead">Know who you are learning from before you book.</p>
            </div>
            <Link href="/experts" className="inline-flex items-center gap-1.5 font-semibold text-orange-700 hover:underline">
              All experts <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {experts.map((e) => (
              <ExpertCard key={e.id} expert={e} />
            ))}
          </div>
        </section>
      )}

      {/* Learning path */}
      <section id="path" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">Learning path</p>
        <h2 className="section-title mt-2">From first words to fluent conversation</h2>
        <p className="section-lead">
          Four levels based on the international CEFR scale. At each one you will be able to say something new.
        </p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_PATH.map((l) => (
            <li key={l.level} className="card flex flex-col">
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-extrabold text-orange-700">{l.level}</span>
                <span className="text-sm font-medium text-stone-600">{LEVEL_LABELS[l.level]}</span>
              </div>
              <p className="mt-3 min-h-[4.5rem] text-sm leading-relaxed text-stone-700">{l.can}</p>
              <div className="mt-4 flex-1 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-100">
                <p className="hindi text-lg font-medium text-stone-900">{l.hindi}</p>
                <p className="mt-1 text-xs text-stone-500">{l.roman}</p>
                <p className="mt-0.5 text-xs text-stone-600">{l.english}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          <Link href="/courses" className="inline-flex items-center gap-1.5 font-semibold text-orange-700 hover:underline">
            Browse courses <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </p>
      </section>

      {/* Who learns with us */}
      <section id="who-its-for" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">Who learns with us</p>
        <h2 className="section-title mt-2">Different goals, one expert-led approach</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {audiences.map((a, i) => (
            <div key={a.title} className={`card ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-700 ring-1 ring-orange-100">
                <Icon name={a.icon} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-stone-900">{a.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">How it works</p>
        <h2 className="section-title mt-2">Start with a free demo class</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="card">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-stone-900">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">FAQ</p>
        <h2 className="section-title mt-2">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-stone-900 marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span className="text-orange-700 transition group-open:rotate-45" aria-hidden="true">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="relative overflow-hidden rounded-3xl bg-stone-900 px-8 py-14 text-center text-white">
          <span
            className="hindi pointer-events-none absolute -bottom-10 left-6 select-none text-[12rem] font-bold leading-none text-white/5"
            aria-hidden="true"
          >
            हि
          </span>
          <h2 className="relative text-3xl font-extrabold sm:text-4xl">Ready to learn Hindi from an expert?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-stone-300">
            Book a free demo class. No payment needed, and you will get a level recommendation from your tutor.
          </p>
          <Link href="/demo" className="btn-primary relative mt-7 px-7 py-3 text-base">
            Book a free demo class
          </Link>
        </div>
      </section>
    </>
  );
}
