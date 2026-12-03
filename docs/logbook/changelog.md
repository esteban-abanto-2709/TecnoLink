# Changelog

Registro permanente de todo el trabajo terminado. Indexado por código de tarea
(`TD-`, `RM-`, `WL-`). Orden inverso: lo más nuevo arriba.

**Formato de cada entrada:**

```
## [CÓDIGO] Título (YYYY-MM-DD HH:MM)
Resumen en ≤2 líneas de lo que se hizo.
```


---

## [TD-004] El informe dice que los puntos salen solo de las compras (2026-12-03 11:40)
El Word y su markdown dicen que los puntos salen de compras y reseñas, y listan las herramientas reales de la aplicación.

## [TD-021] El login falla si el navegador tiene cookies grandes de otros proyectos en localhost (2026-12-03 09:54)
Las llamadas a la API van con `credentials: "omit"`, porque la sesión vive en `localStorage`. Un e2e entra con más de 8 KB de cookies.

## [TD-022] Los campos de contraseña permiten ver lo que se escribe (2026-11-28 15:02)
Nuevo `PasswordInput` con botón de ojo (lucide, `aria-label` y `aria-pressed`) en el login y en los dos campos del
registro. El test de login busca la contraseña con `exact: true` para no chocar con el botón.

## [TD-013] El handler global convierte cualquier excepción genérica de Java en respuesta de negocio (2026-11-28 12:41)
Las reglas de negocio usan `BusinessRuleException` (400) y `ConflictException` (409); las excepciones genéricas de
Java o Spring ya no se exponen y responden `500 {"error": "Unexpected error"}`.

## [TD-017] Comprar no descuenta el stock (2026-11-28 12:25)
El proveedor carga el stock al publicar y editar, la ficha muestra las unidades o "Agotado", y la compra descuenta
el stock y responde 409 si no alcanza.

## [TD-001] El buscador del header no conserva el término (2026-11-28 12:16)
El buscador del header es un componente cliente que lee `q` en `/search`, dentro de un `Suspense`, así que la caja
muestra el término actual y se puede refinar la búsqueda.

## [TD-019] La validación del navegador tapa los mensajes propios de algunos formularios (2026-11-28 12:13)
El diálogo de respuesta ya no tiene `min` en subtotal y vigencia, así que muestra sus mensajes propios en español.
Los `required` nativos de los formularios se mantienen para los campos vacíos.

## [TD-018] Las cotizaciones respondidas del seed ya vencieron (2026-11-28 12:08)
Las fechas de cotizaciones del seed son relativas a `CURDATE()`: una respuesta queda vigente y otra vencida, y los
conteos de los specs del proveedor se ajustaron.

## [RM-029] Persistencia en MySQL (APF3) (2026-11-28 12:30)
Todos los módulos persisten con Spring Data JPA en MySQL. El esquema sale de `scripts/schema.sql`, que MySQL carga al
crear el volumen junto con `seed.sql`, y la API lo valida con `ddl-auto=validate`.

## [RM-056] Tests e2e en móvil y sin conexión (2026-11-28 11:40)
Proyecto `mobile` (Pixel 7) que revisa que las pantallas de cada rol no desborden y que el header se use con taps, y los mensajes propios de cada página cuando la API no responde.

## [RM-055] Tests e2e del administrador (2026-11-28 11:19)
Panel con los totales del seed, crear, renombrar, desactivar y reactivar categorías con su efecto en el catálogo, y verificar o suspender proveedores con lo que ve el suspendido.

## [RM-054] Tests e2e del proveedor (2026-11-28 10:51)
Panel con los totales del seed, publicar un equipo con especificaciones y un servicio por hora, editar un precio, y responder una cotización que luego ve el cliente.

## [RM-053] Tests e2e del cliente (2026-11-28 10:12)
Compra con sus puntos, mis compras, reseña con bono, cotizaciones del seed y una nueva, y puntos con canje.

## [RM-052] Tests e2e de cuenta y guardas de rol (2026-11-28 10:04)
Registro de cliente y proveedor con sus validaciones, inicio de sesión, menú con cambio de rol y cierre de sesión, y el aviso de sesión de cada ruta privada.

## [RM-051] Tests e2e del área pública (2026-11-28 09:57)
Búsqueda y filtros, fichas de equipo y servicio, perfil del proveedor, comparador, carrito y links del pie de página.

