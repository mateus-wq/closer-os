"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  contactCreateSchema,
  contactUpdateSchema
} from "@/lib/schemas/contact";
import { parseCsv, hasCsvHeader } from "@/lib/csv";

export type ActionResult<T = void> = {
  error?: string;
  data?: T;
};

export async function createContact(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = contactCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos" };
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirou." };

  const { data, error } = await supabase
    .from("contacts")
    .insert({
      workspace_id: parsed.data.workspace_id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      source: parsed.data.source,
      tags: parsed.data.tags
    })
    .select("id")
    .single();

  if (error) {
    console.error("createContact error:", error);
    return { error: error.message };
  }

  revalidatePath("/contatos");
  revalidatePath("/pipeline");
  return { data: { id: data.id } };
}

export async function updateContact(input: unknown): Promise<ActionResult> {
  const parsed = contactUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos" };
  }

  const { id, workspace_id, ...patch } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("contacts")
    .update(patch)
    .eq("id", id);

  if (error) {
    console.error("updateContact error:", error);
    return { error: error.message };
  }

  revalidatePath("/contatos");
  revalidatePath("/pipeline");
  return {};
}

export async function deleteContact(id: string): Promise<ActionResult> {
  if (!id) return { error: "ID inválido" };

  const supabase = await createClient();
  const { error } = await supabase.from("contacts").delete().eq("id", id);

  if (error) {
    console.error("deleteContact error:", error);
    return { error: error.message };
  }

  revalidatePath("/contatos");
  revalidatePath("/pipeline");
  return {};
}

/**
 * Importa contatos via CSV (cola texto).
 * Formato esperado (cabeçalho opcional):
 *   name,phone,email,source,tags
 *   Lucas Mendes,+5511999990001,lucas@x.com,Reels,quente;high-ticket
 * Tags separadas por ponto-e-vírgula dentro da célula.
 */
export async function importContactsCsv(input: {
  workspace_id: string;
  csv_text: string;
}): Promise<ActionResult<{ inserted: number; skipped: number; errors: string[] }>> {
  if (!input.workspace_id) return { error: "workspace inválido" };
  if (!input.csv_text?.trim()) return { error: "CSV vazio" };

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirou." };

  const rows = parseCsv(input.csv_text);
  if (rows.length === 0) return { error: "Não consegui ler nenhuma linha" };

  const dataRows = hasCsvHeader(rows) ? rows.slice(1) : rows;
  const errors: string[] = [];
  const records: Array<{
    workspace_id: string;
    name: string;
    phone: string | null;
    email: string | null;
    source: string | null;
    tags: string[];
  }> = [];

  dataRows.forEach((cols, idx) => {
    const lineNum = idx + (hasCsvHeader(rows) ? 2 : 1);
    const [name, phone, email, source, tagsRaw] = [
      (cols[0] || "").trim(),
      (cols[1] || "").trim(),
      (cols[2] || "").trim(),
      (cols[3] || "").trim(),
      (cols[4] || "").trim()
    ];

    if (!name) {
      errors.push(`Linha ${lineNum}: nome vazio (pulada)`);
      return;
    }

    const tags = tagsRaw
      ? tagsRaw
          .split(";")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    records.push({
      workspace_id: input.workspace_id,
      name,
      phone: phone || null,
      email: email || null,
      source: source || null,
      tags
    });
  });

  if (records.length === 0) {
    return { error: "Nenhum contato válido encontrado", data: { inserted: 0, skipped: dataRows.length, errors } };
  }

  const { error } = await supabase.from("contacts").insert(records);
  if (error) {
    console.error("importContactsCsv error:", error);
    return { error: error.message };
  }

  revalidatePath("/contatos");
  revalidatePath("/pipeline");
  return {
    data: {
      inserted: records.length,
      skipped: dataRows.length - records.length,
      errors
    }
  };
}
