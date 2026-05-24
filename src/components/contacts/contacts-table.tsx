"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, Trash2, Phone, Mail, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { ContactFormDialog } from "./contact-form-dialog";
import { CsvImportDialog } from "./csv-import-dialog";
import { deleteContact } from "@/app/actions/contacts";
import type { Contact } from "@/types/db";

interface Props {
  contacts: Contact[];
  workspaceId: string;
  initialSearch: string;
}

export function ContactsTable({
  contacts,
  workspaceId,
  initialSearch
}: Props) {
  const [search, setSearch] = React.useState(initialSearch);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Debounced URL update for search
  React.useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (search.trim()) params.set("q", search.trim());
      else params.delete("q");
      const url = `${pathname}${params.toString() ? "?" + params.toString() : ""}`;
      router.replace(url, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Apagar "${name}"? Isso também remove deals e mensagens dele.`)) return;
    setDeleting(id);
    const result = await deleteContact(id);
    setDeleting(null);
    if (result.error) {
      alert("Erro: " + result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, email ou telefone..."
            className="pl-9"
          />
        </div>

        <div className="flex gap-2">
          <CsvImportDialog workspaceId={workspaceId} />
          <ContactFormDialog workspaceId={workspaceId} mode="create" />
        </div>
      </div>

      {/* Empty state */}
      {contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
          {search ? (
            <>
              <p className="text-muted-foreground">
                Nenhum contato encontrado pra <b className="text-foreground">&ldquo;{search}&rdquo;</b>.
              </p>
              <button
                onClick={() => setSearch("")}
                className="mt-3 text-primary hover:underline text-sm"
              >
                limpar busca
              </button>
            </>
          ) : (
            <>
              <p className="text-3xl mb-2">📇</p>
              <p className="text-muted-foreground">
                Nenhum contato ainda. Crie o primeiro ou importe via CSV.
              </p>
            </>
          )}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium text-foreground">
                  {c.name}
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(c.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="space-y-0.5 text-xs">
                    {c.phone && (
                      <a
                        href={`https://wa.me/${c.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-muted-foreground hover:text-primary"
                      >
                        <Phone className="size-3" /> {c.phone}
                      </a>
                    )}
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        className="flex items-center gap-1.5 text-muted-foreground hover:text-primary"
                      >
                        <Mail className="size-3" /> {c.email}
                      </a>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {c.source || "—"}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {c.tags?.length ? (
                      c.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <ContactFormDialog
                      workspaceId={workspaceId}
                      mode="edit"
                      contact={c}
                      trigger={
                        <Button variant="ghost" size="icon" title="Editar">
                          <Pencil className="size-4" />
                        </Button>
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Apagar"
                      onClick={() => handleDelete(c.id, c.name)}
                      disabled={deleting === c.id}
                      className="hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
