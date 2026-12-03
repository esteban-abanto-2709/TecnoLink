# API REST

El front (`apps/web`) se diseñó pensando en una API hecha con NestJS. Este archivo
anota **todo lo que la API de Spring Boot hace distinto** y lo que hay que cambiar en el front para que
calce. Se aplica en el plan 11 del macro plan de [`logbook/roadmap.md`](logbook/roadmap.md). Cada módulo
nuevo agrega sus diferencias aquí. Al final están los contratos entre módulos de la API.

**Plan 11 terminado (RM-049):** el front ya no tiene datos mock; todo sale de la API por `src/lib/*.ts`. Las columnas "Front hoy" y "Reemplaza en el front" quedan como registro de lo que se reemplazó.

## Generales

| Tema | API | Front hoy | Cambio en el front |
|---|---|---|---|
| Origen de los datos | Endpoints REST en `/api/v1` | Funciones síncronas de `src/data/catalog.ts` (`getProduct(id)` devuelve el objeto directo) | Reemplazar la capa `src/data` por funciones `async` con `fetch`. Las pantallas servidor pasan a `await`. Es el cambio más grande: hoy las páginas llaman a esas funciones sin esperar |
| URL base | `http://localhost:8080` en local | — | Usar `src/lib/api.ts`, con `NEXT_PUBLIC_API_URL` (navegador, se fija en `next build`) y `API_URL` (servidor, en tiempo de ejecución; en Docker `http://api:8080`), ambas con `http://localhost:8080` por defecto. En Docker `NEXT_PUBLIC_API_URL` va vacía: el navegador llama a `/api/v1` en el mismo origen y Next lo reenvía a `API_PROXY_URL` (rewrite de `next.config.ts`) |
| Enums | En mayúsculas: `PRODUCT`, `SERVICE`, `FIXED`, `FROM`, `HOURLY` | En minúsculas: `"product"`, `"fixed"`... | Pasar a minúsculas al leer y a mayúsculas al enviar, en la capa `src/data` con `fromApiEnum` / `toApiEnum` (`src/lib/api.ts`). Los tipos de `types.ts` no cambian |
| Errores | `404 {"error": "..."}` · regla de negocio (`BusinessRuleException`) `400 {"error": "..."}` · validación `400 {"errors": ["campo: mensaje"]}` · conflicto de estado (`ConflictException`) `409 {"error": "..."}` · `401 {"error": "..."}` (credenciales incorrectas en login) · error no previsto `500 {"error": "Unexpected error"}` (el detalle queda en el log, no en la respuesta) | No maneja errores: los mocks no fallan | Capturar `ApiError` (`src/lib/api.ts`: `status`, 0 si la API no responde, y `messages` con `error` / `errors`). Cada formulario muestra su propio mensaje en español según `status`, nunca el texto de la API |
| Precios | `double`: `1899.0` | `number` | Ninguno |
| Ids | Los mismos slugs del mock | Igual | Ninguno |
| CORS | Acepta peticiones del navegador solo desde `tecnolink.cors.allowed-origins`, una lista separada por comas. Por defecto: `http://localhost:3000` (Docker local) y `https://tecno-link.vercel.app` (front desplegado) | — | Si el front corre en otro origen, agregarlo a esa propiedad |

