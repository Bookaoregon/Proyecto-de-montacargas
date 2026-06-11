# MontaStock — Historias de Usuario

**Documento:** 02-historias-usuario.md
**Producto:** MontaStock — aplicación móvil (Android/iOS) de inventario de montacargas
**Backend:** Supabase (Auth, Postgres, Storage, Realtime, Push)
**Fecha:** 2026-06-10
**Estado:** Aprobado para desarrollo

Requisitos no funcionales transversales (aplican a todas las historias):

- Búsqueda con resultados en **menos de 2 segundos**.
- Soporte de **10 usuarios concurrentes** sin degradación.
- **Modo oscuro** automático según el sistema operativo.
- **Botones enormes** (área táctil ≥ 64 px) para uso con guantes.

---

## Índice de historias

| HU | Título | Rol | Épica | Prioridad (MoSCoW) |
|------|-----------------------------------------------|----------------------|--------------------------------|--------------------|
| HU-01 | Inicio de sesión | Mecánico / Admin | A — Autenticación y roles | Must |
| HU-02 | Control de acceso por rol | Mecánico / Admin | A — Autenticación y roles | Must |
| HU-03 | Alta de montacargas (wizard) | Mecánico | B — Registro de montacargas | Must |
| HU-04 | Modificación de datos de un montacargas | Mecánico / Admin | B — Registro de montacargas | Must |
| HU-05 | Baja de un montacargas | Administrador | B — Registro de montacargas | Must |
| HU-06 | Registrar salida (venta) | Mecánico / Admin | C — Stock y movimientos | Must |
| HU-07 | Alerta de stock bajo | Administrador | C — Stock y movimientos | Must |
| HU-08 | Buscar por número de serie | Mecánico / Admin | D — Búsqueda y consulta | Must |
| HU-09 | Registrar bitácora diaria de trabajo | Mecánico | E — Bitácora diaria | Must |
| HU-10 | Consultar y descargar bitácoras en PDF | Administrador | E — Bitácora diaria | Should |
| HU-11 | Dashboard de inventario | Administrador | F — Reportes | Must |
| HU-12 | Configurar umbral de stock mínimo | Administrador | F — Reportes | Should |
| HU-13 | Modo oscuro automático | Mecánico / Admin | G — Experiencia de uso | Could |
| HU-14 | UI apta para guantes | Mecánico | G — Experiencia de uso | Should |

---

## ÉPICA A — Autenticación y roles

### HU-01 — Inicio de sesión

**Como** mecánico o administrador **quiero** iniciar sesión con mi correo y contraseña **para** acceder de forma segura a las funciones que corresponden a mi rol.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Inicio de sesión exitoso
  Dado que existe un usuario registrado en Supabase Auth con correo "mecanico@montastock.com" y contraseña válida
  Y que el dispositivo tiene conexión a internet
  Cuando el usuario introduce su correo y contraseña correctos
  Y pulsa el botón "Iniciar sesión"
  Entonces el sistema valida las credenciales contra Supabase Auth en menos de 3 segundos
  Y el usuario es dirigido a la pantalla de inicio correspondiente a su rol
  Y la sesión queda persistida en el dispositivo (no se le vuelve a pedir contraseña al reabrir la app)
```

```gherkin
Escenario: Credenciales inválidas
  Dado que el usuario está en la pantalla de inicio de sesión
  Cuando introduce un correo registrado con una contraseña incorrecta
  Y pulsa el botón "Iniciar sesión"
  Entonces el sistema NO inicia sesión
  Y se muestra el mensaje "Correo o contraseña incorrectos. Verifica tus datos."
  Y el campo de contraseña se limpia
  Y el usuario permanece en la pantalla de inicio de sesión
```

```gherkin
Escenario: Sin conexión a internet
  Dado que el usuario está en la pantalla de inicio de sesión
  Y que el dispositivo NO tiene conexión a internet
  Cuando introduce sus credenciales y pulsa "Iniciar sesión"
  Entonces el sistema NO intenta validar contra el servidor indefinidamente (timeout máximo de 10 segundos)
  Y se muestra el mensaje "Sin conexión a internet. Verifica tu red e intenta de nuevo."
  Y se muestra un botón "Reintentar"
  Y las credenciales escritas se conservan en el formulario
