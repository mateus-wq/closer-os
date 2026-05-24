import Link from "next/link";

export default async function VerifyPage({
  searchParams
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <div className="text-center">
      <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-full border border-primary shadow-glow-cyan">
        <span className="text-2xl">✉️</span>
      </div>
      <h1 className="font-display text-2xl font-black">Olha o seu email.</h1>
      <p className="mt-3 text-muted-foreground">
        Mandei um link mágico
        {email ? (
          <>
            {" "}para{" "}
            <span className="text-foreground font-semibold">{email}</span>
          </>
        ) : null}
        . Clica nele pra entrar.
      </p>
      <p className="mt-8 text-xs text-muted-foreground">
        Não recebeu em 1 minuto? Confere a caixa de spam ou{" "}
        <Link href="/login" className="text-primary hover:underline">
          tente outro email
        </Link>
        .
      </p>
    </div>
  );
}
