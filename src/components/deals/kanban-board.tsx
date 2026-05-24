"use client";

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from "@dnd-kit/core";
import { useRouter } from "next/navigation";
import { KanbanColumn } from "./kanban-column";
import { DealCard, type DealWithContact } from "./deal-card";
import { DealDrawer } from "./deal-drawer";
import { updateDealStage } from "@/app/actions/deals";
import { DEAL_STAGES } from "@/lib/deal-stages";
import type { Contact, DealStage } from "@/types/db";

interface Props {
  workspaceId: string;
  workspaceCommissionPct: number;
  initialDeals: DealWithContact[];
  contacts: Contact[];
}

export function KanbanBoard({
  workspaceId,
  workspaceCommissionPct,
  initialDeals,
  contacts
}: Props) {
  const [deals, setDeals] = React.useState(initialDeals);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [drawerDealId, setDrawerDealId] = React.useState<string | null>(null);
  const router = useRouter();

  // sync state when server data changes
  React.useEffect(() => {
    setDeals(initialDeals);
  }, [initialDeals]);

  const dealsByStage = React.useMemo(() => {
    const map: Record<DealStage, DealWithContact[]> = {
      lead: [],
      qualif: [],
      apresentado: [],
      negociacao: [],
      fechado_ganho: [],
      fechado_perdido: []
    };
    deals.forEach((d) => {
      if (map[d.stage]) map[d.stage].push(d);
    });
    return map;
  }, [deals]);

  const activeDeal = deals.find((d) => d.id === activeId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 }
    })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    const dealId = String(event.active.id);
    setActiveId(null);

    if (!event.over) return;

    const overId = String(event.over.id);

    // overId pode ser stage_id (largou na coluna) ou deal_id (largou em outro card)
    const stageFromColumn = DEAL_STAGES.find((s) => s.id === overId)?.id;
    const stageFromCard = deals.find((d) => d.id === overId)?.stage;
    const targetStage = (stageFromColumn || stageFromCard) as
      | DealStage
      | undefined;

    if (!targetStage) return;

    const deal = deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === targetStage) return;

    // Optimistic update
    const original = deals;
    setDeals((prev) =>
      prev.map((d) =>
        d.id === dealId ? { ...d, stage: targetStage } : d
      )
    );

    const result = await updateDealStage({ id: dealId, stage: targetStage });

    if (result.error) {
      setDeals(original); // rollback
      console.error("Erro ao mover deal:", result.error);
      alert("Não consegui mover o deal: " + result.error);
      return;
    }

    // Sync com servidor (revalidatePath foi chamado na action)
    router.refresh();
  }

  const drawerDeal = drawerDealId
    ? deals.find((d) => d.id === drawerDealId) || null
    : null;

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-6 px-6">
          {DEAL_STAGES.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              deals={dealsByStage[stage.id] || []}
              workspaceId={workspaceId}
              contacts={contacts}
              onOpenDeal={setDrawerDealId}
            />
          ))}
        </div>

        <DragOverlay>
          {activeDeal ? <DealCard deal={activeDeal} dragging /> : null}
        </DragOverlay>
      </DndContext>

      <DealDrawer
        deal={drawerDeal}
        workspaceId={workspaceId}
        workspaceCommissionPct={workspaceCommissionPct}
        contacts={contacts}
        onClose={() => setDrawerDealId(null)}
      />
    </>
  );
}
