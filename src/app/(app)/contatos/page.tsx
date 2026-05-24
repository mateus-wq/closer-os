import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { createClient } from "@/lib/supabase/server";
import { ContactsTable } from "@/components/contacts/contacts-table";
import type { Contact } from "@/types/db";

export default async function ContatosPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const user = await requireUser();
  const { active: activeWorkspace } = await getActiveWorkspace(user.id);
  if (!activeWorkspace) redirect("/onboarding");

  const supabase = await createClient();
  let query = supabase
    .from("contacts")
    .select("*")
    .eq("workspace_id", activeWorkspace.id)
    .order("created_at", { ascending: false })
    .limit(500);

  const term = q?.trim();
  if (term) {
    // Busca por nome, email OU telefone (case-insensitive)
    const like = `%${term}%`;
    query = query.or(
      `name.ilike.${like},email.ilike.${like},phone.ilike.${like}`
    );
  }

  const { data: contacts, error } = await query;

  if (error) {
    console.error("ContatosPage fetch error:", error);
  }

  const list = (contacts || []) as Contact[];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
            Contatos
          </p>
          <h1 className="font-display text-3xl font-black mt-1">
            Sua base de leads
          </h1>
          <p className="text-muted-foreground mt-1">
            <b className="text-foreground">{list.length}</b>{" "}
            {list.length === 1 ? "contato" : "contatos"} no workspace{" "}
            <b className="text-foreground">{activeWorkspace.mentor_name}</b>
            {term && (
              <>
                {" "}
                · filtrando por{" "}
                <span className="text-primary">&ldquo;{term}&rdquo;</span>
              </>
            )}
          </p>
        </div>
      </div>

      <ContactsTable
        contacts={list}
        workspaceId={activeWorkspace.id}
        initialSearch={term || ""}
      />
    </div>
  );
}
