# Closer.OS

O sistema operacional do closer solo high-ticket. WhatsApp, pipeline, IA e comissão num só lugar.

> Status: **Sprint 0 — Fundação** ✅
> Próximo: Sprint 1 — Pipeline kanban + CRUD de deal

---

## Como rodar (primeira vez)

```bash
# 1. Entre na pasta do app
cd "projetos/closer-os/app"

# 2. Instale dependências
npm install

# 3. Copie variáveis de ambiente
cp .env.example .env.local
# (edite .env.local com suas chaves — pode deixar placeholders até precisar)

# 4. Suba o servidor
npm run dev
```

Abra http://localhost:3000.

---

## Stack

| Camada | Tech |
|---|---|
| Front | Next.js 14 (App Router) + TypeScript |
| UI | Tailwind + shadcn/ui + Radix |
| Auth + DB | Supabase (Postgres + RLS) |
| WhatsApp | Evolution API (self-hosted) |
| Transcrição | OpenAI Whisper |
| IA acionável | Claude Haiku 4.5 |
| Pagamento | Stripe + Mercado Pago (Pix) |
| Deploy | Vercel |

---

## Estrutura

```
app/
├── src/
│   ├── app/                # rotas Next.js (App Router)
│   │   ├── page.tsx        # landing
│   │   ├── layout.tsx      # root layout
│   │   └── globals.css     # Tailwind + tema dark cyber
│   ├── components/
│   │   └── ui/             # shadcn components (Button, Card, ...)
│   ├── lib/
│   │   ├── utils.ts        # cn, brl, slugify
│   │   └── supabase/       # client + server helpers
│   ├── types/
│   │   └── db.ts           # tipos das tabelas
│   └── hooks/              # custom hooks (vazio por ora)
├── tailwind.config.ts
├── tsconfig.json
├── next.config.mjs
└── package.json
```

---

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (hot reload) |
| `npm run build` | build de produção |
| `npm run start` | sobe build de produção localmente |
| `npm run lint` | roda ESLint |
| `npm run typecheck` | verifica tipos TS sem emitir |

---

## Próximos cards (Sprint 1)

- **CARD-002** — Supabase project + schema inicial (tabelas + RLS)
- **CARD-003** — Auth magic link + onboarding wizard
- **CARD-004** — Design system base (cores, tipografia, componentes)
- **CARD-005** — Layout shell (sidebar + topbar + workspace switcher)
- **CARD-010** — CRUD de contato/lead
- **CARD-011** — CRUD de deal + estágios

Veja `../06-cards-de-dev.md` pro backlog completo.

---

## Contexto do projeto

Este projeto faz parte da **NOAAI Center** — central de comando do Mateus pra operar como empresa-de-um com agentes IA. O pipeline AI FIRST (Detetive de Nicho → Mini Clone Euriler → Project Discovery) gerou os 6 documentos em `projetos/closer-os/`. Este `app/` é a materialização técnica desse plano.
