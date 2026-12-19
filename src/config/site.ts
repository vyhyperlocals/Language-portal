// Placeholder brand name: change it here and it updates everywhere.
export const site = {
  name: "Hindi Academy",
  tagline: "Live Hindi classes with expert tutors",
  description:
    "Learn to speak Hindi with small-group live classes, recorded lessons and a personal learning dashboard. For working professionals, students, diplomats, NRIs and international learners.",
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
