# Modelo de Datos — MontaStock

## 1. Diagrama Entidad-Relación

```mermaid
erDiagram
    perfiles {
        uuid id PK "igual al id de auth.users"
        text nombre
        text rol "admin o mecanico"
        timestamptz creado_en
    }

    montacargas {
        uuid id PK
        text numero_serie UK
        text marca
        text modelo
        text estado "en_stock, en_restauracion o vendido"
        numeric valor
        text fallas_mecanicas
        text detalles_esteticos
        text funciona_correctamente
        uuid creado_por FK
        timestamptz creado_en
        timestamptz actualizado_en
    }

    movimientos {
        uuid id PK
        uuid montacargas_id FK
        text tipo "entrada o salida"
        uuid usuario_id FK
        text notas
        timestamptz creado_en "tabla inmutable"
    }

    bitacora_diaria {
        uuid id PK
        uuid montacargas_id FK
        uuid usuario_id FK
        text descripcion
        timestamptz creado_en
    }

    imagenes {
        uuid id PK
        uuid montacargas_id FK
        uuid bitacora_id FK "opcional"
        text url_storage
        text tipo "estetico, mecanico o trabajo"
        uuid subido_por FK
        timestamptz creado_en
    }

    configuracion {
        int id PK "fila unica con valor 1"
        int umbral_stock_minimo "default 3"
        timestamptz actualizado_en
    }

    alertas {
        uuid id PK
        text tipo "stock_bajo"
        text mensaje
        int stock_actual
        boolean atendida
        timestamptz creado_en
    }

    perfiles ||--o{ montacargas : "creado_por"
    perfiles ||--o{ movimientos : "usuario_id"
    perfiles ||--o{ bitacora_diaria : "usuario_id"
    montacargas ||--o{ movimientos : "registra"
    montacargas ||--o{ imagenes : "tiene"
    montacargas ||--o{ bitacora_diaria : "documenta"
    bitacora_diaria |o--o{ imagenes : "adjunta"
```

> `configuracion` y `alertas` no tienen llaves foráneas: la primera es una fila única de parámetros y la segunda la genera un trigger de base de datos.

## 2. Diccionario de datos

### perfiles

Extiende `auth.users` de Supabase con los datos de negocio del usuario.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, igual a `auth.users.id` | Identificador del usuario; mismo valor que en el sistema de autenticación. |
| nombre | TEXT | NOT NULL | Nombre con el que se muestra al usuario en la app y en los reportes. |
| rol | TEXT | NOT NULL, CHECK en (`admin`, `mecanico`) | Rol que determina qué puede hacer el usuario; lo evalúan las políticas RLS. |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora en que se creó el perfil. |

### montacargas

Cada fila es un montacargas físico del inventario.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, default generado | Identificador interno del montacargas. |
| numero_serie | TEXT | NOT NULL, UNIQUE (con índice) | Número de serie del fabricante; no puede repetirse y es la llave de búsqueda principal. |
| marca | TEXT | NOT NULL | Marca del equipo (Toyota, Yale, Hyster, etc.). |
| modelo | TEXT | NOT NULL | Modelo del equipo. |
| estado | TEXT | NOT NULL, CHECK en (`en_stock`, `en_restauracion`, `vendido`), con índice | Situación actual del equipo; el stock se calcula contando los que están `en_stock`. |
| valor | NUMERIC | NOT NULL, >= 0 | Valor monetario asignado al equipo. |
| fallas_mecanicas | TEXT | opcional | Descripción libre de las fallas mecánicas detectadas al ingresar. |
| detalles_esteticos | TEXT | opcional | Descripción libre de golpes, pintura y demás detalles estéticos. |
| funciona_correctamente | TEXT | opcional | Observación sobre el funcionamiento general del equipo. |
| creado_por | UUID | FK a `perfiles.id`, con índice | Usuario que dio de alta el montacargas. |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora del alta. |
| actualizado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora de la última modificación (mantenida por trigger). |

### movimientos

Historial inmutable de entradas y salidas de inventario.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, default generado | Identificador del movimiento. |
| montacargas_id | UUID | NOT NULL, FK a `montacargas.id`, con índice | Montacargas al que corresponde el movimiento. |
| tipo | TEXT | NOT NULL, CHECK en (`entrada`, `salida`) | `entrada` cuando el equipo ingresa al inventario, `salida` cuando se vende. |
| usuario_id | UUID | NOT NULL, FK a `perfiles.id`, con índice | Usuario que registró el movimiento. |
| notas | TEXT | opcional | Comentarios libres (comprador, condiciones, etc.). |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora del movimiento. Sin políticas de UPDATE/DELETE: una vez insertado, nadie lo modifica. |

### bitacora_diaria

Registro del trabajo de restauración realizado cada día sobre un equipo.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, default generado | Identificador de la entrada de bitácora. |
| montacargas_id | UUID | NOT NULL, FK a `montacargas.id`, con índice | Montacargas sobre el que se trabajó. |
| usuario_id | UUID | NOT NULL, FK a `perfiles.id` | Mecánico que registró el trabajo. |
| descripcion | TEXT | NOT NULL | Qué se hizo ese día (reparaciones, piezas cambiadas, avances). |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora del registro. |

### imagenes

Metadatos de las fotos almacenadas en Supabase Storage.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, default generado | Identificador de la imagen. |
| montacargas_id | UUID | NOT NULL, FK a `montacargas.id`, con índice | Montacargas que aparece en la foto. |
| bitacora_id | UUID | FK opcional a `bitacora_diaria.id` | Si la foto documenta un trabajo de bitácora, apunta a esa entrada; si es del alta, queda en NULL. |
| url_storage | TEXT | NOT NULL | Ruta del archivo dentro del bucket de Supabase Storage. |
| tipo | TEXT | NOT NULL, CHECK en (`estetico`, `mecanico`, `trabajo`) | Qué documenta la foto: estado estético, estado mecánico o trabajo de restauración. |
| subido_por | UUID | NOT NULL, FK a `perfiles.id` | Usuario que subió la foto. |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora de la subida. |

