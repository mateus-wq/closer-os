"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { WORKSPACE_COOKIE } from "@/lib/active-workspace";

export type CreateWorkspaceResult = {
  error?: string;
  workspaceId?: string;
};

const ONE_YEAR = 60 * 60 * 24 * 365;

async function setActiveCookie(id: string) {
  const c = await cookies();
  c.set(WORKSPACE_COOKIE, id, {
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
    httpOnly: false
  });
}

/**
 * Cria workspace e já marca como ativo no cookie.
 * Funciona tanto pro primeiro mentor (onboarding) quanto pra adicionar mais.
 */
export async function createWorkspace(input: {
  mentor_name: string;
  commission_pct: number;
  brand_color?: string;
}): Promise<CreateWorkspaceResult> {
  const mentor_name = input.mentor_name.trim();
  if (!mentor_name) return { error: "Nome do mentor é obrigatório." };

  const pct = Number(input.commission_pct);
  if (Number.isNaN(pct) || pct < 0 || pct > 100) {
    return { error: "Comissão deve estar entre 0 e 100." };
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirou. Faz login de novo." };

  const { data, error } = await supabase
    .from("workspaces")
    .insert({
      user_id: user.id,
      mentor_name,
      commission_pct: pct,
      brand_color: input.brand_color || "#22e3ff"
    })
    .select("id")
    .single();

  if (error) {
    console.error("createWorkspace error:", error);
    return { error: "Não consegui criar o workspace. Tenta de novo." };
  }

  // Marca o recém-criado como ativo
  await setActiveCookie(data.id);

  revalidatePath("/", "layout");
  return { workspaceId: data.id };
}

/**
 * Alias retro-compatível com o onboarding wizard.
 */
export const createFirstWorkspace = createWorkspace;

/**
 * Define o workspace ativo (cookie). Chamado pelo WorkspaceSwitcher.
 */
export async function setActiveWorkspace(id: string): Promise<{ error?: string }> {
  if (!id) return { error: "ID inválido" };

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirou." };

  // Verifica que o workspace pertence ao usuário (RLS já cobre, mas dupla checagem)
  const { count } = await supabase
    .from("workspaces")
    .select("id", { count: "exact", head: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (!count) return { error: "Workspace não encontrado." };

  await setActiveCookie(id);
  revalidatePath("/", "layout");
  return {};
}
