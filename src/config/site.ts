// Brand name and copy: change it here and it updates everywhere.
export const site = {
  name: "Hindi Universe Live",
  tagline: "Learn Hindi from expert tutors",
  description:
    "Live, small-group Hindi classes taught by expert tutors. A clear path from your first words (A1) to confident conversation (B2), with personal feedback in every class. For working professionals, students, diplomats, NRIs and international learners.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "",
};

export const SEGMENTS = [
  { value: "professional", label: "Working professional" },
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
