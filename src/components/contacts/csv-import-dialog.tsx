"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { importContactsCsv } from "@/app/actions/contacts";

interface Props {
  workspaceId: string;
}

const EXAMPLE = `name,phone,email,source,tags
Lucas Mendes,+5511999990001,lucas@example.com,Reels Instagram,quente;high-ticket
Ana Souza,+5511988880002,ana@example.com,Indicação,frio
Pedro Lima,,pedro@example.com,Lista mentor,quente`;

export function CsvImportDialog({ workspaceId }: Props) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [csv, setCsv] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<{
    inserted: number;
    skipped: number;
    errors: string[];
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const res = await importContactsCsv({
      workspace_id: workspaceId,
      csv_text: csv
    });

    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setResult(res.data || null);
    setCsv("");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsv(String(reader.result || ""));
    };
    reader.readAsText(file);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="size-4" /> Importar CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar contatos via CSV</DialogTitle>
          <DialogDescription>
            Cole o conteúdo do CSV ou selecione um arquivo. Formato esperado:{" "}
            <code className="text-foreground">
              name, phone, email, source, tags
            </code>
            . Tags separadas por <b>;</b> dentro da célula.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file" className="text-xs">
              Arquivo .csv
            </Label>
            <input
              id="file"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-foreground hover:file:bg-secondary/80"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="csv">Ou cole aqui</Label>
              <button
                type="button"
                onClick={() => setCsv(EXAMPLE)}
                className="text-[11px] text-primary hover:underline tracking-wide"
              >
                colar exemplo
              </button>
            </div>
            <Textarea
              id="csv"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              placeholder={EXAMPLE}
              rows={10}
              className="font-mono text-xs"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          {result && (
            <div className="rounded-md border border-primary/40 bg-primary/5 px-3 py-2 text-sm space-y-1">
              <p className="text-primary font-semibold">
                ✓ {result.inserted} contato(s) importado(s)
                {result.skipped > 0 && ` · ${result.skipped} ignorado(s)`}
              </p>
              {result.errors.length > 0 && (
                <ul className="text-xs text-muted-foreground list-disc pl-5">
                  {result.errors.slice(0, 5).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                  {result.errors.length > 5 && (
                    <li>+ {result.errors.length - 5} avisos</li>
                  )}
                </ul>
              )}
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" type="button">
                Fechar
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading || !csv.trim()}>
              {loading ? "Importando..." : "Importar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
