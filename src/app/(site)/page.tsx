import Link from "next/link";
import { LEVEL_LABELS, LEVEL_PATH, site } from "@/config/site";
import { getPublishedExperts } from "@/lib/experts";
import { ExpertCard } from "@/components/ExpertCard";
import { BookStack, Skyline } from "@/components/HeroArt";
import { Icon, type IconName } from "@/components/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { Parallax } from "@/components/motion/Parallax";
import { CountUp } from "@/components/motion/CountUp";
import { Marquee } from "@/components/motion/Marquee";
import { DevanagariField } from "@/components/canvas/DevanagariField";
import { TraceBoard } from "@/components/canvas/TraceBoard";
import { getCoreCourse } from "@/lib/courses";

// Experts come from the database, so render on every request.
export const dynamic = "force-dynamic";

const marqueeWords = [
  { hindi: "नमस्ते", english: "hello" },
  { hindi: "धन्यवाद", english: "thank you" },
  { hindi: "स्वागत", english: "welcome" },
  { hindi: "सहयोग", english: "cooperation" },
  { hindi: "साझेदारी", english: "partnership" },
  { hindi: "विश्वास", english: "trust" },
  { hindi: "संवाद", english: "dialogue" },
  { hindi: "सम्मान", english: "respect" },
  { hindi: "मित्रता", english: "friendship" },
  { hindi: "शुभकामनाएँ", english: "best wishes" },
];

const heroPoints = [
  "Personal attention, built around your goals",
  "Structured, from basics to advanced",
  "Practical conversation for real life and work",
  "Cultural insight into India",
];

const pillars: { icon: IconName; title: string; body: string }[] = [
  { icon: "chat", title: "Personalized attention", body: "Tailored learning as per your goals and needs." },
  { icon: "book", title: "Structured curriculum", body: "From basics to advanced language skills." },
  { icon: "users", title: "Practical conversation", body: "Build confidence for real-life and professional use." },
  { icon: "landmark", title: "Cultural insights", body: "Understand India's heritage, traditions and values." },
  { icon: "globe", title: "Ideal for diplomats & business leaders", body: "Enhance your global engagement with India." },
];

const whyAcademic: { icon: IconName; title: string; body: string }[] = [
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
    body: "आप, तुम or तू? Choosing well is the difference between polite and awkward. It matters most in formal and diplomatic settings, and it is taught through real situations.",
  },
  {
    icon: "compass",
    title: "A path, not a pile of lessons",
    body: "Levels from A1 to B2 and a clear next step, so every lesson builds on the last and you always know what to practise.",
  },
];

const goodFit = [
  "You want an experienced academic to correct your pronunciation and answer your questions.",
  "You prefer personal attention to tapping through exercises alone.",
  "You want a clear path and a tutor who tells you what to practise next.",
  "You need Hindi for diplomacy, business or a life in India.",
];

const notFit = [
  "You only want a free, self-paced app with no tutor.",
  "You are looking for a language other than Hindi. We teach Hindi only.",
  "You never want to attend a live lesson.",
];