## Catálogo (RM-020)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/categories` | `categories`, `getCategory(id)` | Solo las activas. No hay endpoint por id: el front busca en la lista. Cada categoría trae además `active`. Ojo: los productos de una categoría desactivada siguen existiendo, así que en su detalle `getCategory` no la encuentra; el front debe tolerarlo (por ejemplo, no mostrar la categoría) |
| `GET /api/v1/products/{id}` | `getProduct(id)` | Ahora lo atiende `ProductController` (Carlos) y devuelve `ProductDto`. Un id inexistente da 404. En el front, ese 404 da su página 404, y una publicación que no está `ACTIVE` también |
| `GET /api/v1/services/{id}` | `getService(id)` | Lo atiende `TechServiceController` (Carlos) y devuelve `TechServiceDto`. Un id inexistente da 404. En el front, ese 404 da su página 404, y una publicación que no está `ACTIVE` también |
| `GET /api/v1/products` · `GET /api/v1/services` | — | De `ProductController` y `TechServiceController` (Carlos): listan todo |
| ~~`GET /api/v1/products?ids=a,b`~~ | `getProduct` en bucle dentro de `/compare` | **Eliminado**: chocaba con `GET /api/v1/products` de `ProductController`, que devuelve todos los productos. El comparador pasa al módulo `quotes` (RM-023) |
| `GET /api/v1/catalog?query=&categoryId=&kind=&minPrice=&maxPrice=` | `searchCatalog(...)`, `catalogItems()` | Mismos nombres de parámetros. `kind` va en mayúsculas. En productos, `pricing` llega como `null` (no `undefined`): el front lo convierte a `undefined` y pasa `kind` y `pricing` a minúsculas. Solo devuelve ítems de categorías activas: desactivar una categoría saca sus productos y servicios de la búsqueda |
| `GET /api/v1/admin/categories` | `useAdminCategories()` | Devuelve todas, con `active`. El front hoy fusiona el mock con su store local (`names`, `disabled`); con la API eso desaparece |
| `POST /api/v1/admin/categories` | `createCategory(name, kind)` | Body `{ name, kind }` con `kind` en mayúsculas. Duplicado da `400 {"error": "Category X already exists"}`. El front puede dejar de validar con `isDuplicateCategory` o mantenerlo como aviso previo |
| `PATCH /api/v1/admin/categories/{id}` | `renameCategory(id, name)` | Body `{ name }`. Misma regla de duplicado |
| `PATCH /api/v1/admin/categories/{id}/status` | `toggleCategory(id)` | El front alterna; la API recibe el estado final `{ "active": true\|false }` |
| — | `ratingFor`, `reviewsFor` | Salen de `GET /api/v1/reviews` (ver "Reseñas (RM-022)") |

Las tarjetas del catálogo muestran la categoría en la miniatura porque `/catalog` no trae la marca.

## Proveedores (RM-021)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/suppliers` | `suppliers`, `useAllSuppliers()` | Devuelve los del mock y, desde el plan 10, los registrados. Ya no hace falta fusionar con `lib/suppliers.ts` |
| `GET /api/v1/suppliers/{id}` | `getSupplier(id)`, `useSupplierById(id)` | Un id inexistente da 404 (el front hoy recibe `undefined`). Se usa en tarjetas, detalle, comparador y cotizaciones: conviene pedir la lista una vez y buscar en ella, en vez de un request por tarjeta |
| `GET /api/v1/suppliers/{id}/products` | `productsBySupplier(id)` | Proveedor inexistente da 404, no lista vacía |
| `GET /api/v1/suppliers/{id}/services` | `servicesBySupplier(id)` | Igual que el anterior |
| — | `isMockSupplier(id)` | Deja de tener sentido: con la API todos los proveedores tienen perfil público, también los registrados |

El proveedor no trae `reputation`: su valoración es el `average` de `GET /api/v1/reviews?targetId={supplierId}`, igual que `ratingFor(supplierId)` en el front.

`SupplierDto` = `{ id, name, ruc, phone, district, description, since, verified, status, reviewNote, reviewedOn }`. No salen la contraseña, el correo, el nombre del contacto, la región, la fecha de registro ni el estado de la cuenta.

