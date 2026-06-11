# Arquitectura del Sistema — MontaStock

## 1. Visión general

MontaStock es una aplicación móvil (Android/iOS) para gestionar el inventario de montacargas de la empresa: altas con evidencia fotográfica, salidas por venta, bitácora diaria de restauración, reportes en PDF y alertas de stock bajo. La arquitectura elegida es un **monolito modular del lado cliente** (una sola app Expo + React Native + TypeScript, organizada en carpetas por feature) que se apoya en **Supabase como Backend-as-a-Service** (PostgreSQL + Auth + Storage + Realtime + Row Level Security). No existe un servidor propio: la lógica de negocio crítica vive en la base de datos (triggers y RLS) y el resto en la app. El estado de servidor se maneja con TanStack React Query y el estado de UI con Zustand; las pruebas siguen TDD con jest-expo; los PDF se generan en el dispositivo con expo-print y las fotos se capturan y comprimen con expo-image-picker + expo-image-manipulator.

| Decisión | Alternativas consideradas | Justificación |
| --- | --- | --- |
| **Expo + React Native + TypeScript + Expo Router** | Flutter; desarrollo nativo (Kotlin/Swift) | No hay Flutter ni Android Studio instalados en el equipo de desarrollo; una sola base de código cubre Android e iOS; con Expo Go se prueba de inmediato en un teléfono real sin compilar; TypeScript da tipado estático y Expo Router enrutamiento por archivos. |
| **Supabase como BaaS** | Firebase; API propia (Node/Express + BD) | El inventario es un dominio relacional (montacargas, movimientos, bitácoras, imágenes) que encaja con SQL/PostgreSQL mejor que con un modelo de documentos; Row Level Security implementa los roles Mecánico/Administrador en la propia base; incluye Auth, Storage y Realtime sin operar servidores; costo predecible (plan Pro con SLA 99.9%). Una API propia implicaría construir y mantener auth, hosting y websockets sin beneficio para 10 usuarios concurrentes. |
| **Monolito modular del cliente + BaaS** | Microservicios; backend en capas propio | Con ~10 usuarios concurrentes, los microservicios son sobre-ingeniería: más despliegues, más latencia, más costos. El monolito modular (carpetas por feature: montacargas, movimientos, bitácora, alertas, reportes) mantiene el código organizado y permite escalar a futuro si hiciera falta. |
| **TanStack React Query para datos** | fetch manual + estado global; Redux Toolkit Query | Caché en memoria con `staleTime`, deduplicación de peticiones, invalidación al mutar y optimistic updates: la mayoría de las pantallas se pintan desde caché y se cumple el NFR de respuesta < 2 s incluso con red lenta del taller. |
| **Zustand para estado de UI** | Context API; Redux | Estado de UI mínimo (tema, pasos del wizard, sesión visible) con API simple y sin boilerplate; React Query ya cubre el estado de servidor. |

## 2. Diagrama C4 — Nivel 1: Contexto

```mermaid
C4Context
    title Diagrama de contexto - MontaStock

    Person(mecanico, "Mecánico", "Registra entradas de montacargas y bitácoras de trabajo desde su smartphone en el taller")
    Person(admin, "Administrador", "Consulta reportes y PDFs, registra salidas y gestiona el catálogo y los umbrales")

    System(montastock, "App MontaStock", "Aplicación móvil Android e iOS para el inventario de montacargas")

    System_Ext(supabase, "Supabase", "Backend como servicio: PostgreSQL, Auth, Storage y Realtime")
    System_Ext(expo_push, "Servicio Push de Expo", "Entrega notificaciones push a los dispositivos de los usuarios")

    Rel(mecanico, montastock, "Registra entradas y bitácoras", "Smartphone Android o iOS")
    Rel(admin, montastock, "Consulta reportes y PDFs", "Smartphone Android o iOS")
    Rel(montastock, supabase, "Lee y escribe datos, fotos y sesiones", "HTTPS y WSS")
    Rel(supabase, expo_push, "Dispara notificaciones de alertas", "HTTPS")
    Rel(expo_push, mecanico, "Notifica alertas de stock bajo")
    Rel(expo_push, admin, "Notifica alertas de stock bajo")
```

