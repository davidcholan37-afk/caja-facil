-- «Mis números» (numeros/): ¿la tienda está en azul o en rojo? (pedido de David, 8 dic 2026)
-- Aplicada como migración numeros_finanzas.
-- 1) gastos_fijos: lo que se paga cada mes y no pasa por la caja (alquiler, luz, agua, internet, impuestos…).
-- 2) numeros_tiendas(): las cajas que esta cuenta puede ver, con su última venta.
-- 3) numeros_mes(): sumas por mes de ventas, costos, movimientos de caja, proveedores y personal.
-- Las dos funciones son «security invoker»: leen «registros» con las mismas reglas (RLS) de siempre,
-- así cada uno solo ve sus negocios (y el proveedor, los de clientes que le dieron soporte).

create table if not exists public.gastos_fijos (
  id bigint generated always as identity primary key,
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  tienda text not null,
  mes text not null check (mes ~ '^[0-9]{4}-[0-9]{2}$'),
  nombre text not null check (char_length(nombre) between 1 and 60),
  monto numeric(12,2) not null check (monto >= 0 and monto < 10000000),
  autor text default (auth.jwt() ->> 'email'),
  creado timestamptz not null default now()
);
create index if not exists gastos_fijos_mes on public.gastos_fijos (negocio_id, tienda, mes);
alter table public.gastos_fijos enable row level security;

create policy "ver gastos fijos" on public.gastos_fijos for select
  using (privado.es_miembro(negocio_id) or (privado.es_admin() and privado.soporte_activo(negocio_id)));
create policy "anotar gastos fijos" on public.gastos_fijos for insert
  with check (privado.es_miembro(negocio_id) or (privado.es_admin() and privado.soporte_activo(negocio_id)));
create policy "cambiar gastos fijos" on public.gastos_fijos for update
  using (privado.es_miembro(negocio_id) or (privado.es_admin() and privado.soporte_activo(negocio_id)))
  with check (privado.es_miembro(negocio_id) or (privado.es_admin() and privado.soporte_activo(negocio_id)));
create policy "borrar gastos fijos" on public.gastos_fijos for delete
  using (privado.es_miembro(negocio_id) or (privado.es_admin() and privado.soporte_activo(negocio_id)));

revoke all on public.gastos_fijos from anon, authenticated;
grant select, insert, update, delete on public.gastos_fijos to authenticated;

-- Cajas que esta cuenta puede ver (las reglas de «registros» deciden cuáles).
create or replace function public.numeros_tiendas()
returns table (negocio_id uuid, negocio text, propio boolean, tienda text, nombre text, ult_venta text, ventas_60 bigint)
language sql stable security invoker set search_path = '' as $$
  with c as (
    select r.negocio_id, r.tienda, r.datos -> 'biz' ->> 'name' as nombre
    from public.registros r where r.tipo = 'config' and not r.borrado
  ), v as (
    select r.negocio_id, r.tienda, max(r.datos ->> 'date') as ult,
           count(*) filter (where r.datos ->> 'date' >= to_char(current_date - 60, 'YYYY-MM-DD')) as n60
    from public.registros r where r.tipo = 'sales' and not r.borrado
    group by 1, 2
  )
  select c.negocio_id, n.nombre, n.dueno = (select auth.uid()), c.tienda, c.nombre, v.ult, coalesce(v.n60, 0)
  from c join public.negocios n on n.id = c.negocio_id
  left join v on v.negocio_id = c.negocio_id and v.tienda = c.tienda
  order by v.ult desc nulls last, c.tienda;
$$;

