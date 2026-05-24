"use client";

import * as React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Clock, Flame } from "lucide-react";
import { format, isPast, isToday, isThisWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { brl, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Contact, Deal } from "@/types/db";

export type DealWithContact = Deal & { contact: Contact | null };

interface Props {
  deal: DealWithContact;
  dragging?: boolean;
  onOpen?: (id: string) => void;
}

export function DealCard({ deal, dragging, onOpen }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging
  } = useDraggable({ id: deal.id });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
        zIndex: 1000
      }
    : undefined;

  const hot = (deal.ai_priority_score ?? 0) >= 70;

  let followUpLabel: string | null = null;
  let followUpClass = "text-muted-foreground";
  if (deal.next_follow_up_at) {
    const d = new Date(deal.next_follow_up_at);
    if (isPast(d) && !isToday(d)) {
      followUpLabel = `atrasado · ${format(d, "dd/MM", { locale: ptBR })}`;
      followUpClass = "text-destructive";
    } else if (isToday(d)) {
      followUpLabel = `hoje · ${format(d, "HH:mm")}`;
      followUpClass = "text-accent";
    } else if (isThisWeek(d, { weekStartsOn: 1 })) {
      followUpLabel = format(d, "EEE HH:mm", { locale: ptBR });
      followUpClass = "text-foreground";
    } else {
      followUpLabel = format(d, "dd/MM", { locale: ptBR });
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!isDragging && onOpen) onOpen(deal.id);
      }}
      className={cn(
        "group rounded-lg border border-border bg-card p-3",
        "cursor-grab active:cursor-grabbing",
        "hover:border-primary/40 hover:shadow-glow-cyan transition-all",
        isDragging && !dragging && "opacity-30",
        dragging && "shadow-glow-cyan border-primary scale-105 rotate-1"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold text-sm truncate flex-1">
          {deal.contact?.name || (
            <span className="text-muted-foreground italic">sem contato</span>
          )}
        </p>
        {hot && (
          <span title={`Prioridade ${deal.ai_priority_score}`}>
            <Flame className="size-3.5 text-accent flex-shrink-0" />
          </span>
        )}
      </div>

      <p className="font-display font-bold text-lg mt-1 text-primary">
        {brl(Number(deal.value))}
      </p>

      {followUpLabel && (
        <p
          className={cn(
            "text-[10px] mt-1.5 flex items-center gap-1 tracking-wide",
            followUpClass
          )}
        >
          <Clock className="size-3" />
          {followUpLabel}
        </p>
      )}

      {deal.contact?.tags && deal.contact.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {deal.contact.tags.slice(0, 2).map((t) => (
            <Badge key={t} variant="secondary" className="text-[9px] py-0 px-1.5">
              {t}
            </Badge>
          ))}
          {deal.contact.tags.length > 2 && (
            <span className="text-[10px] text-muted-foreground">
              +{deal.contact.tags.length - 2}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
