-- ============================================================================
-- Migración S3-01 — Blindar `valor` y `numero_serie` contra edición no-admin
-- Auditoría de seguridad S2, hallazgo ALTO #1.
--
-- Contexto: la política RLS `montacargas_update` usa `using(true) with check(true)`,
-- así que cualquier autenticado (incluido un mecánico) podía hacer un PATCH directo
-- a la API REST y cambiar el `valor` (dato financiero) o el `numero_serie`
-- (identidad) de CUALQUIER unidad. El trigger solo blindaba estado/autoría.
--
-- Esta migración AMPLÍA el trigger `fn_proteger_montacargas` para que solo un
-- administrador pueda tocar esas dos columnas. El mecánico sigue pudiendo editar
-- el resto (marca, modelo, diagnóstico).
--
-- Cómo aplicarla: Supabase Dashboard → SQL Editor → New query → pega TODO esto → Run.
-- Es idempotente (create or replace): se puede ejecutar varias veces sin riesgo.
-- ============================================================================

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
  -- en profundidad sobre el hallazgo ALTO:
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
