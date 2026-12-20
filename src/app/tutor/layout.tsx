import { PortalShell } from "@/components/PortalShell";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function TutorLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["tutor", "admin"]);
  return (
    <PortalShell profile={profile} area="Tutor portal" nav={[
        { href: "/tutor", label: "My cohorts" },
        { href: "/tutor/inbox", label: "Student questions" },
        { href: "/tutor/speaking", label: "Speaking tasks" },
        { href: "/tutor/templates", label: "Quick replies" },
      ]}>
      {children}
    </PortalShell>
  );
}