## 3. Diagrama C4 — Nivel 2: Contenedores

```mermaid
C4Container
    title Diagrama de contenedores - MontaStock

    Person(mecanico, "Mecánico")
    Person(admin, "Administrador")

    Container_Boundary(montastock, "Sistema MontaStock") {
        Container(app_movil, "App móvil", "React Native + Expo", "Una sola base de código para Android e iOS")
    }

    System_Boundary(supabase, "Supabase") {
        ContainerDb(postgres, "PostgreSQL", "Base de datos relacional", "Datos del inventario, RLS y triggers de negocio")
        Container(auth, "Supabase Auth", "GoTrue", "Emisión de JWT y gestión de sesiones")
        Container(storage, "Storage", "Almacenamiento de objetos con CDN", "Fotos de montacargas")
        Container(realtime, "Realtime", "Websockets", "Cambios de stock y alertas en vivo")
    }

    Rel(mecanico, app_movil, "Usa")
    Rel(admin, app_movil, "Usa")
    Rel(app_movil, auth, "Inicia sesión y renueva tokens", "HTTPS")
    Rel(app_movil, postgres, "Consulta y muta datos", "HTTPS - REST vía PostgREST")
    Rel(app_movil, storage, "Sube y descarga fotos comprimidas", "HTTPS")
    Rel(app_movil, realtime, "Se suscribe a cambios de stock y alertas", "WSS")
    Rel(auth, postgres, "Valida usuarios y roles contra perfiles")
```

## 4. Diagrama C4 — Nivel 3: Componentes de la app móvil

```mermaid
C4Component
    title Diagrama de componentes - App móvil MontaStock

    Container_Boundary(app_movil, "App móvil") {
        Component(pantallas, "Pantallas con Expo Router", "React Native", "Login, home, wizard de entrada, salida, buscador, detalle, bitácora y reportes")
        Component(tema, "Tema", "Tokens de diseño", "Modo claro y oscuro con tokens de marca")
        Component(compartidos, "Componentes compartidos", "React Native", "BigButton, tarjetas y demás piezas reutilizables de UI")
        Component(hooks, "Hooks de dominio", "TanStack React Query", "Un módulo por feature: montacargas, movimientos, bitácora y alertas")
        Component(cliente_supabase, "Cliente Supabase", "supabase-js", "Punto único de acceso al backend")
        Component(sesion, "Almacén seguro de sesión", "expo-secure-store", "Persistencia cifrada de los tokens de sesión")
        Component(pdf, "Generador PDF", "expo-print", "Reportes PDF generados en el propio dispositivo")
        Component(imagenes, "Captura y compresión de imágenes", "expo-image-picker + expo-image-manipulator", "Fotos redimensionadas y comprimidas antes de subir")
    }

    System_Ext(supabase, "Supabase", "PostgreSQL, Auth, Storage y Realtime")

    Rel(pantallas, hooks, "Consume datos mediante")
    Rel(pantallas, tema, "Aplica estilos de")
    Rel(pantallas, compartidos, "Compone la interfaz con")
    Rel(pantallas, pdf, "Genera reportes con")
    Rel(pantallas, imagenes, "Captura y comprime fotos con")
    Rel(hooks, cliente_supabase, "Lee y muta a través de")
    Rel(cliente_supabase, sesion, "Guarda y recupera tokens en")
    Rel(imagenes, cliente_supabase, "Sube las fotos a Storage vía")
    Rel(cliente_supabase, supabase, "Se comunica con", "HTTPS y WSS")
```

## 5. Estrategia de caché y rendimiento

