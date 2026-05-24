import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-grid pointer-events-none" />

      {/* Topbar */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-border/60 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-primary shadow-glow-cyan">
            <span className="font-display text-primary text-lg font-black">C</span>
          </div>
          <div>
            <p className="text-[11px] tracking-[3px] uppercase text-muted-foreground">closer</p>
            <h1 className="font-display text-lg font-black">
              .<span className="text-primary">OS</span>
            </h1>
          </div>
        </div>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Entrar</Link>
          </Button>
          <Button variant="default" asChild>
            <Link href="/signup">Começar grátis</Link>
          </Button>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-3xl px-6 pt-24 pb-16 text-center">
        <p className="text-[11px] tracking-[6px] uppercase text-accent font-bold">
          beta · em construção
        </p>
        <h2 className="mt-6 font-display text-4xl md:text-5xl font-black leading-tight bg-gradient-to-b from-white to-cyan-neon bg-clip-text text-transparent">
          O sistema operacional do closer high-ticket.
        </h2>
        <p className="mt-6 text-muted-foreground text-lg leading-relaxed">
          WhatsApp, pipeline, IA e comissão num lugar só. Feito pra quem fecha
          R$ 5k–R$ 100k+ por venda, atende múltiplos mentores e não pode perder
          um único follow-up.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/signup">Testar 14 dias grátis</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#por-que">Por que existe</Link>
          </Button>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          R$ 79/mês · sem cartão no trial · cancela a qualquer hora
        </p>
      </section>

      {/* Status */}
      <section id="por-que" className="relative z-10 mx-auto max-w-4xl px-6 pb-24">
        <div className="rounded-xl border border-border bg-card/80 p-6 backdrop-blur">
          <p className="font-display text-xs tracking-[3px] uppercase text-primary mb-3">
            Status da construção
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>✅ Sprint 0 — Fundação (setup Next.js, Tailwind, shadcn)</li>
            <li>◻️ Sprint 1 — Pipeline kanban + CRUD de deal</li>
            <li>◻️ Sprint 2 — WhatsApp integrado (Evolution API)</li>
            <li>◻️ Sprint 3 — Transcrição + Mesa do Closer (Claude Haiku)</li>
            <li>◻️ Sprint 4 — Comissão tracker</li>
            <li>◻️ Sprint 5 — Polimento + go-live</li>
          </ul>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border/60 py-6 text-center text-xs text-muted-foreground tracking-[2px] uppercase">
        Closer.OS · operado pela NOAAI Center
      </footer>
    </main>
  );
}
