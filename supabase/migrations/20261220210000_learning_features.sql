-- Richer lessons (audio, transcript, downloads), quizzes with explanations and follow-up questions,
-- a private support chat between learners and their tutors, and "price on request" courses.

alter table public.courses add column price_on_request boolean not null default false;

alter table public.lessons
  add column audio_url  text check (audio_url is null or audio_url ~ '^https?://'),
  add column transcript text,
  add column resources  jsonb not null default '[]' check (jsonb_typeof(resources) = 'array');

-- Which course a lesson belongs to (used by row level security on quizzes and messages).
create function public.lesson_course(p_lesson uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select course_id from public.lessons where id = p_lesson
$$;
revoke all on function public.lesson_course(uuid) from public, anon;
grant execute on function public.lesson_course(uuid) to authenticated;

------------------------------------------------------------------------
-- Quiz questions: multiple choice, with an explanation and a follow-up question
------------------------------------------------------------------------
create table public.quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  position      integer not null default 0,
  prompt        text not null check (char_length(prompt) between 1 and 1000),
  options       text[] not null check (array_length(options, 1) between 2 and 6),
  correct_index integer not null,
  explanation   text check (explanation is null or char_length(explanation) <= 2000),
  follow_up     text check (follow_up is null or char_length(follow_up) <= 1000),
  created_at    timestamptz not null default now(),
  check (correct_index >= 0 and correct_index < array_length(options, 1))
);
create index quiz_questions_lesson_idx on public.quiz_questions (lesson_id, position);

alter table public.quiz_questions enable row level security;
create policy quiz_select on public.quiz_questions for select to authenticated
  using (
    public.is_admin()
    or public.tutor_teaches_course(public.lesson_course(lesson_id))
    or public.is_enrolled_in_course(public.lesson_course(lesson_id))
  );
create policy quiz_admin_write on public.quiz_questions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.quiz_questions to authenticated;

------------------------------------------------------------------------
-- Support chat: one private thread per learner and lesson (lesson_id null = whole course)
------------------------------------------------------------------------
create table public.lesson_messages (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses(id) on delete cascade,
  lesson_id   uuid references public.lessons(id) on delete cascade,
  learner_id  uuid not null references public.profiles(id) on delete cascade,
  author_id   uuid references public.profiles(id) on delete set null,
  author_name text,
  author_role text not null check (author_role in ('learner', 'tutor', 'admin')),
  body        text not null check (char_length(body) between 1 and 4000),
  created_at  timestamptz not null default now()
);
create index lesson_messages_thread_idx on public.lesson_messages (course_id, learner_id, lesson_id, created_at);
create index lesson_messages_recent_idx on public.lesson_messages (created_at desc);

alter table public.lesson_messages enable row level security;

-- A thread is visible to its learner, to admins and to tutors who teach the course.
create policy messages_select on public.lesson_messages for select to authenticated
  using (learner_id = auth.uid() or public.is_admin() or public.tutor_teaches_course(course_id));

create policy messages_insert on public.lesson_messages for insert to authenticated
  with check (
    author_id = auth.uid()
    and author_role = (select p.role from public.profiles p where p.id = auth.uid())
    and (lesson_id is null or public.lesson_course(lesson_id) = course_id)
    and (
      (learner_id = auth.uid() and public.is_enrolled_in_course(course_id))
      or public.is_admin()
      or public.tutor_teaches_course(course_id)
    )
  );

create policy messages_admin_delete on public.lesson_messages for delete to authenticated
  using (public.is_admin());
grant select, insert, delete on public.lesson_messages to authenticated;

------------------------------------------------------------------------
-- Public syllabus: also say what each lesson contains (titles and flags only, never content)
------------------------------------------------------------------------
create or replace view public.course_syllabus as
  select l.id, l.course_id, l.position, l.title, l.kind, l.duration_min, l.is_preview,
         (l.video_url is not null) as has_video,
         (l.audio_url is not null) as has_audio,
         exists (select 1 from public.quiz_questions q where q.lesson_id = l.id) as has_quiz
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where c.status = 'published';
