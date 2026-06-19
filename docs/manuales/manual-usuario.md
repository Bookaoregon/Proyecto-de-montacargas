# Manual de Usuario — MontaStock

> **Versión:** 1.2 (Sesión 3 — seguridad) · **Fecha:** 19 de junio de 2026
> **Para:** mecánicos y administrador de la empresa.
> Este manual crece con la app: lo que todavía no existe está marcado como **🔜 Disponible en la Sesión N**.
> Esta versión recoge el endurecimiento de seguridad aplicado al inicio de la Sesión 3. Las funciones de alta de montacargas con fotos siguen llegando dentro de la Sesión 3.

---

## 1. ¿Qué es MontaStock?

MontaStock es la aplicación del teléfono con la que vamos a llevar el control de los montacargas de la empresa. En lugar de apuntar en papel o en mensajes qué montacargas llegó, cuál se vendió y qué se le arregló a cada uno, todo quedará registrado en la app: cada montacargas con sus fotos, su diagnóstico y su historial completo. Así, cualquiera del equipo puede saber en segundos cuántos montacargas hay, en qué estado están y quién hizo qué.

La app tiene dos tipos de usuario. El **mecánico** la usa en el almacén para registrar la llegada de un montacargas (con fotos y diagnóstico), anotar en su bitácora el trabajo que le hizo cada día y registrar las ventas. El **administrador** la usa desde la oficina para ver los reportes (cuánto vale el inventario, cuántos equipos hay), recibir avisos cuando queden pocos montacargas y descargar las bitácoras en PDF.

---

## 2. Lo que ya puedes ver hoy

Ya van dos etapas de construcción terminadas. Desde la Sesión 2, **el inicio de sesión es real**: cada quien entra con su propio correo y contraseña, la app reconoce si eres mecánico o administrador y te muestra solo lo tuyo. El inventario, las fotos y la bitácora todavía no guardan datos reales (llegan en las próximas sesiones).

### 2.1 Instalar Expo Go en tu teléfono

La app aún no está en las tiendas. Para verla usamos **Expo Go**, una app gratuita que sirve para probar aplicaciones en construcción:

1. Abre la tienda de tu teléfono: **Play Store** (Android) o **App Store** (iPhone).
2. Busca **"Expo Go"** e instálala (es gratis).
3. Pide a quien lleva el desarrollo (Eduardo) que arranque el proyecto en su computadora; en su pantalla aparecerá un **código QR**.
4. Conéctate a la **misma red Wi-Fi** que la computadora.
5. En Android: abre Expo Go y toca "Scan QR code". En iPhone: escanea el QR con la cámara normal del teléfono.
6. La app MontaStock se abrirá en unos segundos.

### 2.2 Iniciar sesión y cerrar sesión

Tu usuario lo crea el **administrador** (ver sección 2.3); tú solo necesitas el correo y la contraseña que él te entregue.

**Para entrar:**

1. Abre la app: verás la pantalla azul marino con el nombre **MontaStock**.
2. Escribe tu **correo electrónico** y tu **contraseña**.
3. Pulsa el botón amarillo **"Iniciar sesión"**. Mientras la app verifica tus datos, el botón se pone gris unos segundos: es normal, no lo pulses de nuevo.
4. Si todo está bien, la app te lleva sola a la pantalla de Inicio, donde te saluda por tu nombre ("Hola, Juan").

**La app recuerda tu sesión:** la próxima vez que la abras entrarás directo, sin escribir nada (verás la pantalla de arranque un instante mientras recupera tu sesión). Tu sesión se guarda **cifrada** dentro del teléfono.

**Si algo sale mal, verás un mensaje en rojo:**

| Mensaje | Qué significa |
|---|---|
| "Escribe tu correo y contraseña." | Dejaste uno de los dos campos vacío. |
| "Correo o contraseña incorrectos." | Revisa que estén bien escritos; si sigues sin poder entrar, avisa al administrador. |
| "Sin conexión. Revisa tu internet e intenta de nuevo." | No hay señal o Wi-Fi. Muévete a una zona con señal y vuelve a intentar. |
| "No se pudo iniciar sesión. Intenta de nuevo." | Falla pasajera; espera unos segundos y reintenta. |

