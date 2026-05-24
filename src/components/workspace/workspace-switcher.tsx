"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Plus } from "lucide-react";
import { setActiveWorkspace } from "@/app/actions/workspace";
import { NewWorkspaceDialog } from "./new-workspace-dialog";
import { cn } from "@/lib/utils";

type Workspace = {
  id: string;
  mentor_name: string;
  commission_pct: number;
  brand_color: string | null;
};

interface Props {
  workspaces: Workspace[];
  activeWorkspaceId: string;
}

export function WorkspaceSwitcher({ workspaces, activeWorkspaceId }: Props) {
  const [open, setOpen] = React.useState(false);
  const [switching, setSwitching] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();

  const active = workspaces.find((w) => w.id === activeWorkspaceId);

  React.useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  async function switchTo(id: string) {
    if (id === activeWorkspaceId) {
      setOpen(false);
      return;
    }
    setSwitching(id);
    const result = await setActiveWorkspace(id);
    setSwitching(null);
    if (result.error) {
      alert("Erro: " + result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-3 px-2 py-1 rounded-md hover:bg-secondary transition-colors text-left"
      >
        <div
          className="w-1 h-8 rounded flex-shrink-0"
          style={{ background: active?.brand_color || "hsl(var(--primary))" }}
        />
        <div className="min-w-0">
          <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground leading-none">
            workspace
          </p>
          <div className="flex items-center gap-1.5 text-sm font-semibold mt-0.5">
            <span className="truncate max-w-[180px]">
              {active?.mentor_name || "—"}
            </span>
            <ChevronDown
              className={cn(
                "size-3.5 text-muted-foreground transition-transform",
                open && "rotate-180"
              )}
            />
          </div>
        </div>
        {workspaces.length > 1 && (
          <span className="text-[10px] uppercase tracking-[2px] text-muted-foreground px-2 py-0.5 rounded border border-border ml-1">
            {workspaces.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 z-50 w-72 rounded-lg border border-border bg-popover shadow-2xl shadow-black/50">
          <div className="px-3 py-2 border-b border-border">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
              Seus mentores
            </p>
          </div>

          <div className="p-1 max-h-72 overflow-y-auto">
            {workspaces.map((w) => {
              const isActive = w.id === activeWorkspaceId;
              const isSwitching = switching === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => switchTo(w.id)}
                  disabled={isSwitching}
                  className={cn(
                    "w-full flex items-center gap-3 px-2 py-2 rounded-md text-left transition-colors",
                    isActive
                      ? "bg-primary/10"
                      : "hover:bg-secondary",
                    isSwitching && "opacity-50"
                  )}
                >
                  <div
                    className="w-1 h-8 rounded flex-shrink-0"
                    style={{
                      background: w.brand_color || "hsl(var(--primary))"
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-sm font-semibold truncate",
                        isActive && "text-primary"
                      )}
                    >
                      {w.mentor_name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      comissão {Number(w.commission_pct)}%
                    </p>
                  </div>
                  {isActive && <Check className="size-4 text-primary flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-border p-1">
            <NewWorkspaceDialog
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center gap-3 px-2 py-2 rounded-md text-left hover:bg-secondary transition-colors text-sm text-muted-foreground hover:text-foreground"
                >
                  <div className="w-1 h-8 rounded flex-shrink-0 border border-dashed border-border" />
                  <Plus className="size-3.5" />
                  Adicionar mentor
                </button>
              }
              onCreated={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