## [RM-050] Base de los tests e2e con Playwright (2026-11-28 09:43)
`apps/e2e` con Playwright en el contenedor `e2e` (perfil `e2e`), helpers para vaciar la base y cargar el seed y para entrar con cada rol demo, y un test de humo.

## [WL-002] Link público con Cloudflare Tunnel (2026-11-28 09:32)
Perfil `tunnel` en `apps/docker` que publica el front en un link de `trycloudflare.com`; en Docker el navegador
llama a la API por el mismo origen (rewrite de Next) y la API acepta `*.trycloudflare.com` por CORS.

## [RM-049] Limpieza del mock (2026-11-28 01:32)
Se borró `src/data/catalog.ts`: el front lee todo de la API y `pnpm check` ahora verifica formatos y el mapa de rutas.
Con esto cierra el plan 11.

## [RM-048] Panel del administrador (2026-11-28 01:23)
Categorías y proveedores se gestionan en la API desde `/admin`.
Se borraron los stores locales de administración y de proveedores.

## [RM-047] Panel del proveedor (2026-11-28 01:17)
Publicaciones, panel y bandeja del proveedor usan la API. La respuesta va con subtotal sin IGV y vigencia en días,
y el panel avisa si la cuenta está suspendida.

## [TD-002] Lo que publica el proveedor no llega al catálogo público (2026-11-28 01:12)
Las publicaciones del proveedor se crean y editan en la API, así que aparecen en la búsqueda y tienen ficha.
Los equipos llevan especificaciones.

## [RM-046] Puntos y beneficios (2026-11-28 01:03)
`/points` lee saldo, movimientos y beneficios de la API y canjea ahí.
Se borró el store local de canjes.

## [RM-045] Pedidos (2026-11-28 00:59)
El checkout crea el pedido en la API con la forma de pago elegida y `/orders` lo lee de ahí; se borró el store local.
Sin sesión de cliente se pide iniciar sesión.

## [RM-044] Cotizaciones y comparador del cliente (2026-11-28 00:51)
Las cotizaciones del cliente y el comparador usan la API (`/quote-requests`, `/comparisons`); el navegador guarda solo
el id de la comparación y sin sesión de cliente se pide iniciar sesión.

## [RM-043] Reseñas (2026-11-28 00:44)
Las estrellas y las reseñas salen de la API desde el servidor y publicar usa `POST /reviews` con el cliente de la
sesión; se borró el store local de reseñas.

## [RM-042] Catálogo público (2026-11-28 00:27)
La portada, la búsqueda, las fichas y el perfil del proveedor leen de la API desde el servidor con
`src/lib/catalog.ts`; si la API no responde se ve una página de error.

## [RM-041] Sesión contra `iam` (2026-11-28 00:13)
Login, botones de cuenta demo, cambio de rol y registro de cliente y proveedor van contra `iam`; la sesión
guarda el `userId` real.

## [RM-040] Base para conectar el front (2026-11-27 19:47)
CORS en la API para `localhost:3000` y Vercel, cliente `src/lib/api.ts` en el front y el servicio `web` en
`apps/docker`: `docker compose up` levanta front, API y MySQL.

## [TD-016] El seed no sigue el catálogo del mock del front (2026-11-27 16:59)
`seed.sql` carga todo `catalog.ts` con sus ids: categorías, proveedores con su usuario, productos con
especificaciones, servicios, reseñas, cotizaciones, pedidos, beneficios y puntos de `demo-client`.

## [TD-008] Catálogo con rutas y especificaciones duplicadas (2026-11-27 16:54)
Las especificaciones viven solo en el producto del catálogo (las carga el proveedor y las lee el comparador). Se
borraron el alta directa, `/tech-services`, `/products/search|filter|compare` y la tabla `specifications`.

## [RM-024] Pedidos: compra simulada (2026-11-27 16:36)
`POST` y `GET /api/v1/users/{userId}/orders`: el servidor pone nombre y precio del catálogo, el pedido suma
`floor(total / 10)` puntos y su código es `TL-AAAA-####`. Sin carrito ni estado en la API; seed con 2 pedidos.

## [RM-039] Calidad de `suppliers` y `loyalty` (2026-11-27 16:19)
Swagger en todos sus endpoints, tests de dominio y servicio, `loyalty` solo atiende a clientes (`404` si no) y sin
código muerto. Tablas de clases de `suppliers`, `reviews` y `loyalty` en `responsabilidades.md` para la exposición.

