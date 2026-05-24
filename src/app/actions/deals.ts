"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  dealCreateSchema,
  dealUpdateSchema,
  dealStageSchema
} from "@/lib/schemas/deal";

export type ActionResult<T = void> = {
  error?: string;
  data?: T;
};

export async function createDeal(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = dealCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos" };
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirou." };

  const { data, error } = await supabase
    .from("deals")
    .insert({
      workspace_id: parsed.data.workspace_id,
      contact_id: parsed.data.contact_id,
      value: parsed.data.value,
      stage: parsed.data.stage,
      commission_pct_override: parsed.data.commission_pct_override ?? null,
      next_follow_up_at: parsed.data.next_follow_up_at,
      notes: parsed.data.notes,
      last_contact_at: new Date().toISOString()
    })
    .select("id")
    .single();

  if (error) {
    console.error("createDeal error:", error);
    return { error: error.message };
  }

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  return { data: { id: data.id } };
}

export async function updateDeal(input: unknown): Promise<ActionResult> {
  const parsed = dealUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos" };
  }

  const { id, workspace_id, ...patch } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("deals")
    .update(patch)
    .eq("id", id);

  if (error) {
    console.error("updateDeal error:", error);
    return { error: error.message };
  }

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath("/comissao");
  return {};
}

export async function updateDealStage(input: {
  id: string;
  stage: string;
}): Promise<ActionResult> {
  const parsed = dealStageSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Dados inválidos" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("deals")
    .update({
      stage: parsed.data.stage,
      last_contact_at: new Date().toISOString()
    })
    .eq("id", parsed.data.id);

  if (error) {
    console.error("updateDealStage error:", error);
    return { error: error.message };
  }

  // Trigger no banco vai criar commission_entry automaticamente
  // quando stage = 'fechado_ganho'
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath("/comissao");
  return {};
}

export async function deleteDeal(id: string): Promise<ActionResult> {
  if (!id) return { error: "ID inválido" };

  const supabase = await createClient();
  const { error } = await supabase.from("deals").delete().eq("id", id);

  if (error) {
    console.error("deleteDeal error:", error);
    return { error: error.message };
  }

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath("/comissao");
  return {};
}
