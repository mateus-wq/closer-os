/**
 * Helper de workspace ativo — multi-tenant via cookie.
 * Persistência: cookie `closer_workspace` (1 ano).
 * Fallback: primeiro workspace do usuário.
 */
import { cookies } from "next/headers";
import { getUserWorkspaces } from "./auth";

export const WORKSPACE_COOKIE = "closer_workspace";

type Workspace = Awaited<ReturnType<typeof getUserWorkspaces>>[number];

export async function getActiveWorkspaceId(): Promise<string | null> {
  const c = await cookies();
  return c.get(WORKSPACE_COOKIE)?.value || null;
}

/**
 * Carrega todos os workspaces do usuário e resolve qual está ativo.
 * Use em Server Components pra hidratar a view.
 */
export async function getActiveWorkspace(
  userId: string
): Promise<{ active: Workspace | null; all: Workspace[] }> {
  const all = await getUserWorkspaces(userId);
  if (all.length === 0) return { active: null, all: [] };

  const cookieId = await getActiveWorkspaceId();
  const active = (cookieId && all.find((w) => w.id === cookieId)) || all[0];

  return { active, all };
}
