-- Use the catalog's PJ identity for this installation, even if its display name changes.
do $migration$
declare
  pj_id uuid;
begin
  select id into strict pj_id from public.employment_types where key = 'pj';

  execute format(
    'alter table public.employment_types add column cpf_optional boolean generated always as (id = %L::uuid) stored',
    pj_id
  );
  execute format(
    'alter table public.employees
       add constraint employees_cpf_or_pending_pj check (
         (cpf is not null and cpf ~ ''^[0-9]{11}$'')
         or (cpf is null and employment_type_id is not distinct from %L::uuid)
       ),
       alter column cpf drop not null',
    pj_id
  );
end;
$migration$;
