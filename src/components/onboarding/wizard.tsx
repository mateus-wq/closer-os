"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { createFirstWorkspace } from "@/app/actions/workspace";
import { cn } from "@/lib/utils";

interface Props {
  userName: string;
}

export function OnboardingWizard({ userName }: Props) {
  const [step, setStep] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [mentorName, setMentorName] = React.useState("");
  const [pct, setPct] = React.useState(15);
  const router = useRouter();

  const firstName = (userName || "").split(" ")[0] || "closer";

  async function submitWorkspace() {
    setError(null);
    if (!mentorName.trim()) {
      setError("Coloca o nome do mentor pra continuar.");
      return;
    }
    setLoading(true);
    const result = await createFirstWorkspace({
      mentor_name: mentorName.trim(),
      commission_pct: pct
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setStep(3);
  }

  function finish() {
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-lg">
      {/* progress bar */}
      <div className="mb-6 flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-500",
              n <= step ? "bg-primary shadow-glow-cyan" : "bg-secondary"
            )}
          />
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
              passo 1 de 5
            </p>
            <CardTitle className="mt-2 text-2xl">
              Bem-vindo, {firstName}.
            </CardTitle>
            <CardDescription className="mt-2 text-base">
              Configuração rápida — uns 3 minutinhos. Quando terminar, sua Mesa
              do Closer tá pronta pra trabalhar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3 text-primary">
                <span className="font-display">1</span> Boas-vindas (você está aqui)
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <span className="font-display">2</span> Cadastrar o primeiro mentor
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <span className="font-display">3</span> Conectar WhatsApp (opcional)
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <span className="font-display">4</span> Importar leads (opcional)
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <span className="font-display">5</span> Pronto · ao trabalho
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              onClick={() => setStep(2)}
              className="w-full"
              size="lg"
            >
              Começar →
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
              passo 2 de 5
            </p>
            <CardTitle className="mt-2 text-2xl">Primeiro mentor</CardTitle>
            <CardDescription>
              Cada mentor que você atende vira um workspace separado, com
              pipeline e % de comissão próprios. Você adiciona mais depois.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="mentor">Nome do mentor</Label>
              <Input
                id="mentor"
                value={mentorName}
                onChange={(e) => setMentorName(e.target.value)}
                placeholder="Ex: Erico Rocha · Pedro Sobral · Bruno Yutaka"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="pct">Comissão padrão</Label>
                <span className="text-primary font-display font-bold">
                  {pct}%
                </span>
              </div>
              <input
                id="pct"
                type="range"
                min={1}
                max={50}
                value={pct}
                onChange={(e) => setPct(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <p className="text-xs text-muted-foreground">
                Sua % padrão por deal fechado neste workspace. Dá pra
                customizar por deal depois.
              </p>
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <Button variant="ghost" onClick={() => setStep(1)}>
              Voltar
            </Button>
            <Button onClick={submitWorkspace} disabled={loading}>
              {loading ? "Criando..." : "Criar workspace →"}
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
              passo 3 de 5
            </p>
            <CardTitle className="mt-2 text-2xl">Conectar WhatsApp</CardTitle>
            <CardDescription>
              Aqui você vai escanear o QR code pra sincronizar leads do
              WhatsApp. Esse passo entra no Sprint 2 — por enquanto, pule e
              configure depois.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center">
              <p className="text-3xl mb-2">🔌</p>
              <p className="text-sm text-muted-foreground">
                Integração em construção (Sprint 2)
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <Button variant="ghost" onClick={() => setStep(2)}>
              Voltar
            </Button>
            <Button onClick={() => setStep(4)} variant="outline">
              Pular por agora →
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader>
            <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
              passo 4 de 5
            </p>
            <CardTitle className="mt-2 text-2xl">Importar leads</CardTitle>
            <CardDescription>
              Cole uma lista ou importe via CSV. Você também pode adicionar
              manualmente depois, pelo pipeline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm text-muted-foreground">
                Importador em construção (Sprint 1)
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <Button variant="ghost" onClick={() => setStep(3)}>
              Voltar
            </Button>
            <Button onClick={() => setStep(5)} variant="outline">
              Pular por agora →
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 5 && (
        <Card>
          <CardHeader>
            <p className="text-[11px] tracking-[3px] uppercase text-primary font-bold">
              passo 5 de 5 · pronto
            </p>
            <CardTitle className="mt-2 text-2xl">
              Tudo pronto, {firstName}.
            </CardTitle>
            <CardDescription>
              Seu workspace tá criado. A Mesa do Closer abre no próximo clique.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="text-primary">
                ✓ Workspace criado: <b>{mentorName}</b>
              </li>
              <li className="text-primary">
                ✓ Comissão padrão: <b>{pct}%</b>
              </li>
              <li className="text-muted-foreground">
                ○ WhatsApp · conectar quando estiver pronto
              </li>
              <li className="text-muted-foreground">
                ○ Leads · adicione no pipeline ou via importação
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button onClick={finish} className="w-full" size="lg">
              Ir pra Mesa do Closer →
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
