-- ============================================================================
-- MontaStock — Esquema de base de datos para Supabase (PostgreSQL)
-- Ejecutar completo en: Supabase Dashboard → SQL Editor → New query → Run
-- Idempotencia: pensado para ejecutarse UNA vez en un proyecto nuevo.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABLAS
-- ----------------------------------------------------------------------------

-- Perfil de cada usuario. El id ES el mismo id de auth.users (1 a 1).
create table public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '' check (length(nombre) <= 120),
  rol        text not null default 'mecanico' check (rol in ('admin', 'mecanico')),
  creado_en  timestamptz not null default now()
);

create table public.montacargas (
  id                     uuid primary key default gen_random_uuid(),
  numero_serie           text not null unique check (length(trim(numero_serie)) >= 3),
  marca                  text not null default '' check (length(marca) <= 100),
  modelo                 text not null default '' check (length(modelo) <= 100),
  estado                 text not null default 'en_restauracion'
                         check (estado in ('en_stock', 'en_restauracion', 'vendido')),
  valor                  numeric(12,2) not null default 0 check (valor >= 0),
  fallas_mecanicas       text not null default '' check (length(fallas_mecanicas) <= 5000),
  detalles_esteticos     text not null default '' check (length(detalles_esteticos) <= 5000),
  funciona_correctamente text not null default '' check (length(funciona_correctamente) <= 5000),
  creado_por             uuid references public.perfiles (id) on delete set null,
  creado_en              timestamptz not null default now(),
  actualizado_en         timestamptz not null default now()
);

-- Bitácora de movimientos de stock. INMUTABLE: sin políticas de UPDATE/DELETE.
create table public.movimientos (
  id             uuid primary key default gen_random_uuid(),
  montacargas_id uuid not null references public.montacargas (id) on delete cascade,
  tipo           text not null check (tipo in ('entrada', 'salida')),
  usuario_id     uuid not null references public.perfiles (id),
  notas          text not null default '' check (length(notas) <= 1000),
  creado_en      timestamptz not null default now()
);

-- Bitácora diaria de trabajo de los mecánicos.
create table public.bitacora_diaria (
  id             uuid primary key default gen_random_uuid(),
  montacargas_id uuid not null references public.montacargas (id) on delete cascade,
  usuario_id     uuid not null references public.perfiles (id),
  descripcion    text not null
                 check (length(trim(descripcion)) > 0 and length(descripcion) <= 2000),
  creado_en      timestamptz not null default now()
);

-- Fotos: de un montacargas (alta/diagnóstico) o de una entrada de bitácora.
create table public.imagenes (
  id             uuid primary key default gen_random_uuid(),
  montacargas_id uuid not null references public.montacargas (id) on delete cascade,
  bitacora_id    uuid references public.bitacora_diaria (id) on delete set null,
  -- Ruta del objeto dentro del bucket (nunca una URL absoluta externa).
  url_storage    text not null
                 check (length(url_storage) <= 500
                        and position('://' in url_storage) = 0
                        and url_storage not like '%..%'),
  tipo           text not null check (tipo in ('estetico', 'mecanico', 'trabajo')),
  subido_por     uuid references public.perfiles (id) on delete set null,
  creado_en      timestamptz not null default now()
);

-- Configuración global: una sola fila (id = 1 forzado por el check).
create table public.configuracion (
  id                   smallint primary key default 1 check (id = 1),
  umbral_stock_minimo  integer not null default 3 check (umbral_stock_minimo >= 0),
  actualizado_en       timestamptz not null default now()
);
insert into public.configuracion (id) values (1);