const audiences: { icon: IconName; title: string; body: string; href?: string }[] = [
  {
    icon: "landmark",
    title: "Diplomats and embassy staff",
    body: "Formal register, protocol vocabulary and confident speaking for official settings.",
    href: "/diplomats",
  },
  {
    icon: "briefcase",
    title: "Business leaders and professionals",
    body: "Hindi for meetings, negotiations and building relationships with colleagues, clients and partners in India.",
    href: "/business",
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
  {
    icon: "cap",
    title: "College students",
    body: "Structured levels with regular speaking practice for exams, exchanges and campus life.",
  },
];

const steps = [
  {
    n: "1",
    title: "Book a free demo class",
    body: "Meet your tutor, try a live lesson and tell us your goal. You can also simply call us.",
  },
  {
    n: "2",
    title: "Get a plan built around you",
    body: "Your tutor recommends where to start and shapes the lessons around your goals and schedule.",
  },
  {
    n: "3",
    title: "Learn live, practise anywhere",
    body: "Join live lessons, then revise with lessons and recordings and track your progress on your dashboard.",
  },
];

const faqs = [
  {
    q: "Who will teach me?",
    a: "An experienced academic: a Ph.D. and former Assistant Professor at the university level. The tutor's profile is on the Experts page, and your free demo class is with the tutor, who will recommend your level.",
  },
  {
    q: "Is it personal tuition?",
    a: "Personal attention is our focus. Lessons are planned around your goals and needs. Call us or send a message and we will discuss what suits you best.",
  },
  {
    q: "Where do lessons take place?",
    a: `Lessons are held live online, so you can learn from anywhere, with class links and recordings on your dashboard. We are based at ${site.address.line}. Call us to ask about other arrangements.`,
  },
  {
    q: "Do you teach other languages?",
    a: "No. We teach only Hindi, which lets us go deep on pronunciation, grammar, culture and how Hindi is really spoken.",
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
    a: "Lesson times are displayed in your own time zone. Tell us where you are when you book a demo and we will find a time that works.",
  },
  {
    q: "What if I miss a lesson?",
    a: "The recording is added to your dashboard after the lesson, so you can catch up.",
  },
  {
    q: "How do I pay?",
    a: "Online payment is being added. Until then, call us or send a message and we will help you enrol.",
  },
];

export default async function HomePage() {
  const [experts, core] = await Promise.all([getPublishedExperts(3), getCoreCourse(site.coreCourseSlug)]);
  const stats =
    core && core.stats.lessons > 0
      ? [
          { n: core.stats.lessons, suffix: "", label: "Video lessons in our flagship course" },
          ...(core.stats.modules > 0 ? [{ n: core.stats.modules, suffix: "", label: "Modules, from basics to advanced" }] : []),
          ...(core.stats.minutes >= 60 ? [{ n: Math.round(core.stats.minutes / 60), suffix: "+", label: "Hours of guided learning" }] : []),
          ...(core.stats.quizzes > 0 ? [{ n: core.stats.quizzes, suffix: "", label: "Lessons with a quiz and follow-up questions" }] : []),
        ]
      : [];

  return (
    <>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden">
        <DevanagariField variant="light" density={0.8} />
        <span className="anim-drift pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-300/25 blur-3xl" aria-hidden="true" />
        <span className="anim-drift pointer-events-none absolute -left-24 top-1/2 h-72 w-72 rounded-full bg-navy-200/30 blur-3xl [animation-delay:-6s]" aria-hidden="true" />
        <Parallax speed={0.06} className="pointer-events-none absolute -left-4 bottom-0">
          <Skyline className="h-40 w-[56rem] max-w-none text-orange-700/[0.06]" />
        </Parallax>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
          <div>
            <h1>
              <span className="anim-fade-up flex items-center gap-4 font-display text-lg font-semibold uppercase tracking-[0.5em] text-navy-900 sm:text-xl">
                <span className="h-px w-10 bg-orange-400 sm:w-16" aria-hidden="true" />
                Learn
                <span className="h-px w-10 bg-orange-400 sm:w-16" aria-hidden="true" />
              </span>
              <span className="gold-text gold-shimmer anim-fade-up mt-1 block font-display text-[5.5rem] font-black uppercase leading-[0.95] tracking-tight sm:text-[8rem] lg:text-[9.5rem]">
                Hindi
              </span>
              <span style={{ "--d": "0.3s" } as React.CSSProperties} className="anim-fade-up mt-2 block font-display text-lg font-bold uppercase tracking-[0.14em] text-navy-900 sm:text-2xl">
                from an experienced academic
              </span>
            </h1>

            <p style={{ "--d": "0.45s" } as React.CSSProperties} className="anim-fade-up gold-ribbon mt-6 inline-block rounded-xl px-6 py-3 text-center font-display text-lg font-semibold text-navy-900 sm:px-10 sm:text-xl">
              Ph.D. &amp; Former Assistant Professor
              <span className="block">at the University Level</span>
            </p>

            <div style={{ "--d": "0.6s" } as React.CSSProperties} className="anim-fade-up mt-5 max-w-xl rounded-3xl bg-navy-900 px-6 py-4 text-center text-white ring-2 ring-orange-400/70">
              <p className="font-display text-sm font-bold uppercase tracking-[0.12em] sm:text-lg">
                Specially for embassies, diplomats &amp; business leaders
              </p>
              <p className="mt-1 flex items-center justify-center gap-3 text-xs font-medium uppercase tracking-[0.3em] text-orange-300">
                <span className="h-px w-8 bg-orange-400/70" aria-hidden="true" />
                Personal tuition
                <span className="h-px w-8 bg-orange-400/70" aria-hidden="true" />
              </p>
            </div>

            <div style={{ "--d": "0.75s" } as React.CSSProperties} className="anim-fade-up mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className="btn-primary px-6 py-3 text-base">
                Book a free demo class
              </Link>
              <a href={site.phone.href} className="btn-gold px-6 py-3 text-base">
                <Icon name="phone" className="h-4 w-4" />
                Call {site.phone.display}
              </a>
            </div>
          </div>

          <TiltCard className="anim-fade-in">
          <div className="anim-float relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-navy-950 p-8 text-white shadow-xl ring-2 ring-orange-400/60">
            <p className="font-display text-2xl font-medium italic leading-snug text-orange-100 sm:text-3xl">
              Authentic Learning.
              <br />
              Deep Understanding.
              <br />
              Real Communication.
            </p>
            <div className="my-5 flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-orange-400/60" />
              <span className="h-2 w-2 rotate-45 bg-orange-400" />
              <span className="h-px flex-1 bg-orange-400/60" />
            </div>
            <BookStack className="mx-auto w-full max-w-sm" />
            <p className="mt-3 text-center font-display text-sm italic text-orange-200">
              Learn Hindi&hellip; open doors to a richer world.
            </p>
          </div>
          </TiltCard>
        </div>
        <ul style={{ "--d": "0.9s" } as React.CSSProperties} className="anim-fade-up relative mx-auto grid max-w-6xl gap-x-6 gap-y-2 px-4 pb-10 text-sm text-stone-700 sm:grid-cols-2 lg:grid-cols-4">
          {heroPoints.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
              {p}
            </li>
          ))}
        </ul>
      </section>

      {/* Words that open doors */}
      <div className="border-y border-orange-200 bg-white py-4" aria-label="Examples of Hindi words you will learn">
        <Marquee items={marqueeWords} />
      </div>

      {/* Real numbers from the flagship course */}
      {stats.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14" aria-label="Flagship course at a glance">
          <dl className="grid gap-px overflow-hidden rounded-2xl bg-orange-200 shadow-sm ring-1 ring-orange-200 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-white p-6 text-center">
                <dd className="font-display text-5xl font-black text-navy-900">
                  <CountUp to={s.n} suffix={s.suffix} />
                </dd>
                <dt className="mt-1 text-sm text-stone-600">{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Five pillars from the flyer */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 70} className="h-full">
            <div data-spotlight className="card-lift h-full rounded-2xl border border-orange-200 bg-white p-5 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-orange-400 bg-orange-50 text-orange-700">
                <Icon name={p.icon} className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-sm font-bold uppercase leading-snug tracking-[0.08em] text-navy-900">
                {p.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{p.body}</p>
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why an academic */}
      <section id="why-experts" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">Why an academic</p>
        <h2 className="section-title mt-2">Hindi looks simple until you try to speak it</h2>
        <p className="section-lead">
          An experienced academic shows you what apps and textbooks skip: how it should sound, why it works that way
          and how people really say it.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyAcademic.map((w, i) => (
            <Reveal key={w.title} delay={i * 80} className="h-full">
            <div data-spotlight className="card card-lift h-full">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-700 ring-1 ring-orange-200">
                <Icon name={w.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{w.body}</p>
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Try it: trace a letter on a canvas */}
      <section id="try-hindi" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal variant="left">
            <p className="eyebrow">Try it now</p>
            <h2 className="section-title mt-2">Write your first Hindi letters</h2>
            <p className="section-lead">
              Devanagari looks hard until you pick up a pen. Pick a letter, follow the dotted outline and see how
              it is built. It takes a minute.
            </p>
            <ul className="mt-6 space-y-2 text-stone-700">
              <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-orange-700" />Read how each sound is made, in plain English.</li>
              <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-orange-700" />Works with a mouse, a finger or a stylus.</li>
              <li className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-orange-700" />Beginner courses teach the whole script from lesson one.</li>
            </ul>
            <Link href="/demo" className="btn-primary mt-8 px-6 py-3 text-base">Learn the full script in a free demo</Link>
          </Reveal>
          <Reveal variant="right">
            <TraceBoard />
          </Reveal>
        </div>
      </section>

      {/* Is this for you */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal variant="left">
          <div className="h-full rounded-2xl bg-orange-50 p-7 ring-1 ring-orange-200">
            <h2 className="font-display text-2xl font-bold text-navy-900">This is for you if&hellip;</h2>
            <ul className="mt-5 space-y-3">
              {goodFit.map((t) => (
                <li key={t} className="flex gap-3 text-stone-800">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-orange-300">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          </Reveal>
          <Reveal variant="right">
          <div className="h-full rounded-2xl bg-white p-7 ring-1 ring-stone-200">
            <h2 className="font-display text-2xl font-bold text-navy-900">It may not be for you if&hellip;</h2>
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
            <p className="mt-6 text-sm text-stone-600">Not sure? A free demo class is the quickest way to find out.</p>
          </div>
          </Reveal>
        </div>
      </section>

      {/* Tutor profiles (only once at least one is published) */}
      {experts.length > 0 && (
        <section id="experts" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Your tutor</p>
              <h2 className="section-title mt-2">{experts.length === 1 ? "Meet your tutor" : "Meet your Hindi experts"}</h2>
              <p className="section-lead">Know who you are learning from before you book.</p>
            </div>
            <Link href="/experts" className="inline-flex items-center gap-1.5 font-semibold text-orange-700 hover:underline">
              {experts.length === 1 ? "Full profile" : "All experts"} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {experts.map((e, i) => (
              <Reveal key={e.id} delay={i * 90} className="h-full">
                <ExpertCard expert={e} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Learning path */}
      <section id="path" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">Structured curriculum</p>
        <h2 className="section-title mt-2">From basics to advanced</h2>
        <p className="section-lead">
          Four levels based on the international CEFR scale. At each one you will be able to say something new.
        </p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_PATH.map((l, i) => (
            <Reveal as="li" key={l.level} delay={i * 100} variant="scale" className="h-full">
            <div data-spotlight className="card card-lift flex h-full flex-col">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-4xl font-black text-orange-700">{l.level}</span>
                <span className="text-sm font-medium text-stone-600">{LEVEL_LABELS[l.level]}</span>
              </div>
              <p className="mt-3 min-h-[4.5rem] text-sm leading-relaxed text-stone-700">{l.can}</p>
              <div className="mt-4 flex-1 rounded-xl bg-orange-50/60 p-4 ring-1 ring-orange-100">
                <p className="hindi text-lg font-medium text-stone-900">{l.hindi}</p>
                <p className="mt-1 text-xs text-stone-500">{l.roman}</p>
                <p className="mt-0.5 text-xs text-stone-600">{l.english}</p>
              </div>
            </div>
            </Reveal>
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
        <h2 className="section-title mt-2">Different goals, one personal approach</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {audiences.map((a, i) => (
            <Reveal key={a.title} delay={i * 70} className={`h-full ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}>
            <div data-spotlight className="card card-lift h-full">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-700 ring-1 ring-orange-200">
                <Icon name={a.icon} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{a.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{a.body}</p>
              {a.href && (
                <Link href={a.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:underline">
                  See the syllabus <Icon name="arrow" className="h-4 w-4" />
                </Link>
              )}
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <p className="eyebrow">How it works</p>
        <h2 className="section-title mt-2">Start with a free demo class</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 120} className="h-full">
            <div data-spotlight className="card card-lift h-full">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-orange-300">
                {s.n}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{s.body}</p>
            </div>
            </Reveal>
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

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <Reveal variant="scale">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-800 to-navy-950 px-8 py-12 text-white ring-2 ring-orange-400/60">
          <DevanagariField variant="dark" />
          <span
            className="hindi pointer-events-none absolute -bottom-12 right-4 select-none text-[14rem] font-bold leading-none text-orange-300/10"
            aria-hidden="true"
          >
            हि
          </span>
          <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Learn Hindi. Open doors to a richer world.</h2>
              <p className="mt-3 max-w-xl text-navy-100">
                Book a free demo class, or call us to talk about your goals. No payment is needed for the demo.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/demo" className="inline-flex items-center justify-center rounded-lg bg-orange-300 px-6 py-3 text-base font-semibold text-navy-950 transition hover:bg-orange-200">
                  Book a free demo class
                </Link>
              </div>
            </div>
            <ul className="space-y-4 rounded-2xl bg-white/5 p-6 ring-1 ring-orange-300/30">
              <li className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-orange-400 text-orange-300">
                  <Icon name="phone" className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">Contact for details</span>
                  <a href={site.phone.href} className="font-display text-2xl font-bold hover:text-orange-200">
                    {site.phone.display}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-orange-400 text-orange-300">
                  <Icon name="pin" className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-orange-300">Location</span>
                  <a href={site.address.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-orange-200">
                    {site.address.street}
                    <br />
                    {site.address.city} – {site.address.postalCode}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </div>
        </Reveal>
      </section>
    </>
  );
}
