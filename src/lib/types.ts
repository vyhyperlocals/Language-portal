export type Role = "learner" | "tutor" | "admin";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: Role;
  segment: string | null;
  country: string | null;
  timezone: string | null;
  goal: string | null;
  level: string | null;
  created_at: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  level: string;
  audience: string[];
  price_inr: number;
  price_usd: number;
  status: "draft" | "published";
  created_at: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  position: number;
  title: string;
  kind: "video" | "reading" | "quiz" | "speaking";
  content: string | null;
  video_url: string | null;
  duration_min: number | null;
  is_preview: boolean;
}

export interface SyllabusItem {
  id: string;
  course_id: string;
  position: number;
  title: string;
  kind: Lesson["kind"];
  duration_min: number | null;
  is_preview: boolean;
}

export interface Cohort {
  id: string;
  course_id: string;
  title: string;
  tutor_id: string | null;
  starts_on: string | null;
  ends_on: string | null;
  capacity: number;
  schedule_note: string | null;
  status: "open" | "running" | "completed" | "cancelled";
}

export interface LiveSession {
  id: string;
  cohort_id: string;
  title: string;
  starts_at: string;
  duration_min: number;
  meeting_url: string | null;
  recording_url: string | null;
  notes: string | null;
}

export interface Lead {
  id: string;
  kind: "demo" | "enroll" | "contact";
  full_name: string;
  email: string;
  whatsapp: string | null;
  segment: string | null;
  country: string | null;
  interest: string | null;
  message: string | null;
  status: "new" | "contacted" | "converted" | "closed";
  created_at: string;
}

export interface ExpertProfile {
  id: string;
  profile_id: string | null;
  slug: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  credentials: string[];
  specialties: string[];
  languages: string[];
  experience_years: number | null;
  photo_url: string | null;
  is_published: boolean;
  position: number;
}