```

---

### HU-02 — Control de acceso por rol

**Como** administrador **quiero** que cada usuario solo pueda ver y usar las funciones de su rol **para** evitar que un mecánico acceda a reportes, configuración o acciones exclusivas de administración.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: El mecánico no ve secciones de administrador
  Dado que un usuario con rol "mecánico" ha iniciado sesión
  Cuando se muestra el menú principal de la app
  Entonces NO se muestran las secciones "Reportes" ni "Configuración"
  Y sí se muestran las secciones "Registrar montacargas", "Buscar", "Registrar salida" y "Bitácora diaria"
```

```gherkin
Escenario: El administrador ve todas las secciones
  Dado que un usuario con rol "administrador" ha iniciado sesión
  Cuando se muestra el menú principal de la app
  Entonces se muestran TODAS las secciones: "Registrar montacargas", "Buscar", "Registrar salida",
    "Bitácora diaria", "Bitácoras (consulta)", "Reportes" y "Configuración"
```

```gherkin
Escenario: Mecánico intenta acceder por deep-link a una pantalla de administrador
  Dado que un usuario con rol "mecánico" tiene una sesión activa
  Cuando abre un enlace directo a una pantalla de administrador (por ejemplo "montastock://reportes")
  Entonces el sistema bloquea el acceso ANTES de renderizar la pantalla
  Y se muestra el mensaje "No tienes permisos para acceder a esta sección."
  Y el usuario es redirigido a su pantalla de inicio de mecánico
  Y el backend (políticas RLS de Supabase) rechaza igualmente cualquier consulta de datos de administrador
```

---

## ÉPICA B — Registro de montacargas

### HU-03 — Alta de montacargas (wizard)

**Como** mecánico **quiero** registrar la entrada de un montacargas mediante un asistente paso a paso con fotos y diagnóstico **para** que el inventario refleje en tiempo real cada unidad que llega al almacén y quede constancia de su estado.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Alta exitosa de un montacargas
  Dado que un mecánico ha iniciado sesión
  Y que está en el paso 1 del asistente de alta
  Cuando introduce el número de serie "MC-2026-0001" que NO existe en el inventario
  Y adjunta como mínimo 8 fotos (estéticas y mecánicas)
  Y escribe las fallas mecánicas detectadas
  Y escribe los detalles estéticos
  Y escribe qué funciona correctamente
  Y pulsa el botón "Confirmar registro"
  Entonces el montacargas queda registrado en el inventario con su número de serie, fotos y diagnóstico
  Y el contador de stock se incrementa en 1 en tiempo real (visible en menos de 5 segundos en todos los dispositivos conectados)
  Y se crea un movimiento de tipo "ENTRADA" en la bitácora de movimientos con el usuario que registró, la fecha y la hora
  Y se muestra el mensaje "Montacargas MC-2026-0001 registrado correctamente."
```

```gherkin
Escenario: Número de serie duplicado
  Dado que ya existe en el inventario un montacargas con número de serie "MC-2026-0001"
  Cuando el mecánico introduce el número de serie "MC-2026-0001" en el asistente de alta
  Entonces el sistema NO permite continuar con el registro
  Y se muestra el mensaje "El número de serie MC-2026-0001 ya existe en el inventario. Verifica el número o busca la unidad existente."
  Y NO se crea ningún registro ni movimiento
  Y el usuario permanece en el paso del número de serie con el campo editable
```

```gherkin
Escenario: Menos de 8 fotos adjuntas
  Dado que el mecánico está en el paso de fotos del asistente
  Y que ha adjuntado solamente 5 fotos
  Cuando intenta avanzar para confirmar el registro
  Entonces el botón "Confirmar registro" permanece deshabilitado
  Y se muestra el contador "5 de 8 fotos"
  Y el contador se actualiza con cada foto agregada hasta habilitar el botón al llegar a 8
```

```gherkin
Escenario: Pérdida de conexión a mitad de la subida
  Dado que el mecánico pulsó "Confirmar registro" con 8 fotos adjuntas
  Y que se han subido 4 de las 8 fotos a Supabase Storage
  Cuando se pierde la conexión a internet
  Entonces el sistema conserva localmente TODOS los datos capturados (número de serie, textos y las 8 fotos)
  Y se muestra el mensaje "Conexión perdida. Tus datos están guardados en el dispositivo." con un botón "Reintentar"
  Y al pulsar "Reintentar" con conexión restablecida solo se suben las 4 fotos pendientes (sin duplicar las ya subidas)
  Y el registro se completa como en el escenario exitoso
