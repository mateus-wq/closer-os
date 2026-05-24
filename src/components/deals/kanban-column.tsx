"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import { DealCard, type DealWithContact } from "./deal-card";
import { DealFormDialog } from "./deal-form-dialog";
import { brl, cn } from "@/lib/utils";
import type { StageConfig } from "@/lib/deal-stages";
import type { Contact } from "@/types/db";

interface Props {
  stage: StageConfig;
  deals: DealWithContact[];
  workspaceId: string;
  contacts: Contact[];
  onOpenDeal?: (id: string) => void;
}

export function KanbanColumn({
  stage,
  deals,
  workspaceId,
  contacts,
  onOpenDeal
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });

  const total = deals.reduce(
    (sum, d) => sum + Number(d.value || 0),
    0
  );

  return (
    <div className="flex-shrink-0 w-72 flex flex-col">
      {/* Column header */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="size-2.5 rounded-full flex-shrink-0"
            style={{ background: `hsl(${stage.hsl})` }}
          />
          <h3 className="font-display text-[11px] font-bold uppercase tracking-[2px] truncate">
            {stage.label}
          </h3>
          <span className="text-xs text-muted-foreground flex-shrink-0">
            · {deals.length}
          </span>
        </div>
        {total > 0 && (
          <span className="text-[10px] text-muted-foreground font-mono whitespace-nowrap">
            {brl(total)}
          </span>
        )}
      </div>

      {/* Droppable area */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 min-h-[300px] rounded-lg border bg-card/40 p-2 space-y-2 transition-all",
          isOver
            ? "border-primary bg-primary/5 shadow-glow-cyan"
            : "border-border"
        )}
      >
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} onOpen={onOpenDeal} />
        ))}

        <DealFormDialog
          workspaceId={workspaceId}
          contacts={contacts}
          defaultStage={stage.id}
          trigger={
            <button
              type="button"
              className="w-full rounded-lg border border-dashed border-border py-2 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-secondary/40 transition-colors"
              disabled={contacts.length === 0}
            >
              <Plus className="size-3 inline mr-1" /> adicionar
            </button>
          }
        />

        {deals.length === 0 && (
          <p className="text-[10px] text-center text-muted-foreground/60 italic py-4">
            arraste um card aqui
          </p>
        )}
      </div>
    </div>
  );
}
