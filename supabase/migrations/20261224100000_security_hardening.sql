-- Security hardening, from a review of the Supabase security advisors and grants.
-- Only removes privileges the app never uses. Row level security policies are unchanged.

-- 1. TRUNCATE, TRIGGER and REFERENCES are not protected by row level security, and the
--    original tables received them from Supabase's default grants. Nothing needs them.
do $$
declare r record;
begin
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p', 'v')
  loop
    execute format('revoke truncate, trigger, references on public.%I from anon, authenticated', r.relname);
  end loop;
end $$;

-- 2. Signed-out visitors never write to these tables (row level security already blocked it;
--    this removes the grant as well). The leads table is left alone: it has a column-level
--    INSERT grant for the public demo form.
revoke insert, update, delete on
  public.cohorts, public.courses, public.enrollments, public.expert_profiles,
  public.lesson_messages, public.lesson_progress, public.lessons, public.live_sessions,
  public.profiles, public.quiz_questions, public.course_syllabus
from anon;

-- 3. Trigger functions are never called through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;

-- 4. Only used by policies that apply to signed-in users.
revoke execute on function public.tutor_teaches_learner(uuid) from public, anon;
grant execute on function public.tutor_teaches_learner(uuid) to authenticated;