## [TD-009] Repositorios en memoria sin uso en `loyalty` (2026-11-27 16:19)
Se borraron `InMemoryBenefitRepository` e `InMemoryPointsMovementRepository`, junto con `LoyaltyAccount` y
`LoyaltyLevel`, que tampoco usaba nadie: el saldo se calcula de los movimientos.

## [RM-038] Reputación del proveedor calculada de sus reseñas (2026-11-27 15:56)
Se borra `reputation` del proveedor (dominio, tabla y seed): su valoración es el promedio de
`GET /reviews?targetId={supplierId}`, la misma fuente que usa el front. Calcularla en `SupplierService` era circular.

## [RM-022] Reseñas y valoraciones (2026-11-27 15:48)
Módulo `reviews` con `ReviewService`: `GET /reviews?targetId=` con promedio a 1 decimal y `POST /reviews`, que valida
autor cliente y destino, rechaza repetidas con `409` y suma 50 puntos. Seed con 5 reseñas del mock.

## [TD-015] Consultar puntos da 500 para cualquier usuario (2026-11-27 15:33)
`LoyaltyService.getSummary` copia la lista del repositorio antes de ordenarla; `GET /users/{userId}/points` vuelve a
responder, con un test que usa una lista inmutable.

## [TD-014] `quotes` valida al cliente con el puerto de repositorio de `iam` (2026-11-27 15:31)
`QuoteReferencesAdapter` le pregunta a `AuthService.isClient` en vez de usar `ClientRepository`; `iam` ya no tiene excepciones a la regla de servicios entre módulos.

## [RM-028] Registro e inicio de sesión (2026-11-27 15:27)
Módulo `iam` con un solo `AuthService`: registro de cliente y proveedor (vía `SupplierService`), login con `401` y
`GET /users/{userId}`. Contraseñas con BCrypt; seed con cliente, proveedor y administrador.

## [TD-007] Contraseñas en texto plano en el dominio de usuarios (2026-11-27 15:27)
Las contraseñas se guardan con BCrypt (`spring-security-crypto`) desde el registro, y el seed usa el hash de `demo1234`.

## [RM-037] Calidad técnica del módulo `quotes` (2026-11-09 00:46)
Errores consistentes, reglas entre módulos en el puerto `QuoteReferences`, consultas por agregado y dominio completo:
`QuoteAmounts`, vencimiento por fecha, `notes` (HU-09), hora de Lima, eventos con id y 25 tests que corren sin MySQL.

## [TD-011] Un id no numérico en `quotes` expone un mensaje interno (2026-11-08 23:00)
`RestExceptionHandler` responde `400 {"error": "Invalid value for parameter id"}` cuando un parámetro no se puede
convertir, en lugar del mensaje interno de Java.

## [RM-036] API en Docker y verificación de endpoints (2026-11-08 11:39)
API y MySQL en Docker Compose (`apps/docker`, `apps/api/Dockerfile`), con Actuator para el healthcheck, datos de prueba
en `scripts/seed.sql` y verificación con `curl` sin Java local ni IntelliJ.

## [RM-023] Cotizaciones y comparador (2026-11-02 13:00)
Módulo `quotes/` al estilo del profesor (DDD + CQRS + JPA + Swagger): solicitudes con cotización (IGV 18 %, vencimiento),
especificaciones de producto y comparador de 2 a 4 productos con cuadro comparativo. Rutas en `docs/integracion-frontend.md`.

## [RM-035] Usuarios según el diagrama de clases (2026-10-05 16:15)
Módulo `usuarios/`: `Usuario` abstracta con `Cliente` y `Administrador` (registro, inicio y cierre de sesión, perfil),
y `Proveedor` pasa a heredar de `Usuario`. Datos de prueba en memoria y modelo de datos en `docs/modelo-datos.md`.

## [RM-034] Proveedor, reseñas y fidelización según el diagrama de clases (2026-10-05 16:13)
Módulos `proveedores/` (`Proveedor` con reputación calculada, `Resena`) y `fidelizacion/` (`CuentaFidelizacion` con
`MovimientoPuntos` y nivel), con datos de prueba en memoria. Modelo de datos agregado en `docs/modelo-datos.md`.

