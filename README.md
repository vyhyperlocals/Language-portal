# Hindi Academy platform

Public website plus a login portal for **learners**, **tutors** and **admins**, with live classes and recordings.
(The brand name is a placeholder: change it in `src/config/site.ts`.)

**Stack:** Next.js 15 (App Router, TypeScript, Tailwind) · Supabase (Postgres, Auth with Google, row level security) ·
Cloudflare Workers (via OpenNext) · GitHub · domain at GoDaddy. Payments come later.

## What works today

| Area | Features |
| --- | --- |
| Public site | Home, course catalog, course detail with syllabus and free previews, free-demo / seat-request form (saved as leads) |
| Login | Google sign-in only. Everyone starts as a learner; admins promote tutors |
| Learner dashboard | My courses with progress, lessons (text, Devanagari, embedded video), mark complete, upcoming live classes with join links in the learner's own time zone, class recordings, profile |
| Tutor portal | Own cohorts, learner roster with progress, schedule live classes (Zoom / Meet link), attach recording links and notes |
| Admin dashboard | Overview, users and roles, courses and lessons (create, edit, publish), cohorts (assign tutor), manual enrollment, leads |

Not built yet (by design, see the blueprint): online payments, in-app speaking recordings, quizzes with auto-grading,
email / WhatsApp reminders, embedded video classroom.

## Security model

- Authorization is enforced twice: in server code (`requireRole`) and in the database (row level security in
  `supabase/migrations`). Users cannot change their own role or email (database trigger).
- Learners can only read lessons of courses they are enrolled in (plus free previews). Free courses are enrolled through
  the `enroll_free` function; paid enrollment will be written by the payment webhook.
- Only the public **anon** key is used in the app. Never add the `service_role` key to this project's environment variables.

## Setup

### 1. Supabase

1. Create a project at supabase.com. Choose a region close to your learners (Mumbai if mostly India).
2. SQL editor: run `supabase/migrations/20261219000000_init.sql`, then `supabase/seed.sql` (sample courses).
   (Or use the Supabase CLI: `supabase link` then `supabase db push`.)
3. Project Settings > API: copy the project URL and the anon / publishable key.

### 2. Google sign-in

1. Google Cloud Console > APIs and Services > Credentials > Create OAuth client ID (Web application).
2. Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Supabase > Authentication > Providers > Google: enable it and paste the client ID and secret.
4. Supabase > Authentication > URL Configuration: set Site URL to your production URL and add redirect URLs
   `http://localhost:3000/**` and `https://your-domain.com/**`.

### 3. Run locally

```bash
cp .env.example .env.local   # fill in the Supabase URL and anon key
npm install
npm run dev
```

### 4. Create the first admin

Sign in once with Google, then in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

After that, make tutors from **Admin > Users and roles** (they must sign in with Google once first).

### 5. Deploy to Cloudflare

1. Push this repo to GitHub.
2. Cloudflare dashboard > Workers & Pages > Create > Import a repository.
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx wrangler deploy`
   - **Build variables** (not only runtime): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
     `NEXT_PUBLIC_*` values are inlined at build time.
3. Or deploy from your machine: `npm run deploy` (after `npx wrangler login`).
4. Local preview in the Workers runtime: `npm run preview`.

### 6. Domain (GoDaddy)

Workers custom domains need the domain's DNS to be on Cloudflare. Add the domain to Cloudflare (Add a site), then in
GoDaddy change the domain's **nameservers** to the two Cloudflare gives you. Then Worker > Settings > Domains & Routes >
Add custom domain. You keep owning and renewing the domain at GoDaddy.

## Project layout

```
src/app/(site)      public pages (home, courses, demo)
src/app/login       Google sign-in
src/app/learn       learner dashboard and course player
src/app/tutor       tutor portal
src/app/admin       admin dashboard
src/lib/supabase    browser, server and middleware clients
src/lib/auth.ts     requireRole() guard
supabase/           SQL migration and seed data
```

## Next steps

1. Payments (Razorpay for INR, Stripe or similar for USD): checkout page plus a webhook that writes `enrollments`.
2. Video hosting (Cloudflare Stream or Mux) with signed playback, and recording upload for speaking tasks.
3. Reminders by email and WhatsApp before live classes.
4. Cloudflare Turnstile on the demo form; rate limiting.
