-- =====================================================
-- Closer.OS · Seed data (opcional, só pra dev local)
-- =====================================================
-- Rode SÓ depois de ter criado um usuário no Supabase Auth
-- e substituído o UUID abaixo pelo auth.uid() dele.
--
-- Pra pegar o UUID: SQL Editor → select id from auth.users;
-- =====================================================

-- Substitua este UUID pelo seu usuário real:
-- 00000000-0000-0000-0000-000000000000

do $$
declare
  v_user_id uuid := '00000000-0000-0000-0000-000000000000'; -- TROCAR
  v_workspace_id uuid;
  v_contact_id uuid;
  v_deal_id uuid;
begin
  -- Workspace de exemplo
  insert into public.workspaces (user_id, mentor_name, commission_pct, brand_color)
  values (v_user_id, 'Erico Rocha', 20.00, '#22e3ff')
  returning id into v_workspace_id;

  -- Contato de exemplo
  insert into public.contacts (workspace_id, name, phone, email, source, tags)
  values (
    v_workspace_id,
    'Lucas Mendes',
    '+5511999990001',
    'lucas@example.com',
    'Reels Instagram',
    array['quente', 'high-ticket']
  )
  returning id into v_contact_id;

  -- Deal de exemplo
  insert into public.deals (
    workspace_id, contact_id, value, stage, next_follow_up_at, ai_priority_score, notes
  )
  values (
    v_workspace_id,
    v_contact_id,
    15000.00,
    'negociacao',
    now() + interval '1 day',
    85,
    'Lead muito quente. Objeção principal: preço parcelado.'
  )
  returning id into v_deal_id;

  -- Mensagem de exemplo
  insert into public.messages (deal_id, direction, content)
  values
    (v_deal_id, 'out', 'Oi Lucas, tudo bem? Aqui é o Mateus do time do Erico.'),
    (v_deal_id, 'in',  'Oi Mateus! Tudo, e você?'),
    (v_deal_id, 'out', 'Tô vendo aqui que você tem interesse na mentoria. Quer marcar uma call rápida pra eu te explicar como funciona?');

  raise notice 'Seed criado: workspace=%, deal=%', v_workspace_id, v_deal_id;
end;
$$;
