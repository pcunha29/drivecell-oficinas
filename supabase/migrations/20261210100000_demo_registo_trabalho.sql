-- =============================================================================
-- Demonstração: notas de exemplo no registo de trabalho.
--
-- seed_demo_order_notes escreve umas notas, com mecânicos, dias e horas diferentes,
-- nas ordens de exemplo (encontra-as pela matrícula e pela descrição). Assim a demo
-- mostra o registo de trabalho e o histórico da viatura com conteúdo.
--
-- seed_demo_data passa a chamá-la no fim, por isso "Repor dados" e "Carregar exemplos"
-- já trazem as notas. Para pôr as notas numa demo sem a repor:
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
  -- matrícula, descrição da ordem, horas depois de a ordem ser aberta, autor, nota
  v_notes text[][] := array[
    ['AA-12-BC', 'Troca de pastilhas e discos dianteiros', '0', 'Manuel Ferreira',
     'Cliente diz que o carro puxa para a direita ao travar. Ver também a pinça desse lado.'],
    ['56-CD-78', 'Pastilhas traseiras', '1', 'Rui Costa',
     'Pastilhas traseiras no limite. Encomendadas ao fornecedor, chegam amanhã de manhã.'],
    ['56-CD-78', 'Pastilhas traseiras', '5', 'Manuel Ferreira',
     'Cliente avisado por telefone. Pode ficar com a carrinha até sexta.'],
    ['11-KL-22', 'Desgaste irregular - verificar pinças', '2', 'Tiago Ferreira',
     'Pinça dianteira esquerda presa. Desmontei e limpei, mas o êmbolo tem ferrugem.'],
    ['11-KL-22', 'Desgaste irregular - verificar pinças', '26', 'Tiago Ferreira',
     'Kit de reparação montado. Falta purgar os travões e fazer o teste de estrada.'],
    ['44-MN-55', 'Revisão dos 60 000 km', '1', 'Rui Costa',
     'Óleo e filtros trocados. Correia de acessórios com fissuras: falar com o cliente antes de trocar.'],
    ['44-MN-55', 'Revisão dos 60 000 km', '4', 'Manuel Ferreira',
     'Transportes Lemos autorizou a troca da correia por email. Encomendada, chega amanhã.'],
    ['90-EF-12', 'Substituição de discos dianteiros', '3', 'Rui Costa',
     'Discos trocados e teste de estrada feito. Carro pronto.'],
    ['90-EF-12', 'Substituição de discos dianteiros', '5', 'Manuel Ferreira',
     'Liguei duas vezes ao cliente e não atendeu. Deixei mensagem.'],
    ['66-OP-77', 'Pastilhas e sensores de desgaste', '2', 'Tiago Ferreira',
     'Sensor do lado direito estava partido. Trocados os dois.'],
    ['44-MN-55', 'Discos e pastilhas dianteiros', '3', 'Rui Costa',
     'Discos abaixo da espessura mínima, trocados com as pastilhas. Pneus da frente a 3 mm: aconselhar troca na próxima revisão.']
  ];
  v_order record;
  v_id uuid;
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

    insert into public.order_notes (workshop_id, order_id, body)
    values (p_workshop_id, v_order.id, v_notes[i][5])
    returning id into v_id;

    -- O trigger põe o autor e a data do momento; aqui ficam os do exemplo.
    -- Sem author_id: só o dono da oficina as pode apagar.
    update public.order_notes
       set author_id = null,
           author_name = v_notes[i][4],
           created_at = least(now() - interval '5 minutes',
                              v_order.created_at + make_interval(hours => v_notes[i][3]::int))
     where id = v_id;
  end loop;
end;
$$;

revoke execute on function public.seed_demo_order_notes(uuid) from public, anon, authenticated;
grant execute on function public.seed_demo_order_notes(uuid) to service_role;

-- seed_demo_data: igual à de 20261104100000_marcacoes.sql, com as notas no fim.
create or replace function public.seed_demo_data(p_workshop_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  -- Hoje na hora de Lisboa (a base de dados corre em UTC).
  v_today date := (now() at time zone 'Europe/Lisbon')::date;
  -- Segunda-feira desta semana.
  v_monday date := v_today - (extract(isodow from v_today)::int - 1);
  -- dia (a partir de segunda), início, fim, tipo, cliente, telefone, matrícula, estado
  v_appointments text[][] := array[
    ['0', '09:00', '', 'Revisão', 'Marta Figueiredo', '961 222 333', 'BG-45-TR', 'scheduled'],
    ['0', '14:00', '17:00', 'Lavagem completa', 'Transportes Lemos, Lda', '253 111 222', '44-MN-55', 'scheduled'],
    ['1', '10:30', '', 'Diagnóstico', 'Sofia Lopes', '936 444 120', '', 'scheduled'],
    ['2', '', '', 'Inspeção (IPO)', 'João Carvalho', '934 555 666', 'AX-03-QR', 'scheduled'],
    ['2', '09:00', '10:00', 'Troca de pneus', 'Rui Batista', '927 999 000', '20-UV-31', 'scheduled'],
    ['3', '11:00', '', 'Revisão', 'Paulo Antunes', '912 000 431', '', 'canceled'],
    ['4', '08:30', '12:30', 'Lavagem e polimento', 'Inês Rocha', '918 777 888', 'CZ-81-ST', 'scheduled'],
    ['7', '09:30', '', 'Pastilhas dianteiras', 'Ana Paula Silva', '912 345 678', '78-IJ-90', 'scheduled'],
    ['8', '', '', 'Ar condicionado', 'Carlos Eduardo Santos', '913 456 789', '11-KL-22', 'scheduled'],
    ['9', '15:00', '16:30', 'Lavagem completa', 'Roberto Mendes', '915 678 901', 'AA-12-BC', 'scheduled']
  ];
  i int;
begin
  perform public.seed_demo_base(p_workshop_id);

  -- As ligadas a clientes já saíram com eles; estas não estão ligadas.
  delete from public.appointments where workshop_id = p_workshop_id;

  for i in 1 .. array_length(v_appointments, 1) loop
    insert into public.appointments (workshop_id, day, start_time, end_time, service_type,
                                     customer_name, phone, plate, status, created_by)
    values (p_workshop_id,
            v_monday + v_appointments[i][1]::int,
            nullif(v_appointments[i][2], '')::time,
            nullif(v_appointments[i][3], '')::time,
            v_appointments[i][4], v_appointments[i][5], v_appointments[i][6],
            v_appointments[i][7], v_appointments[i][8], null);
  end loop;

  -- Chegada prevista nas ordens em espera: amanhã às 9h, depois de amanhã às 14h30 e
  -- daqui a 3 dias sem hora.
  with waiting as (
    select id, row_number() over (order by created_at desc, id) as n
      from public.service_orders
     where workshop_id = p_workshop_id and status = 'waiting'
  )
  update public.service_orders o
     set expected_on = v_today + w.n::int,
         expected_time = case w.n when 1 then time '09:00' when 2 then time '14:30' else null end
    from waiting w
   where o.id = w.id and w.n <= 3;

  -- Notas de exemplo no registo de trabalho.
  perform public.seed_demo_order_notes(p_workshop_id);
end;
$$;

revoke execute on function public.seed_demo_data(uuid) from public, anon, authenticated;
grant execute on function public.seed_demo_data(uuid) to service_role;
