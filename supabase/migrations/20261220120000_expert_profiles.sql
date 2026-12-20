-- Public profiles of the expert tutors shown on the website.
-- Admins create and publish them under Admin > Experts. Visitors can only read published rows.

create table public.expert_profiles (
  id               uuid primary key default gen_random_uuid(),
  -- Optional link to the tutor's login account, so their open cohorts can be shown on their page.
  profile_id       uuid unique references public.profiles(id) on delete set null,
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  full_name        text not null check (char_length(full_name) between 1 and 120),
  headline         text check (headline is null or char_length(headline) <= 160),
  bio              text check (bio is null or char_length(bio) <= 4000),
  credentials      text[] not null default '{}',
  specialties      text[] not null default '{}',
  languages        text[] not null default '{}',
  experience_years integer check (experience_years is null or experience_years between 0 and 80),
  photo_url        text check (photo_url is null or photo_url ~ '^https?://'),
  is_published     boolean not null default false,
  position         integer not null default 0,
  created_at       timestamptz not null default now()
);
create index expert_profiles_listing_idx on public.expert_profiles (is_published, position);

alter table public.expert_profiles enable row level security;

create policy experts_select on public.expert_profiles for select to anon, authenticated
  using (is_published or public.is_admin());
create policy experts_admin_write on public.expert_profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.expert_profiles to anon;
grant select, insert, update, delete on public.expert_profiles to authenticated;
