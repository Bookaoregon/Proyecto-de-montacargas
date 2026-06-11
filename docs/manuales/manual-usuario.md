# Manual de Usuario — MontaStock

> **Versión:** 1.0 (Sesión 1) · **Fecha:** 10 de junio de 2026
> **Para:** mecánicos y administrador de la empresa.
> Este manual crece con la app: lo que todavía no existe está marcado como **🔜 Disponible en la Sesión N**.

---

## 1. ¿Qué es MontaStock?

MontaStock es la aplicación del teléfono con la que vamos a llevar el control de los montacargas de la empresa. En lugar de apuntar en papel o en mensajes qué montacargas llegó, cuál se vendió y qué se le arregló a cada uno, todo quedará registrado en la app: cada montacargas con sus fotos, su diagnóstico y su historial completo. Así, cualquiera del equipo puede saber en segundos cuántos montacargas hay, en qué estado están y quién hizo qué.

La app tiene dos tipos de usuario. El **mecánico** la usa en el almacén para registrar la llegada de un montacargas (con fotos y diagnóstico), anotar en su bitácora el trabajo que le hizo cada día y registrar las ventas. El **administrador** la usa desde la oficina para ver los reportes (cuánto vale el inventario, cuántos equipos hay), recibir avisos cuando queden pocos montacargas y descargar las bitácoras en PDF.

---

## 2. Lo que ya puedes ver hoy

Acabamos de terminar la primera etapa de construcción (Sesión 1). La app **todavía no guarda datos reales**: lo que existe hoy es el "esqueleto" navegable, con los colores de la empresa (amarillo y azul marino) y todas las pantallas en su lugar. Sirve para que conozcas la app y nos digas qué opinas del diseño.

### 2.1 Instalar Expo Go en tu teléfono

La app aún no está en las tiendas. Para verla usamos **Expo Go**, una app gratuita que sirve para probar aplicaciones en construcción:

1. Abre la tienda de tu teléfono: **Play Store** (Android) o **App Store** (iPhone).
2. Busca **"Expo Go"** e instálala (es gratis).
3. Pide a quien lleva el desarrollo (Eduardo) que arranque el proyecto en su computadora; en su pantalla aparecerá un **código QR**.
4. Conéctate a la **misma red Wi-Fi** que la computadora.
5. En Android: abre Expo Go y toca "Scan QR code". En iPhone: escanea el QR con la cámara normal del teléfono.
6. La app MontaStock se abrirá en unos segundos.

### 2.2 Recorrido por las pantallas

**Pantalla de inicio de sesión.** Es lo primero que ves: fondo azul marino, un círculo donde irá el logo de la empresa, el nombre **MontaStock**, y dos campos (correo y contraseña) con el botón amarillo **"Iniciar sesión"**.

> **Importante:** hoy el botón te deja entrar **con cualquier dato, incluso sin escribir nada**. Es a propósito: la pantalla ya está diseñada, pero la verificación real de usuarios se conecta en la Sesión 2. La propia pantalla lo avisa con una nota abajo.

**Pestañas de abajo.** Una vez "dentro", en la parte de abajo hay 4 pestañas grandes: **Inicio**, **Buscador**, **Bitácora** y **Reportes**.

- **Inicio** — pregunta "¿Qué quieres hacer?" y muestra tres botones grandes (pensados para usarse con guantes):
  - **Nueva Entrada** (verde): abre la pantalla de alta de un montacargas. Hoy solo muestra los 4 pasos que tendrá el registro (1. número de serie, 2. fotos —mínimo 8—, 3. diagnóstico, 4. confirmación) y el botón "Comenzar registro" aparece **gris (deshabilitado)** hasta la Sesión 3.
  - **Registrar Salida** (rojo): abre la pantalla de venta. Explica cómo funcionará y su botón también está **deshabilitado** hasta la Sesión 4.
  - **Buscar montacargas**: te lleva a la pestaña Buscador.
  - Debajo hay una tarjeta que recuerda que la bitácora del día vive en su propia pestaña.
- **Buscador** — tiene la casilla "Número de serie…" donde ya puedes escribir, pero todavía **no busca nada** (la búsqueda real se conecta en la Sesión 6). La pantalla misma te lo indica.
- **Bitácora** — explica que aquí registrarás el trabajo hecho a cada montacargas con fotos. El botón "Nueva entrada de bitácora" está **deshabilitado** hasta la Sesión 5.
- **Reportes** — muestra 4 tarjetas: *Valor del inventario*, *En stock*, *En restauración* y *Vendidos*. Hoy todas marcan **cero o $0.00** porque aún no hay datos reales (llegan en la Sesión 6).

### 2.3 Probar el modo oscuro

La app cambia sola entre modo claro y modo oscuro según cómo tengas configurado tu teléfono:

1. Entra a los **Ajustes** de tu teléfono → **Pantalla** → activa el **modo oscuro** (en iPhone: Ajustes → Pantalla y brillo → Oscuro).
2. Vuelve a MontaStock **sin cerrarla**: verás que las pestañas Inicio, Buscador, Bitácora y Reportes cambian a fondos oscuros con textos claros al instante.
3. La pantalla de inicio de sesión siempre se ve en azul marino, en ambos modos: así está diseñada.

