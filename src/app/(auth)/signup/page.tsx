import Link from "next/link";
import { MagicLinkForm } from "@/components/auth/magic-link-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

export default function SignupPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <p className="text-[11px] tracking-[3px] uppercase text-accent font-bold">
          14 dias grátis · sem cartão
        </p>
        <CardTitle className="font-display text-2xl mt-2">
          Crie sua conta
        </CardTitle>
        <CardDescription>
          Em 3 minutos sua Mesa do Closer tá rodando.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <MagicLinkForm mode="signup" />
        <p className="text-center text-xs text-muted-foreground">
          Já tem conta?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