create table public.alertas (
  id           uuid primary key default gen_random_uuid(),
  tipo         text not null default 'stock_bajo' check (tipo in ('stock_bajo')),
  mensaje      text not null,
  stock_actual integer not null,
  atendida     boolean not null default false,
  creado_en    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. ÍNDICES (búsqueda < 2 s y joins frecuentes)
-- ----------------------------------------------------------------------------

-- numero_serie ya tiene índice único; este acelera búsqueda PARCIAL (ILIKE 'abc%').
create index idx_montacargas_serie_texto on public.montacargas (numero_serie text_pattern_ops);
create index idx_montacargas_estado      on public.montacargas (estado);
create index idx_movimientos_montacargas on public.movimientos (montacargas_id, creado_en desc);
create index idx_imagenes_montacargas    on public.imagenes (montacargas_id);
create index idx_imagenes_bitacora       on public.imagenes (bitacora_id);
create index idx_bitacora_usuario_fecha  on public.bitacora_diaria (usuario_id, creado_en desc);
create index idx_alertas_no_atendidas    on public.alertas (atendida) where atendida = false;

-- ----------------------------------------------------------------------------
-- 3. FUNCIONES AUXILIARES
--    SECURITY DEFINER: corren con permisos del dueño para poder consultar
--    perfiles sin caer en recursión de RLS. search_path fijado por seguridad.
-- ----------------------------------------------------------------------------

create or replace function public.fn_es_admin()
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'admin'
  );
$$;

create or replace function public.fn_stock_actual()
returns integer
language sql stable security definer set search_path = public, pg_temp
as $$
  select count(*)::integer from public.montacargas where estado = 'en_stock';
$$;

-- PostgREST expone las funciones de public como RPC. Sin esto, cualquiera con
-- la anon key (que es pública) podría leer el stock sin autenticarse.
revoke execute on function public.fn_es_admin()     from public, anon;
revoke execute on function public.fn_stock_actual() from public, anon;
grant  execute on function public.fn_es_admin()     to authenticated;
grant  execute on function public.fn_stock_actual() to authenticated;

-- Crea el perfil automáticamente cuando se registra un usuario en Auth.
-- Rol por defecto: 'mecanico'. Un admin promueve a otros admins después.
create or replace function public.fn_crear_perfil()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', new.email, ''));
  return new;
end;
$$;

create trigger trg_crear_perfil
  after insert on auth.users
  for each row execute function public.fn_crear_perfil();

-- ----------------------------------------------------------------------------
-- 4. REGLA CENTRAL DE NEGOCIO: aplicar movimientos al stock + alertas
--    El stock NO se guarda como número: se deriva del estado de cada
--    montacargas (count de 'en_stock'), así nunca se desincroniza.
-- ----------------------------------------------------------------------------

create or replace function public.fn_aplicar_movimiento()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_estado_actual text;
  v_stock         integer;
  v_umbral        integer;
begin
  select estado into v_estado_actual
  from public.montacargas
  where id = new.montacargas_id
  for update; -- bloquea la fila: dos salidas simultáneas no se pisan

  if new.tipo = 'salida' and v_estado_actual = 'vendido' then
    raise exception 'El montacargas ya fue vendido; no se puede registrar otra salida.';
  end if;
  if new.tipo = 'entrada' and v_estado_actual = 'en_stock' then
    raise exception 'El montacargas ya está en stock; no se puede registrar otra entrada.';
  end if;
  -- Nota de negocio: sí se permite 'salida' desde 'en_restauracion'
  -- (vender un montacargas sin restaurar es un caso real).

  -- Bandera transaccional: autoriza a ESTE trigger (y solo dentro de esta
  -- transacción) a cambiar el estado, que está protegido contra updates directos.
  perform set_config('montastock.cambio_autorizado', 'on', true);

  update public.montacargas
  set estado = case new.tipo when 'salida' then 'vendido' else 'en_stock' end,
      actualizado_en = now()
  where id = new.montacargas_id;

  perform set_config('montastock.cambio_autorizado', '', true);

  -- Alerta de stock bajo (solo en salidas; el índice único parcial
  -- uq_alerta_pendiente evita duplicados incluso con salidas simultáneas)
  if new.tipo = 'salida' then
    v_stock  := public.fn_stock_actual();
    select umbral_stock_minimo into v_umbral from public.configuracion where id = 1;
    if v_stock < v_umbral then
      insert into public.alertas (mensaje, stock_actual)
      values (format('Stock bajo: quedan %s montacargas (umbral: %s).', v_stock, v_umbral), v_stock)
      on conflict (tipo) where atendida = false do nothing;
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_aplicar_movimiento
  after insert on public.movimientos
  for each row execute function public.fn_aplicar_movimiento();

