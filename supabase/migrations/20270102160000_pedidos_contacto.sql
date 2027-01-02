-- =============================================================================
-- Pedidos dos 30 dias grátis feitos no formulário do site (/api/pedido).
--
-- Tabela nova em vez de alargar `interessados`:
--   - lá o email é obrigatório e único; aqui a maioria deixa um telefone, e a mesma
--     oficina pode voltar a pedir meses depois;
--   - lá o email foi dado só para avisar do lançamento; aqui é para responder a um
--     pedido. Finalidades e prazos diferentes, por isso ficam separados.
--
-- Sem acesso público, como a `interessados`: só a service role lê e escreve.
-- =============================================================================

create table if not exists public.pedidos_contacto (
  id uuid primary key default gen_random_uuid(),
  oficina text not null,
  canal text not null,                    -- como prefere ser contactada
  contacto text not null,                 -- +351912345678 ou email em minúsculas
  origem text not null,                   -- botão ou bloco onde pediu (ex.: 'cabecalho')
  fonte text not null default 'direto',   -- de onde veio a visita (ex.: 'instagram')
  campanha text not null default '-',
  created_at timestamptz not null default now(),
  contacted_at timestamptz,
  constraint pedidos_contacto_oficina_tamanho check (
    oficina = btrim(oficina) and char_length(oficina) between 1 and 120
  ),
  constraint pedidos_contacto_canal_valido check (canal in ('whatsapp', 'chamada', 'email')),
  constraint pedidos_contacto_contacto_formato check (
    case when canal = 'email'
      then contacto = lower(btrim(contacto)) and char_length(contacto) between 3 and 254 and position('@' in contacto) > 1
      else contacto ~ '^\+[1-9][0-9]{7,14}$'
    end
  ),
  constraint pedidos_contacto_etiquetas_tamanho check (
    char_length(origem) <= 40 and char_length(fonte) <= 40 and char_length(campanha) <= 40
  )
);

create index if not exists pedidos_contacto_created_at_idx on public.pedidos_contacto (created_at desc);

alter table public.pedidos_contacto enable row level security;
-- Sem políticas de propósito: anon/authenticated não veem nem inserem nada.
revoke all on public.pedidos_contacto from anon, authenticated;

/**
 * Guarda um pedido e devolve:
 *   'novo'      ficou guardado;
 *   'repetido'  o mesmo contacto já tinha um pedido por responder nas últimas 24 horas: fica só um,
 *               com o nome e o canal mais recentes (quem carrega duas vezes ou muda de ideias);
 *   'limite'    30 pedidos novos na última hora: não guarda, e o site mostra o WhatsApp.
 */
create or replace function public.registar_pedido_contacto(
  p_oficina text,
  p_canal text,
  p_contacto text,
  p_origem text,
  p_fonte text,
  p_campanha text
)
returns text
language plpgsql
set search_path = public
as $$
declare
  v_id uuid;
begin
  -- Um de cada vez, para dois envios ao mesmo tempo não passarem os dois.
  perform pg_advisory_xact_lock(hashtext('pedidos_contacto'));

  select id into v_id
    from public.pedidos_contacto
   where contacto = p_contacto
     and contacted_at is null
     and created_at > now() - interval '24 hours'
   order by created_at desc
   limit 1;

  if found then
    update public.pedidos_contacto set oficina = p_oficina, canal = p_canal where id = v_id;
    return 'repetido';
  end if;

  if (select count(*) from public.pedidos_contacto where created_at > now() - interval '1 hour') >= 30 then
    return 'limite';
  end if;

  insert into public.pedidos_contacto (oficina, canal, contacto, origem, fonte, campanha)
  values (p_oficina, p_canal, p_contacto, p_origem, p_fonte, p_campanha);
  return 'novo';
end;
$$;

revoke execute on function public.registar_pedido_contacto(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.registar_pedido_contacto(text, text, text, text, text, text) to service_role;

/** Apaga os pedidos com mais de 6 meses, como diz a política de privacidade. Devolve quantos apagou. */
create or replace function public.apagar_pedidos_contacto_antigos()
returns integer
language plpgsql
set search_path = public
as $$
declare
  v_count integer;
begin
  delete from public.pedidos_contacto where created_at < now() - interval '6 months';
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.apagar_pedidos_contacto_antigos() from public, anon, authenticated;
grant execute on function public.apagar_pedidos_contacto_antigos() to service_role;

-- Todos os dias às 03:27 UTC, se o pg_cron estiver ligado (ver 20260930100000_retencao_registo_avatars.sql).
do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron indisponível: agenda a limpeza dos pedidos manualmente.';
    return;
  end if;
  if exists (select 1 from cron.job where jobname = 'drivecell-pedidos-6-meses') then
    perform cron.unschedule('drivecell-pedidos-6-meses');
  end if;
  perform cron.schedule('drivecell-pedidos-6-meses', '27 3 * * *', 'select public.apagar_pedidos_contacto_antigos()');
end;
$$;