**Para salir:** en la pestaña **Inicio**, baja hasta el final y toca **"Cerrar sesión"** (texto en rojo). La app te regresa a la pantalla de inicio de sesión. Hazlo si vas a prestar el teléfono o si te equivocaste de cuenta.

### 2.3 Para el administrador: crear usuarios y restablecer contraseñas

Por ahora los usuarios no se registran desde la app: los crea el administrador en el panel de Supabase (la base de datos del proyecto, en supabase.com):

1. Entra al panel del proyecto en Supabase → **Authentication** → **Users** → **Add user**.
2. Escribe el **correo** y una **contraseña** para la persona.
3. Marca la casilla **"Auto Confirm User"** (si no la marcas, esa persona no podrá entrar y, por seguridad, solo verá "Correo o contraseña incorrectos." — la app no revela si una cuenta existe pero está sin confirmar).
4. Entrega el correo y la contraseña a la persona; con eso ya puede entrar a la app como **mecánico** (el rol que se asigna solo).
5. Para nombrar al **administrador**, ejecuta una sola vez la instrucción SQL que viene comentada al final del archivo `supabase/schema.sql` (en el panel: **SQL Editor**), poniendo el identificador (uuid) de ese usuario:
   `update public.perfiles set rol = 'admin' where id = '<uuid-del-usuario>';`
   El uuid aparece en Authentication → Users, junto al correo.

**Restablecer una contraseña:** en **Authentication → Users**, abre el menú **"⋯"** del usuario y usa **"Reset password"**. El flujo de recuperación dentro de la app llegará más adelante.

### 2.4 Recorrido por las pantallas

**Pestañas de abajo.** Una vez dentro, en la parte de abajo hay pestañas grandes: **Inicio**, **Buscador** y **Bitácora** para todos; la pestaña **Reportes** **solo aparece si eres administrador** (el mecánico no la ve, así está pensado).

- **Inicio** — te saluda por tu nombre, pregunta "¿Qué quieres hacer?" y muestra tres botones grandes (pensados para usarse con guantes):
  - **Nueva Entrada** (verde): abre la pantalla de alta de un montacargas. Hoy solo muestra los 4 pasos que tendrá el registro (1. número de serie, 2. fotos —mínimo 8—, 3. diagnóstico, 4. confirmación) y el botón "Comenzar registro" aparece **gris (deshabilitado)** hasta la Sesión 3.
  - **Registrar Salida** (rojo): abre la pantalla de venta. Explica cómo funcionará y su botón también está **deshabilitado** hasta la Sesión 4.
  - **Buscar montacargas**: te lleva a la pestaña Buscador.
  - Debajo hay una tarjeta que recuerda que la bitácora del día vive en su propia pestaña, y al final el enlace rojo **"Cerrar sesión"**.
- **Buscador** — tiene la casilla "Número de serie…" donde ya puedes escribir, pero todavía **no busca nada** (la búsqueda real se conecta en la Sesión 6). La pantalla misma te lo indica.
- **Bitácora** — explica que aquí registrarás el trabajo hecho a cada montacargas con fotos. El botón "Nueva entrada de bitácora" está **deshabilitado** hasta la Sesión 5.
- **Reportes** *(solo administrador)* — muestra 4 tarjetas: *Valor del inventario*, *En stock*, *En restauración* y *Vendidos*. Hoy todas marcan **cero o $0.00** porque aún no hay datos reales (llegan en la Sesión 6).

### 2.5 Probar el modo oscuro

La app cambia sola entre modo claro y modo oscuro según cómo tengas configurado tu teléfono:

1. Entra a los **Ajustes** de tu teléfono → **Pantalla** → activa el **modo oscuro** (en iPhone: Ajustes → Pantalla y brillo → Oscuro).
2. Vuelve a MontaStock **sin cerrarla**: verás que las pestañas Inicio, Buscador, Bitácora y Reportes cambian a fondos oscuros con textos claros al instante.
3. La pantalla de inicio de sesión siempre se ve en azul marino, en ambos modos: así está diseñada.

Esto es útil en las zonas del almacén con poca luz, para que la pantalla no deslumbre.

---

## 3. Funciones que vienen en camino

Cada una llegará en la sesión de trabajo indicada. Aquí te adelantamos cómo funcionarán.

### 3.1 🔜 Registrar la entrada de un montacargas — Disponible en la Sesión 3

Será un asistente paso a paso (los 4 pasos que ya se ven en la pantalla "Nueva Entrada"):

