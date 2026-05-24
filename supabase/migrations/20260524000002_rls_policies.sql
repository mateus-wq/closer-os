-- =====================================================
-- Closer.OS · Migration 002 · Row-Level Security
-- =====================================================
-- Isolamento multi-tenant via auth.uid()
-- =====================================================

-- =====================================================
-- HELPERS de checagem de propriedade
-- =====================================================
create or replace function public.user_owns_workspace(ws_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists(
    select 1 from public.workspaces
    where id = ws_id and user_id = auth.uid()
  );
$$;

create or replace function public.user_owns_deal(d_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists(
    select 1
    from public.deals d
    join public.workspaces w on w.id = d.workspace_id
    where d.id = d_id and w.user_id = auth.uid()
  );
$$;

-- =====================================================
-- ENABLE RLS em todas as tabelas
-- =====================================================
alter table public.profiles            enable row level security;
alter table public.workspaces          enable row level security;
alter table public.contacts            enable row level security;
alter table public.deals               enable row level security;
alter table public.messages            enable row level security;
alter table public.call_transcripts    enable row level security;
alter table public.commission_entries  enable row level security;

-- =====================================================
-- PROFILES — usuário só vê/edita o próprio
-- =====================================================
create policy "profiles_read_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- insert é via trigger handle_new_user (security definer); não precisa de policy

-- =====================================================
-- WORKSPACES — só o dono
-- =====================================================
create policy "workspaces_read_own" on public.workspaces
  for select using (auth.uid() = user_id);

create policy "workspaces_insert_own" on public.workspaces
  for insert with check (auth.uid() = user_id);

create policy "workspaces_update_own" on public.workspaces
  for update using (auth.uid() = user_id);

create policy "workspaces_delete_own" on public.workspaces
  for delete using (auth.uid() = user_id);

-- =====================================================
-- CONTACTS — via workspace
-- =====================================================
create policy "contacts_read_own" on public.contacts
  for select using (public.user_owns_workspace(workspace_id));

create policy "contacts_insert_own" on public.contacts
  for insert with check (public.user_owns_workspace(workspace_id));

create policy "contacts_update_own" on public.contacts
  for update using (public.user_owns_workspace(workspace_id));

create policy "contacts_delete_own" on public.contacts
  for delete using (public.user_owns_workspace(workspace_id));

-- =====================================================
-- DEALS — via workspace
-- =====================================================
create policy "deals_read_own" on public.deals
  for select using (public.user_owns_workspace(workspace_id));

create policy "deals_insert_own" on public.deals
  for insert with check (public.user_owns_workspace(workspace_id));

create policy "deals_update_own" on public.deals
  for update using (public.user_owns_workspace(workspace_id));

create policy "deals_delete_own" on public.deals
  for delete using (public.user_owns_workspace(workspace_id));

-- =====================================================
-- MESSAGES — log imutável; só read + insert
-- =====================================================
create policy "messages_read_own" on public.messages
  for select using (public.user_owns_deal(deal_id));

create policy "messages_insert_own" on public.messages
  for insert with check (public.user_owns_deal(deal_id));

-- sem update/delete: WhatsApp log é histórico, não editável

-- =====================================================
-- CALL_TRANSCRIPTS — via deal
-- =====================================================
create policy "transcripts_read_own" on public.call_transcripts
  for select using (public.user_owns_deal(deal_id));

create policy "transcripts_insert_own" on public.call_transcripts
  for insert with check (public.user_owns_deal(deal_id));

create policy "transcripts_update_own" on public.call_transcripts
  for update using (public.user_owns_deal(deal_id));

create policy "transcripts_delete_own" on public.call_transcripts
  for delete using (public.user_owns_deal(deal_id));

-- =====================================================
-- COMMISSION_ENTRIES — read + update status; insert via trigger
-- =====================================================
create policy "commissions_read_own" on public.commission_entries
  for select using (public.user_owns_workspace(workspace_id));

create policy "commissions_update_own" on public.commission_entries
  for update using (public.user_owns_workspace(workspace_id));

-- delete proibido: histórico financeiro deve ser preservado
-- insert é via trigger create_commission_on_close (security definer)
