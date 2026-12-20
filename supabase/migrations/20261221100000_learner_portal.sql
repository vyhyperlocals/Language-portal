-- Learner portal upgrade: reply alerts (in-app notifications), private lesson notes,
-- email preference, and a private calendar feed for live classes.

alter table public.profiles
  add column email_notifications boolean not null default true;

------------------------------------------------------------------------
-- Notifications (created only by database triggers, never by the browser)
------------------------------------------------------------------------
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  kind       text not null default 'message' check (kind in ('message', 'speaking_feedback', 'class')),
  title      text not null check (char_length(title) <= 300),
  body       text check (body is null or char_length(body) <= 500),
  href       text check (href is null or href like '/%'),
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id) where read_at is null;

alter table public.notifications enable row level security;
create policy notifications_select_own on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy notifications_update_own on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_delete_own on public.notifications for delete to authenticated
  using (user_id = auth.uid());
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- A new support message notifies the other side: tutors of the learner's cohort when a learner writes,
-- the learner when a tutor or admin replies.
create function public.notify_on_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c_title text;
  c_slug text;
  l_title text;
  r record;
begin
  select title, slug into c_title, c_slug from public.courses where id = new.course_id;
  if new.lesson_id is not null then
    select title into l_title from public.lessons where id = new.lesson_id;
  end if;

  if new.author_role = 'learner' then
    for r in
      select distinct c.tutor_id as uid
      from public.enrollments e
      join public.cohorts c on c.id = e.cohort_id
      where e.user_id = new.learner_id and e.course_id = new.course_id and c.tutor_id is not null
    loop
      insert into public.notifications (user_id, kind, title, body, href)
      values (
        r.uid, 'message',
        coalesce(new.author_name, 'A learner') || ' wrote in ' || coalesce(l_title, c_title),
        left(new.body, 200),
        '/tutor/inbox/thread?course=' || new.course_id || '&lesson=' || coalesce(new.lesson_id::text, 'none') || '&learner=' || new.learner_id
      );
    end loop;
  else
    insert into public.notifications (user_id, kind, title, body, href)
    values (
      new.learner_id, 'message',
      'Your tutor replied' || case when l_title is not null then ' in ' || l_title else ' in ' || c_title end,
      left(new.body, 200),
      case when new.lesson_id is not null
        then '/learn/courses/' || c_slug || '/lessons/' || new.lesson_id || '#support'
        else '/learn/courses/' || c_slug || '#support' end
    );
  end if;
  return new;
end;
$$;
revoke all on function public.notify_on_message() from public, anon, authenticated;

create trigger lesson_messages_notify
  after insert on public.lesson_messages
  for each row execute function public.notify_on_message();

------------------------------------------------------------------------
-- Private lesson notes
------------------------------------------------------------------------
create table public.lesson_notes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  body       text not null default '' check (char_length(body) <= 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_notes enable row level security;
create policy notes_select_own on public.lesson_notes for select to authenticated
  using (user_id = auth.uid());
create policy notes_insert_own on public.lesson_notes for insert to authenticated
  with check (
    user_id = auth.uid()
    and (public.is_enrolled_in_course(public.lesson_course(lesson_id))
         or public.is_admin() or public.tutor_teaches_course(public.lesson_course(lesson_id)))
  );
create policy notes_update_own on public.lesson_notes for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notes_delete_own on public.lesson_notes for delete to authenticated
  using (user_id = auth.uid());
grant select, insert, update, delete on public.lesson_notes to authenticated;

------------------------------------------------------------------------
-- Calendar feed: live classes for the person who owns the secret token.
-- Calendar apps cannot send a login cookie, so the token in the link is the key.
-- The token lives in its own table so tutors and admins who can read a learner's profile never see it.
------------------------------------------------------------------------
create table public.calendar_tokens (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  token      uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.calendar_tokens enable row level security;
create policy calendar_tokens_own_select on public.calendar_tokens for select to authenticated using (user_id = auth.uid());
create policy calendar_tokens_own_insert on public.calendar_tokens for insert to authenticated with check (user_id = auth.uid());
create policy calendar_tokens_own_update on public.calendar_tokens for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.calendar_tokens to authenticated;

create function public.calendar_feed(p_token uuid)
returns table (
  id uuid, title text, starts_at timestamptz, duration_min integer,
  meeting_url text, notes text, course_title text, cohort_title text
)
language sql stable security definer set search_path = public as $$
  select s.id, s.title, s.starts_at, s.duration_min, s.meeting_url, s.notes, c.title, h.title
  from public.calendar_tokens t
  join public.cohorts h on (
    h.tutor_id = t.user_id
    or exists (select 1 from public.enrollments e
               where e.user_id = t.user_id and e.cohort_id = h.id and e.status in ('active', 'completed'))
  )
  join public.live_sessions s on s.cohort_id = h.id
  join public.courses c on c.id = h.course_id
  where t.token = p_token
    and s.starts_at > now() - interval '30 days'
  order by s.starts_at
$$;
revoke all on function public.calendar_feed(uuid) from public;
grant execute on function public.calendar_feed(uuid) to anon, authenticated;
