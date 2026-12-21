export const STAGES = [
  { value: "new", label: "New", hint: "Just arrived" },
  { value: "contacted", label: "Contacted", hint: "We have replied" },
  { value: "demo_booked", label: "Demo booked", hint: "Class scheduled" },
  { value: "demo_done", label: "Demo done", hint: "Deciding" },
  { value: "converted", label: "Enrolled", hint: "Won" },
  { value: "closed", label: "Closed", hint: "Not going ahead" },
] as const;

export type Stage = (typeof STAGES)[number]["value"];
export const stageLabel = (v: string) => STAGES.find((s) => s.value === v)?.label ?? v;
export const nextStage = (v: string): Stage | null => {
  const i = STAGES.findIndex((s) => s.value === v);
  // Closed is a side exit; the forward path runs New → Contacted → Demo booked → Demo done → Enrolled.
  return i >= 0 && i < 4 ? STAGES[i + 1].value : null;
};
