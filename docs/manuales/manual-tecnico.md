# Manual Técnico — MontaStock

> **Versión:** 1.0 (cierre de la Sesión 1) · **Fecha:** 2026-06-10
> **Audiencia:** desarrolladores que se incorporen al proyecto.
> Documento vivo: se actualiza al cierre de cada sesión. Ver [Historial de cambios](#9-historial-de-cambios).

---

## 1. Resumen y estado actual (fin de la Sesión 1)

MontaStock es una app móvil (Expo + React Native + TypeScript) de inventario de montacargas con Supabase como backend (BaaS). La documentación de producto vive en `docs/` (roadmap, historias de usuario BDD, arquitectura C4 y modelo de datos) y el esquema SQL completo en `supabase/schema.sql`.

**Lo que existe al cierre de la Sesión 1:**

- Proyecto Expo ejecutable con navegación completa (Expo Router) y tema de marca claro/oscuro.
- Pantallas **placeholder**: login falso (entra con cualquier dato, `router.replace('/(main)')` sin validar), pestañas Inicio/Buscador/Bitácora/Reportes, y pantallas de entrada, salida y detalle con botones deshabilitados.
- Componente compartido `BigButton` desarrollado con TDD (6 tests en `app/__tests__/big-button.test.tsx`).
- Cliente Supabase configurado (`src/lib/supabase.ts`) con almacenamiento seguro de sesión, pero **sin proyecto Supabase real conectado todavía** (bloqueante de la Sesión 2: crear la cuenta).
- Hooks de dominio preparados (`src/features/`) que ya consultan tablas/vistas del esquema, **aún no cableados a las pantallas** (Reportes usa datos demo en cero; el Buscador no ejecuta búsquedas).
- Esquema SQL completo con 7 tablas, índices, triggers, RLS y una vista de resumen.

**Lo que NO existe todavía (ver roadmap `docs/01-roadmap.md`):** autenticación real (S2), captura/subida de fotos (S3), movimientos y realtime (S4), bitácora y PDF (S5), reportes y búsqueda reales (S6).

---

## 2. Stack y versiones

Versiones exactas tomadas de `app/package.json` (rangos npm tal cual):

| Capa | Paquete | Versión |
|---|---|---|
| Framework | `expo` | `~56.0.9` |
| UI nativa | `react-native` | `0.85.3` |
| React | `react` / `react-dom` | `19.2.3` |
| Lenguaje | `typescript` | `~6.0.3` (modo `strict`) |
| Navegación | `expo-router` | `~56.2.9` (file-based, `typedRoutes` activado) |
| Backend (BaaS) | `@supabase/supabase-js` | `^2.108.1` |
| Estado de servidor | `@tanstack/react-query` | `^5.101.0` |
| Estado de UI | `zustand` | `^5.0.14` |
| Sesión segura | `expo-secure-store` | `~56.0.4` |
| Fotos | `expo-image-picker` `~56.0.16` / `expo-image-manipulator` `~56.0.17` / `expo-image` `~56.0.10` | — |
| PDF | `expo-print` `~56.0.3` + `expo-sharing` `~56.0.16` | — |
| Tests | `jest` `~29.7.0` / `jest-expo` `~56.0.4` / `@testing-library/react-native` `^14.0.0` | — |

> **Nota de Expo SDK 56:** antes de escribir código consultar la documentación versionada en `https://docs.expo.dev/versions/v56.0.0/` (regla del repo en `app/AGENTS.md`). En `app/app.json` están activados los experimentos `typedRoutes` y `reactCompiler`.

---

## 3. Estructura de carpetas

```
Proyecto lol/
├── README.md                  Visión general y arranque rápido
├── .claude/                   Configuración del equipo de subagentes de desarrollo
├── docs/
│   ├── 01-roadmap.md          Fases, sesiones, riesgos y costos
│   ├── 02-historias-usuario.md  14 HU en formato BDD (Gherkin)
│   ├── 03-arquitectura.md     Diagramas C4, decisiones, caché y seguridad
│   ├── 04-modelo-datos.md     ER, diccionario de datos y reglas de negocio
│   └── manuales/
│       ├── manual-usuario.md
│       └── manual-tecnico.md  (este documento)
├── supabase/
│   └── schema.sql             Esquema completo: tablas, índices, triggers, RLS, vista
└── app/                       Proyecto Expo
    ├── app.json               Config Expo (userInterfaceStyle: automatic, plugins)
    ├── package.json           Dependencias y scripts
    ├── tsconfig.json          strict + alias @/* → src/*
    ├── jest.config.js         Preset jest-expo + mock de CSS
    ├── .env.example           Plantilla de variables (copiar a .env)
    ├── AGENTS.md / CLAUDE.md  Reglas para agentes de IA
    ├── __mocks__/styleMock.js Mock de archivos CSS para Jest
    ├── __tests__/
    │   └── big-button.test.tsx  Tests TDD de BigButton
    ├── assets/                Íconos e imágenes (aún plantilla Expo)
    ├── scripts/reset-project.js
    └── src/
        ├── app/               Rutas de Expo Router (1 archivo = 1 pantalla)
        │   ├── _layout.tsx    Raíz: QueryClientProvider + ThemeProvider + Stack
        │   ├── index.tsx      Redirect a /login (guard real en S2)
        │   ├── (auth)/
        │   │   ├── _layout.tsx
        │   │   └── login.tsx  Login placeholder (sin validación)
        │   └── (main)/
        │       ├── _layout.tsx        Stack: tabs + entrada + salida + detalle
        │       ├── entrada.tsx        Alta (4 pasos visibles, botón deshabilitado)
        │       ├── salida.tsx         Salida/venta (botón deshabilitado)
        │       ├── montacargas/[id].tsx  Ficha (placeholder, lee el id de la ruta)
        │       └── (tabs)/
        │           ├── _layout.tsx    Tabs: Inicio/Buscador/Bitácora/Reportes
        │           ├── index.tsx      Inicio (3 BigButton + tarjeta)
        │           ├── buscador.tsx   Input de serie (búsqueda real en S6)
        │           ├── bitacora.tsx   Placeholder (S5)
        │           └── reportes.tsx   4 tarjetas con datos demo en 0 (S6)
        ├── components/        Componentes compartidos
        │   ├── big-button.tsx       BigButton (≥64 px, variants, testeado)
        │   ├── themed-text.tsx / themed-view.tsx
        │   └── ui/collapsible.tsx
        ├── constants/theme.ts Tokens: Colors (light/dark), Fonts, Spacing
        ├── features/          Hooks de dominio por feature (React Query)
        │   ├── montacargas/use-montacargas.ts  useResumenInventario, useBuscarMontacargas
        │   └── movimientos/use-movimientos.ts  useMovimientosDeMontacargas
        ├── hooks/             use-color-scheme(.web).ts, use-theme.ts
        ├── lib/supabase.ts    Cliente Supabase único (SecureStore como storage)
        ├── types/database.ts  Tipos TS espejo de supabase/schema.sql
        └── global.css         Variables CSS para web
```

---

## 4. Cómo levantar el entorno

1. **Instalar dependencias** (Node LTS instalado):
   ```powershell
   cd app
   npm install
   ```
2. **Variables de entorno:** copiar `app/.env.example` a `app/.env` y llenar con las credenciales del proyecto Supabase (supabase.com → Project Settings → API):
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=TU-ANON-KEY
   ```
   La anon key es pública por diseño (la seguridad real la dan las políticas RLS). **Nunca** poner la `service_role` key en el cliente. `.env` está fuera de git. Si falta el `.env`, la app arranca igual y solo emite un `console.warn` (suficiente para la Sesión 1, donde no hay llamadas reales).
3. **Desplegar el esquema en Supabase:** copiar el contenido completo de `supabase/schema.sql` en el Dashboard de Supabase → **SQL Editor** → New query → **Run**. Está pensado para ejecutarse **una sola vez** en un proyecto nuevo (no es idempotente).
4. **Arrancar la app:**
   ```powershell
   npx expo start
   ```
   - Escanear el QR con **Expo Go** (Android/iOS) en la misma red Wi-Fi, o
   - presionar `w` para abrirla en el navegador (react-native-web).

> **OneDrive:** el repo vive dentro de OneDrive; excluir `app/node_modules` de la sincronización (o mover el proyecto a `C:\dev`) para evitar lentitud y corrupción. Detalle en el `README.md` raíz y riesgo #2 del roadmap.

---

## 5. Verificaciones: tests y typecheck

```powershell
cd app
npm test            # jest (preset jest-expo)
npm run test:watch  # jest en modo watch
npm run typecheck   # tsc --noEmit (TypeScript strict)
npm run lint        # expo lint
```

- Suite actual: `__tests__/big-button.test.tsx` (6 tests: render, onPress, disabled + accessibilityState, minHeight 64, variantes con colores distintos, accessibilityRole).
- `jest.config.js` mapea archivos CSS a `__mocks__/styleMock.js` (necesario porque `theme.ts` importa `global.css`).
- Metodología: **TDD** — los tests se escriben antes que la implementación en cada feature nueva.

---

## 6. Decisiones técnicas clave (resumen de `docs/03-arquitectura.md`)

| Decisión | Porqué |
|---|---|
| **Expo + RN + TS en vez de nativo o Flutter** | Una sola base de código Android/iOS; prueba inmediata en teléfono real con Expo Go sin compilar; no hay Android Studio/Flutter en el equipo de desarrollo; tipado estático y rutas por archivos con Expo Router. |
| **Supabase como BaaS (vs Firebase o API propia)** | Dominio relacional (montacargas, movimientos, bitácoras, imágenes) que encaja con PostgreSQL; RLS implementa los roles en la propia base; Auth + Storage + Realtime incluidos sin operar servidores; para 10 usuarios concurrentes una API propia no aporta nada. |
| **Monolito modular del cliente** | Microservicios serían sobre-ingeniería a esta escala; el código se organiza por feature en `src/features/` y escala si hace falta. |
| **TanStack React Query** | Caché con `staleTime`, deduplicación, invalidación al mutar y optimistic updates: clave para el NFR de respuesta < 2 s con la red del taller. Zustand queda para el poco estado de UI. |
| **Stock derivado por COUNT** | No existe columna "cantidad": el stock es `COUNT(*)` de `montacargas` con `estado = 'en_stock'` (función `fn_stock_actual`). Única fuente de verdad: un contador duplicado jamás se desincroniza. |
| **Trigger de movimientos + protección de columnas** | `trg_aplicar_movimiento` (AFTER INSERT en `movimientos`) cambia el estado del equipo, valida dobles salidas/entradas con `FOR UPDATE`, y genera la alerta de stock bajo sin duplicados (índice único parcial `uq_alerta_pendiente`). `trg_proteger_montacargas` bloquea updates directos a `estado`, `creado_por` y `creado_en` salvo que el cambio venga del propio trigger (bandera transaccional `montastock.cambio_autorizado`) o lo haga un admin. La app nunca cambia el estado a mano: solo inserta movimientos. |
| **RLS por roles en todas las tablas** | El rol (`admin`/`mecanico`) vive en `perfiles`; `fn_es_admin()` (SECURITY DEFINER) evita recursión de RLS. `movimientos` no tiene políticas de UPDATE/DELETE para nadie: historial inmutable (auditoría). Las funciones RPC se revocan a `anon` para que la anon key no exponga datos sin autenticación. |

---

## 7. Modelo de datos

Referencia completa: `docs/04-modelo-datos.md` (ER + diccionario + reglas de negocio) y el SQL en `supabase/schema.sql`. Las 7 tablas:

| Tabla | Una línea |
|---|---|
| `perfiles` | Extiende `auth.users` 1 a 1 con `nombre` y `rol` (`admin`/`mecanico`); se crea sola por trigger al registrarse un usuario. |
| `montacargas` | Cada fila es un equipo físico: `numero_serie` UNIQUE, estado (`en_stock`/`en_restauracion`/`vendido`), valor y diagnóstico en texto. |
| `movimientos` | Historial **inmutable** de `entrada`/`salida` por equipo, con autor y fecha; su trigger es el único que cambia estados. |
| `bitacora_diaria` | Trabajo de restauración registrado cada día por el mecánico sobre un equipo. |
| `imagenes` | Metadatos de fotos en Storage (ruta dentro del bucket, nunca URL absoluta), de tipo `estetico`/`mecanico`/`trabajo`; opcionalmente ligadas a una bitácora. |
| `configuracion` | Fila única (`id = 1`) con el `umbral_stock_minimo` (default 3). |
| `alertas` | Avisos de `stock_bajo` generados por el trigger; máximo una pendiente a la vez. |

Además: vista `vista_resumen_inventario` (conteos por estado + valor total, consumida por `useResumenInventario`), índices para búsqueda parcial por serie (`text_pattern_ops`) y políticas de Storage para el bucket de imágenes. Los tipos TypeScript espejo viven en `app/src/types/database.ts` y **deben actualizarse a la par del esquema**.

---

## 8. Convenciones del código

- **Alias de imports:** `@/` apunta a `src/` y `@/assets/` a `assets/` (definido en `tsconfig.json`). Nunca usar rutas relativas largas (`../../..`).
- **Carpetas por feature:** los hooks de datos viven en `src/features/<feature>/` (ej. `features/montacargas/use-montacargas.ts`), un módulo por dominio, siempre sobre React Query y el cliente único de `src/lib/supabase.ts`.
- **Tema con tokens, nunca colores hardcodeados:** todos los colores salen de `Colors[scheme]` y los espaciados de `Spacing`, ambos en `src/constants/theme.ts`. El esquema se resuelve con `useColorScheme()`. *Excepción conocida:* `login.tsx` aún tiene valores de marca en duro porque su fondo es fijo azul marino en ambos modos; pendiente de refactor a tokens.
- **Componentes compartidos en `src/components/`:** piezas reutilizables como `BigButton` (área táctil mínima de 64 px para uso con guantes, variantes `primary`/`success`/`danger`, `accessibilityRole="button"`, `testID` por defecto `big-button`).
- **Rutas:** Expo Router con grupos — `(auth)` para login, `(main)` para la app, `(tabs)` para las pestañas; rutas dinámicas tipo `montacargas/[id].tsx`. `typedRoutes` activo: los `href` se verifican en compilación.
- **Tests en `app/__tests__/` con TDD:** primero el test que describe el comportamiento, luego la implementación mínima que lo pasa. Nombres de tests y comentarios en español.
- **Idioma:** UI, comentarios, commits y documentación en español.
- **Seguridad:** solo variables `EXPO_PUBLIC_` en el cliente; sesión en `expo-secure-store` (pendiente S2: la sesión puede superar los 2048 bytes garantizados por SecureStore en Android — migrar al patrón clave AES en SecureStore + blob cifrado, ver comentario en `src/lib/supabase.ts`).

---

## 9. Historial de cambios

### Sesión 1 (2026-06-10) — fundación del proyecto

- Documentación de arranque: `01-roadmap.md`, `02-historias-usuario.md` (14 HU en BDD), `03-arquitectura.md` (C4 niveles 1-3, decisiones, caché, seguridad) y `04-modelo-datos.md` (ER, diccionario, reglas de negocio).
- `supabase/schema.sql`: 7 tablas, índices de rendimiento, funciones (`fn_es_admin`, `fn_stock_actual`, `fn_crear_perfil`, `fn_aplicar_movimiento`, `fn_proteger_montacargas`, `fn_tocar_actualizado_en`), triggers, RLS en todas las tablas, políticas de Storage y `vista_resumen_inventario`. Aún no desplegado en un proyecto Supabase real.
- Scaffolding Expo SDK 56 con tema de marca (amarillo `#FFD100`, azul marino `#0D2C54`) claro/oscuro y navegación completa con Expo Router: login placeholder, tabs Inicio/Buscador/Bitácora/Reportes y pantallas de entrada/salida/detalle deshabilitadas.
- Componente `BigButton` desarrollado con TDD (6 tests verdes en jest-expo).
- Cliente Supabase configurado con SecureStore; hooks de dominio preparados en `src/features/` (sin cablear a pantallas).
- Primeras versiones de los manuales de usuario y técnico (este documento).
- **Pendiente para la Sesión 2:** crear la cuenta/proyecto de Supabase, desplegar el esquema, conectar el login real con roles y guard de rutas.
