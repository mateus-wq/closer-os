import Link from "next/link";
import { MagicLinkForm } from "@/components/auth/magic-link-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="font-display text-2xl">Bem-vindo de volta</CardTitle>
        <CardDescription>
          Entre com o email cadastrado. Você recebe um link mágico.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {decodeURIComponent(error)}
          </div>
        )}
        <MagicLinkForm mode="login" />
        <p className="text-center text-xs text-muted-foreground">
          Sem conta?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Cria em 30 segundos
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