| # | Capa | Estrategia | Efecto en el rendimiento |
| --- | --- | --- | --- |
| 1 | **React Query (cliente)** | `staleTime` en las lecturas para servir desde caché sin volver a pedir; invalidación de queries al completar una mutación; **optimistic updates** en los movimientos de stock (la UI refleja la entrada/salida al instante y se revierte solo si el servidor falla). | Las pantallas ya visitadas se pintan en milisegundos; registrar un movimiento se percibe como inmediato. |
| 2 | **Supabase Realtime** | El stock **no se consulta por sondeo** (polling): la app se suscribe por websocket a los cambios de `montacargas` y `alertas`, y actualiza la caché de React Query cuando llega un evento. | Stock en vivo sin peticiones repetidas; menos tráfico y datos siempre frescos. |
| 3 | **PostgreSQL** | Índice `UNIQUE` en `numero_serie` (búsqueda exacta instantánea) e índices en `estado` y en las llaves foráneas más consultadas. | Las búsquedas y filtros responden muy por debajo del objetivo de 2 s incluso con el catálogo completo. |
| 4 | **Imágenes** | Compresión en el dispositivo a ~1280 px de lado mayor y calidad ~70% antes de subir (expo-image-manipulator); descarga a través del CDN de Supabase Storage con caché HTTP; renderizado con `expo-image` y su caché en disco. | Subidas rápidas con datos móviles del taller; galerías que abren al instante en visitas repetidas. |
| 5 | **Paginación** | Listas largas (historial de movimientos, bitácoras, resultados de búsqueda) se piden por páginas con `range` de PostgREST y scroll infinito. | Cada petición transfiere solo lo visible; el tiempo de respuesta no crece con el tamaño del historial. |

## 6. Seguridad (resumen)

- **Autenticación:** Supabase Auth emite JWT firmados; cada petición a PostgREST, Storage y Realtime viaja con el token del usuario.
- **Roles:** el rol (`mecanico` o `administrador`) vive en la tabla `perfiles`, ligada 1 a 1 con `auth.users`.
- **Row Level Security en TODAS las tablas:** el mecánico puede insertar y leer lo que su rol permite; el administrador gestiona el resto. La tabla `movimientos` no tiene políticas de `UPDATE` ni `DELETE` para nadie: es un historial inmutable.
- **Claves en el cliente:** la app solo conoce la **anon key** pública, expuesta mediante variables `EXPO_PUBLIC_` definidas en un archivo `.env` excluido de git. La `service_role` key nunca toca el cliente.
- **Sesión:** los tokens se guardan cifrados en el dispositivo con `expo-secure-store`, nunca en almacenamiento plano.
- **Storage:** el bucket de fotos está restringido a archivos de imagen y a usuarios autenticados mediante políticas del bucket.

> El detalle completo (políticas RLS, triggers y restricciones) vive en `supabase/schema.sql`.

## 7. Mapeo de requisitos no funcionales

| Requisito no funcional | Cómo se cumple |
| --- | --- |
| **Respuesta < 2 s** | Caché de React Query + optimistic updates; índices en PostgreSQL (`numero_serie` UNIQUE, `estado`, FKs); paginación; imágenes comprimidas servidas por CDN (ver sección 5). |
| **Disponibilidad 99.9%** | Plan Pro de Supabase con SLA de 99.9%; sin servidores propios que mantener; la caché de React Query permite seguir mostrando los últimos datos ante cortes breves de red. |
| **10 usuarios concurrentes** | Muy por debajo de la capacidad del plan Pro; Realtime por websocket evita sondeos que multipliquen las peticiones; por eso se descartaron los microservicios. |
| **Roles estrictos Mecánico/Administrador** | RLS en todas las tablas con políticas por rol leído de `perfiles`; los JWT identifican al usuario en cada petición; `movimientos` inmutable como pista de auditoría. |
| **Uso con guantes** | Componentes de UI con áreas táctiles grandes (BigButton, tarjetas amplias) y flujos guiados paso a paso (wizard de entrada) que minimizan la escritura. |
| **Modo oscuro** | Tema claro/oscuro con tokens de marca centralizados, conmutables desde la app y respetando la preferencia del sistema. |