```

---

### HU-04 — Modificación de datos de un montacargas

**Como** mecánico o administrador **quiero** editar el diagnóstico y los datos de un montacargas registrado **para** mantener la información actualizada cuando el estado real de la unidad cambia, dejando rastro de quién modificó y cuándo.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: El mecánico actualiza el diagnóstico
  Dado que un mecánico ha iniciado sesión
  Y que existe el montacargas "MC-2026-0001" con la falla mecánica "Fuga en sistema hidráulico"
  Cuando abre la ficha del montacargas, pulsa "Editar"
  Y cambia el campo de fallas mecánicas a "Fuga hidráulica reparada; pendiente cambio de llantas"
  Y pulsa "Guardar cambios"
  Entonces los cambios quedan guardados y visibles de inmediato en la ficha
  Y el campo "actualizado_en" del registro se actualiza con la fecha y hora exactas del cambio
  Y queda registrado el usuario que realizó la modificación
```

```gherkin
Escenario: El administrador edita datos generales
  Dado que un administrador ha iniciado sesión
  Y que existe el montacargas "MC-2026-0001"
  Cuando edita los detalles estéticos y agrega 2 fotos nuevas
  Y pulsa "Guardar cambios"
  Entonces los datos y fotos quedan guardados
  Y el campo "actualizado_en" refleja la fecha y hora de esta modificación
  Y queda registrado el administrador como autor del cambio
```

```gherkin
Escenario: Intento de guardar con número de serie vacío
  Dado que un usuario está editando el montacargas "MC-2026-0001"
  Cuando borra el contenido del campo número de serie
  Y pulsa "Guardar cambios"
  Entonces el sistema NO guarda la modificación
  Y se muestra el mensaje "El número de serie es obligatorio."
  Y el registro original permanece sin cambios (incluido su "actualizado_en")
```

---

### HU-05 — Baja de un montacargas

**Como** administrador **quiero** dar de baja un montacargas del inventario con confirmación previa **para** corregir registros erróneos o retirar unidades, dejando constancia de la baja.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Baja exitosa con confirmación
  Dado que un administrador ha iniciado sesión
  Y que existe el montacargas "MC-2026-0001" en el inventario
  Cuando abre su ficha y pulsa "Dar de baja"
  Entonces se muestra el diálogo de confirmación "¿Seguro que deseas dar de baja el montacargas MC-2026-0001? Esta acción no se puede deshacer."
  Y cuando el administrador pulsa "Confirmar baja"
  Entonces el montacargas deja de aparecer en el inventario activo
  Y el contador de stock se reduce en 1 en tiempo real en todos los dispositivos conectados
  Y se crea un movimiento de tipo "BAJA" con el usuario, la fecha y la hora
```

```gherkin
Escenario: El administrador cancela la confirmación
  Dado que el administrador pulsó "Dar de baja" y ve el diálogo de confirmación
  Cuando pulsa "Cancelar"
  Entonces el diálogo se cierra
  Y el montacargas permanece intacto en el inventario
  Y NO se crea ningún movimiento
```

```gherkin
Escenario: Un mecánico intenta dar de baja
  Dado que un usuario con rol "mecánico" tiene una sesión activa
  Cuando consulta la ficha de un montacargas
  Entonces la opción "Dar de baja" NO es visible
  Y si intenta ejecutar la baja por deep-link o petición directa al backend
  Entonces la operación es rechazada con el mensaje "Solo el administrador puede dar de baja montacargas."
  Y el registro permanece sin cambios
```

---

## ÉPICA C — Stock y movimientos

### HU-06 — Registrar salida (venta)

**Como** mecánico o administrador **quiero** registrar la salida (venta) de un montacargas **para** que el stock se descuente al instante en todos los dispositivos y quede un movimiento inmutable con autor, fecha y hora.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Salida registrada con éxito
  Dado que un mecánico o administrador ha iniciado sesión
  Y que el montacargas "MC-2026-0001" está en el inventario con estado distinto de "Vendido"
  Cuando pulsa "Registrar salida" en la ficha del montacargas
  Y confirma la acción en el diálogo de confirmación
  Entonces el estado del montacargas cambia a "Vendido"
  Y el contador de stock se descuenta en 1 en tiempo real, visible en menos de 5 segundos en todos los dispositivos conectados
  Y se crea un movimiento de tipo "SALIDA" con el usuario, la fecha y la hora exactas
  Y se muestra el mensaje "Salida registrada para MC-2026-0001."
```