## Publicaciones del proveedor (RM-026)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `POST /api/v1/suppliers/{id}/products` | `createProduct(...)` | Body `{ name, brand, categoryId, price, description }`. Responde `201` con el producto y su `id` generado. Acepta `specs: [{ name, value, unit }]`, opcional (máx. 30; un nombre repetido da `400`). En el mock `specs` es `Record<string, string>`: se manda como `{ name, value, unit: null }`. Acepta `stock` opcional (entero 0–9999): sin `stock` queda 0 |
| `POST /api/v1/suppliers/{id}/services` | `createService(...)` | Body `{ name, categoryId, price, pricing, description, coverage }`, con `pricing` en mayúsculas |
| `PUT /api/v1/suppliers/{id}/products/{productId}` | `editListing(id, edit)` para productos | **Ruta distinta al roadmap original**: lleva el proveedor para revisar que el producto sea suyo (si no, 404). Body `{ name, brand, price, description }`, todos obligatorios. Acepta `specs: [{ name, value, unit }]`, opcional (máx. 30; un nombre repetido da `400`). En el mock `specs` es `Record<string, string>`: se manda como `{ name, value, unit: null }`. Al editar, sin `specs` se conservan las actuales. Acepta `stock` opcional (entero 0–9999): al editar sin `stock` se conserva |
| `PUT /api/v1/suppliers/{id}/services/{serviceId}` | `editListing(id, edit)` para servicios | Igual. Body `{ name, price, pricing, description, coverage }`, todos obligatorios |
| — | `useSupplierListings`, `useListing` | Se leen con `GET /suppliers/{id}/products` y `/services`. Ya no hay ediciones locales que fusionar (`edits`) |

Validaciones: las mismas del formulario (nombre, marca o cobertura, descripción de 20 caracteres o más,
precio mayor que 0) más las de categoría (que exista, esté activa y sea del tipo correcto). La API responde
`400 {"errors": [...]}` o `400 {"error": "..."}` en inglés; el front sigue mostrando sus propios mensajes en español.

El formulario de equipos envía las especificaciones en filas `{ name, value, unit }`. Sin sesión de proveedor, las
pantallas de publicaciones piden iniciar sesión, y los errores se muestran con mensajes propios según el código.

## Verificación de proveedores (RM-027)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/admin/suppliers` | `useAdminSuppliers()` | **Forma plana**: devuelve `SupplierDto[]` con los campos de revisión adentro (`status`, `reviewNote`, `reviewedOn`), no `{ supplier, status, note, reviewedOn }`. El front la adapta en `src/data`. `status` va en mayúsculas. `reviewedOn` es `null` si nunca se revisó (el front usa `""`) y `reviewNote` es `""` |
| `PATCH /api/v1/admin/suppliers/{id}/review` | `reviewSupplier(id, status, note)` | Body `{ status, note }`. Responde el proveedor actualizado |
| `GET /api/v1/suppliers` y `/suppliers/{id}` | — | Ahora también traen `status`, `reviewNote` y `reviewedOn`. `verified` pasa a ser `true` solo si `status = VERIFIED`: el sello público cambia cuando el admin revisa (en el front hoy no cambia) |
| `POST/PUT /api/v1/suppliers/{id}/...` | `ListingForm` | **Regla nueva**: un proveedor `SUSPENDED` no puede publicar ni editar, da `400 {"error": "Supplier X is suspended"}`. El front debería avisarlo en el panel `/supplier` |

Las pantallas de `/admin` leen y cambian categorías y proveedores en la API y recargan tras cada cambio. Piden sesión
de administrador. El aviso de nombre de categoría repetido sale del `400` de la API: el front ya no lo valida por su
cuenta.

## Puntos y beneficios (RM-025)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/benefits` | `benefits` | Igual |
| `GET /api/v1/users/{userId}/points` | `usePoints()` | Responde `{ balance, movements, usedBenefits }`. **`usedBenefits` es una lista**, no un `Set`. Los movimientos traen además `userId`. El front ya no calcula puntos de compras y reseñas al vuelo: la API los guarda como movimientos. Un `userId` que no es de un cliente da `404 {"error": "Client X not found"}` |
| `POST /api/v1/users/{userId}/points/redemptions` | `redeemBenefit(benefitId)` | Body `{ benefitId }`. Responde `201` con el movimiento. **La API valida** saldo suficiente y que no se haya canjeado antes (400 si no); el front además deshabilita el botón y muestra su propio mensaje. Un `userId` que no es de un cliente da `404 {"error": "Client X not found"}` |
| — | `pointsBalance()` | Sale de `balance` |

