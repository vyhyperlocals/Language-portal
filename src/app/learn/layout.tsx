import { PortalShell } from "@/components/PortalShell";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(["learner", "tutor", "admin"]);
  return (
    <PortalShell
      profile={profile}
      area="Learning dashboard"
      nav={[
        { href: "/learn", label: "Dashboard" },
        { href: "/courses", label: "Browse courses" },
        { href: "/learn/profile", label: "My profile" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
