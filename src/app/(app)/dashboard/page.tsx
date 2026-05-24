import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { brl } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const user = await requireUser();
  const { active } = await getActiveWorkspace(user.id);
  if (!active) redirect("/onboarding");

  // Stats placeholder — serão preenchidos no Sprint 3 (CARD-033)
  const stats = {
    dealsQuentes: 0,
    followupsHoje: 0,
    comissaoMes: 0
  };

  const hour = new Date().getHours();
  const greeting =
    hour < 5
      ? "Boa madrugada"
      : hour < 12
        ? "Bom dia"
        : hour < 18
          ? "Boa tarde"
          : "Boa noite";

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
          Mesa do Closer
        </p>
        <h1 className="font-display text-3xl font-black mt-1">
          {greeting}, closer.
        </h1>
        <p className="text-muted-foreground mt-1">
          Você está operando em <b>{active.mentor_name}</b>. Aqui é o cockpit —
          vai virar a tela mais usada do seu dia.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground">
              deals quentes
            </p>
            <p className="font-display text-4xl mt-2 text-primary">
              {stats.dealsQuentes}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              priority score ≥ 70
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground">
              follow-ups hoje
            </p>
            <p className="font-display text-4xl mt-2 text-accent">
              {stats.followupsHoje}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              vencendo nas próximas 24h
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-[10px] tracking-[2px] uppercase text-muted-foreground">
              comissão do mês
            </p>
            <p className="font-display text-4xl mt-2">
              {brl(stats.comissaoMes)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {active.commission_pct}% padrão
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">✅ Auth funcionando</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Magic link + callback + workspace + middleware: tudo conectado. Você
            está autenticado como <b>{user.email}</b>.
          </p>
          <div className="rounded-md border border-border bg-secondary/40 p-3 text-xs">
            <p className="text-muted-foreground mb-2">Próximos cards do Sprint 1:</p>
            <ul className="space-y-1 text-foreground">
              <li>• CARD-005 — sidebar com workspace switcher real (atual é placeholder)</li>
              <li>• CARD-010 — CRUD de contato/lead</li>
              <li>• CARD-011 — CRUD de deal + estágios</li>
              <li>• CARD-012 — Kanban drag-and-drop</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
