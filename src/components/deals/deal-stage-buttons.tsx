"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { DEAL_STAGES } from "@/lib/deal-stages";
import { updateDealStage } from "@/app/actions/deals";
import { cn } from "@/lib/utils";
import type { DealStage } from "@/types/db";

interface Props {
  dealId: string;
  currentStage: DealStage;
}

export function DealStageButtons({ dealId, currentStage }: Props) {
  const [stage, setStage] = React.useState<DealStage>(currentStage);
  const [loading, setLoading] = React.useState<DealStage | null>(null);
  const router = useRouter();

  React.useEffect(() => setStage(currentStage), [currentStage]);

  async function change(next: DealStage) {
    if (next === stage) return;
    const original = stage;
    setStage(next);
    setLoading(next);
    const result = await updateDealStage({ id: dealId, stage: next });
    setLoading(null);
    if (result.error) {
      setStage(original);
      alert("Erro: " + result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {DEAL_STAGES.map((s) => {
        const active = stage === s.id;
        const isLoading = loading === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => change(s.id)}
            disabled={isLoading}
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-semibold transition-all",
              active
                ? "border-transparent text-background shadow-glow-cyan"
                : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30",
              isLoading && "opacity-60"
            )}
            style={
              active
                ? { background: `hsl(${s.hsl})` }
                : undefined
            }
            title={s.description}
          >
            {s.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
