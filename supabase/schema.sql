-- =====================================================================
-- TechHelp Lab - Schema do Supabase
-- Cole TUDO no Supabase > SQL Editor > New query > Run
-- (pode rodar mais de uma vez sem dar erro)
-- =====================================================================

create table if not exists public.tickets_ti (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users on delete cascade not null default auth.uid(),
  autor_email   text,
  laboratorio   text not null check (char_length(trim(laboratorio)) > 0),
  maquina_id    text not null check (char_length(trim(maquina_id)) > 0),
  erro_resumo   text not null check (char_length(trim(erro_resumo)) > 0),
  foto_tela     text,
  status        text not null default 'Aberto'
                check (status in ('Aberto','Em andamento','Resolvido')),
  criado_em     timestamptz not null default now()
);

create index if not exists tickets_ti_criado_em_idx on public.tickets_ti (criado_em desc);
create index if not exists tickets_ti_status_idx    on public.tickets_ti (status);

alter table public.tickets_ti enable row level security;

drop policy if exists "tickets_select" on public.tickets_ti;
create policy "tickets_select" on public.tickets_ti
  for select to authenticated using (true);

drop policy if exists "tickets_insert" on public.tickets_ti;
create policy "tickets_insert" on public.tickets_ti
  for insert to authenticated with check (auth.uid() = user_id);

-- Qualquer técnico logado pode atualizar (mudar status / corrigir resumo)
drop policy if exists "tickets_update" on public.tickets_ti;
create policy "tickets_update" on public.tickets_ti
  for update to authenticated using (true) with check (true);

-- Só o autor exclui
drop policy if exists "tickets_delete" on public.tickets_ti;
create policy "tickets_delete" on public.tickets_ti
  for delete to authenticated using (auth.uid() = user_id);