## [RM-033] Compra simulada según el diagrama de clases (2026-10-05 16:11)
Módulo `compras/`: `Carrito` con `ItemCarrito` y `Pedido` con `DetallePedido` (pago simulado, 1 punto por cada S/ 10),
con carrito y pedidos de prueba de `demo-client`. Modelo de datos agregado en `docs/modelo-datos.md`.

## [RM-032] Catálogo según el diagrama de clases (2026-10-05 16:09)
Módulo `catalogo/`: `Publicacion` abstracta con `Producto` y `Servicio`, y `Categoria`, con los 20 ítems y 9 categorías
del catálogo en memoria. Modelo de datos agregado en `docs/modelo-datos.md`.

## [RM-031] Cotizaciones y comparador: dominio y datos de prueba (2026-10-05 16:01)
Módulo `cotizaciones/` con el modelo del profesor: `SolicitudCotizacion` y `Comparacion` (aggregates), `Cotizacion` y
`Especificacion` (entities), repositorios en memoria con datos de prueba y el modelo de datos en `docs/modelo-datos.md`.

## [RM-025] Fidelización: puntos y canje de beneficios (2026-10-03 19:07)
Módulo `loyalty`: `GET /benefits`, `GET /users/{userId}/points` (saldo calculado de los movimientos) y canje
`POST /users/{userId}/points/redemptions` (saldo suficiente, una vez por beneficio). `awardPoints` para reseñas y compras.

## [RM-027] Administración: categorías y verificación de proveedores (2026-10-03 18:00)
Admin de categorías (crear, renombrar, activar/desactivar) en `catalog` y revisión de proveedores en `suppliers`
(`VERIFIED`, `PENDING`, `SUSPENDED` con nota y fecha). `verified` se calcula del estado; un suspendido no publica.

## [RM-026] Publicaciones del proveedor (2026-10-03 17:57)
`POST /suppliers/{id}/products|services` y `PUT /suppliers/{id}/products|services/{itemId}`, con DTOs validados.
El proveedor solo edita lo suyo (404 si no); las reglas de categoría las aplica `CatalogService`.

## [RM-021] Proveedores: perfil público y su oferta (2026-10-03 17:53)
Módulo `suppliers` con los 5 proveedores del mock: `GET /suppliers`, `/suppliers/{id}`, `/suppliers/{id}/products` y `/services`.
La búsqueda `GET /catalog` también encuentra por nombre del proveedor (el controller le pasa los nombres al servicio).

## [RM-020] Catálogo: categorías, productos, servicios y búsqueda (2026-10-02 18:30)
Módulo `catalog` con datos en memoria iguales al mock del front: `GET /categories`, `/products/{id}`, `/services/{id}`,
búsqueda `GET /catalog` (sin tildes, por prefijo, con filtros) y lote para el comparador `GET /products?ids=` (máx. 4).

## [RM-019] Esqueleto hexagonal y piezas transversales (2026-10-02 17:59)
Módulo `shared` con el manejo de errores del lab de la semana 6: `NotFoundException` → 404 y `RestExceptionHandler`
(404, 400 de validación con `spring-boot-starter-validation`, 400 por `IllegalArgumentException`).

## [TD-005] La app no arranca: JPA y MySQL sin datasource (2026-10-02 08:13)
Se quitaron `spring-boot-starter-data-jpa`, `mysql-connector-j` y `spring-boot-starter-data-jpa-test` del `pom.xml`:
el APF2 trabaja con datos en memoria. Vuelven en RM-029, junto con el adaptador JPA.

> Las entradas de arriba vienen del repo `TecnoLink-backend` del grupo, importado en `apps/api` el 2026-11-07. Se renumeraron a continuación de las del front: `RM-n` pasó a `RM-(n+18)` y `TD-n` a `TD-(n+4)`.

## [RM-018] Registro diferenciado para proveedores (2026-09-04 12:31)
El registro cambia de campos según el tipo de cuenta: el proveedor carga razón social,
RUC, distrito, teléfono y descripción, y esa cuenta pasa a ser el proveedor activo de
todas las pantallas de `/supplier`, que antes apuntaban a uno fijo.

## [RM-017] Puntos por publicar una reseña (2026-09-04 11:46)
Publicar una reseña suma 50 puntos, derivados del store de reseñas en vez de guardarse
como movimiento aparte. La regla se anuncia antes de escribir y se confirma después.

## [RM-016] Pasada responsive (2026-08-31 14:56)
Barrido de las 23 pantallas entre 320 y 1280 px: sin desbordes horizontales. Se corrigió
el header en pantallas chicas y se rehizo la fila del carrito, y los controles de cantidad
pasaron a 36 px en móvil.

