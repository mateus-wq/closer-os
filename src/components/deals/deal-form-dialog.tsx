"use client";

import * as React from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { ContactPicker } from "./contact-picker";
import { createDeal, updateDeal } from "@/app/actions/deals";
import { DEAL_STAGES } from "@/lib/deal-stages";
import type { Deal, Contact, DealStage } from "@/types/db";

interface Props {
  workspaceId: string;
  contacts: Contact[];
  mode?: "create" | "edit";
  deal?: Deal;
  defaultStage?: DealStage;
  trigger?: React.ReactNode;
}

export function DealFormDialog({
  workspaceId,
  contacts,
  mode = "create",
  deal,
  defaultStage = "lead",
  trigger
}: Props) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [contactId, setContactId] = React.useState(deal?.contact_id || "");
  const [value, setValue] = React.useState(
    deal?.value != null ? String(deal.value) : ""
  );
  const [stage, setStage] = React.useState<DealStage>(
    deal?.stage || defaultStage
  );
  const [commissionOverride, setCommissionOverride] = React.useState(
    deal?.commission_pct_override != null
      ? String(deal.commission_pct_override)
      : ""
  );
  const [nextFollowUp, setNextFollowUp] = React.useState(
    deal?.next_follow_up_at
      ? new Date(deal.next_follow_up_at).toISOString().slice(0, 16)
      : ""
  );
  const [notes, setNotes] = React.useState(deal?.notes || "");

  React.useEffect(() => {
    if (open) {
      setContactId(deal?.contact_id || "");
      setValue(deal?.value != null ? String(deal.value) : "");
      setStage(deal?.stage || defaultStage);
      setCommissionOverride(
        deal?.commission_pct_override != null
          ? String(deal.commission_pct_override)
          : ""
      );
      setNextFollowUp(
        deal?.next_follow_up_at
          ? new Date(deal.next_follow_up_at).toISOString().slice(0, 16)
          : ""
      );
      setNotes(deal?.notes || "");
      setError(null);
    }
  }, [open, deal, defaultStage]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!contactId) {
      setError("Selecione um contato.");
      setLoading(false);
      return;
    }

    const input = {
      workspace_id: workspaceId,
      contact_id: contactId,
      value: Number(value || 0),
      stage,
      commission_pct_override: commissionOverride.trim()
        ? Number(commissionOverride)
        : null,
      next_follow_up_at: nextFollowUp || null,
      notes: notes.trim() || null
    };

    const result =
      mode === "create"
        ? await createDeal(input)
        : await updateDeal({ id: deal!.id, ...input });

    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  const noContacts = contacts.length === 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button disabled={noContacts && mode === "create"}>
            {mode === "create" ? (
              <>
                <Plus className="size-4" /> Novo deal
              </>
            ) : (
              <Pencil className="size-4" />
            )}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Novo deal" : "Editar deal"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Vincule a um contato. Quando fechar como ganho, a comissão é gerada automaticamente."
              : "Atualize os dados desse deal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Contato *</Label>
            <ContactPicker
              contacts={contacts}
              value={contactId}
              onChange={setContactId}
            />
            {noContacts && (
              <p className="text-xs text-muted-foreground">
                Você ainda não tem contatos.{" "}
                <a href="/contatos" className="text-primary hover:underline">
                  Crie um aqui
                </a>
                .
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="value">Valor (R$) *</Label>
              <Input
                id="value"
                type="number"
                step="100"
                min="0"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="15000"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stage">Estágio</Label>
              <select
                id="stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as DealStage)}
                className="flex h-10 w-full rounded-md border border-input bg-background/60 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="commission">Comissão (%) override</Label>
              <Input
                id="commission"
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={commissionOverride}
                onChange={(e) => setCommissionOverride(e.target.value)}
                placeholder="usa do workspace"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextfollow">Próximo follow-up</Label>
              <Input
                id="nextfollow"
                type="datetime-local"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Anotações</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalhes da última call, objeções, próximos passos..."
              rows={3}
            />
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
            <Button type="submit" disabled={loading || !contactId}>
              {loading
                ? "Salvando..."
                : mode === "create"
                  ? "Criar deal"
                  : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
