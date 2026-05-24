import { redirect } from "next/navigation";
import { requireUser, getUserWorkspaces, getUserProfile } from "@/lib/auth";
import { OnboardingWizard } from "@/components/onboarding/wizard";

export default async function OnboardingPage() {
  const user = await requireUser();

  // Se já tem workspace, vai direto pro dashboard
  const workspaces = await getUserWorkspaces(user.id);
  if (workspaces.length > 0) {
    redirect("/dashboard");
  }

  const profile = await getUserProfile(user.id);
  const name = profile?.name || user.email?.split("@")[0] || "closer";

  return (
    <main className="min-h-screen relative grid place-items-center px-4 py-12">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div className="relative z-10 w-full flex flex-col items-center">
        <div className="mb-8 flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded border border-primary shadow-glow-cyan">
            <span className="font-display text-primary text-sm font-black">C</span>
          </div>
          <p className="font-display font-black">
            closer<span className="text-primary">.OS</span>
          </p>
        </div>
        <OnboardingWizard userName={name} />
      </div>
    </main>
  );
}