-- Máximo una alerta pendiente a la vez (también sirve de árbitro al ON CONFLICT).
create unique index uq_alerta_pendiente on public.alertas (tipo) where atendida = false;

-- Protege las columnas sensibles de montacargas contra updates directos por la
-- API REST: el estado SOLO cambia vía movimientos (auditoría), la autoría no se
-- reescribe, y el valor (dato financiero) y el número de serie (identidad) solo
-- los cambia un administrador. El mecánico edita el resto (marca, modelo,
-- diagnóstico). El admin sí puede corregir todo manualmente.
create or replace function public.fn_proteger_montacargas()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  -- Un admin puede corregir cualquier columna manualmente.
  if public.fn_es_admin() then
    return new;
  end if;

  -- Columnas que NADIE más puede tocar, ni siquiera el trigger de movimientos
  -- (que solo cambia `estado`). Se validan ANTES del early-return del GUC para que
  -- ese atajo no pueda usarse jamás como puerta trasera a estas columnas — defensa
  -- en profundidad sobre el hallazgo ALTO de la auditoría S2:
  --   valor (dato financiero), numero_serie (identidad), creado_por/creado_en (autoría).
  if new.valor is distinct from old.valor
     or new.numero_serie is distinct from old.numero_serie then
    raise exception 'Solo un administrador puede cambiar el valor o el número de serie.';
  end if;
  if new.creado_por is distinct from old.creado_por
     or new.creado_en is distinct from old.creado_en then
    raise exception 'No se puede modificar la autoría del registro.';
  end if;

  -- `estado` SÍ lo cambia el trigger de movimientos (con el GUC encendido): por eso
  -- su validación va DESPUÉS del early-return. Un cambio directo de estado por la
  -- API REST (sin pasar por movimientos) se rechaza.
  if coalesce(current_setting('montastock.cambio_autorizado', true), '') = 'on' then
    return new; -- cambio de estado hecho por el trigger de movimientos
  end if;
  if new.estado is distinct from old.estado then
    raise exception 'El estado solo cambia registrando una entrada o salida en movimientos.';
  end if;

  return new;
end;
$$;

create trigger trg_proteger_montacargas
  before update on public.montacargas
  for each row execute function public.fn_proteger_montacargas();

-- Mantiene actualizado_en al editar un montacargas.
create or replace function public.fn_tocar_actualizado_en()
returns trigger
language plpgsql set search_path = public, pg_temp
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger trg_tocar_montacargas
  before update on public.montacargas
  for each row execute function public.fn_tocar_actualizado_en();

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
--    Regla general: mecánico captura y consulta; admin gestiona todo;
--    movimientos son inmutables (nadie puede editarlos ni borrarlos).
-- ----------------------------------------------------------------------------

alter table public.perfiles        enable row level security;
alter table public.montacargas     enable row level security;
alter table public.movimientos     enable row level security;
alter table public.bitacora_diaria enable row level security;
alter table public.imagenes        enable row level security;
alter table public.configuracion   enable row level security;
alter table public.alertas         enable row level security;

-- perfiles: cada quien ve el suyo; el admin ve y administra todos.
create policy perfiles_select on public.perfiles for select to authenticated
  using (id = auth.uid() or public.fn_es_admin());
create policy perfiles_update_admin on public.perfiles for update to authenticated
  using (public.fn_es_admin()) with check (public.fn_es_admin());

-- montacargas: todos los autenticados leen; todos capturan/editan; solo admin da de baja.
create policy montacargas_select on public.montacargas for select to authenticated
  using (true);
create policy montacargas_insert on public.montacargas for insert to authenticated
  with check (creado_por = auth.uid());
create policy montacargas_update on public.montacargas for update to authenticated
  using (true) with check (true);
create policy montacargas_delete_admin on public.montacargas for delete to authenticated
  using (public.fn_es_admin());

-- movimientos: lectura para autenticados; inserción solo a nombre propio.
-- SIN políticas de update/delete => inmutables incluso para el admin.
create policy movimientos_select on public.movimientos for select to authenticated
  using (true);
