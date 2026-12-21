import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AdminOverview() {
  const supabase = await createClient();
  const head = (table: string) => supabase.from(table).select("*", { count: "exact", head: true });
  const [learners, tutors, courses, cohorts, enrollments, leads] = await Promise.all([
    head("profiles").eq("role", "learner"),
    head("profiles").eq("role", "tutor"),
    head("courses").eq("status", "published"),
    head("cohorts").in("status", ["open", "running"]),
    head("enrollments").eq("status", "active"),
    head("leads").eq("status", "new"),
  ]);

  const stats = [
    { label: "Learners", value: learners.count ?? 0, href: "/admin/users" },
    { label: "Tutors", value: tutors.count ?? 0, href: "/admin/users" },
    { label: "Published courses", value: courses.count ?? 0, href: "/admin/courses" },
    { label: "Open or running cohorts", value: cohorts.count ?? 0, href: "/admin/cohorts" },
    { label: "Active enrollments", value: enrollments.count ?? 0, href: "/admin/enrollments" },
    { label: "New leads", value: leads.count ?? 0, href: "/admin/leads" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Admin overview</h1>
        <p className="mt-1 text-stone-600">Manage users, courses, cohorts and enrollments.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card transition hover:border-orange-300 hover:shadow-md">
            <p className="text-sm text-stone-600">{s.label}</p>
            <p className="mt-1 text-4xl font-extrabold text-stone-900">{s.value}</p>
          </Link>
        ))}
      </div>
      <section className="card">
        <h2 className="font-semibold text-stone-900">Typical workflow</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700">
          <li>Ask a tutor to sign in with Google once, then make them a tutor under Users and roles.</li>
          <li>Add the tutor&apos;s public profile under Experts and publish it. It appears on the website.</li>
          <li>Create a course, add lessons and publish it.</li>
          <li>Create a cohort for the course and assign the tutor.</li>
          <li>Enroll learners into the cohort. The tutor then schedules live classes.</li>
          <li>Work new enquiries under Leads, move them along the pipeline and add notes. Home page text and the media library have their own pages.</li>
        </ol>
      </section>
    </div>
  );
}
