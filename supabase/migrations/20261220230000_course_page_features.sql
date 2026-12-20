-- Course page upgrades: learning outcomes, modules, a live-session package and an optional certificate.

alter table public.courses
  add column outcomes               text[] not null default '{}',
  add column certificate            boolean not null default false,
  add column live_sessions_included integer check (live_sessions_included is null or live_sessions_included between 0 and 500),
  add column live_session_minutes   integer check (live_session_minutes is null or live_session_minutes between 5 and 600),
  add column live_package_note      text check (live_package_note is null or char_length(live_package_note) <= 1000);

-- Lessons can be grouped into modules (shown as an accordion on the course page).
alter table public.lessons
  add column module text check (module is null or char_length(module) <= 120);

create or replace view public.course_syllabus as
  select l.id, l.course_id, l.position, l.title, l.kind, l.duration_min, l.is_preview,
         (l.video_url is not null) as has_video,
         (l.audio_url is not null) as has_audio,
         exists (select 1 from public.quiz_questions q where q.lesson_id = l.id) as has_quiz,
         l.module
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where c.status = 'published';
