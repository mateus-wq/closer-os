"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { createWorkspace } from "@/app/actions/workspace";
import { cn } from "@/lib/utils";

const COLORS = [
  { hex: "#22e3ff", name: "Ciano" },
  { hex: "#ffb454", name: "Âmbar" },
  { hex: "#8a6cff", name: "Violeta" },
  { hex: "#3dffb0", name: "Verde neon" },
  { hex: "#ff4d6a", name: "Rosa" },
  { hex: "#76b4ff", name: "Azul" }
];

interface Props {
  trigger?: React.ReactNode;
  onCreated?: () => void;
}

export function NewWorkspaceDialog({ trigger, onCreated }: Props) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [mentorName, setMentorName] = React.useState("");
  const [pct, setPct] = React.useState(15);
  const [color, setColor] = React.useState(COLORS[0].hex);
  const router = useRouter();

  React.useEffect(() => {
    if (open) {
      setMentorName("");
      setPct(15);
      setColor(COLORS[0].hex);
      setError(null);
    }
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!mentorName.trim()) {
      setError("Coloca o nome do mentor.");
      return;
    }
    setLoading(true);
    const result = await createWorkspace({
      mentor_name: mentorName.trim(),
      commission_pct: pct,
      brand_color: color
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    onCreated?.();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Plus className="size-4" /> Novo mentor
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar mentor</DialogTitle>
          <DialogDescription>
            Cada mentor que você atende vira um workspace separado. Pipeline,
            contatos e comissão ficam isolados — mas você troca entre eles em 1
            clique.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mentor">Nome do mentor</Label>
            <Input
              id="mentor"
              value={mentorName}
              onChange={(e) => setMentorName(e.target.value)}
              placeholder="Ex: Pedro Sobral"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="pct">Comissão padrão</Label>
              <span className="text-primary font-display font-bold">{pct}%</span>
            </div>
            <input
              id="pct"
              type="range"
              min={1}
              max={50}
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <Label>Cor do workspace</Label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={cn(
                    "w-8 h-8 rounded-md border-2 transition-all",
                    color === c.hex
                      ? "border-foreground scale-110"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                  style={{ background: c.hex }}
                  title={c.name}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" type="button">
                Cancelar
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar e ativar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