El usuario va en la ruta. El front usa el `userId` de la sesión; sin sesión de cliente, `/points` pide iniciar sesión. Después de canjear vuelve a pedir el resumen. Los movimientos traen además `type` (`EARN` o `REDEEM`) y `benefitId` en `null` cuando no son canjes.

## Cotizaciones y comparador (RM-023)

Contrato definido por el backend (recurso por agregado y filtros con `?param=`). El front usa `lib/quotes.ts` y `lib/compare.ts`.

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `POST /api/v1/quote-requests` | `QuoteForm` (`/quotes/new`) | El front envía el `userId` de la sesión como `clientId`. Body `{ clientId, listingId, quantity, requirement }` → `201`. Nace con `status: SENT` y `requestedOn` de hoy. Cliente o publicación inexistente, publicación que no esté `ACTIVE` o proveedor suspendido dan `400` |
| `GET /api/v1/quote-requests?clientId=` | `/quotes` | El cliente va como parámetro, no se deduce de la sesión: el front pasa el `userId` de la sesión |
| `GET /api/v1/quote-requests?supplierId=` | `/supplier/quotes` | El proveedor sale de la publicación cotizada |
| `GET /api/v1/quote-requests/{id}` | — | `404` si no existe |
| `POST /api/v1/quote-requests/{id}/answer` | `QuoteAnswerDialog` | Body `{ validityDays, subtotal, conditions, notes? }` (no `price`/`validUntil`). `subtotal` admite hasta 2 decimales y un máximo de 9 999 999.99 (si no, `400`). La API calcula `igv` (18 %), `total` y `validUntil`. `notes` sin valor sale `null`. Responder dos veces da `409` |
| `POST /api/v1/quote-requests/{id}/expire` | — | Guarda el vencimiento. Solo si ya pasó `validUntil`; si no, `409`. No hace falta llamarlo para ver `EXPIRED`: las lecturas ya lo calculan por fecha |
| `POST /api/v1/comparisons` | `lib/compare.ts` | El front la crea al agregar el primer producto y guarda en el navegador su id junto con el cliente y los productos elegidos. Body `{ clientId, productIds }`. Máximo 4 productos y sin repetir (`409`). Producto inexistente, que no esté `ACTIVE` o de un proveedor suspendido da `400` |
| `POST /api/v1/comparisons/{id}/products` · `DELETE .../products/{productId}` | botón comparar y la X de `/compare` | El front agrega o quita según lo que ya está elegido; si la comparación ya no existe (`404`), la descarta o crea otra. Agrega `{ productId }`, con las mismas reglas de `POST /comparisons`, o quita un producto |
| `GET /api/v1/comparisons/{id}/table` | `/compare` | La pide con 2 productos o más y pone antes sus filas de precio, marca, proveedor y calificación. `{ comparisonId, productIds, rows: [{ specification, values }] }`. `values` sigue el orden de `productIds`; sin dato sale `"-"`. Las especificaciones salen del producto del catálogo (`specs`, las que carga el proveedor al publicar). Menos de 2 productos da `409` |

`status` va en mayúsculas (`SENT`, `ANSWERED`, `EXPIRED`); una cotización respondida se muestra `EXPIRED` desde el día siguiente a `validUntil`. Las fechas usan la hora de Lima. Las respuestas de error usan el formato general: `404`/`400`/`409` con `{"error": "..."}`. Los campos inválidos del body dan `400` con `{"errors": ["campo: mensaje", ...]}`, todos a la vez.

Sin sesión de cliente, `/quotes`, `/quotes/new` y `/compare` piden iniciar sesión, y el botón Comparar lleva a
`/login`. La bandeja del proveedor (`/supplier/quotes`) lee de la API y responde con subtotal sin IGV y vigencia en
días; sin sesión de proveedor pide iniciar sesión.

