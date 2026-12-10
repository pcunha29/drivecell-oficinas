-- =============================================================================
-- Demonstração: notas de exemplo de ordens abertas ao fim do dia.
--
-- Com 20261210110000_demo_notas_horario.sql, uma nota cuja hora vinha antes da
-- abertura da ordem ficava 20 minutos depois dela. Nas ordens abertas à noite isso
-- dava notas às 21:20 ou às 23:20, e duas notas da mesma ordem à mesma hora.
-- Agora a nota passa para o dia seguinte, à hora prevista.
--
-- Para corrigir as notas de uma demo sem a repor:
--   select public.seed_demo_order_notes(id) from public.workshops
--    where name = 'Oficina Ferreira & Filhos' and is_demo;
-- =============================================================================

create or replace function public.seed_demo_order_notes(p_workshop_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  -- matrícula, descrição da ordem, dias depois do dia da ordem, hora (Lisboa), autor, nota
  v_notes text[][] := array[
    ['AA-12-BC', 'Troca de pastilhas e discos dianteiros', '0', '09:15', 'Manuel Ferreira',
     'Cliente diz que o carro puxa para a direita ao travar. Ver também a pinça desse lado.'],
    ['56-CD-78', 'Pastilhas traseiras', '0', '10:30', 'Rui Costa',
     'Pastilhas traseiras no limite. Encomendadas ao fornecedor, chegam amanhã de manhã.'],
    ['56-CD-78', 'Pastilhas traseiras', '0', '16:45', 'Manuel Ferreira',
     'Cliente avisado por telefone. Pode ficar com a carrinha até sexta.'],
    ['11-KL-22', 'Desgaste irregular - verificar pinças', '0', '11:20', 'Tiago Ferreira',
     'Pinça dianteira esquerda presa. Desmontei e limpei, mas o êmbolo tem ferrugem.'],
    ['11-KL-22', 'Desgaste irregular - verificar pinças', '1', '15:10', 'Tiago Ferreira',
     'Kit de reparação montado. Falta purgar os travões e fazer o teste de estrada.'],
    ['44-MN-55', 'Revisão dos 60 000 km', '0', '10:05', 'Rui Costa',
     'Óleo e filtros trocados. Correia de acessórios com fissuras: falar com o cliente antes de trocar.'],
    ['44-MN-55', 'Revisão dos 60 000 km', '0', '14:40', 'Manuel Ferreira',
     'Transportes Lemos autorizou a troca da correia por email. Encomendada, chega amanhã.'],
    ['90-EF-12', 'Substituição de discos dianteiros', '0', '12:15', 'Rui Costa',
     'Discos trocados e teste de estrada feito. Carro pronto.'],
    ['90-EF-12', 'Substituição de discos dianteiros', '0', '17:30', 'Manuel Ferreira',
     'Liguei duas vezes ao cliente e não atendeu. Deixei mensagem.'],
    ['66-OP-77', 'Pastilhas e sensores de desgaste', '0', '11:00', 'Tiago Ferreira',
     'Sensor do lado direito estava partido. Trocados os dois.'],
    ['44-MN-55', 'Discos e pastilhas dianteiros', '0', '15:20', 'Rui Costa',
     'Discos abaixo da espessura mínima, trocados com as pastilhas. Pneus da frente a 3 mm: aconselhar troca na próxima revisão.']
  ];
  v_order record;
  v_id uuid;
  v_at timestamptz;
  i int;
begin
  if not exists (select 1 from public.workshops where id = p_workshop_id) then
    raise exception 'workshop_not_found' using errcode = 'P0002';
  end if;

  -- Começa do zero, para se poder correr mais do que uma vez.
  delete from public.order_notes where workshop_id = p_workshop_id;

  for i in 1 .. array_length(v_notes, 1) loop
    select o.id, o.created_at
      into v_order
      from public.service_orders o
      join public.vehicles v on v.id = o.vehicle_id
     where o.workshop_id = p_workshop_id
       and v.plate = v_notes[i][1]
       and o.description = v_notes[i][2]
     order by o.created_at desc
     limit 1;
    continue when v_order.id is null;

    -- Dia da ordem (em Lisboa) + dias + hora. Se a ordem foi aberta depois dessa hora
    -- (ao fim do dia), a nota passa para o dia seguinte, à mesma hora. Nunca no futuro.
    v_at := (((v_order.created_at at time zone 'Europe/Lisbon')::date + v_notes[i][3]::int)
             + v_notes[i][4]::time) at time zone 'Europe/Lisbon';
    while v_at < v_order.created_at + interval '20 minutes' loop
      v_at := v_at + interval '1 day';
    end loop;
    v_at := least(v_at, now() - interval '5 minutes');

    insert into public.order_notes (workshop_id, order_id, body)
    values (p_workshop_id, v_order.id, v_notes[i][6])
    returning id into v_id;

    -- O trigger põe o autor e a data do momento; aqui ficam os do exemplo.
    -- Sem author_id: só o dono da oficina as pode apagar.
    update public.order_notes
       set author_id = null,
           author_name = v_notes[i][5],
           created_at = v_at
     where id = v_id;
  end loop;
end;
$$;

revoke execute on function public.seed_demo_order_notes(uuid) from public, anon, authenticated;
grant execute on function public.seed_demo_order_notes(uuid) to service_role;
