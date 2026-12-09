-- =============================================================================
-- Registo de trabalho por ordem (notas com data e autor).
--
-- O campo service_orders.notes continua a ser a nota curta que aparece no cartão.
-- order_notes guarda o que se foi fazendo ao carro, entrada a entrada: cada nota tem
-- dia e hora, quem a escreveu e não se edita depois (é um registo). Quem escreveu
-- pode apagar a sua; o dono da oficina pode apagar qualquer uma.
--
-- author_name é uma cópia do nome no momento em que a nota é escrita (full_name do
-- perfil ou, sem nome, o início do email). Fica igual mesmo que a pessoa saia da oficina.
-- =============================================================================

create table if not exists public.order_notes (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null default public.current_workshop_id()
    references public.workshops (id) on delete cascade,
  order_id uuid not null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  author_id uuid default auth.uid() references auth.users (id) on delete set null,
  author_name text not null default '' check (char_length(author_name) <= 120),
  created_at timestamptz not null default now(),
  constraint order_notes_order_fk foreign key (order_id, workshop_id)
    references public.service_orders (id, workshop_id) on delete cascade
);

create index if not exists order_notes_order_idx on public.order_notes (order_id, created_at);
create index if not exists order_notes_workshop_idx on public.order_notes (workshop_id);

-- Autor, nome e data vêm sempre do servidor: não se escrevem em nome de outra pessoa
-- nem com outra data.
create or replace function public.order_notes_set_author()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  new.author_id := auth.uid();
  new.created_at := now();
  if new.author_id is null then
    -- Service role (admin, scripts): fica o nome que vier, ou "DriveCell".
    new.author_name := coalesce(nullif(btrim(new.author_name), ''), 'DriveCell');
    return new;
  end if;
  select coalesce(
           nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
           nullif(split_part(coalesce(u.email, ''), '@', 1), '')
         )
    into v_name
    from auth.users u
   where u.id = new.author_id;
  new.author_name := left(coalesce(v_name, 'Utilizador'), 120);
  return new;
end;
$$;

revoke execute on function public.order_notes_set_author() from public, anon, authenticated;

drop trigger if exists order_notes_set_author on public.order_notes;
create trigger order_notes_set_author before insert on public.order_notes
  for each row execute function public.order_notes_set_author();

alter table public.order_notes enable row level security;
revoke all on public.order_notes from anon;
revoke all on public.order_notes from authenticated;
-- Sem update: uma nota não se altera, apaga-se e escreve-se outra.
grant select, insert, delete on public.order_notes to authenticated;

drop policy if exists order_notes_select on public.order_notes;
create policy order_notes_select on public.order_notes
  for select to authenticated using (public.is_member(workshop_id));

drop policy if exists order_notes_insert on public.order_notes;
create policy order_notes_insert on public.order_notes
  for insert to authenticated with check (public.can_write(workshop_id));

drop policy if exists order_notes_delete on public.order_notes;
create policy order_notes_delete on public.order_notes
  for delete to authenticated using (
    public.can_write(workshop_id)
    and (
      author_id = auth.uid()
      or exists (
        select 1 from public.workshop_members m
         where m.workshop_id = order_notes.workshop_id
           and m.user_id = auth.uid()
           and m.role = 'owner'
      )
    )
  );
