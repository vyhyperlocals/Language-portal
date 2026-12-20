/** The speaking feedback rubric: five criteria, each scored 1 to 5. */
export const RUBRIC = [
  { key: "pronunciation", label: "Pronunciation", hint: "Sounds, stress and clarity" },
  { key: "fluency", label: "Fluency", hint: "Pace, pauses and flow" },
  { key: "grammar", label: "Grammar", hint: "Agreement, tenses and postpositions" },
  { key: "vocabulary", label: "Vocabulary and register", hint: "The right words at the right level of formality" },
  { key: "task", label: "Task completion", hint: "Did the answer do what the task asked?" },
] as const;

export const SCALE = [
  { value: 1, label: "Needs work" },
  { value: 2, label: "Developing" },
  { value: 3, label: "Good" },
  { value: 4, label: "Strong" },
  { value: 5, label: "Excellent" },
] as const;

export type Rubric = Partial<Record<(typeof RUBRIC)[number]["key"], number>>;