1. **Número de serie** del montacargas. Si ya existe en el inventario, la app te avisa y no te deja duplicarlo.
2. **Fotos: mínimo 8** (del estado estético y mecánico), tomadas con la cámara o elegidas de la galería. Un contador te mostrará "5 de 8 fotos" hasta completarlas; el botón de confirmar se activa al llegar a 8.
3. **Diagnóstico:** qué fallas mecánicas tiene, qué detalles estéticos y qué funciona bien.
4. **Confirmación:** revisas todo y pulsas "Confirmar registro". El montacargas queda en el inventario y el stock sube en todos los teléfonos del equipo.

### 3.2 🔜 Registrar una salida (venta) y alertas — Disponible en la Sesión 4

- Buscas el montacargas por número de serie, pulsas **"Registrar salida"** y confirmas en un diálogo (para evitar toques accidentales con guantes).
- El equipo queda marcado como **Vendido** y el stock baja **al instante** en todos los dispositivos.
- Si alguien intenta vender un equipo ya vendido, la app lo bloquea y avisa cuándo y quién lo vendió.
- Cuando queden pocos montacargas (menos del mínimo configurado, 3 al inicio), el **administrador recibe una alerta** en su teléfono para reponer inventario.

### 3.3 🔜 Bitácora diaria y descarga en PDF — Disponible en la Sesión 5

- El mecánico crea una entrada de bitácora: elige el montacargas (buscándolo por serie), escribe qué trabajo le hizo ese día y adjunta **al menos 1 foto** como evidencia. La app guarda sola la fecha, la hora y quién lo registró.
- El administrador podrá consultar las bitácoras **filtrando por fechas y por mecánico**, y **descargarlas en PDF** con fotos incluidas, listo para guardar o compartir.

### 3.4 🔜 Reportes y buscador funcionando — Disponible en la Sesión 6

- La pestaña **Reportes** mostrará datos reales: el valor total del inventario en pesos, cuántos equipos hay en stock, en restauración y vendidos, y las alertas pendientes. Se actualiza sola, sin recargar.
- El **Buscador** funcionará con número de serie completo o parcial (por ejemplo, escribir "0001" encuentra todos los que lo contengan) y responderá en **menos de 2 segundos**. Al tocar un resultado se abrirá la ficha completa del montacargas: todas sus fotos, su diagnóstico y su historial de entradas y salidas.

---

## 4. Problemas comunes y qué hacer

| Problema | Qué hacer |
|---|---|
| **No puedo entrar: "Correo o contraseña incorrectos"** | Revisa mayúsculas y espacios al escribir. Si sigues sin entrar, pide al **administrador** que verifique tu usuario o te restablezca la contraseña. |
| **Olvidé mi contraseña** | Avisa al **administrador**: por ahora él la restablece desde el panel de Supabase (**Authentication → Users → "⋯" → Reset password**) y te entrega la nueva. El flujo de recuperación dentro de la app llegará más adelante. |
| **Sin señal o sin internet al iniciar sesión** | Verás "Sin conexión. Revisa tu internet e intenta de nuevo." Muévete a una zona con señal y vuelve a pulsar "Iniciar sesión". |
| **No veo la pestaña Reportes** | Es normal si eres **mecánico**: esa pestaña es solo del administrador. |
| **Veo botones grises que no responden** | Están deshabilitados a propósito: son funciones de sesiones futuras. La propia pantalla indica en qué sesión se activan. |
| **No me abre el código QR / la app no carga en Expo Go** | Verifica que tu teléfono y la computadora estén en la **misma red Wi-Fi**, cierra Expo Go y vuelve a escanear el QR. |
| **Una foto no sube** *(aplicará desde la Sesión 3)* | Si se corta la conexión a mitad de la subida, la app **guarda todo en tu teléfono** (fotos y textos) y muestra "Reintentar". Al recuperar señal, pulsa Reintentar: solo se suben las fotos que faltaban, sin duplicar las que ya subieron. |

---

## 5. ¿Dudas o sugerencias?

Esta primera versión existe justamente para escucharte: si un botón te parece pequeño, un texto confuso o falta algo que usas a diario, díselo a Eduardo antes de la siguiente sesión de desarrollo. Es mucho más fácil ajustar el diseño ahora que cuando todo esté conectado.