```gherkin
Escenario: Intento de dar salida a un montacargas ya vendido
  Dado que el montacargas "MC-2026-0001" ya tiene estado "Vendido"
  Cuando un usuario intenta registrar nuevamente su salida
  Entonces el sistema NO crea un nuevo movimiento ni descuenta stock
  Y se muestra el mensaje "Este montacargas ya fue vendido el [fecha] por [usuario]."
  Y el estado del montacargas permanece "Vendido"
```

```gherkin
Escenario: Los movimientos son inmutables
  Dado que existe un movimiento de tipo "SALIDA" registrado en la bitácora de movimientos
  Cuando cualquier usuario (incluido el administrador) intenta editarlo o eliminarlo
  Entonces la app NO ofrece ninguna opción de edición ni borrado de movimientos
  Y las políticas del backend (RLS de Supabase) rechazan cualquier UPDATE o DELETE sobre la tabla de movimientos
```

---

### HU-07 — Alerta de stock bajo

**Como** administrador **quiero** recibir una alerta automática cuando el stock quede por debajo del umbral configurado **para** reaccionar a tiempo y reponer inventario.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Se genera alerta al quedar por debajo del umbral
  Dado que el umbral de stock mínimo configurado es 3 (valor por defecto)
  Y que el stock actual de montacargas disponibles es 3
  Cuando se registra una salida que deja el stock en 2
  Entonces se genera automáticamente una alerta de stock bajo
  Y la alerta es visible en la app con el texto "Stock bajo: 2 unidades disponibles (umbral: 3)."
  Y el administrador recibe una notificación push en su dispositivo en menos de 1 minuto
```

```gherkin
Escenario: No se generan alertas duplicadas
  Dado que ya existe una alerta de stock bajo NO atendida
  Y que el stock actual es 2 con umbral 3
  Cuando se registra otra salida que deja el stock en 1
  Entonces NO se crea una segunda alerta
  Y la alerta existente se actualiza con el nuevo valor: "Stock bajo: 1 unidad disponible (umbral: 3)."
  Y NO se envía una nueva notificación push duplicada por el mismo episodio de stock bajo
```

---

## ÉPICA D — Búsqueda y consulta

### HU-08 — Buscar por número de serie

**Como** mecánico o administrador **quiero** buscar un montacargas por su número de serie (completo o parcial) **para** consultar su ficha con fotos, diagnóstico e historial en menos de 2 segundos.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Búsqueda exitosa por número de serie completo
  Dado que un usuario autenticado está en la pantalla de búsqueda
  Y que existe el montacargas "MC-2026-0001"
  Cuando escribe "MC-2026-0001" en el campo de búsqueda
  Entonces el resultado se muestra en menos de 2 segundos
  Y el resultado muestra número de serie, foto principal y estado de la unidad
```

```gherkin
Escenario: Búsqueda parcial
  Dado que existen los montacargas "MC-2026-0001", "MC-2026-0015" y "MC-2025-0001"
  Cuando el usuario escribe "0001" en el campo de búsqueda
  Entonces se muestran en menos de 2 segundos TODOS los montacargas cuyo número de serie contiene "0001"
    (en este caso "MC-2026-0001" y "MC-2025-0001")
```

```gherkin
Escenario: Búsqueda sin resultados
  Dado que NO existe ningún montacargas cuyo número de serie contenga "ZZZ-999"
  Cuando el usuario escribe "ZZZ-999" en el campo de búsqueda
  Entonces se muestra en menos de 2 segundos el mensaje "No se encontraron montacargas con «ZZZ-999». Verifica el número de serie."
  Y NO se muestra ninguna lista vacía sin explicación
```

```gherkin
Escenario: Consulta de la ficha completa
  Dado que la búsqueda devolvió el montacargas "MC-2026-0001"
  Cuando el usuario pulsa sobre el resultado
  Entonces se abre la ficha completa de la unidad
  Y la ficha muestra TODAS las fotos adjuntas (mínimo 8)
  Y muestra el diagnóstico completo: fallas mecánicas, detalles estéticos y qué funciona correctamente
  Y muestra el historial de movimientos (entradas, salidas, bajas) con usuario, fecha y hora de cada uno
```

---

## ÉPICA E — Bitácora diaria

### HU-09 — Registrar bitácora diaria de trabajo

