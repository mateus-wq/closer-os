-- =====================================================
-- Closer.OS · Migration 001 · Initial Schema
-- =====================================================
-- Multi-tenant via auth.users → workspaces (1 closer pode ter N mentores)
-- Cada workspace isola contacts, deals, messages, transcripts, commissions
-- =====================================================

-- Extensões
create extension if not exists "uuid-ossp";

-- =====================================================
-- TIPOS ENUM
-- =====================================================
create type public.deal_stage as enum (
  'lead',
  'qualif',
  'apresentado',
  'negociacao',
  'fechado_ganho',
  'fechado_perdido'
);

create type public.message_direction as enum ('in', 'out');

create type public.commission_status as enum ('pending', 'confirmed', 'paid');

create type public.transcript_status as enum (
  'pending', 'transcribing', 'analyzing', 'done', 'error'
);

create type public.user_plan as enum ('trial', 'solo', 'pro');

-- =====================================================
-- PROFILES (extende auth.users)
-- =====================================================
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  name          text,
  plan          public.user_plan not null default 'trial',
  trial_ends_at timestamptz default (now() + interval '14 days'),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-criar profile no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================
-- WORKSPACES (1 closer → N mentores)
-- =====================================================
create table public.workspaces (
  id                   uuid primary key default uuid_generate_v4(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  mentor_name          text not null,
  commission_pct       numeric(5,2) not null default 15.00
                         check (commission_pct >= 0 and commission_pct <= 100),
  brand_color          text default '#22e3ff',
  whatsapp_session_id  text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index workspaces_user_id_idx on public.workspaces(user_id);

-- =====================================================
-- CONTACTS (leads)
-- =====================================================
create table public.contacts (
  id           uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name         text not null,
  phone        text,
  email        text,
  source       text,
  tags         text[] not null default array[]::text[],
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index contacts_workspace_id_idx on public.contacts(workspace_id);
create index contacts_phone_idx        on public.contacts(phone) where phone is not null;

-- =====================================================
-- DEALS (oportunidades no pipeline)
-- =====================================================
create table public.deals (
  id                      uuid primary key default uuid_generate_v4(),
  workspace_id            uuid not null references public.workspaces(id) on delete cascade,
  contact_id              uuid not null references public.contacts(id) on delete cascade,
  value                   numeric(12,2) not null default 0 check (value >= 0),
  stage                   public.deal_stage not null default 'lead',
  commission_pct_override numeric(5,2)
                            check (commission_pct_override is null
                                   or (commission_pct_override >= 0
                                       and commission_pct_override <= 100)),
  next_follow_up_at       timestamptz,
  last_contact_at         timestamptz,
  ai_priority_score       integer not null default 50
                            check (ai_priority_score >= 0 and ai_priority_score <= 100),
  notes                   text,
  closed_at               timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create index deals_workspace_id_idx       on public.deals(workspace_id);
create index deals_stage_idx              on public.deals(stage);
create index deals_next_follow_up_idx     on public.deals(next_follow_up_at)
  where next_follow_up_at is not null;
create index deals_priority_idx           on public.deals(ai_priority_score desc);

-- =====================================================
-- MESSAGES (WhatsApp logs, imutável)
-- =====================================================
create table public.messages (
  id           uuid primary key default uuid_generate_v4(),
  deal_id      uuid not null references public.deals(id) on delete cascade,
  direction    public.message_direction not null,
  content      text not null,
  media_url    text,
  external_id  text, -- WhatsApp message ID pra dedup
  created_at   timestamptz not null default now()
);
create index messages_deal_id_idx     on public.messages(deal_id);
create index messages_created_at_idx  on public.messages(created_at desc);
create unique index messages_external_id_unique
  on public.messages(external_id) where external_id is not null;

-- =====================================================
-- CALL_TRANSCRIPTS
-- =====================================================
create table public.call_transcripts (
  id              uuid primary key default uuid_generate_v4(),
  deal_id         uuid not null references public.deals(id) on delete cascade,
  audio_url       text not null,
  transcript_text text,
  objections      text[] not null default array[]::text[],
  next_actions    text[] not null default array[]::text[],
  duration_s      integer,
  status          public.transcript_status not null default 'pending',
  error_message   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index call_transcripts_deal_id_idx on public.call_transcripts(deal_id);

-- =====================================================
-- COMMISSION_ENTRIES (auto-criado quando deal fecha ganho)
-- =====================================================
create table public.commission_entries (
  id           uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  deal_id      uuid not null references public.deals(id) on delete cascade unique,
  amount       numeric(12,2) not null,
  status       public.commission_status not null default 'pending',
  month        text not null, -- YYYY-MM
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index commission_entries_workspace_month_idx
  on public.commission_entries(workspace_id, month);

-- =====================================================
-- AUTO updated_at em UPDATE
-- =====================================================
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_profiles_updated_at         before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger set_workspaces_updated_at       before update on public.workspaces
  for each row execute function public.set_updated_at();
create trigger set_contacts_updated_at         before update on public.contacts
  for each row execute function public.set_updated_at();
create trigger set_deals_updated_at            before update on public.deals
  for each row execute function public.set_updated_at();
create trigger set_call_transcripts_updated_at before update on public.call_transcripts
  for each row execute function public.set_updated_at();
create trigger set_commission_entries_updated_at before update on public.commission_entries
  for each row execute function public.set_updated_at();

-- =====================================================
-- AUTO commission entry quando deal vai pra 'fechado_ganho'
-- =====================================================
create or replace function public.create_commission_on_close()
returns trigger
language plpgsql
security definer
as $$
declare
  ws_pct numeric(5,2);
  pct numeric(5,2);
  commission_amount numeric(12,2);
begin
  if new.stage = 'fechado_ganho'
     and (old.stage is distinct from 'fechado_ganho') then

    select commission_pct into ws_pct
      from public.workspaces where id = new.workspace_id;

    pct := coalesce(new.commission_pct_override, ws_pct, 0);
    commission_amount := new.value * (pct / 100.0);

    insert into public.commission_entries (workspace_id, deal_id, amount, month)
    values (
      new.workspace_id,
      new.id,
      commission_amount,
      to_char(now(), 'YYYY-MM')
    )
    on conflict (deal_id) do nothing;

    new.closed_at := now();
  end if;

  -- Se sair de fechado_ganho, remover a comissão (corrigir erro de operador)
  if old.stage = 'fechado_ganho'
     and new.stage is distinct from 'fechado_ganho' then
    delete from public.commission_entries where deal_id = new.id;
    new.closed_at := null;
  end if;

  return new;
end;
$$;

create trigger deal_close_creates_commission
  before update on public.deals
  for each row execute function public.create_commission_on_close();

-- =====================================================
-- COMMENTS (documentação inline pro Supabase Studio)
-- =====================================================
comment on table public.profiles            is 'Perfil estendido do auth.users';
comment on table public.workspaces          is 'Um workspace por mentor que o closer atende';
comment on table public.contacts            is 'Leads (1 contato pode ter múltiplos deals)';
comment on table public.deals               is 'Oportunidades no pipeline de vendas';
comment on table public.messages            is 'Log imutável de mensagens WhatsApp por deal';
comment on table public.call_transcripts    is 'Transcrição + análise IA de calls';
comment on table public.commission_entries  is 'Auto-gerado quando deal fecha ganho';
