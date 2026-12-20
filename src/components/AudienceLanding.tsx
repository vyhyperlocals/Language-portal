import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { DevanagariField } from "@/components/canvas/DevanagariField";
import { formatHours } from "@/lib/format";
import { getCoreCourse } from "@/lib/courses";
import { LEVEL_LABELS, site } from "@/config/site";
import type { Audience } from "@/config/audiences";

/** One search-friendly landing page for a specific kind of learner. */
export async function AudienceLanding({ a }: { a: Audience }) {
  const core = await getCoreCourse(site.coreCourseSlug);
  const demoHref = `/demo?segment=${a.segment}`;

  return (
    <>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden">
        <DevanagariField variant="light" density={0.8} />
        <div className="anim-fade-up relative mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="eyebrow">{a.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-navy-900 sm:text-5xl">
            {a.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-stone-700">{a.lead}</p>
          <p className="gold-ribbon mt-6 inline-block rounded-xl px-6 py-2.5 font-display text-base font-semibold text-navy-900 sm:text-lg">
            Ph.D. &amp; Former Assistant Professor at the University Level
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={demoHref} className="btn-primary px-6 py-3 text-base">Book a free demo class</Link>
            <a href={site.phone.href} className="btn-gold px-6 py-3 text-base">
              <Icon name="phone" className="h-4 w-4" />
              Call {site.phone.display}
            </a>
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <p className="eyebrow">What you will be able to do</p>
        <h2 className="section-title mt-2">Clear outcomes, not just vocabulary</h2>
        <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {a.outcomes.map((o, i) => (
            <Reveal as="li" key={o} delay={(i % 6) * 60} className="flex gap-3 text-stone-800">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-orange-300">
                <Icon name="check" className="h-3.5 w-3.5" />
              </span>
              {o}
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Syllabus */}
      <section id="syllabus" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16">
        <p className="eyebrow">Your syllabus</p>
        <h2 className="section-title mt-2">Four modules, one clear path</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-2">
          {a.modules.map((m, i) => (
            <Reveal as="li" key={m.title} delay={(i % 2) * 100} className="card card-lift">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-orange-300">
                  {i + 1}
                </span>
                <h3 className="font-display text-lg font-bold text-navy-900">{m.title}</h3>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-stone-700">
                {m.items.map((it) => (
                  <li key={it} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
                    {it}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ol>

        {core && (
          <Link
            href={`/courses/${core.course.slug}`}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-orange-50 p-6 ring-1 ring-orange-200 transition hover:ring-orange-400"
          >
            <div>
              <p className="eyebrow">The core programme</p>
              <p className="mt-1 font-display text-xl font-bold text-navy-900">{core.course.title}</p>
              <p className="mt-1 text-sm text-stone-600">
                {LEVEL_LABELS[core.course.level] ?? core.course.level} ({core.course.level})
                {core.stats.lessons > 0 && ` · ${core.stats.lessons} lessons`}
                {core.stats.minutes > 0 && ` · ${formatHours(core.stats.minutes)} of lesson material`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-semibold text-orange-800">
              See the full course <Icon name="arrow" className="h-4 w-4" />
            </span>
          </Link>
        )}
      </section>

      {/* A taste of the lessons */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <p className="eyebrow">A taste of the lessons</p>
        <h2 className="section-title mt-2">Sentences you will be using</h2>
        <div className="mt-8 overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="min-w-full divide-y divide-stone-200 text-left">
            <thead className="bg-orange-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-orange-800">Hindi</th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-orange-800">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {a.phrases.map((p) => (
                <tr key={p.hindi}>
                  <td className="hindi px-4 py-3 text-lg font-medium text-stone-900" lang="hi">{p.hindi}</td>
                  <td className="px-4 py-3 text-stone-700">{p.english}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Why this approach */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="grid gap-5 md:grid-cols-3">
          {a.points.map((p, i) => (
            <Reveal key={p.title} delay={i * 100} className="card card-lift">
              <h3 className="font-display text-lg font-bold text-navy-900">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h2 className="section-title">Questions</h2>
        <div className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {a.faqs.map((f) => (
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

      {/* Call to action */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-950 px-8 py-12 text-center text-white ring-2 ring-orange-400/60">
          <h2 className="font-display text-3xl font-bold">Start with a free demo class</h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-100">
            Meet your tutor, try a live lesson and get a level recommendation. No payment is needed.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={demoHref}
              className="inline-flex items-center justify-center rounded-lg bg-orange-300 px-6 py-3 text-base font-semibold text-navy-950 transition hover:bg-orange-200"
            >
              Book a free demo class
            </Link>
            <a
              href={site.phone.href}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-300 px-6 py-3 text-base font-semibold text-orange-100 transition hover:bg-white/10"
            >
              <Icon name="phone" className="h-4 w-4" />
              {site.phone.display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
