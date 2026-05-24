"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signInWithMagicLink } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  mode: "login" | "signup";
}

export function MagicLinkForm({ mode }: Props) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();

  async function handleAction(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await signInWithMagicLink(formData);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    const email = String(formData.get("email") || "");
    router.push(`/verify?email=${encodeURIComponent(email)}`);
  }

  return (
    <form action={handleAction} className="space-y-4">
      {mode === "signup" && (
        <div className="space-y-2">
          <Label htmlFor="name">Seu nome</Label>
          <Input
            id="name"
            name="name"
            placeholder="Como podemos te chamar?"
            autoComplete="name"
            required
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="closer@exemplo.com"
          autoComplete="email"
          required
        />
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading
          ? "Enviando..."
          : mode === "signup"
            ? "Criar conta · Receber link"
            : "Receber link mágico"}
      </Button>

      <p className="text-center text-[11px] text-muted-foreground">
        Sem senha. Você recebe um link no email pra entrar.
      </p>
    </form>
  );
}
