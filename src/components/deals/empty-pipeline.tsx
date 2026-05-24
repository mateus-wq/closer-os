import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Props {
  hasContacts: boolean;
}

export function EmptyPipeline({ hasContacts }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/40 p-12 text-center">
      <p className="text-5xl mb-3">🎯</p>
      <p className="font-display text-lg font-bold mb-2">
        Sem deals ainda.
      </p>
      <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
        {hasContacts
          ? "Crie seu primeiro deal pelo botão acima, ou pelo botão + adicionar em cada coluna do kanban."
          : "Cadastre um contato primeiro. Depois você cria deals em cima dele."}
      </p>
      {!hasContacts && (
        <Button asChild variant="outline">
          <Link href="/contatos">Ir pra Contatos →</Link>
        </Button>
      )}
    </div>
  );
}
