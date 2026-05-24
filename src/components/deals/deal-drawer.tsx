"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Phone,
  Mail,
  Calendar,
  Wallet,
  Trash2,
  ExternalLink,
  Save,
  Flame
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { DealStageButtons } from "./deal-stage-buttons";
import { DealFormDialog } from "./deal-form-dialog";
import { updateDeal, deleteDeal } from "@/app/actions/deals";
import { STAGE_BY_ID } from "@/lib/deal-stages";
import { brl, cn } from "@/lib/utils";
import type { Contact, Deal } from "@/types/db";

export type DealWithContact = Deal & { contact: Contact | null };

interface Props {
  deal: DealWithContact | null;
  workspaceCommissionPct: number;
  contacts: Contact[];
  workspaceId: string;
  onClose: () => void;
}

export function DealDrawer({
  deal,
  workspaceCommissionPct,
  contacts,
  workspaceId,
  onClose
}: Props) {
  const router = useRouter();

  // Local state for inline editing (notes + follow-up)
  const [notes, setNotes] = React.useState(deal?.notes || "");
  const [followUp, setFollowUp] = React.useState(
    deal?.next_follow_up_at
      ? new Date(deal.next_follow_up_at).toISOString().slice(0, 16)
      : ""
  );
  const [savingNotes, setSavingNotes] = React.useState(false);
  const [savingFollowUp, setSavingFollowUp] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  // Sync when deal changes
  React.useEffect(() => {
    setNotes(deal?.notes || "");
    setFollowUp(
      deal?.next_follow_up_at
        ? new Date(deal.next_follow_up_at).toISOString().slice(0, 16)
        : ""
    );
  }, [deal]);

  if (!deal) return null;

  const stage = STAGE_BY_ID[deal.stage];
  const pct =
    deal.commission_pct_override != null
      ? Number(deal.commission_pct_override)
      : workspaceCommissionPct;
  const commissionAmount = Number(deal.value) * (pct / 100);
  const hot = (deal.ai_priority_score ?? 0) >= 70;

  async function saveNotes() {
    if (!deal) return;
    setSavingNotes(true);
    const result = await updateDeal({
      id: deal.id,
      workspace_id: deal.workspace_id,
      notes: notes.trim() || null
    });
    setSavingNotes(false);
    if (result.error) {
      alert("Erro ao salvar: " + result.error);
      return;
    }
    router.refresh();
  }

  async function saveFollowUp() {
    if (!deal) return;
    setSavingFollowUp(true);
    const result = await updateDeal({
      id: deal.id,
      workspace_id: deal.workspace_id,
      next_follow_up_at: followUp || null
    });
    setSavingFollowUp(false);
    if (result.error) {
      alert("Erro ao salvar: " + result.error);
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    if (!deal) return;
    if (
      !confirm(
        `Apagar este deal de ${brl(Number(deal.value))}? Isso é irreversível.`
      )
    )
      return;
    setDeleting(true);
    const result = await deleteDeal(deal.id);
    setDeleting(false);
    if (result.error) {
      alert("Erro: " + result.error);
      return;
    }
    onClose();
    router.refresh();
  }

  const notesChanged = (deal.notes || "") !== notes;
  const followUpChanged =
    (deal.next_follow_up_at
      ? new Date(deal.next_follow_up_at).toISOString().slice(0, 16)
      : "") !== followUp;

  return (
    <Sheet open={!!deal} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border space-y-1">
          <div className="flex items-center gap-2 text-[10px] tracking-[2px] uppercase text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ background: `hsl(${stage.hsl})` }}
            />
            {stage.label}
            {hot && (
              <span className="ml-auto flex items-center gap-1 text-accent">
                <Flame className="size-3" />
                deal quente
              </span>
            )}
          </div>
          <SheetTitle className="text-xl">
            {deal.contact?.name || (
              <span className="italic text-muted-foreground">sem contato</span>
            )}
          </SheetTitle>
          <SheetDescription>
            <span className="font-display font-bold text-2xl text-primary">
              {brl(Number(deal.value))}
            </span>
          </SheetDescription>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 px-6 py-4 space-y-6">
          {/* Quick stage change */}
          <section className="space-y-2">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
              Mudar estágio
            </p>
            <DealStageButtons dealId={deal.id} currentStage={deal.stage} />
          </section>

          {/* Contact info */}
          {deal.contact && (
            <section className="space-y-2">
              <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
                Contato
              </p>
              <div className="rounded-lg border border-border bg-secondary/30 p-3 space-y-2">
                {deal.contact.phone && (
                  <a
                    href={`https://wa.me/${deal.contact.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                  >
                    <Phone className="size-3.5 text-muted-foreground" />
                    {deal.contact.phone}
                    <ExternalLink className="size-3 text-muted-foreground ml-auto" />
                  </a>
                )}
                {deal.contact.email && (
                  <a
                    href={`mailto:${deal.contact.email}`}
                    className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                  >
                    <Mail className="size-3.5 text-muted-foreground" />
                    {deal.contact.email}
                    <ExternalLink className="size-3 text-muted-foreground ml-auto" />
                  </a>
                )}
                {deal.contact.source && (
                  <p className="text-xs text-muted-foreground">
                    <span className="text-foreground/60">Origem:</span>{" "}
                    {deal.contact.source}
                  </p>
                )}
                {deal.contact.tags && deal.contact.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {deal.contact.tags.map((t) => (
                      <Badge
                        key={t}
                        variant="secondary"
                        className="text-[10px] py-0"
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Finance */}
          <section className="space-y-2">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
              Financeiro
            </p>
            <div className="rounded-lg border border-border bg-secondary/30 p-3 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valor do deal</span>
                <span className="font-semibold">
                  {brl(Number(deal.value))}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Comissão{" "}
                  {deal.commission_pct_override != null && (
                    <span className="text-accent">(override)</span>
                  )}
                </span>
                <span className="font-semibold">{pct}%</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-border/50 mt-1">
                <span className="text-muted-foreground">A receber</span>
                <span className="font-display font-bold text-primary">
                  {brl(commissionAmount)}
                </span>
              </div>
              {deal.stage === "fechado_ganho" && (
                <p className="text-[10px] text-primary pt-1">
                  ✓ Comissão lançada automaticamente
                </p>
              )}
            </div>
          </section>

          {/* Follow-up */}
          <section className="space-y-2">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
              Follow-up
            </p>
            <div className="space-y-2">
              <Label htmlFor="followup" className="text-xs text-muted-foreground">
                Próximo contato
              </Label>
              <div className="flex gap-2">
                <Input
                  id="followup"
                  type="datetime-local"
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                />
                <Button
                  type="button"
                  size="icon"
                  variant={followUpChanged ? "default" : "ghost"}
                  onClick={saveFollowUp}
                  disabled={!followUpChanged || savingFollowUp}
                  title="Salvar follow-up"
                >
                  <Save className="size-4" />
                </Button>
              </div>
              {deal.last_contact_at && (
                <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="size-3" />
                  Último contato:{" "}
                  {format(new Date(deal.last_contact_at), "dd/MM/yyyy HH:mm", {
                    locale: ptBR
                  })}
                </p>
              )}
            </div>
          </section>

          {/* Notes */}
          <section className="space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
                Anotações
              </p>
              {notesChanged && (
                <span className="text-[10px] text-accent">
                  · não salvo
                </span>
              )}
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Objeções, próximos passos, contexto da última call..."
              rows={5}
              className="resize-none"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                size="sm"
                onClick={saveNotes}
                disabled={!notesChanged || savingNotes}
              >
                <Save className="size-3.5" />
                {savingNotes ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </section>

          {/* Activity (placeholder) */}
          <section className="space-y-2">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground font-bold">
              Atividade
            </p>
            <div className="rounded-lg border border-dashed border-border bg-secondary/20 p-4 text-center space-y-1">
              <p className="text-2xl">💬</p>
              <p className="text-xs text-muted-foreground">
                Histórico de mensagens WhatsApp + transcrições de call vão
                aparecer aqui.
              </p>
              <p className="text-[10px] text-muted-foreground/60">
                Sprint 2 · CARD-023 (recebimento sync com deal) e Sprint 3 ·
                CARD-031 (transcrição via Whisper)
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/30 p-3">
              <p className="text-[10px] text-muted-foreground">Criado em</p>
              <p className="text-xs">
                {format(new Date(deal.created_at), "dd 'de' MMMM 'às' HH:mm", {
                  locale: ptBR
                })}
              </p>
            </div>
          </section>
        </div>

        {/* Footer actions */}
        <footer className="border-t border-border px-6 py-3 flex items-center justify-between gap-2 bg-card">
          <DealFormDialog
            workspaceId={workspaceId}
            contacts={contacts}
            mode="edit"
            deal={deal}
            trigger={
              <Button variant="outline" size="sm">
                Editar tudo
              </Button>
            }
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
            {deleting ? "Apagando..." : "Apagar deal"}
          </Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