**Como** mecánico **quiero** registrar en la bitácora diaria el trabajo que realicé a un montacargas, con al menos una foto **para** dejar evidencia verificable del avance de restauración de cada unidad.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Registro de bitácora exitoso
  Dado que un mecánico ha iniciado sesión
  Y que existe el montacargas "MC-2026-0001"
  Cuando crea una nueva entrada de bitácora
  Y selecciona el montacargas buscándolo por número de serie
  Y escribe la descripción del trabajo realizado (por ejemplo "Cambio de mangueras hidráulicas y purga del sistema")
  Y adjunta como mínimo 1 foto del trabajo
  Y pulsa "Guardar"
  Entonces la entrada queda guardada asociada al montacargas "MC-2026-0001"
  Y la entrada registra automáticamente el autor (mecánico), la fecha y la hora
  Y se muestra el mensaje "Bitácora guardada correctamente."
```

```gherkin
Escenario: Intento de guardar sin foto
  Dado que el mecánico escribió la descripción del trabajo
  Y que NO ha adjuntado ninguna foto
  Cuando intenta guardar la entrada
  Entonces el botón "Guardar" permanece deshabilitado
  Y se muestra el mensaje "Agrega al menos 1 foto del trabajo realizado."
  Y la entrada NO se guarda hasta adjuntar como mínimo 1 foto
```

```gherkin
Escenario: Selección del montacargas por búsqueda parcial
  Dado que el mecánico está creando una entrada de bitácora
  Cuando escribe "0001" en el buscador de montacargas
  Entonces se muestran en menos de 2 segundos las unidades cuyo número de serie contiene "0001"
  Y al pulsar una de ellas queda seleccionada como destino de la entrada de bitácora
```

---

### HU-10 — Consultar y descargar bitácoras en PDF

**Como** administrador **quiero** consultar las bitácoras filtrando por fecha y por mecánico, y descargarlas en PDF **para** auditar el trabajo realizado y compartir reportes con evidencia fotográfica.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Consulta filtrada por fecha y mecánico
  Dado que un administrador ha iniciado sesión
  Y que existen entradas de bitácora de varios mecánicos en distintas fechas
  Cuando selecciona el rango de fechas "01/06/2026 — 07/06/2026" y el mecánico "Juan Pérez"
  Y pulsa "Aplicar filtros"
  Entonces se muestran ÚNICAMENTE las entradas de "Juan Pérez" dentro de ese rango de fechas
  Y cada entrada muestra montacargas, descripción, fotos, fecha, hora y autor
```

```gherkin
Escenario: Descarga de bitácoras en PDF
  Dado que el administrador tiene aplicado un filtro con al menos 1 entrada de bitácora
  Cuando pulsa el botón "Descargar PDF"
  Entonces se genera un archivo PDF con TODAS las entradas filtradas
  Y el PDF incluye, por cada entrada: las fotos, los textos del trabajo realizado, la fecha y hora, y el autor
  Y el PDF queda disponible para guardar o compartir desde el dispositivo
```

```gherkin
Escenario: Filtro sin resultados
  Dado que NO existen entradas de bitácora para el mecánico "Pedro López" en el rango "01/01/2026 — 02/01/2026"
  Cuando el administrador aplica ese filtro
  Entonces se muestra el mensaje "No hay bitácoras para los filtros seleccionados."
  Y el botón "Descargar PDF" permanece deshabilitado
```

---

## ÉPICA F — Reportes

### HU-11 — Dashboard de inventario

**Como** administrador **quiero** ver un dashboard con el valor total del inventario, el conteo por estado y las alertas activas **para** conocer la situación del negocio de un vistazo y en tiempo real.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Visualización del dashboard al entrar
  Dado que un administrador ha iniciado sesión
  Cuando entra a la sección "Reportes"
  Entonces el dashboard se carga con datos actuales en menos de 3 segundos
  Y muestra el valor total del inventario en stock (suma de los valores de las unidades disponibles, en formato moneda)
  Y muestra el conteo de montacargas por estado: "En stock", "En restauración" y "Vendidos"
  Y muestra la lista de alertas activas (por ejemplo, alertas de stock bajo no atendidas)
```

```gherkin
Escenario: Actualización en tiempo real
  Dado que el administrador tiene el dashboard abierto
  Cuando otro usuario registra una salida (venta) desde otro dispositivo
  Entonces el conteo de "Vendidos" se incrementa en 1 y el de "En stock" se reduce en 1
  Y el valor total del inventario se recalcula
  Y los cambios son visibles en el dashboard en menos de 5 segundos SIN necesidad de recargar la pantalla