create policy movimientos_insert on public.movimientos for insert to authenticated
  with check (usuario_id = auth.uid());

-- bitácora diaria: lectura para autenticados; cada quien escribe la suya;
-- solo admin puede borrar (correcciones excepcionales).
create policy bitacora_select on public.bitacora_diaria for select to authenticated
  using (true);
create policy bitacora_insert on public.bitacora_diaria for insert to authenticated
  with check (usuario_id = auth.uid());
create policy bitacora_delete_admin on public.bitacora_diaria for delete to authenticated
  using (public.fn_es_admin());

-- imágenes: lectura para autenticados; sube cada quien a su nombre y solo
-- puede adjuntar fotos a SU PROPIA bitácora; borra admin.
create policy imagenes_select on public.imagenes for select to authenticated
  using (true);
create policy imagenes_insert on public.imagenes for insert to authenticated
  with check (
    subido_por = auth.uid()
    and (bitacora_id is null
         or exists (select 1 from public.bitacora_diaria b
                    where b.id = bitacora_id and b.usuario_id = auth.uid()))
  );
create policy imagenes_delete_admin on public.imagenes for delete to authenticated
  using (public.fn_es_admin());

-- configuración: todos leen el umbral; solo admin lo cambia.
create policy configuracion_select on public.configuracion for select to authenticated
  using (true);
create policy configuracion_update_admin on public.configuracion for update to authenticated
  using (public.fn_es_admin()) with check (public.fn_es_admin());

-- alertas: todos las ven; solo admin las marca como atendidas.
-- La inserción la hace el trigger (security definer), no los usuarios.
create policy alertas_select on public.alertas for select to authenticated
  using (true);
create policy alertas_update_admin on public.alertas for update to authenticated
  using (public.fn_es_admin()) with check (public.fn_es_admin());

-- ----------------------------------------------------------------------------
-- 6. STORAGE: bucket privado para fotos
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagenes-montacargas', 'imagenes-montacargas', false,
        5242880, -- 5 MB por foto (la app comprime antes de subir)
        array['image/jpeg', 'image/png', 'image/webp']);

create policy storage_imagenes_select on storage.objects for select to authenticated
  using (bucket_id = 'imagenes-montacargas');
-- Convención de subida: cada usuario sube a su carpeta "<su-uid>/archivo.jpg".
-- owner_id es la columna vigente (owner está deprecada en Supabase Storage).
create policy storage_imagenes_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'imagenes-montacargas'
    and owner_id = auth.uid()::text
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy storage_imagenes_delete_admin on storage.objects for delete to authenticated
  using (bucket_id = 'imagenes-montacargas' and public.fn_es_admin());

-- ----------------------------------------------------------------------------
-- 7. REALTIME: el stock y las alertas se actualizan en vivo en la app
-- ----------------------------------------------------------------------------

alter publication supabase_realtime add table public.montacargas;
alter publication supabase_realtime add table public.alertas;

-- ----------------------------------------------------------------------------
-- 8. VISTA PARA EL DASHBOARD (valor total del inventario)
--    security_invoker: respeta las políticas RLS de quien consulta.
-- ----------------------------------------------------------------------------

create view public.vista_resumen_inventario
with (security_invoker = true) as
select
  count(*) filter (where estado = 'en_stock')                          as en_stock,
  count(*) filter (where estado = 'en_restauracion')                   as en_restauracion,
  count(*) filter (where estado = 'vendido')                           as vendidos,
  coalesce(sum(valor) filter (where estado = 'en_stock'), 0)           as valor_total_stock
from public.montacargas;

-- ============================================================================
-- DESPUÉS DE EJECUTAR ESTE SCRIPT:
-- 1. Crear los usuarios en Authentication → Users (o con signUp desde la app).
-- 2. Promover al administrador:
--      update public.perfiles set rol = 'admin' where id = '<uuid-del-usuario>';
-- 3. Ajustar el umbral si se desea:
--      update public.configuracion set umbral_stock_minimo = 5 where id = 1;
-- ============================================================================
