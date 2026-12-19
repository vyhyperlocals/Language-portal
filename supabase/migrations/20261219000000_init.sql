-- Hindi Academy: initial schema, row level security and helper functions.
-- Run in the Supabase SQL editor, or with `supabase db push`.

------------------------------------------------------------------------
-- Tables
------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  avatar_url  text,
  role        text not null default 'learner' check (role in ('learner', 'tutor', 'admin')),
  segment     text check (segment in ('professional', 'student', 'diplomat', 'nri', 'foreigner', 'other')),
  country     text,
  timezone    text,
  goal        text,
  level       text check (level in ('A1', 'A2', 'B1', 'B2')),
  created_at  timestamptz not null default now()
);

create table public.courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title       text not null,
  subtitle    text,
  description text,
  level       text not null check (level in ('A1', 'A2', 'B1', 'B2')),
  audience    text[] not null default '{}',
  price_inr   integer not null default 0 check (price_inr >= 0), -- whole rupees
  price_usd   integer not null default 0 check (price_usd >= 0), -- whole dollars
  status      text not null default 'draft' check (status in ('draft', 'published')),
  created_at  timestamptz not null default now()
);

create table public.lessons (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses(id) on delete cascade,
  position     integer not null default 0,
  title        text not null,
  kind         text not null default 'reading' check (kind in ('video', 'reading', 'quiz', 'speaking')),
  content      text,
  video_url    text,
  duration_min integer check (duration_min is null or duration_min > 0),
  is_preview   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index lessons_course_position_idx on public.lessons (course_id, position);

create table public.cohorts (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references public.courses(id) on delete cascade,
  title         text not null,
  tutor_id      uuid references public.profiles(id) on delete set null,
  starts_on     date,
  ends_on       date,
  capacity      integer not null default 12 check (capacity > 0),
  schedule_note text,
  status        text not null default 'open' check (status in ('open', 'running', 'completed', 'cancelled')),
  created_at    timestamptz not null default now()
);
create index cohorts_tutor_idx on public.cohorts (tutor_id);
create index cohorts_course_idx on public.cohorts (course_id);

create table public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  course_id  uuid not null references public.courses(id) on delete cascade,
  cohort_id  uuid references public.cohorts(id) on delete set null,
  status     text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  source     text not null default 'admin' check (source in ('free', 'admin', 'payment')),
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index enrollments_user_idx on public.enrollments (user_id);
create index enrollments_cohort_idx on public.enrollments (cohort_id);

create table public.live_sessions (
  id            uuid primary key default gen_random_uuid(),
  cohort_id     uuid not null references public.cohorts(id) on delete cascade,
  title         text not null,
  starts_at     timestamptz not null,
  duration_min  integer not null default 60 check (duration_min > 0),
  meeting_url   text,
  recording_url text,
  notes         text,
  created_at    timestamptz not null default now()
);
create index live_sessions_cohort_idx on public.live_sessions (cohort_id, starts_at);

create table public.lesson_progress (
  user_id      uuid not null references public.profiles(id) on delete cascade,
  lesson_id    uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.leads (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'demo' check (kind in ('demo', 'enroll', 'contact')),
  full_name  text not null check (char_length(full_name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320 and email like '%@%'),
  whatsapp   text check (whatsapp is null or char_length(whatsapp) <= 40),
  segment    text check (segment is null or char_length(segment) <= 40),
  country    text check (country is null or char_length(country) <= 80),
  interest   text check (interest is null or char_length(interest) <= 200),
  message    text check (message is null or char_length(message) <= 2000),
  status     text not null default 'new' check (status in ('new', 'contacted', 'converted', 'closed')),
  created_at timestamptz not null default now()
);

------------------------------------------------------------------------
-- Helper functions (security definer so RLS policies cannot recurse)
------------------------------------------------------------------------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create function public.is_enrolled_in_course(p_course uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.enrollments
    where user_id = auth.uid() and course_id = p_course and status in ('active', 'completed')
  )
$$;

create function public.is_enrolled_in_cohort(p_cohort uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.enrollments
    where user_id = auth.uid() and cohort_id = p_cohort and status in ('active', 'completed')
  )
$$;

create function public.is_tutor_of_cohort(p_cohort uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.cohorts where id = p_cohort and tutor_id = auth.uid()
  )
$$;

create function public.tutor_teaches_course(p_course uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.cohorts where course_id = p_course and tutor_id = auth.uid()
  )
$$;

create function public.tutor_teaches_learner(p_learner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.enrollments e
    join public.cohorts c on c.id = e.cohort_id
    where e.user_id = p_learner and c.tutor_id = auth.uid()
  )
$$;

------------------------------------------------------------------------
-- New user -> profile; protect role and email from self-edits
------------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Signed-in users can never change their own role or email.
-- Admins can change roles. Direct database access (no JWT, e.g. the SQL
-- editor) is unrestricted, which is how the first admin is created.
create function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role and not public.is_admin() then
      raise exception 'Only admins can change roles';
    end if;
    if not public.is_admin() then
      new.email := old.email;
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

------------------------------------------------------------------------
-- Free enrollment (paid enrollment will be written by the payment webhook)
------------------------------------------------------------------------
create function public.enroll_free(p_course uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  if not exists (
    select 1 from public.courses
    where id = p_course and status = 'published' and price_inr = 0 and price_usd = 0
  ) then
    raise exception 'This course is not free';
  end if;
  insert into public.enrollments (user_id, course_id, source)
  values (auth.uid(), p_course, 'free')
  on conflict (user_id, course_id) do nothing;
end;
$$;

revoke all on function public.enroll_free(uuid) from public, anon;
grant execute on function public.enroll_free(uuid) to authenticated;

------------------------------------------------------------------------
-- Public syllabus view: titles only, never lesson content or video links.
-- Runs with the owner's rights on purpose (it bypasses lesson RLS).
------------------------------------------------------------------------
create view public.course_syllabus as
  select l.id, l.course_id, l.position, l.title, l.kind, l.duration_min, l.is_preview
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where c.status = 'published';

------------------------------------------------------------------------
-- Row level security
------------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.courses         enable row level security;
alter table public.lessons         enable row level security;
alter table public.cohorts         enable row level security;
alter table public.enrollments     enable row level security;
alter table public.live_sessions   enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.leads           enable row level security;

-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.tutor_teaches_learner(id));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- courses
create policy courses_select on public.courses for select to anon, authenticated
  using (status = 'published' or public.is_admin());
create policy courses_admin_write on public.courses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- lessons
create policy lessons_select on public.lessons for select to anon, authenticated
  using (
    public.is_admin()
    or public.is_enrolled_in_course(course_id)
    or public.tutor_teaches_course(course_id)
    or (is_preview and exists (
      select 1 from public.courses c where c.id = course_id and c.status = 'published'
    ))
  );
create policy lessons_admin_write on public.lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- cohorts
create policy cohorts_select on public.cohorts for select to anon, authenticated
  using (
    public.is_admin()
    or tutor_id = auth.uid()
    or public.is_enrolled_in_cohort(id)
    or (status = 'open' and exists (
      select 1 from public.courses c where c.id = course_id and c.status = 'published'
    ))
  );
create policy cohorts_admin_write on public.cohorts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- enrollments (writes: admins directly, learners only through enroll_free)
create policy enrollments_select on public.enrollments for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (cohort_id is not null and public.is_tutor_of_cohort(cohort_id))
  );
create policy enrollments_admin_write on public.enrollments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- live sessions
create policy live_sessions_select on public.live_sessions for select to authenticated
  using (
    public.is_admin()
    or public.is_tutor_of_cohort(cohort_id)
    or public.is_enrolled_in_cohort(cohort_id)
  );
create policy live_sessions_staff_write on public.live_sessions for all to authenticated
  using (public.is_admin() or public.is_tutor_of_cohort(cohort_id))
  with check (public.is_admin() or public.is_tutor_of_cohort(cohort_id));

-- lesson progress
create policy progress_select on public.lesson_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin() or public.tutor_teaches_learner(user_id));
create policy progress_insert_own on public.lesson_progress for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.is_enrolled_in_course((select course_id from public.lessons where id = lesson_id))
  );
create policy progress_delete_own on public.lesson_progress for delete to authenticated
  using (user_id = auth.uid());

-- leads: anyone can submit, only admins can read or manage
create policy leads_insert on public.leads for insert to anon, authenticated
  with check (true);
create policy leads_admin_read on public.leads for select to authenticated
  using (public.is_admin());
create policy leads_admin_update on public.leads for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy leads_admin_delete on public.leads for delete to authenticated
  using (public.is_admin());

------------------------------------------------------------------------
-- Grants (explicit, so the Data API works regardless of project defaults)
------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.courses, public.cohorts, public.lessons, public.course_syllabus to anon;
grant select, insert, update, delete on public.courses, public.lessons, public.cohorts,
  public.enrollments, public.live_sessions to authenticated;
grant select on public.course_syllabus to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.lesson_progress to authenticated;
grant insert on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;