-- Sumas por mes (p_desde y p_hasta = 'AAAA-MM') de las cajas p_tiendas de un negocio.
-- Ventas: solo las no anuladas. «costo» = costo × cantidad de cada línea (igual que Reportes de la caja);
-- «costo_ret» = costo de lo devuelto; «sin_costo» = lo vendido en líneas sin costo.
-- «pays_n» = cuántos pagos hubo con cada medio (para «Medios de pago»).
-- Movimientos: suma por tipo; los pagos a proveedores con proveedor van en «sm» (por eso «proveedor_sup» aparte).
create or replace function public.numeros_mes(p_neg uuid, p_tiendas text[], p_desde text, p_hasta text)
returns jsonb
language sql stable security invoker set search_path = '' as $$
  with r as (
    select x.tipo, x.datos as d, left(x.datos ->> 'date', 7) as mes
    from public.registros x
    where x.negocio_id = p_neg and x.tienda = any (p_tiendas) and not x.borrado
      and x.tipo in ('sales', 'moves', 'sm', 'stm')
      and x.datos ->> 'date' >= p_desde || '-01' and x.datos ->> 'date' <= p_hasta || '-31'
  ),
  s0 as (
    select mes, d, coalesce(d -> 'void', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb) as anulada
    from r where tipo = 'sales'
  ),
  s as (select mes, d from s0 where not anulada),
  sv as (
    select mes, count(*) as n, count(distinct d ->> 'date') as dias,
      sum(coalesce((d ->> 'total')::numeric, 0)) as total,
      sum(coalesce((select sum(coalesce((y ->> 'amount')::numeric, 0)) from jsonb_array_elements(coalesce(d -> 'returns', '[]'::jsonb)) y), 0)) as ret
    from s group by mes
  ),
  sa as (select mes, count(*) as voids from s0 where anulada group by mes),
  si as (
    select s.mes,
      sum(coalesce((i ->> 'cost')::numeric, 0) * coalesce((i ->> 'qty')::numeric, 0)) as costo,
      sum(coalesce((i ->> 'price')::numeric, 0) * coalesce((i ->> 'qty')::numeric, 0)) as bruto,
      sum(case when coalesce((i ->> 'cost')::numeric, 0) = 0 then coalesce((i ->> 'price')::numeric, 0) * coalesce((i ->> 'qty')::numeric, 0) else 0 end) as sin_costo
    from s, jsonb_array_elements(coalesce(s.d -> 'items', '[]'::jsonb)) i group by s.mes
  ),
  sr as (
    select s.mes, sum(coalesce((s.d -> 'items' -> ((x ->> 'i')::int) ->> 'cost')::numeric, 0) * coalesce((x ->> 'qty')::numeric, 0)) as costo_ret
    from s, jsonb_array_elements(coalesce(s.d -> 'returns', '[]'::jsonb)) y, jsonb_array_elements(coalesce(y -> 'items', '[]'::jsonb)) x
    group by s.mes
  ),
  sp as (
    select mes, jsonb_object_agg(m, v) as pays, jsonb_object_agg(m, c) as pays_n from (
      select s.mes, coalesce(p ->> 'm', 'efectivo') as m, sum(coalesce((p ->> 'amt')::numeric, 0)) as v, count(*) as c
      from s, jsonb_array_elements(case when jsonb_typeof(s.d -> 'pays') = 'array' and jsonb_array_length(s.d -> 'pays') > 0 then s.d -> 'pays'
        else jsonb_build_array(jsonb_build_object('m', coalesce(s.d ->> 'method', 'efectivo'), 'amt', s.d -> 'total')) end) p
      group by 1, 2) z group by mes
  ),
  mv as (
    select mes, jsonb_object_agg(k, v) as mv from (
      select mes, case when d ->> 'type' = 'proveedor' and coalesce(d ->> 'sup', '') <> '' then 'proveedor_sup'
                       when d ->> 'type' = 'personal' and coalesce(d ->> 'staff', '') <> '' then 'personal_staff'
                       else d ->> 'type' end as k,
             sum(coalesce((d ->> 'amount')::numeric, 0)) as v
      from r where tipo = 'moves' group by 1, 2) z group by mes
  ),
  sm as (
    select mes, jsonb_object_agg(k, v) as sm from (
      select mes, d ->> 'type' as k, sum(coalesce((d ->> 'amt')::numeric, (d ->> 'amount')::numeric, 0)) as v
      from r where tipo = 'sm' group by 1, 2) z group by mes
  ),
  st as (
    select mes, jsonb_object_agg(k, v) as stm from (
      select mes, d ->> 'type' as k, sum(coalesce((d ->> 'amt')::numeric, 0)) as v
      from r where tipo = 'stm' group by 1, 2) z group by mes
  ),
  meses as (select distinct mes from r)
  select coalesce(jsonb_object_agg(meses.mes, jsonb_build_object(
    'n', coalesce(sv.n, 0), 'dias', coalesce(sv.dias, 0), 'voids', coalesce(sa.voids, 0),
    'total', round(coalesce(sv.total, 0), 2), 'ret', round(coalesce(sv.ret, 0), 2),
    'costo', round(coalesce(si.costo, 0), 2), 'bruto', round(coalesce(si.bruto, 0), 2), 'sin_costo', round(coalesce(si.sin_costo, 0), 2),
    'costo_ret', round(coalesce(sr.costo_ret, 0), 2),
    'pays', coalesce(sp.pays, '{}'::jsonb), 'pays_n', coalesce(sp.pays_n, '{}'::jsonb), 'mv', coalesce(mv.mv, '{}'::jsonb), 'sm', coalesce(sm.sm, '{}'::jsonb), 'stm', coalesce(st.stm, '{}'::jsonb)
  )), '{}'::jsonb)
  from meses
  left join sv on sv.mes = meses.mes left join sa on sa.mes = meses.mes left join si on si.mes = meses.mes
  left join sr on sr.mes = meses.mes left join sp on sp.mes = meses.mes left join mv on mv.mes = meses.mes
  left join sm on sm.mes = meses.mes left join st on st.mes = meses.mes;
$$;

revoke all on function public.numeros_tiendas() from public, anon;
revoke all on function public.numeros_mes(uuid, text[], text, text) from public, anon;
grant execute on function public.numeros_tiendas() to authenticated;
grant execute on function public.numeros_mes(uuid, text[], text, text) to authenticated;
