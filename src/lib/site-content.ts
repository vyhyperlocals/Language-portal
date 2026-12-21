import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { site } from "@/config/site";

export interface HeroContent {
  eyebrow: string;
  word: string;
  subtitle: string;
  ribbonLine1: string;
  ribbonLine2: string;
  pillTitle: string;
  pillSub: string;
  primaryCta: string;
  points: string[];
  quote: string[];
  cardCaption: string;
}
export interface Faq {
  q: string;
  a: string;
}

export const defaultHero: HeroContent = {
  eyebrow: "Learn",
  word: "Hindi",
  subtitle: "from an experienced academic",
  ribbonLine1: "Ph.D. & Former Assistant Professor",
  ribbonLine2: "at the University Level",
  pillTitle: "Specially for embassies, diplomats & business leaders",
  pillSub: "Personal tuition",
  primaryCta: "Book a free demo class",
  points: [
    "Personal attention, built around your goals",
    "Structured, from basics to advanced",
    "Practical conversation for real life and work",
    "Cultural insight into India",
  ],
  quote: ["Authentic Learning.", "Deep Understanding.", "Real Communication."],
  cardCaption: "Learn Hindi… open doors to a richer world.",
};

export const defaultFaqs: Faq[] = [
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

const text = (v: unknown, fallback: string, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback;
const list = (v: unknown, fallback: string[], n: number, max: number) => {
  if (!Array.isArray(v)) return fallback;
  const out = v.filter((x): x is string => typeof x === "string" && x.trim() !== "").map((x) => x.trim().slice(0, max)).slice(0, n);
  return out.length ? out : fallback;
};

/** Merges whatever an admin saved with the built-in defaults, field by field, so a blank field never breaks the page. */
export function mergeHero(stored: unknown): HeroContent {
  const s = (stored && typeof stored === "object" ? stored : {}) as Record<string, unknown>;
  const d = defaultHero;
  return {
    eyebrow: text(s.eyebrow, d.eyebrow, 40),
    word: text(s.word, d.word, 24),
    subtitle: text(s.subtitle, d.subtitle, 80),
    ribbonLine1: text(s.ribbonLine1, d.ribbonLine1, 80),
    ribbonLine2: text(s.ribbonLine2, d.ribbonLine2, 80),
    pillTitle: text(s.pillTitle, d.pillTitle, 120),
    pillSub: text(s.pillSub, d.pillSub, 60),
    primaryCta: text(s.primaryCta, d.primaryCta, 60),
    points: list(s.points, d.points, 4, 100),
    quote: list(s.quote, d.quote, 3, 60),
    cardCaption: text(s.cardCaption, d.cardCaption, 120),
  };
}

export function mergeFaqs(stored: unknown): Faq[] {
  if (!Array.isArray(stored)) return defaultFaqs;
  const out = stored
    .filter((x): x is { q: string; a: string } => Boolean(x) && typeof x.q === "string" && typeof x.a === "string" && x.q.trim() !== "" && x.a.trim() !== "")
    .map((x) => ({ q: x.q.trim().slice(0, 200), a: x.a.trim().slice(0, 2000) }))
    .slice(0, 30);
  return out.length ? out : defaultFaqs;
}

/** The editable home page text. Falls back to the built-in text when nothing is saved or the database is unreachable. */
export async function getHomeContent(): Promise<{ hero: HeroContent; faqs: Faq[]; customHero: boolean; customFaqs: boolean }> {
  if (!isSupabaseConfigured) return { hero: defaultHero, faqs: defaultFaqs, customHero: false, customFaqs: false };
  try {
    const { data } = await createPublicClient().from("site_content").select("key, value");
    const rows = new Map(((data ?? []) as { key: string; value: unknown }[]).map((r) => [r.key, r.value]));
    return {
      hero: mergeHero(rows.get("hero")),
      faqs: mergeFaqs(rows.get("faqs")),
      customHero: rows.has("hero"),
      customFaqs: rows.has("faqs"),
    };
  } catch {
    return { hero: defaultHero, faqs: defaultFaqs, customHero: false, customFaqs: false };
  }
}