Esto es útil en las zonas del almacén con poca luz, para que la pantalla no deslumbre.

---

## 3. Funciones que vienen en camino

Cada una llegará en la sesión de trabajo indicada. Aquí te adelantamos cómo funcionarán.

### 3.1 🔜 Iniciar sesión de verdad — Disponible en la Sesión 2

- Cada persona tendrá su **correo y contraseña** propios.
- Al entrar, la app reconocerá si eres **mecánico** o **administrador** y te mostrará solo las opciones de tu rol (por ejemplo, los Reportes y la Configuración serán solo del administrador).
- No tendrás que escribir la contraseña cada vez: la app **recuerda tu sesión** al volver a abrirla.
- Si te equivocas de contraseña, verás el mensaje "Correo o contraseña incorrectos. Verifica tus datos."

### 3.2 🔜 Registrar la entrada de un montacargas — Disponible en la Sesión 3

Será un asistente paso a paso (los 4 pasos que ya se ven en la pantalla "Nueva Entrada"):

1. **Número de serie** del montacargas. Si ya existe en el inventario, la app te avisa y no te deja duplicarlo.
2. **Fotos: mínimo 8** (del estado estético y mecánico), tomadas con la cámara o elegidas de la galería. Un contador te mostrará "5 de 8 fotos" hasta completarlas; el botón de confirmar se activa al llegar a 8.
3. **Diagnóstico:** qué fallas mecánicas tiene, qué detalles estéticos y qué funciona bien.
4. **Confirmación:** revisas todo y pulsas "Confirmar registro". El montacargas queda en el inventario y el stock sube en todos los teléfonos del equipo.

### 3.3 🔜 Registrar una salida (venta) y alertas — Disponible en la Sesión 4

- Buscas el montacargas por número de serie, pulsas **"Registrar salida"** y confirmas en un diálogo (para evitar toques accidentales con guantes).
- El equipo queda marcado como **Vendido** y el stock baja **al instante** en todos los dispositivos.
- Si alguien intenta vender un equipo ya vendido, la app lo bloquea y avisa cuándo y quién lo vendió.
- Cuando queden pocos montacargas (menos del mínimo configurado, 3 al inicio), el **administrador recibe una alerta** en su teléfono para reponer inventario.

### 3.4 🔜 Bitácora diaria y descarga en PDF — Disponible en la Sesión 5

- El mecánico crea una entrada de bitácora: elige el montacargas (buscándolo por serie), escribe qué trabajo le hizo ese día y adjunta **al menos 1 foto** como evidencia. La app guarda sola la fecha, la hora y quién lo registró.
- El administrador podrá consultar las bitácoras **filtrando por fechas y por mecánico**, y **descargarlas en PDF** con fotos incluidas, listo para guardar o compartir.

### 3.5 🔜 Reportes y buscador funcionando — Disponible en la Sesión 6

- La pestaña **Reportes** mostrará datos reales: el valor total del inventario en pesos, cuántos equipos hay en stock, en restauración y vendidos, y las alertas pendientes. Se actualiza sola, sin recargar.
- El **Buscador** funcionará con número de serie completo o parcial (por ejemplo, escribir "0001" encuentra todos los que lo contengan) y responderá en **menos de 2 segundos**. Al tocar un resultado se abrirá la ficha completa del montacargas: todas sus fotos, su diagnóstico y su historial de entradas y salidas.

---

## 4. Problemas comunes y qué hacer

| Problema | Qué hacer |
|---|---|
| **La app me dejó entrar sin contraseña** | Es normal **hoy**: el inicio de sesión real llega en la Sesión 2. No es una falla. |
| **Veo botones grises que no responden** | Están deshabilitados a propósito: son funciones de sesiones futuras. La propia pantalla indica en qué sesión se activan. |
| **No me abre el código QR / la app no carga en Expo Go** | Verifica que tu teléfono y la computadora estén en la **misma red Wi-Fi**, cierra Expo Go y vuelve a escanear el QR. |
| **Sin señal o sin internet** *(aplicará desde la Sesión 2)* | La app te avisará "Sin conexión a internet. Verifica tu red e intenta de nuevo" con un botón **Reintentar**. Lo que hayas escrito no se pierde: muévete a una zona con señal y reintenta. |
| **Una foto no sube** *(aplicará desde la Sesión 3)* | Si se corta la conexión a mitad de la subida, la app **guarda todo en tu teléfono** (fotos y textos) y muestra "Reintentar". Al recuperar señal, pulsa Reintentar: solo se suben las fotos que faltaban, sin duplicar las que ya subieron. |
| **Olvidé mi contraseña** *(aplicará desde la Sesión 2)* | Avisa al **administrador**, que es quien gestiona los usuarios. El procedimiento exacto de recuperación se definirá junto con el inicio de sesión real en la Sesión 2. |

---

## 5. ¿Dudas o sugerencias?

Esta primera versión existe justamente para escucharte: si un botón te parece pequeño, un texto confuso o falta algo que usas a diario, díselo a Eduardo antes de la siguiente sesión de desarrollo. Es mucho más fácil ajustar el diseño ahora que cuando todo esté conectado.
