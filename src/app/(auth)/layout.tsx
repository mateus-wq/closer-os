import Link from "next/link";

export default function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen relative grid place-items-center px-4 py-12">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <Link
        href="/"
        className="absolute top-6 left-6 z-10 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm tracking-wide"
      >
        ← voltar
      </Link>
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </main>
  );
}
