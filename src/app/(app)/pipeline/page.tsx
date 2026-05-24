import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { createClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/deals/kanban-board";
import { DealFormDialog } from "@/components/deals/deal-form-dialog";
import { EmptyPipeline } from "@/components/deals/empty-pipeline";
import { brl } from "@/lib/utils";
import type { Contact } from "@/types/db";
import type { DealWithContact } from "@/components/deals/deal-card";

export default async function PipelinePage() {
  const user = await requireUser();
  const { active: activeWorkspace } = await getActiveWorkspace(user.id);
  if (!activeWorkspace) redirect("/onboarding");

  const supabase = await createClient();

  const [{ data: deals, error: dealsErr }, { data: contacts }] =
    await Promise.all([
      supabase
        .from("deals")
        .select(
          "*, contact:contacts(id, workspace_id, name, phone, email, source, tags, created_at, updated_at)"
        )
        .eq("workspace_id", activeWorkspace.id)
        .order("created_at", { ascending: false })
        .limit(1000),
      supabase
        .from("contacts")
        .select("*")
        .eq("workspace_id", activeWorkspace.id)
        .order("name", { ascending: true })
    ]);

  if (dealsErr) {
    console.error("PipelinePage fetch deals error:", dealsErr);
  }

  const dealsList = (deals || []) as DealWithContact[];
  const contactsList = (contacts || []) as Contact[];

  const activePipelineValue = dealsList
    .filter(
      (d) =>
        d.stage !== "fechado_ganho" && d.stage !== "fechado_perdido"
    )
    .reduce((sum, d) => sum + Number(d.value || 0), 0);

  const wonThisMonth = dealsList
    .filter((d) => {
      if (d.stage !== "fechado_ganho") return false;
      if (!d.closed_at) return false;
      const closed = new Date(d.closed_at);
      const now = new Date();
      return (
        closed.getMonth() === now.getMonth() &&
        closed.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, d) => sum + Number(d.value || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
            Pipeline
          </p>
          <h1 className="font-display text-3xl font-black mt-1">
            Seu funil de vendas
          </h1>
          <p className="text-muted-foreground mt-1">
            <b className="text-foreground">{dealsList.length}</b>{" "}
            {dealsList.length === 1 ? "deal" : "deals"} ·{" "}
            <span className="text-primary font-semibold">
              {brl(activePipelineValue)}
            </span>{" "}
            em pipeline ativo
            {wonThisMonth > 0 && (
              <>
                {" "}·{" "}
                <span className="text-foreground">
                  {brl(wonThisMonth)}
                </span>{" "}
                ganhos no mês
              </>
            )}{" "}
            · workspace{" "}
            <b className="text-foreground">{activeWorkspace.mentor_name}</b>
          </p>
        </div>

        <DealFormDialog
          workspaceId={activeWorkspace.id}
          contacts={contactsList}
          mode="create"
        />
      </div>

      {dealsList.length === 0 ? (
        <EmptyPipeline hasContacts={contactsList.length > 0} />
      ) : (
        <KanbanBoard
          workspaceId={activeWorkspace.id}
          workspaceCommissionPct={Number(activeWorkspace.commission_pct)}
          initialDeals={dealsList}
          contacts={contactsList}
        />
      )}
    </div>
  );
}