## Usuarios y acceso (RM-028)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `POST /api/v1/auth/register` | `/register` (`signIn`, `registerSupplier`) | Body `{ firstName, lastName, email, password, phone?, role, businessName?, ruc?, district?, description? }`. El front manda nombre y apellido separados (en proveedor, los del contacto) y la razón social como `businessName`; valida la contraseña antes de enviarla. `role` en mayúsculas y solo `CLIENT` o `SUPPLIER`. Contraseña de 8 a 72 caracteres. Responde `201 Session`. Correo o RUC repetido da `409`. El proveedor nace `PENDING` (sin sello de verificado) |
| `POST /api/v1/auth/login` | `/login` (`signIn`) | Body `{ email, password }` → `Session`. **La API valida la contraseña**: si no coincide, `401 {"error": "Invalid email or password"}`; el front muestra su propio mensaje. El correo no distingue mayúsculas |
| `GET /api/v1/users/{userId}` | — | Devuelve la `Session` del usuario (para recuperar la sesión al recargar). `404` si no existe. Reemplaza a `/auth/me` hasta RM-030 |

`Session` = `{ userId, name, email, role, supplierId }`. El front agrega `userId` a su tipo `Session` y lo usa en las
rutas `/users/{userId}/...` en vez de `demo-client`. Para un proveedor `supplierId` = `userId` y `name` es la razón
social; para cliente y administrador `supplierId` es `null`. Usuarios del seed (contraseña `demo1234`):
`cliente@tecnolink.pe` (cliente), `admin@tecnolink.pe` (administrador) y `ventas@techperu.pe` (proveedor demo del
front; los otros 4 proveedores siguen el patrón `ventas@<id>.pe`).
El proveedor registrado tiene un UUID como id; el panel lo lee de la API, con su estado de verificación.

## Reseñas (RM-022)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/reviews?targetId={id}` | `reviewsFor`, `ratingFor`, `useReviewsFor`, `averageOf` | Responde `{ reviews, average }`: reseñas de la más nueva a la más antigua y promedio redondeado a 1 decimal (`null` sin reseñas). `targetId` es un producto, un servicio o un proveedor; uno sin reseñas da lista vacía, no `404`. |
| `POST /api/v1/reviews` | `addReview` (`ReviewDialog`, `SupplierReviewDialog`) | Body `{ clientId, targetId, rating, comment? }`, con `rating` de 1 a 5 y `comment` de hasta 1000 caracteres. Responde `201 Review`. Un autor que no es cliente o un destino inexistente da `400`; reseñar dos veces lo mismo da `409`. Suma 50 puntos al cliente con el movimiento `Reseña de {nombre}` |

`Review` = `{ id, targetId, clientId, author, rating, comment, date }`. `id` es numérico (el mock usa `"rev-01"`),
`clientId` es nuevo y `author` es el nombre del cliente.

El front lee las reseñas desde el servidor en las páginas públicas y publica desde `ReviewDialog` en `/orders`; sin
sesión de cliente pide iniciar sesión.

## Pedidos (RM-024)

| Endpoint | Reemplaza en el front | Diferencias |
|---|---|---|
| `GET /api/v1/users/{userId}/orders` | `/orders` | Responde `OrderView[]`, del pedido más reciente al más antiguo; sin pedidos da lista vacía |
| `POST /api/v1/users/{userId}/orders` | checkout (compra simulada) | Body `{ paymentMethod, lines: [{ itemId, quantity }] }` → `201 OrderView`. El front no envía nombres, precios ni total. El checkout manda el `paymentMethod` elegido: `transfer` → `TRANSFER`, `cash` → `CASH`, `card` → `CARD`. Cada equipo descuenta su cantidad del stock; si alguno no alcanza responde `409` y no se guarda nada (los servicios no tienen stock) |

`OrderView` = `{ id, date, paymentMethod, lines: [{ itemId, name, quantity, price }], total, pointsEarned }`.

Reglas: el nombre y el precio salen del catálogo; solo se compran productos o servicios `ACTIVE`; `id` es el código
`TL-AAAA-####`; el total se redondea a 2 decimales; el pedido suma `floor(total / 10)` puntos con el movimiento
`Compra {id}` (ninguno si el total es menor que 10).

