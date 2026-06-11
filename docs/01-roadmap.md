# Roadmap de Desarrollo — MontaStock

> **Proyecto:** MontaStock — aplicación móvil de control de inventario de montacargas
> **Fecha del documento:** 10 de junio de 2026
> **Stack:** Expo + React Native + TypeScript + Expo Router · Supabase (PostgreSQL, Auth, Storage, Realtime, RLS) · React Query + Zustand · TDD con jest-expo · PDFs con expo-print

---

## 1. Resumen ejecutivo

MontaStock es una aplicación móvil (Android/iOS) de control de inventario diseñada para una empresa pequeña que compra, restaura y vende montacargas. La aplicación atenderá a unos 10 usuarios concurrentes en dos roles: el **Mecánico**, que captura información en el almacén con su smartphone (altas con fotos, diagnósticos, entradas/salidas y bitácoras diarias), y el **Administrador**, que desde la oficina consulta reportes, recibe alertas de stock bajo y exporta documentos en PDF. El desarrollo se realiza en sesiones de trabajo asistido por IA de máximo 5 horas cada una, dirigidas por un orquestador con un equipo de subagentes (investigador, revisor de seguridad, búsqueda rápida, documentador y codificador) y metodología TDD. El MVP se completa en aproximadamente 6 sesiones (unas 30 horas efectivas) distribuidas en 3 a 6 semanas calendario, con requisitos no funcionales de respuesta menor a 2 segundos, disponibilidad de 99.9%, interfaz con botones de gran tamaño para uso con guantes, modo oscuro y los colores de marca de la empresa (amarillo #FFD100, azul marino #0D2C54, gris y blanco).

---

## 2. Fases y sesiones

### Vista general

| Sesión | Fase | Tema central | Estado |
|---|---|---|---|
| 1 | Fundamentos | Documentación, esquema de datos y scaffolding | ✅ Completada (2026-06-10) |
| 2 | Fundamentos | Autenticación y roles reales contra Supabase | Pendiente |
| 3 | Funcionalidad núcleo | Alta de montacargas (wizard con fotos y diagnóstico) | Pendiente |
| 4 | Funcionalidad núcleo | Entradas/salidas con stock en tiempo real y alertas | Pendiente |
| 5 | Funcionalidad núcleo | Bitácora diaria del mecánico y exportación a PDF | Pendiente |
| 6 | Cierre del MVP | Dashboard de reportes, buscador, pulido y pruebas piloto | Pendiente |
| Post-MVP | Futuro | Publicación en tiendas, modo offline e integraciones | Backlog |

### Sesión 1 — Fundamentos del proyecto *(2026-06-10 — COMPLETADA al final del día)*

Sesión inicial dedicada a sentar las bases documentales y técnicas del proyecto.

- **Hitos:**
  - Documentación de arranque completa y aprobada.
  - Proyecto Expo ejecutable con el tema de marca aplicado.
- **Entregables:**
  - Documentación completa: roadmap (este documento), historias de usuario en formato BDD, diagramas de arquitectura C4 y modelo de datos.
  - Esquema SQL de la base de datos con políticas RLS (seguridad a nivel de fila).
  - Scaffolding del proyecto Expo con tema de marca (amarillo #FFD100, azul marino #0D2C54, gris, blanco) y navegación con Expo Router.
  - Componente `BigButton` (botón de gran tamaño para uso con guantes) desarrollado con TDD y sus tests en jest-expo.
  - Manuales iniciales del proyecto.

### Sesión 2 — Autenticación y roles

Conexión real con Supabase para el inicio de sesión y la separación de permisos por rol.

- **Hitos:**
  - **Un mecánico y un administrador pueden iniciar sesión y ven menús distintos.**
- **Entregables:**
  - Pantalla de login conectada a Supabase Auth.
  - Almacenamiento seguro de la sesión con `expo-secure-store`.
  - Guard de rutas por rol (Mecánico / Administrador) en Expo Router.

### Sesión 3 — Alta de montacargas

Flujo guiado (wizard) para registrar un montacargas nuevo desde el almacén.

- **Hitos:**
  - **Alta completa persistida en Supabase con las fotos almacenadas en Storage.**
- **Entregables:**
  - Wizard de alta: número de serie → mínimo 8 fotos (cámara o galería, con compresión) → diagnóstico (fallas mecánicas, detalles estéticos, qué funciona) → pantalla de confirmación.
  - Subida de fotos a Supabase Storage con compresión previa.
  - Validaciones del formulario y tests correspondientes (TDD).

### Sesión 4 — Entradas/salidas y stock en tiempo real

Movimientos de inventario con sincronización instantánea entre dispositivos.

- **Hitos:**
  - **Una salida descuenta el stock al instante en todos los dispositivos y dispara una alerta si el stock queda por debajo del umbral.**
- **Entregables:**
  - Registro de entradas y salidas de inventario.
  - Actualización de stock en tiempo real mediante Supabase Realtime.
  - Trigger de base de datos que registra los movimientos.
  - Alertas de stock bajo con notificaciones push.

### Sesión 5 — Bitácora diaria y exportación a PDF

Registro del trabajo diario del mecánico y reporte descargable para administración.

- **Hitos:**
  - **El administrador descarga un PDF de la bitácora.**
- **Entregables:**
  - Bitácora diaria del mecánico: texto libre + mínimo 1 foto por entrada.
  - Exportación de bitácoras a PDF con `expo-print` para el rol Administrador.

### Sesión 6 — Reportes, pulido y pruebas piloto

Cierre del MVP con las herramientas de análisis para administración y la validación con usuarios reales.

- **Hitos:**
  - MVP completo validado en pruebas piloto con usuarios reales.
- **Entregables:**
  - Dashboard de reportes: valor total del inventario, stock por estado e historial de movimientos.
  - Buscador optimizado con respuesta menor a 2 segundos.
  - Pulido del modo oscuro en toda la aplicación.
  - Integración del logotipo entregado por el cliente.
  - Pruebas piloto con usuarios reales y registro de hallazgos.

### Post-MVP (futuro)

Trabajo posterior al MVP, fuera del alcance de las 6 sesiones:

- Publicación en App Store y Google Play Store con EAS Build.
- Modo offline con cola de sincronización para zonas sin señal en el almacén.
- Integraciones con sistemas de terceros.

---

## 3. Dependencias críticas

Elementos externos al equipo de desarrollo que deben resolverse a tiempo para no detener el avance.

| Dependencia | Quién la resuelve | Bloquea a |
|---|---|---|
| Creación de la cuenta de Supabase | Cliente / Eduardo | Sesión 2 (autenticación y todo lo que sigue) |
| Logotipo de la empresa | Cliente | Sesión 6 (integración del logotipo) |
| Cuenta Apple Developer (USD 99/año) | Cliente | Publicación en App Store (post-MVP) |
| Cuenta Google Play Console (USD 25, pago único) | Cliente | Publicación en Play Store (post-MVP) |
| Teléfonos de prueba con Expo Go instalado | Cliente | Pruebas piloto (Sesión 6) |

---

## 4. Riesgos técnicos y mitigaciones

| # | Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|---|
| 1 | Mala señal en el almacén al subir 8+ fotos por alta | Alta | Alto | Compresión de imágenes con `expo-image-manipulator`, subida con reintentos automáticos y modo offline con cola de sincronización en el backlog post-MVP |
| 2 | Proyecto dentro de OneDrive sincronizando `node_modules` (lentitud y corrupción) | Alta | Medio | Excluir la carpeta del proyecto de la sincronización de OneDrive o mover el proyecto a `C:\dev` |
| 3 | Lock-in (dependencia) con Supabase | Baja | Medio | El esquema usa SQL estándar de PostgreSQL, portable a cualquier proveedor de Postgres |
| 4 | Plan gratuito de Supabase sin SLA ni backups (pausa proyectos inactivos) | Media | Alto | Migrar al plan Pro (USD 25/mes) antes de pasar a producción para cumplir el objetivo de disponibilidad de 99.9% |
| 5 | Código generado por subagentes de modelo económico (haiku) con errores | Media | Medio | TDD obligatorio (los tests se escriben primero) + verificación del orquestador en cada entrega |
| 6 | Errores de usuario al operar con guantes | Alta | Medio | Botones de mínimo 64 px de alto y diálogos de confirmación para acciones destructivas |
| 7 | Pérdida de contexto entre sesiones de trabajo de 5 horas | Media | Medio | Resúmenes de cada sesión en `docs/sesiones/` y memoria persistente del orquestador |

---

## 5. Estimación de tiempo y costo

### 5.1 Tiempo

- **Desarrollo asistido por IA (enfoque actual):** ~6 sesiones de máximo 5 horas (≈ 30 horas efectivas), distribuidas en **3 a 6 semanas calendario** según la disponibilidad del dueño.
- **Comparativa — desarrollo tradicional contratado:** un proyecto equivalente con un equipo externo tomaría aproximadamente **10 a 12 semanas**.

### 5.2 Costo de desarrollo

Referencias de mercado si el proyecto se contratara externamente:

| Modalidad | Costo estimado |
|---|---|
| Freelance (LATAM) | USD 8,000 – 15,000 |
| Agencia de desarrollo | USD 20,000 – 40,000 |
| **Enfoque actual** (el dueño desarrolla asistido por IA) | Costo de la suscripción de IA + su tiempo |

### 5.3 Costo de infraestructura

| Concepto | Costo | Notas |
|---|---|---|
| Supabase Free | USD 0 | Suficiente durante el desarrollo |
| Supabase Pro | USD 25/mes | Necesario en producción para SLA y backups (objetivo 99.9%) |
| Apple Developer | USD 99/año | Requisito para publicar en App Store |
| Google Play Console | USD 25 (pago único) | Requisito para publicar en Play Store |
| EAS Build | USD 0 | El tier gratuito es suficiente al inicio |
| Notificaciones push de Expo | USD 0 | Servicio gratuito |
| **Total estimado en producción** | **~USD 25/mes + cuotas de tiendas** | |

> **Nota:** todas las cifras son estimaciones con precios vigentes a junio de 2026 y pueden variar.

---

## 6. Criterios de éxito del MVP

El MVP se considera exitoso cuando se cumplen todos los puntos siguientes:

1. Un mecánico y un administrador inician sesión y cada uno ve únicamente las opciones de su rol.
2. Un mecánico completa el alta de un montacargas (número de serie, mínimo 8 fotos y diagnóstico) y queda persistida en Supabase.
3. Una salida de inventario descuenta el stock en menos de 2 segundos en todos los dispositivos conectados.
4. Una alerta de stock bajo llega como notificación push cuando el stock cae bajo el umbral configurado.
5. El administrador descarga un PDF de la bitácora diaria de un mecánico.
6. El dashboard muestra el valor total del inventario, el stock por estado y el historial de movimientos.
7. Cualquier búsqueda responde en menos de 2 segundos.
8. La aplicación es operable con guantes (botones ≥ 64 px) y funciona en modo oscuro.
9. Las pruebas piloto con usuarios reales se completan sin defectos bloqueantes.