## [RM-015] Administración (2026-08-31 14:38)
Panel de administración con gestión de categorías —alta, edición, desactivación y control
de duplicados— y revisión de proveedores con tres estados y observación registrada.

## [RM-014] Fidelización (2026-08-31 14:35)
Pantalla de puntos con saldo, movimientos y catálogo de beneficios separando disponibles
de usados, con canje real. Los movimientos de compra se derivan de los pedidos, así que
no hay una segunda fuente de verdad para los puntos.

## [RM-013] Publicaciones del proveedor (2026-08-31 14:32)
Alta y edición de equipos y servicios con un solo formulario que cambia de campos según
el tipo, y lista de publicaciones que refleja los cambios. Las ediciones sobre datos de
ejemplo se guardan como superposición.

## [RM-012] Bandeja y respuesta de cotizaciones (2026-08-31 14:28)
Panel del proveedor con sus métricas y bandeja que lista las solicitudes recibidas y
permite responderlas con precio, vigencia, condiciones y observaciones. La respuesta se
guarda como superposición, así que también alcanza a las cotizaciones de ejemplo.

## [RM-011] Solicitud de cotización (2026-08-31 13:49)
Formulario de solicitud con cantidad y requerimiento desde la ficha de cualquier equipo o
servicio, y pantalla de cotizaciones con el estado de cada una y la respuesta del
proveedor en formato estándar.

## [RM-010] Perfil de proveedor y reseñas (2026-08-31 13:46)
Perfil público del proveedor con su oferta y valoración, historial de compras, y reseñas
propias que se suman al promedio en todas las pantallas. El checkout ahora guarda el
pedido, así que lo comprado aparece en "Mis compras" y habilita reseñarlo.

## [RM-009] Comparador de equipos (2026-08-31 13:20)
Selección de hasta 4 equipos desde tarjetas y fichas, con contador en el header, y tabla
que enfrenta precio, marca, proveedor, calificación y especificaciones resaltando las
filas que difieren.

## [RM-008] Acceso simulado (2026-08-31 13:12)
Registro e inicio de sesión con validación nativa, y sesión en un store igual al del
carrito. El menú del header muestra los accesos del rol activo y permite cambiarlo.

## [RM-007] Compra simulada (2026-08-31 13:04)
Carrito, checkout y confirmación con código de pedido y puntos ganados. El carrito es un
store con `useSyncExternalStore` respaldado en `localStorage`, sin provider ni contexto.

## [RM-006] Detalle de producto y de servicio (2026-08-31 12:57)
Fichas de producto (especificaciones) y de servicio (modalidad de cobro y cobertura), con
proveedor, reseñas y acciones de comprar, cotizar y comparar. Un id inexistente da 404.

## [RM-005] Resultados y filtros (2026-08-31 12:54)
Filtros de tipo, categoría y rango de precio en `/search`, resueltos con enlaces: cada
opción es una URL compartible y el servidor filtra. Se combinan entre sí y con el término.

## [RM-004] Inicio y búsqueda (2026-08-31 12:48)
Portada con buscador, las 9 categorías y destacados, y `/search` mostrando resultados
reales. La búsqueda ignora tildes y mayúsculas, exige todos los términos y hace prefijo
por palabra; el filtro por categoría entró junto con ella.

## [RM-003] Datos mock del catálogo (2026-08-31 12:41)
Fuente única en `src/data/`: 9 categorías, 5 proveedores, 14 productos con especificaciones
comparables, 6 servicios, reseñas, cotizaciones, compras y puntos. `pnpm check` valida
referencias y totales; precios y fechas se formatean en `src/lib/format.ts`.

## [RM-002] Shell de navegación y mapa de rutas (2026-08-31 12:35)
Header con buscador y accesos, y footer que hace de mapa a las 21 rutas del prototipo.
Cada pantalla pendiente existe con un estado vacío que dice qué RM la construye.

## [RM-001] Instalar shadcn/ui y fijar el sistema visual base (2026-08-31 12:29)
shadcn/ui con preset `base-nova` (primitivos Base UI, íconos lucide) sobre Tailwind v4,
y paleta propia en oklch —azul de marca, ámbar de acento— con tipografías Plus Jakarta
Sans para títulos e Inter para cuerpo. La portada quedó como página de muestra del tema.
