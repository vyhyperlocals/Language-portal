-- Admin tools: lead pipeline with notes and source tracking, editable site text, and a public media bucket.

------------------------------------------------------------------------
-- Leads: pipeline stages, follow-up date, where each lead came from
------------------------------------------------------------------------
alter table public.leads drop constraint leads_status_check;
alter table public.leads add constraint leads_status_check
  check (status in ('new', 'contacted', 'demo_booked', 'demo_done', 'converted', 'closed'));

alter table public.leads
  add column follow_up_on date,
  add column source_page  text check (source_page is null or char_length(source_page) <= 200),
  add column landing_page text check (landing_page is null or char_length(landing_page) <= 200),
  add column referrer     text check (referrer is null or char_length(referrer) <= 200),
  add column utm_source   text check (utm_source is null or char_length(utm_source) <= 100),
  add column utm_medium   text check (utm_medium is null or char_length(utm_medium) <= 100),
  add column utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 150);

-- Anyone can submit a lead, but only as a brand-new one, and only these columns.
drop policy leads_insert on public.leads;
create policy leads_insert on public.leads for insert to anon, authenticated
  with check (status = 'new' and follow_up_on is null);
revoke all on public.leads from anon;
grant insert (kind, full_name, email, whatsapp, segment, country, interest, message,
              source_page, landing_page, referrer, utm_source, utm_medium, utm_campaign)
  on public.leads to anon;

create table public.lead_notes (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads(id) on delete cascade,
  author_id   uuid references public.profiles(id) on delete set null,
  author_name text,
  body        text not null check (char_length(body) between 1 and 2000),
  created_at  timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at);
alter table public.lead_notes enable row level security;
create policy lead_notes_admin on public.lead_notes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke all on public.lead_notes from anon, authenticated;
grant select, insert, delete on public.lead_notes to authenticated;

------------------------------------------------------------------------
-- Site text editable by admins (home page hero and FAQ), read by everyone
------------------------------------------------------------------------
create table public.site_content (
  key        text primary key check (key in ('hero', 'faqs')),
  value      jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
create policy site_content_read on public.site_content for select to anon, authenticated using (true);
create policy site_content_admin_write on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;

------------------------------------------------------------------------
-- Public media bucket for lesson videos, audio, images and downloads (admins upload)
------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-media', 'course-media', true, 52428800,
  array['video/mp4', 'video/webm', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/aac', 'audio/x-m4a',
        'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do nothing;

-- Files are public by link; only admins can upload, replace, delete or list them.
create policy course_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'course-media' and public.is_admin());
create policy course_media_admin_select on storage.objects for select to authenticated
  using (bucket_id = 'course-media' and public.is_admin());
create policy course_media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'course-media' and public.is_admin()) with check (bucket_id = 'course-media' and public.is_admin());
create policy course_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'course-media' and public.is_admin());
