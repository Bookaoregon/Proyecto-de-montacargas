# MontaStock — Control de Inventario de Montacargas

App móvil (Android / iOS) para una empresa que compra, restaura y vende montacargas.
Permite registrar montacargas con fotos y diagnóstico, controlar entradas/salidas con stock
en tiempo real, llevar bitácoras diarias de los mecánicos y generar reportes con exportación a PDF.

## Stack

| Capa | Tecnología |
|---|---|
| App móvil | Expo + React Native + TypeScript + Expo Router |
| Backend (BaaS) | Supabase: PostgreSQL, Auth, Storage, Realtime, RLS |
| Estado / caché | TanStack React Query + Zustand |
| Tests (TDD) | jest-expo + @testing-library/react-native |
| PDF | expo-print + expo-sharing |

## Estructura

```
docs/        Documentación: roadmap, historias de usuario, arquitectura (C4), modelo de datos,
             manuales (usuario y técnico) y resúmenes de sesión
supabase/    schema.sql — esquema completo de la base de datos (pegar en el SQL Editor de Supabase)
app/         Proyecto Expo (la aplicación móvil)
.claude/     Equipo de subagentes de desarrollo
```

## Cómo levantar el entorno

1. Instalar dependencias:
   ```
   cd app
   npm install
   ```
2. Crear el archivo `.env` a partir de `.env.example` con las credenciales de tu proyecto Supabase
   (URL y anon key — se obtienen en supabase.com → Project Settings → API).
3. Ejecutar el esquema: copiar `supabase/schema.sql` en el SQL Editor de Supabase y correrlo.
4. Arrancar la app:
   ```
   npx expo start
   ```
   Escanear el QR con la app **Expo Go** (Android/iOS) o presionar `w` para verla en el navegador.

## Tests

```
cd app
npm test
```

## ⚠️ Nota: proyecto dentro de OneDrive

`node_modules/` contiene miles de archivos y OneDrive intentará sincronizarlos (consume CPU y banda).
Recomendado: clic derecho sobre la carpeta `app/node_modules` en el Explorador → **Liberar espacio /
Excluir de sincronización**, o mover el proyecto a una ruta fuera de OneDrive (ej. `C:\dev\montastock`)
cuando sea posible.
