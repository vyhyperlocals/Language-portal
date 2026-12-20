-- Speaking tasks recorded in the browser, a rubric for tutor feedback, "resolved" state for support
-- threads and quick-reply templates.

create function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('tutor', 'admin') from public.profiles where id = auth.uid()), false)
$$;
revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

------------------------------------------------------------------------
-- Private storage for speaking recordings: one folder per learner
-- Path: <learner id>/<lesson id>/<file>
------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'speaking', 'speaking', false, 15728640,
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/aac', 'audio/x-m4a']
)
on conflict (id) do nothing;

create policy speaking_upload_own on storage.objects for insert to authenticated
  with check (
    bucket_id = 'speaking'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (storage.foldername(name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.is_enrolled_in_course(public.lesson_course(((storage.foldername(name))[2])::uuid))
  );

create policy speaking_read on storage.objects for select to authenticated
  using (
    bucket_id = 'speaking'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or ((storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          and public.tutor_teaches_learner(((storage.foldername(name))[1])::uuid))
    )
  );

create policy speaking_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'speaking' and (storage.foldername(name))[1] = auth.uid()::text);

------------------------------------------------------------------------
-- Speaking submissions with rubric feedback
------------------------------------------------------------------------
create table public.speaking_submissions (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses(id) on delete cascade,
  lesson_id    uuid not null references public.lessons(id) on delete cascade,
  learner_id   uuid not null references public.profiles(id) on delete cascade,
  audio_path   text not null check (char_length(audio_path) <= 300),
  mime         text check (mime is null or char_length(mime) <= 60),
  duration_sec integer check (duration_sec is null or duration_sec between 0 and 3600),
  learner_note text check (learner_note is null or char_length(learner_note) <= 1000),
  status       text not null default 'submitted' check (status in ('submitted', 'reviewed')),
  rubric       jsonb check (rubric is null or jsonb_typeof(rubric) = 'object'),
  feedback     text check (feedback is null or char_length(feedback) <= 4000),
  reviewed_by  uuid references public.profiles(id) on delete set null,
  reviewed_at  timestamptz,
  created_at   timestamptz not null default now()
);
create index speaking_submissions_learner_idx on public.speaking_submissions (learner_id, lesson_id, created_at desc);
create index speaking_submissions_queue_idx on public.speaking_submissions (course_id, status, created_at desc);

alter table public.speaking_submissions enable row level security;

create policy speaking_select on public.speaking_submissions for select to authenticated
  using (learner_id = auth.uid() or public.is_admin() or public.tutor_teaches_course(course_id));

create policy speaking_insert_own on public.speaking_submissions for insert to authenticated
  with check (
    learner_id = auth.uid()
    and status = 'submitted' and rubric is null and feedback is null and reviewed_by is null and reviewed_at is null
    and public.is_enrolled_in_course(course_id)
    and public.lesson_course(lesson_id) = course_id
    and audio_path like auth.uid()::text || '/' || lesson_id::text || '/%'
  );

create policy speaking_staff_update on public.speaking_submissions for update to authenticated
  using (public.is_admin() or public.tutor_teaches_course(course_id))
  with check (public.is_admin() or public.tutor_teaches_course(course_id));

create policy speaking_delete_own on public.speaking_submissions for delete to authenticated
  using (learner_id = auth.uid() and status = 'submitted');

grant select, insert, delete on public.speaking_submissions to authenticated;
grant update (status, rubric, feedback, reviewed_by, reviewed_at) on public.speaking_submissions to authenticated;

-- Notify tutors of a new recording, and the learner when feedback arrives.
create function public.notify_on_speaking() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c_slug text;
  l_title text;
  who text;
  r record;
begin
  select slug into c_slug from public.courses where id = new.course_id;
  select title into l_title from public.lessons where id = new.lesson_id;

  if tg_op = 'INSERT' then
    select coalesce(full_name, email, 'A learner') into who from public.profiles where id = new.learner_id;
    for r in
      select distinct c.tutor_id as uid
      from public.enrollments e
      join public.cohorts c on c.id = e.cohort_id
      where e.user_id = new.learner_id and e.course_id = new.course_id and c.tutor_id is not null
    loop
      insert into public.notifications (user_id, kind, title, body, href)
      values (r.uid, 'speaking_feedback', who || ' sent a speaking recording', l_title, '/tutor/speaking/' || new.id);
    end loop;
  elsif new.status = 'reviewed' and (old.status is distinct from 'reviewed' or old.feedback is distinct from new.feedback or old.rubric is distinct from new.rubric) then
    insert into public.notifications (user_id, kind, title, body, href)
    values (
      new.learner_id, 'speaking_feedback',
      'Feedback on your speaking task',
      l_title,
      '/learn/courses/' || c_slug || '/lessons/' || new.lesson_id || '#speaking'
    );
  end if;
  return new;
end;
$$;
revoke all on function public.notify_on_speaking() from public, anon, authenticated;

create trigger speaking_submissions_notify
  after insert or update on public.speaking_submissions
  for each row execute function public.notify_on_speaking();

------------------------------------------------------------------------
-- "Resolved" state of support threads (staff only). A new learner message after resolved_at reopens it.
------------------------------------------------------------------------
create table public.thread_state (
  course_id   uuid not null references public.courses(id) on delete cascade,
  lesson_key  uuid not null default '00000000-0000-0000-0000-000000000000',
  learner_id  uuid not null references public.profiles(id) on delete cascade,
  resolved_at timestamptz not null default now(),
  resolved_by uuid references public.profiles(id) on delete set null,
  primary key (course_id, lesson_key, learner_id)
);
alter table public.thread_state enable row level security;
create policy thread_state_staff on public.thread_state for all to authenticated
  using (public.is_admin() or public.tutor_teaches_course(course_id))
  with check (public.is_admin() or public.tutor_teaches_course(course_id));
grant select, insert, update, delete on public.thread_state to authenticated;

------------------------------------------------------------------------
-- Quick-reply templates: personal (owner set) or shared with the team (owner null, admins only)
------------------------------------------------------------------------
create table public.reply_templates (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid references public.profiles(id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 80),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.reply_templates enable row level security;
create policy templates_select on public.reply_templates for select to authenticated
  using (public.is_staff() and (owner_id is null or owner_id = auth.uid()));
create policy templates_insert on public.reply_templates for insert to authenticated
  with check (
    (owner_id = auth.uid() and public.is_staff())
    or (owner_id is null and public.is_admin())
  );
create policy templates_update on public.reply_templates for update to authenticated
  using ((owner_id = auth.uid() and public.is_staff()) or (owner_id is null and public.is_admin()))
  with check ((owner_id = auth.uid() and public.is_staff()) or (owner_id is null and public.is_admin()));
create policy templates_delete on public.reply_templates for delete to authenticated
  using ((owner_id = auth.uid() and public.is_staff()) or (owner_id is null and public.is_admin()));
grant select, insert, update, delete on public.reply_templates to authenticated;

insert into public.reply_templates (owner_id, title, body) values
  (null, 'Good question', 'Thank you for asking, {name}. That is a good question. The short answer: '),
  (null, 'Please record again', 'Thank you for sending your recording, {name}. Please try once more, a little slower, and pay particular attention to '),
  (null, 'Well done', 'Well done, {name}! Your Hindi is coming along nicely. Your next step is '),
  (null, 'Need more detail', 'Hello {name}, could you tell me a little more? For example, which sentence or word is unclear, and what did you expect it to mean?'),
  (null, 'Bring it to class', 'Hello {name}, this is a great point for our next live class. Please bring this question and we will go through it together.');

------------------------------------------------------------------------
-- Supabase grants broad default privileges on new tables. Reset them so only the narrow grants apply.
-- (Also covers the tables from the learner portal migration.)
------------------------------------------------------------------------
revoke all on public.speaking_submissions from anon, authenticated;
grant select, insert, delete on public.speaking_submissions to authenticated;
grant update (status, rubric, feedback, reviewed_by, reviewed_at) on public.speaking_submissions to authenticated;

revoke all on public.notifications from anon, authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

revoke all on public.calendar_tokens from anon, authenticated;
grant select, insert, update on public.calendar_tokens to authenticated;

revoke all on public.lesson_notes from anon, authenticated;
grant select, insert, update, delete on public.lesson_notes to authenticated;

revoke all on public.thread_state from anon, authenticated;
grant select, insert, update, delete on public.thread_state to authenticated;

revoke all on public.reply_templates from anon, authenticated;
grant select, insert, update, delete on public.reply_templates to authenticated;
