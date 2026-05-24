-- =====================================================
-- Closer.OS · Migration 003 · Realtime + Storage
-- =====================================================

-- =====================================================
-- REALTIME — habilitar pra mensagens e deals
-- =====================================================
-- mensagens chegam em tempo real do WhatsApp
alter publication supabase_realtime add table public.messages;
-- deals atualizam em tempo real entre abas (kanban)
alter publication supabase_realtime add table public.deals;
-- comissão atualiza ao vivo quando deal fecha
alter publication supabase_realtime add table public.commission_entries;

-- =====================================================
-- STORAGE — bucket pra áudios de call
-- =====================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'call-audios',
  'call-audios',
  false,
  524288000, -- 500 MB
  array['audio/mpeg', 'audio/mp4', 'audio/m4a', 'audio/wav', 'video/mp4', 'video/quicktime', 'audio/webm']
)
on conflict (id) do nothing;

-- Policies de storage: só o dono do workspace pode ver/escrever
-- Convenção: path = "{workspace_id}/{deal_id}/{filename}"

create policy "call_audios_read_own"
on storage.objects for select
using (
  bucket_id = 'call-audios'
  and public.user_owns_workspace((storage.foldername(name))[1]::uuid)
);

create policy "call_audios_insert_own"
on storage.objects for insert
with check (
  bucket_id = 'call-audios'
  and public.user_owns_workspace((storage.foldername(name))[1]::uuid)
);

create policy "call_audios_delete_own"
on storage.objects for delete
using (
  bucket_id = 'call-audios'
  and public.user_owns_workspace((storage.foldername(name))[1]::uuid)
);
