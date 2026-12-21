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
  email_notifications: boolean;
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
  price_on_request: boolean;
  outcomes: string[];
  certificate: boolean;
  live_sessions_included: number | null;
  live_session_minutes: number | null;
  live_package_note: string | null;
  status: "draft" | "published";
  created_at: string;
}

export interface LessonResource {
  title: string;
  url: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  position: number;
  title: string;
  kind: "video" | "reading" | "quiz" | "speaking";
  content: string | null;
  video_url: string | null;
  audio_url: string | null;
  transcript: string | null;
  resources: LessonResource[];
  module: string | null;
  duration_min: number | null;
  is_preview: boolean;
}

export interface QuizQuestion {
  id: string;
  lesson_id: string;
  position: number;
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  follow_up: string | null;
}

export interface LessonMessage {
  id: string;
  course_id: string;
  lesson_id: string | null;
  learner_id: string;
  author_id: string | null;
  author_name: string | null;
  author_role: Role;
  body: string;
  created_at: string;
}

export interface SyllabusItem {
  id: string;
  course_id: string;
  position: number;
  title: string;
  kind: Lesson["kind"];
  duration_min: number | null;
  is_preview: boolean;
  has_video?: boolean;
  has_audio?: boolean;
  has_quiz?: boolean;
  module?: string | null;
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
  status: "new" | "contacted" | "demo_booked" | "demo_done" | "converted" | "closed";
  follow_up_on: string | null;
  source_page: string | null;
  landing_page: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  created_at: string;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  author_name: string | null;
  body: string;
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