```

---

### HU-12 — Configurar umbral de stock mínimo

**Como** administrador **quiero** configurar el umbral de stock mínimo **para** ajustar cuándo se disparan las alertas de stock bajo según las necesidades del negocio.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Cambio de umbral exitoso
  Dado que un administrador ha iniciado sesión
  Y que el umbral actual es 3 (valor por defecto)
  Cuando entra a "Configuración", cambia el umbral a 5 y pulsa "Guardar"
  Entonces el nuevo umbral 5 queda guardado
  Y se muestra el mensaje "Umbral de stock mínimo actualizado a 5."
  Y las siguientes alertas de stock bajo se evalúan contra el valor 5
```

```gherkin
Escenario: Valor inválido
  Dado que el administrador está en la pantalla de configuración del umbral
  Cuando introduce un valor que NO es un entero positivo (por ejemplo "0", "-2" o "2.5")
  Y pulsa "Guardar"
  Entonces el sistema NO guarda el cambio
  Y se muestra el mensaje "El umbral debe ser un número entero mayor que 0."
  Y el umbral vigente permanece sin cambios
```

```gherkin
Escenario: Un mecánico no puede configurar el umbral
  Dado que un usuario con rol "mecánico" tiene una sesión activa
  Cuando intenta acceder a la pantalla de configuración (por menú o por deep-link)
  Entonces el acceso es rechazado con el mensaje "No tienes permisos para acceder a esta sección."
  Y el umbral permanece sin cambios
```

---

## ÉPICA G — Experiencia de uso

### HU-13 — Modo oscuro automático

**Como** mecánico o administrador **quiero** que la app adopte automáticamente el modo oscuro del sistema **para** trabajar cómodamente en zonas del almacén con poca luz sin deslumbrarme.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: La app sigue el tema del sistema
  Dado que el sistema operativo del dispositivo está configurado en modo oscuro
  Cuando el usuario abre la app
  Entonces TODAS las pantallas se muestran con el tema oscuro automáticamente, sin configuración manual
  Y el contraste entre texto y fondo cumple como mínimo la relación 4.5:1 (WCAG AA) para que sea legible en zonas de poca luz
```

```gherkin
Escenario: Cambio de tema con la app abierta
  Dado que la app está abierta con el tema claro
  Cuando el usuario cambia el sistema operativo a modo oscuro
  Entonces la app cambia al tema oscuro de inmediato, sin necesidad de cerrarla ni reiniciarla
  Y no se pierde el estado de la pantalla en la que estaba el usuario (formularios, búsquedas en curso)
```

---

### HU-14 — UI apta para guantes

**Como** mecánico que trabaja con guantes **quiero** botones grandes, colores de estado claros y confirmaciones antes de acciones destructivas **para** operar la app sin errores ni toques accidentales.

**Criterios de aceptación (BDD):**

```gherkin
Escenario: Botones principales con área táctil suficiente
  Dado que un usuario está en cualquier pantalla de la app
  Cuando se muestran los botones de las acciones principales (confirmar, guardar, registrar salida, buscar, adjuntar foto)
  Entonces cada botón principal tiene un área táctil de al menos 64 x 64 px
  Y la separación entre botones adyacentes evita toques accidentales con guantes
```

```gherkin
Escenario: Colores de estado inequívocos
  Dado que un usuario consulta la lista o la ficha de montacargas
  Cuando se muestra el estado de restauración de cada unidad
  Entonces las unidades listas se muestran en color VERDE con la etiqueta "Listo"
  Y las unidades pendientes se muestran en color ROJO con la etiqueta "Falta por restaurar"
  Y el estado se distingue también por texto (no solo por color), legible en modo oscuro
```

```gherkin
Escenario: Confirmación antes de acciones destructivas
  Dado que un usuario está a punto de ejecutar una acción destructiva o irreversible
    (dar de baja un montacargas, registrar una salida/venta)
  Cuando pulsa el botón de la acción
  Entonces se muestra SIEMPRE un diálogo de confirmación que describe la acción y la unidad afectada
  Y la acción solo se ejecuta si el usuario pulsa explícitamente el botón de confirmar
  Y un toque accidental fuera del diálogo o en "Cancelar" NO ejecuta la acción
```
