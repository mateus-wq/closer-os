/**
 * Helpers de auth — usar em Server Components, Server Actions e Route Handlers.
 */
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Garante usuário autenticado. Se não houver, redireciona pra /login.
 * Use em páginas/actions protegidas.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getUserWorkspaces(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("id, mentor_name, commission_pct, brand_color, whatsapp_session_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getUserWorkspaces error:", error);
    return [];
  }
  return data || [];
}

export async function getUserProfile(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, email, name, plan, trial_ends_at")
    .eq("id", userId)
    .single();
  return data;
}
