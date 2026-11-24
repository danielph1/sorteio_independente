-- ATUALIZAÇÃO DO SEGUNDO SITE: execute UMA VEZ no SQL Editor do MESMO Supabase.
-- Preserva o site antigo, sua função register_participant e seus sorteios.
-- Requer as tabelas public.raffles e public.participants do esquema já existente.
-- CPF e número são únicos POR CAMPANHA, sem misturar sorteios.

begin;

alter table public.participants
  add column if not exists cpf text,
  add column if not exists pregnancy_weeks integer,
  add column if not exists email text,
  add column if not exists referral_source text,
  add column if not exists employed_formal boolean,
  add column if not exists marketing_opt_in boolean,
  add column if not exists ticket_number integer,
  add column if not exists terms_accepted_at timestamptz;

-- Índices parciais: os cadastros antigos, que não possuem CPF/número, continuam funcionando.
create unique index if not exists cesta_participants_raffle_cpf_uniq
  on public.participants (raffle_id, cpf) where cpf is not null;
create unique index if not exists cesta_participants_raffle_ticket_uniq
  on public.participants (raffle_id, ticket_number) where ticket_number is not null;

create or replace function public.register_cesta_participant(
  p_raffle_id uuid,
  p_full_name text,
  p_cpf text,
  p_phone text,
  p_pregnancy_weeks integer,
  p_city text,
  p_state text,
  p_email text,
  p_due_date date,
  p_source text,
  p_employed boolean,
  p_terms_accepted boolean,
  p_marketing_consent boolean
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raffle public.raffles%rowtype;
  v_cpf text := pg_catalog.regexp_replace(coalesce(p_cpf, ''), '[^0-9]', '', 'g');
  v_phone text := pg_catalog.regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_full_name text := pg_catalog.btrim(coalesce(p_full_name, ''));
  v_city text := pg_catalog.btrim(coalesce(p_city, ''));
  v_state text := pg_catalog.upper(pg_catalog.btrim(coalesce(p_state, '')));
  v_email text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_email, '')));
  v_source text := pg_catalog.btrim(coalesce(p_source, ''));
  v_ticket integer;
  v_check integer;
  v_sum integer;
  v_i integer;
begin
  -- Uma trava na linha da campanha impede emissão concorrente do mesmo número.
  select * into v_raffle from public.raffles where id = p_raffle_id for update;
  if not found then
    raise exception 'Campanha não encontrada.' using errcode = 'P0001';
  end if;

  -- CPF brasileiro válido, com dois dígitos verificadores.
  if pg_catalog.length(v_cpf) <> 11 or v_cpf ~ '^(.)\1{10}$' then
    raise exception 'CPF inválido.' using errcode = 'P0001';
  end if;
  v_sum := 0;
  for v_i in 1..9 loop
    v_sum := v_sum + (pg_catalog.substr(v_cpf, v_i, 1)::integer) * (11-v_i);
  end loop;
  v_check := (v_sum * 10) % 11;
  if v_check = 10 then v_check := 0; end if;
  if v_check <> pg_catalog.substr(v_cpf, 10, 1)::integer then
    raise exception 'CPF inválido.' using errcode = 'P0001';
  end if;
  v_sum := 0;
  for v_i in 1..10 loop
    v_sum := v_sum + (pg_catalog.substr(v_cpf, v_i, 1)::integer) * (12-v_i);
  end loop;
  v_check := (v_sum * 10) % 11;
  if v_check = 10 then v_check := 0; end if;
  if v_check <> pg_catalog.substr(v_cpf, 11, 1)::integer then
    raise exception 'CPF inválido.' using errcode = 'P0001';
  end if;

  -- Um CPF inscrito na MESMA campanha recebe o MESMO número.
  select ticket_number into v_ticket from public.participants
  where raffle_id = p_raffle_id and cpf = v_cpf;
  if found then
    return v_ticket;
  end if;

  if v_raffle.status <> 'active' or pg_catalog.now() < v_raffle.starts_at or pg_catalog.now() >= v_raffle.ends_at then
    raise exception 'As inscrições não estão abertas.' using errcode = 'P0001';
  end if;
  if v_phone !~ '^55[1-9][0-9]{10}$' then
    raise exception 'WhatsApp inválido. Informe celular com DDD.' using errcode = 'P0001';
  end if;
  if pg_catalog.length(v_full_name) < 3 or pg_catalog.length(v_full_name) > 120
     or pg_catalog.length(v_city) < 2 or pg_catalog.length(v_city) > 100
     or v_state <> all(array['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'])
     or v_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or pg_catalog.length(v_email) > 254
     or p_pregnancy_weeks is null or p_pregnancy_weeks not between 1 and 42
     or p_due_date is null
     or v_source <> all(array['Instagram','Facebook','WhatsApp','Indicação','Outros'])
     or p_employed is null
     or p_terms_accepted is distinct from true
     or p_marketing_consent is null then
    raise exception 'Confira os campos obrigatórios e o aceite dos termos.' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.participants where raffle_id = p_raffle_id and phone = v_phone) then
    raise exception 'Este WhatsApp já está cadastrado com outro CPF nesta campanha.' using errcode = '23505';
  end if;

  -- Bilhetes de cinco dígitos: 00000, 00001, ..., 99999.
  select coalesce(pg_catalog.max(ticket_number), -1) + 1 into v_ticket
  from public.participants where raffle_id = p_raffle_id;
  if v_ticket > 99999 then
    raise exception 'Todos os números de inscrição já foram utilizados.' using errcode = 'P0001';
  end if;

  insert into public.participants (
    raffle_id, full_name, phone, city, state, expected_due_date,
    pregnancy_declared, rules_accepted, privacy_accepted,
    cpf, pregnancy_weeks, email, referral_source, employed_formal,
    marketing_opt_in, ticket_number, terms_accepted_at
  ) values (
    p_raffle_id, v_full_name, v_phone, v_city, v_state, p_due_date,
    true, true, true,
    v_cpf, p_pregnancy_weeks, v_email, v_source, p_employed,
    p_marketing_consent, v_ticket, pg_catalog.now()
  );
  return v_ticket;
end;
$$;

revoke all on function public.register_cesta_participant(
  uuid,text,text,text,integer,text,text,text,date,text,boolean,boolean,boolean
) from public;
grant execute on function public.register_cesta_participant(
  uuid,text,text,text,integer,text,text,text,date,text,boolean,boolean,boolean
) to anon, authenticated;

-- Mantém as proteções já existentes de leitura de CPF, telefone e dados gestacionais.
alter table public.participants enable row level security;

commit;

-- VERIFICAÇÃO DE COLUNAS (opcional, execute em uma nova consulta):
-- select column_name from information_schema.columns
--   where table_schema='public' and table_name='participants'
--     and column_name in ('cpf','ticket_number','pregnancy_weeks','marketing_opt_in')
--   order by column_name;
