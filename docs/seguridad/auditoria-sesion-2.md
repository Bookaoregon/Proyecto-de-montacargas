# Auditoría de seguridad — Sesión 2 (Autenticación) — 2026-06-12

> Resultado: **0 CRÍTICOS, 1 ALTO, 2 MEDIOS, 3 BAJOS**. La arquitectura de auth (LargeSecureStore, processLock, AppState refresh, errores traducidos) sigue los patrones oficiales de Supabase. **Las correcciones se aplican al inicio de la Sesión 3.**

## ALTO

### 1. `montacargas_update` con `using(true)` deja editar `valor` y `numero_serie` a cualquier autenticado
`supabase/schema.sql` (~línea 279). El guard de Reportes en el cliente es cosmético: un mecánico con su JWT puede hacer `PATCH /rest/v1/montacargas?id=eq.<uuid>` y cambiar `valor` (dato financiero) o `numero_serie` (identidad) de CUALQUIER unidad. El trigger `fn_proteger_montacargas` solo blinda `estado`/`creado_por`/`creado_en`.
**Fix S3 — decidir regla de negocio y ampliar el trigger:**
```sql
if not public.fn_es_admin()
   and (new.valor is distinct from old.valor
        or new.numero_serie is distinct from old.numero_serie) then
  raise exception 'Solo un administrador puede cambiar el valor o el número de serie.';
end if;
```
(O bien restringir UPDATE completo a admin si los mecánicos no deben editar nada.)

## MEDIO

### 2. Fallback de URL placeholder manda credenciales a dominio ajeno en builds sin .env
`app/src/lib/supabase.ts` (~línea 10). En producción sin `.env`, el login envía correo+contraseña a `https://sin-configurar.supabase.co` con solo un warn invisible.
**Fix S3:** `if (!__DEV__) throw new Error('Supabase sin configurar: build inválida.')`.

### 3. En web los tokens quedan en localStorage plano (XSS)
`app/src/lib/supabase.ts` (~línea 29, `storage: esWeb ? undefined`).
**Fix S3:** `persistSession: !esWeb` (web solo es herramienta de desarrollo) y documentarlo.

## BAJO

### 4. AES-CTR sin MAC + descifrado sin manejo de corrupción
`app/src/lib/almacen-sesion.ts`. Si clave y blob quedan desalineados (escritura interrumpida), `_descifrar` devuelve basura y `utf8.fromBytes` puede lanzar en vez de devolver `null`.
**Fix S3:** try/catch en `_descifrar` → `null`; validar que parsea como JSON. ⚠️ Dejar comentario: `new aes.Counter(1)` fijo es seguro SOLO porque cada `setItem` genera clave nueva — prohibido refactorizar a clave reutilizada.

### 5. "Email not confirmed" permite enumerar cuentas existentes
`app/src/features/auth/errores-auth.ts` (~línea 10). **Fix S3:** devolver el mensaje genérico también en ese caso (app interna, el admin confirma por panel).

### 6. `.env.example` trae la URL real del proyecto
**Fix S3:** regresar a `https://TU-PROYECTO.supabase.co`.

## Verificado sin hallazgos

- Solo anon key en el cliente (JWT decodificado: `role: anon`); sin service_role; `.env` ignorado en ambos `.gitignore`; ningún `.env` en historial.
- **Escalada de rol imposible**: `perfiles` UPDATE solo admin, sin INSERT/DELETE para usuarios; perfil creado por trigger SECURITY DEFINER; `fn_es_admin` con search_path fijado y execute revocado a anon.
- Clave AES nueva por escritura; `removeItem` limpia ambos almacenes; nada sensible en texto plano.
- Logs sin tokens ni correos.
- `Stack.Protected` + signOut → redirección y limpieza de historial correctas.
- Funciones SECURITY DEFINER justificadas, con `set search_path = public, pg_temp`.