### configuracion

Parámetros globales de la aplicación; contiene exactamente una fila.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | INT | PK, CHECK `id = 1` | Garantiza que solo exista una fila de configuración. |
| umbral_stock_minimo | INT | NOT NULL, default 3, > 0 | Cantidad mínima de montacargas `en_stock` antes de generar una alerta. |
| actualizado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Última vez que el administrador cambió la configuración. |

### alertas

Avisos generados automáticamente por la base de datos cuando el stock cae bajo el umbral.

| Columna | Tipo | Restricciones | Descripción |
| --- | --- | --- | --- |
| id | UUID | PK, default generado | Identificador de la alerta. |
| tipo | TEXT | NOT NULL, CHECK en (`stock_bajo`) | Tipo de alerta; hoy solo existe `stock_bajo`. |
| mensaje | TEXT | NOT NULL | Texto legible que se muestra y se envía por notificación push. |
| stock_actual | INT | NOT NULL | Cuántos equipos quedaban `en_stock` al momento de generarse la alerta. |
| atendida | BOOLEAN | NOT NULL, default `false` | `true` cuando el administrador marca la alerta como revisada. |
| creado_en | TIMESTAMPTZ | NOT NULL, default `now()` | Fecha y hora en que se generó la alerta. |

## 3. Reglas de negocio en la base de datos

El SQL concreto de estas reglas vive en `supabase/schema.sql`; aquí se explica el porqué de cada una.

**a) El stock no se guarda como número.** No existe ninguna columna ni tabla con "cantidad en stock". El stock se calcula siempre como el `COUNT` de filas de `montacargas` con `estado = 'en_stock'`. Al haber una única fuente de verdad (el estado de cada equipo), es imposible que un contador se desincronice del inventario real, que es el error clásico de los sistemas que duplican esa información.

**b) Trigger sobre los movimientos.** Al insertar una fila en `movimientos`, un trigger de PostgreSQL hace todo el trabajo de forma atómica: si el `tipo` es `salida`, cambia el `estado` del montacargas a `vendido`; si es `entrada`, lo pone `en_stock`. Acto seguido recalcula el stock y, si quedó por debajo del `umbral_stock_minimo` de `configuracion`, inserta una fila en `alertas` — pero solo si no existe ya una alerta de stock bajo sin atender, para no llenar la pantalla de avisos duplicados. La app nunca actualiza el estado a mano: registrar el movimiento es suficiente.

**c) Movimientos inmutables.** La tabla `movimientos` no tiene políticas RLS de `UPDATE` ni `DELETE` para ningún rol: solo se puede insertar y leer. Esto convierte el historial en una pista de auditoría confiable — nadie, ni siquiera el administrador, puede reescribir lo que pasó. Si un movimiento se registró por error, se corrige registrando el movimiento contrario, igual que en un libro contable.

**d) Mínimo de 8 imágenes por alta — validado en la app.** La regla de negocio exige al menos 8 fotos al dar de alta un montacargas. Esta validación vive en la capa de aplicación (el wizard de entrada no permite finalizar sin las 8 fotos) porque SQL no puede validar de forma práctica "mínimo N filas hijas": las imágenes se insertan una por una y un `CHECK` o trigger fallaría en las inserciones intermedias, antes de llegar a la octava. La base de datos garantiza la integridad referencial de cada imagen; la app garantiza la cantidad mínima.

## 4. Glosario de términos del dominio

| Término | Significado |
| --- | --- |
| **Montacargas** | Vehículo industrial de carga (forklift) que la empresa compra, restaura y vende; la unidad básica del inventario. |
| **Alta (entrada)** | Registro de un montacargas que ingresa al inventario, con sus datos, valor y evidencia fotográfica; genera un movimiento de tipo `entrada`. |
| **Baja (salida)** | Registro de la venta de un montacargas; genera un movimiento de tipo `salida` y el equipo pasa a estado `vendido`. |
| **Bitácora** | Registro diario del trabajo de restauración realizado sobre un equipo, con descripción y fotos opcionales. |
| **Stock** | Cantidad de montacargas disponibles, calculada como el conteo de equipos en estado `en_stock`; nunca se almacena como número. |
| **En restauración** | Estado de un equipo que está en el taller siendo reparado o acondicionado antes de quedar disponible. |
| **Umbral** | Valor mínimo de stock (`umbral_stock_minimo`, por defecto 3) configurado por el administrador; al caer por debajo se genera una alerta. |
| **Alerta** | Aviso automático de stock bajo generado por un trigger de la base de datos y notificado vía push. |
| **Movimiento** | Evento inmutable de entrada o salida de un montacargas; en conjunto forman la auditoría del inventario. |
| **RLS (Row Level Security)** | Mecanismo de PostgreSQL que filtra fila por fila qué puede leer o escribir cada usuario según su rol; es la base del control de acceso de MontaStock. |
| **JWT** | Token firmado que emite Supabase Auth al iniciar sesión y que identifica al usuario en cada petición. |
| **BaaS** | Backend as a Service; en este proyecto, Supabase: base de datos, autenticación, almacenamiento y tiempo real sin servidores propios. |
| **Anon key** | Clave pública de Supabase que usa la app móvil; por sí sola no da acceso a nada que las políticas RLS no permitan. |
