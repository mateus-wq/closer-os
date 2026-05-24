"use client";

import * as React from "react";
import { Plus, Pencil } from "lucide-react";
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
import { createContact, updateContact } from "@/app/actions/contacts";
import type { Contact } from "@/types/db";

interface Props {
  workspaceId: string;
  mode?: "create" | "edit";
  contact?: Contact;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function ContactFormDialog({
  workspaceId,
  mode = "create",
  contact,
  trigger,
  onSuccess
}: Props) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [name, setName] = React.useState(contact?.name || "");
  const [phone, setPhone] = React.useState(contact?.phone || "");
  const [email, setEmail] = React.useState(contact?.email || "");
  const [source, setSource] = React.useState(contact?.source || "");
  const [tagsText, setTagsText] = React.useState(
    (contact?.tags || []).join(", ")
  );

  // Reset quando abre
  React.useEffect(() => {
    if (open) {
      setName(contact?.name || "");
      setPhone(contact?.phone || "");
      setEmail(contact?.email || "");
      setSource(contact?.source || "");
      setTagsText((contact?.tags || []).join(", "));
      setError(null);
    }
  }, [open, contact]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const result =
      mode === "create"
        ? await createContact({
            workspace_id: workspaceId,
            name,
            phone,
            email,
            source,
            tags
          })
        : await updateContact({
            id: contact!.id,
            workspace_id: workspaceId,
            name,
            phone,
            email,
            source,
            tags
          });

    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
    onSuccess?.();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            {mode === "create" ? (
              <>
                <Plus className="size-4" /> Novo contato
              </>
            ) : (
              <>
                <Pencil className="size-4" />
              </>
            )}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Novo contato" : "Editar contato"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Cadastre um lead pra começar a trabalhar nele."
              : "Atualize os dados desse contato."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Lucas Mendes"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="phone">WhatsApp</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+55 11 99999-0001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="lucas@exemplo.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="source">Origem do lead</Label>
            <Input
              id="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Reels, Indicação, Lista do mentor..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="quente, high-ticket, primeiro-contato"
            />
            <p className="text-xs text-muted-foreground">
              Separe por vírgula. Use pra filtrar depois.
            </p>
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
              {loading
                ? "Salvando..."
                : mode === "create"
                  ? "Criar contato"
                  : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
