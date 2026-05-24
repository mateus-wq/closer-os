# Supabase — Closer.OS

Esquema multi-tenant via `auth.users` → `workspaces`. Cada workspace isola contacts/deals/messages/transcripts/commissions.

## Como aplicar (primeira vez)

### 1. Criar o projeto Supabase

1. Vá em [supabase.com](https://supabase.com) → **New Project**
2. Nome: `closer-os` · Senha do banco: anote num lugar seguro
3. Região: **South America (São Paulo)** (latência menor pro Brasil)
4. Aguarde provisionar (~2min)

### 2. Pegar as chaves

No projeto criado, em **Project Settings → API**:

- `Project URL` → vai pra `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → vai pra `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` (secret) → vai pra `SUPABASE_SERVICE_ROLE_KEY`

Cole no `.env.local` da raiz do app:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
```

### 3. Aplicar as migrations

Vá em **SQL Editor → New query** e cole cada arquivo na ordem:

1. `migrations/20260524000001_initial_schema.sql` → cria tabelas, tipos e triggers
2. `migrations/20260524000002_rls_policies.sql` → ativa Row-Level Security
3. `migrations/20260524000003_realtime_storage.sql` → realtime + bucket de áudios

Rode cada um (botão **Run** ou Ctrl+Enter). Se algum der erro, **não rode os seguintes** — me chama pra investigar.

### 4. (Opcional) Seed de dev

Pra testar com dados de exemplo:

1. Crie um usuário em **Authentication → Users → Add user** (use seu email)
2. Pegue o UUID: SQL Editor → `select id from auth.users;`
3. Abra `seed.sql`, troque `00000000-0000-0000-0000-000000000000` pelo seu UUID
4. Rode

### 5. Configurar Auth (magic link)

Em **Authentication → Providers**:

- **Email** → habilitar; desativar "Confirm email" durante dev (você reativa depois)
- **Site URL** → `http://localhost:3000` (dev) · adicionar `https://closer.os` em produção
- **Redirect URLs** → `http://localhost:3000/auth/callback`

Em **Authentication → Email Templates**:

- Personalize o template "Magic Link" com a marca Closer.OS depois

## Estrutura do schema

```
auth.users (Supabase Auth)
    │
    ├─ profiles            (1:1 — plan, trial, name)
    │
    └─ workspaces          (1:N — um por mentor)
          │
          ├─ contacts      (1:N — leads)
          │     │
          │     └─ deals   (1:N — oportunidades)
          │           │
          │           ├─ messages           (1:N — WhatsApp log)
          │           └─ call_transcripts   (1:N — calls + IA)
          │
          └─ commission_entries  (auto-criado quando deal fecha)
```

## Política de segurança (RLS)

- **profiles** — usuário só vê o próprio
- **workspaces** — só o `user_id` dono
- **contacts/deals/messages/transcripts** — via função `user_owns_workspace(uuid)`
- **commission_entries** — só read + update status; insert via trigger
- **messages** — sem update/delete (log imutável)
- **storage `call-audios`** — path `{workspace_id}/{deal_id}/{file}`, isolado por workspace

## Triggers automáticos

| Trigger | Quando dispara | O que faz |
|---|---|---|
| `on_auth_user_created` | INSERT em `auth.users` | cria `profiles` |
| `set_*_updated_at` | UPDATE em qualquer tabela | atualiza `updated_at` |
| `deal_close_creates_commission` | UPDATE em `deals.stage = fechado_ganho` | cria `commission_entries` automaticamente |

## Gerando tipos TypeScript (opcional, recomendado)

Depois de aplicar as migrations, gere os tipos:

```bash
npx supabase login
npx supabase gen types typescript --project-id <seu-project-id> > src/types/database.types.ts
```

Aí substitui o `src/types/db.ts` (escrito à mão) pelo arquivo auto-gerado.

## Próximos cards (Sprint 1)

- **CARD-003** — auth magic link + onboarding wizard (criar 1º workspace)
- **CARD-005** — layout shell com sidebar e workspace switcher
- **CARD-010** — CRUD contato
- **CARD-011** — CRUD deal + estágios
