import { redirect } from "next/navigation";
import { getProfile, roleHome } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Sends each signed-in user to the right portal for their role. */
export default async function DashboardRedirect() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  redirect(roleHome(profile.role));
}