Errores: un `userId` que no es de un cliente da `404 {"error": "Client X not found"}`. Dan `400`: un ítem inexistente,
no disponible o repetido (`{"error": "..."}`); una cantidad menor que 1, un pedido sin líneas o sin `paymentMethod`
(`{"errors": [...]}`); y un `paymentMethod` inválido (`{"error": "Malformed request body"}`).

En el front, sin sesión de cliente `/checkout` y `/orders` piden iniciar sesión; el carrito se vacía solo si la compra
sale bien; los datos de contacto del checkout no se envían.

## Contratos entre módulos (servicios de aplicación)

Además de estos servicios, `catalog` y `quotes` usan el estilo CQRS del profesor (`commands/`, `queries/` y sus
`handlers/`), que atienden a sus propios controllers. Las categorías (listar, crear, renombrar, activar) van solo por ese camino: `CategoryCommandHandler` y `GetCategoriesQueryHandler`.

| Módulo | Clase | Métodos públicos |
|---|---|---|
| `shared` | `NotFoundException` | `new NotFoundException(mensaje)` → 404 |
| `suppliers` | `SupplierService` | `getSuppliers()` · `getSupplier(id)` (404 si no existe) · `getProducts(supplierId)` · `getServices(supplierId)` · `publishProduct(...)` · `editProduct(supplierId, productId, ...)` · `publishService(...)` · `editService(supplierId, serviceId, ...)` · `reviewSupplier(id, status, note)` · `registerSupplier(id, firstName, lastName, email, password, phone, businessName, ruc, district, description)` (lo usa `iam`; la contraseña llega hasheada y el proveedor nace `PENDING`) · `findSupplierName(id)` → `Optional` (lo usa `reviews`). Publicar o editar con un proveedor suspendido da 400 |
| `iam` | `AuthService` | `isClient(userId)` (lo usa `quotes` para validar al cliente) · `register(...)`, `login(email, password)`, `getUser(userId)` (los usan sus controllers) |
| `loyalty` | `LoyaltyService` | Valida que el usuario sea cliente con `AuthService` (404 si no) · `getBenefits()` · `getSummary(userId)` → `PointsSummary(balance, movements, usedBenefits)` · `redeem(userId, benefitId)` · `awardPoints(userId, points, description)` (solo suma, puntos > 0; lo usan `reviews` y `orders`) |
| `reviews` | `ReviewService` | `getReviews(targetId)` → `TargetReviews(reviews, average)` · `publish(clientId, targetId, rating, comment)` (valida cliente con `AuthService` y destino con `CatalogService` o `SupplierService`, y suma puntos con `LoyaltyService`) |
| `orders` | `OrderService` | `place(clientId, items, paymentMethod)` · `getOrders(clientId)` (valida cliente con `AuthService`, precio con `CatalogService`, suma puntos con `LoyaltyService`) |
| `catalog` | `CatalogService` | `createProduct(supplierId, name, brand, categoryId, price, description, specs, stock)` · `updateProduct(id, name, brand, price, description, specs, stock)` · `createService(supplierId, name, categoryId, price, pricing, description, coverage)` · `updateService(id, name, price, pricing, description, coverage)` · `getProduct(id)` · `getProductsBySupplier(supplierId)` · `getServicesBySupplier(supplierId)` · `getService(id)` · `findListingName(id)` → `Optional`, nombre del producto o servicio (lo usa `reviews`) · `findActiveListing(id)` → `Optional<ListingSummary(name, price)>`, solo `ACTIVE` (lo usa `orders`) · `search(query, categoryId, kind, minPrice, maxPrice, supplierNames)` (el controller arma `supplierNames` con `SupplierService`) · `reserveStock(listingId, quantity)` (descuenta stock de un producto, 409 si no alcanza; no hace nada con servicios; lo usa `orders`) |

`createProduct`/`createService` validan que la categoría exista, esté activa y sea del tipo correcto, y generan el id como slug único del nombre. **No validan que el proveedor exista**: eso lo hace el módulo `suppliers` antes de llamarlos. En `update...`, `brand`, `pricing` y `coverage` en `null` conservan el valor anterior.

La entidad de servicio se llama `TechService`, porque `Service` choca con la anotación `@Service` de Spring.
