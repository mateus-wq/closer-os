import { redirect } from "next/navigation";
import { requireUser, getUserProfile } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const [{ active, all: workspaces }, profile] = await Promise.all([
    getActiveWorkspace(user.id),
    getUserProfile(user.id)
  ]);

  if (!active || workspaces.length === 0) {
    redirect("/onboarding");
  }

  const userName = profile?.name || user.email?.split("@")[0] || "Closer";
  const userEmail = user.email || "";

  return (
    <AppShell
      userName={userName}
      userEmail={userEmail}
      workspaces={workspaces}
      activeWorkspaceId={active.id}
    >
      {children}
    </AppShell>
  );
}
