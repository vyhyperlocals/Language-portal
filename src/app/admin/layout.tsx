import { PortalShell } from "@/components/PortalShell";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["admin"]);
  return (
    <PortalShell
      profile={profile}
      area="Admin dashboard"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/users", label: "Users and roles" },
        { href: "/admin/experts", label: "Experts" },
        { href: "/admin/courses", label: "Courses" },
        { href: "/admin/cohorts", label: "Cohorts" },
        { href: "/admin/enrollments", label: "Enrollments" },
        { href: "/admin/leads", label: "Leads" },
        { href: "/admin/content", label: "Home page text" },
        { href: "/admin/media", label: "Media library" },
        { href: "/admin/email", label: "Email check" },
        { href: "/tutor/inbox", label: "Student questions" },
        { href: "/tutor/speaking", label: "Speaking tasks" },
        { href: "/tutor/templates", label: "Quick replies" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
