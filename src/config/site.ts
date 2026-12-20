// Brand name, contact details and main copy: change them here and they update everywhere.
export const site = {
  name: "Hindi Universe Live",
  tagline: "Learn Hindi from an experienced academic",
  description:
    "Personal Hindi tuition from an experienced academic: a Ph.D. and former university Assistant Professor. Lessons tailored to your goals, a structured curriculum from basics to advanced, practical conversation and cultural insight. Specially for embassies, diplomats and business leaders.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "",
  // The flagship programme that the audience landing pages point to.
  coreCourseSlug: "professional-hindi-diplomacy-and-business",
  phone: { display: "97182 05335", href: "tel:+919718205335", intl: "+919718205335" },
  address: {
    street: "BK Dutt Colony, Lodhi Road",
    city: "New Delhi",
    postalCode: "110003",
    line: "BK Dutt Colony, Lodhi Road, New Delhi – 110003",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=BK+Dutt+Colony+Lodhi+Road+New+Delhi+110003",
  },
};

export const SEGMENTS = [
  { value: "professional", label: "Business leader or working professional" },
  { value: "student", label: "College student" },
  { value: "diplomat", label: "Diplomat or embassy staff" },
  { value: "nri", label: "NRI or heritage learner" },
  { value: "foreigner", label: "International learner or expat" },
  { value: "other", label: "Other" },
] as const;

export const LEVELS = ["A1", "A2", "B1", "B2"] as const;

export const LEVEL_LABELS: Record<string, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate",
  B2: "Upper intermediate",
};

/** What a learner can do at each level, with a sample sentence. Used on the home page. */
export const LEVEL_PATH = [
  {
    level: "A1",
    can: "Introduce yourself, read the Devanagari script and handle everyday basics.",
    hindi: "मेरा नाम ___ है।",
    roman: "mera naam ___ hai",
    english: "My name is ___.",
  },
  {
    level: "A2",
    can: "Hold simple conversations about your routine, family, food and travel.",
    hindi: "मैं हर सुबह चाय पीता हूँ।",
    roman: "main har subah chaay peeta hoon",
    english: "I drink tea every morning.",
  },
  {
    level: "B1",
    can: "Handle most work and travel situations and tell a story about the past.",
    hindi: "पिछले साल मैं पहली बार दिल्ली गया था।",
    roman: "pichhle saal main pehli baar Dilli gaya tha",
    english: "Last year I went to Delhi for the first time.",
  },
  {
    level: "B2",
    can: "Discuss ideas, give opinions and speak with fluency and nuance.",
    hindi: "अगर मुझे पहले पता होता, तो मैं ज़रूर आता।",
    roman: "agar mujhe pehle pata hota, to main zaroor aata",
    english: "If I had known earlier, I would definitely have come.",
  },
] as const;
