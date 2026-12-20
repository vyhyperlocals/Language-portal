-- Courses marked "price on request" are never free to self-enrol, even though their prices are stored as 0.
create or replace function public.enroll_free(p_course uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  if not exists (
    select 1 from public.courses
    where id = p_course and status = 'published' and price_inr = 0 and price_usd = 0 and not price_on_request
  ) then
    raise exception 'This course is not free';
  end if;
  insert into public.enrollments (user_id, course_id, source)
  values (auth.uid(), p_course, 'free')
  on conflict (user_id, course_id) do nothing;
end;
$$;
