# Separación de responsabilidades — API

Quién es dueño de cada módulo de `apps/api`. El detalle de cada tarea (endpoints, reglas, criterio de
terminado) está en [`logbook/roadmap.md`](logbook/roadmap.md), y los contratos entre módulos en
[`api.md`](api.md).

## Regla principal

**Cada integrante es dueño de un módulo completo**: su paquete con sus capas `domain/`, `application/`,
`infrastructure/` e `interfaces/`. Si un módulo necesita algo de otro, se lo pide a su **servicio de
aplicación**: nunca usa su repositorio ni sus clases de dominio directamente.

Así cada uno puede explicar su parte de punta a punta en la exposición.

## División

Según el diagrama de clases del equipo. Las entidades del diagrama están en español; en el código van en inglés.

| Integrante | Módulo | Paquete | Entidades del diagrama → clase en el código |
|---|---|---|---|
| **Naragio Chávez, Leyla Viviana** (U24219412) | Compra simulada | `orders` | `Pedido` → `Order` · `DetallePedido` → `OrderDetail` · `Carrito` e `ItemCarrito` no se implementan: el carrito vive en el front |
| **Abanto García, Wilder Esteban** (U23310744) | Cotizaciones y comparador | `quotes` | `SolicitudCotizacion` → `QuoteRequest` · `Cotizacion` → `Quote` · `Comparacion` → `Comparison` |
| **Condori Zegovia, Carlos Alberto** (U23328458) | Catálogo | `catalog` | `Publicacion` → `Listing` · `Producto` → `Product` · `Servicio` → `TechService` · `Categoria` → `Category` · `Especificacion` → `Specification` (value object del producto) |
| **Machado Ninapaytan, Esperanza** (U23269478) | Proveedor, reseñas y fidelización | `suppliers`, `reviews`, `loyalty` | `Proveedor` → `Supplier` · `Resena` → `Review` · `CuentaFidelizacion` → `PointsAccount` (saldo calculado de los movimientos) · `MovimientoPuntos` → `PointsMovement` (además `Benefit`) |
| **Gallardo Sicha, Benjamin Estuar** (U24252186) | Usuarios y acceso | `iam` | `Usuario` → `User` · `Cliente` → `Client` · `Administrador` → `Administrator` |

La base común (`shared`: manejo de errores, eventos de dominio y Swagger) la expone Esteban.

Todas las rutas llevan el prefijo `/api/v1`. El estado de cada módulo está en el macro plan del roadmap.

## Dependencias entre módulos

| Provee | Qué expone | Lo usan |
|---|---|---|
| `catalog` (Carlos) | `CatalogService`: consultar producto o servicio por id, nombre y precio de un ítem activo, descontar stock; crear y editar publicaciones | `suppliers` (publicaciones del proveedor) · `quotes` (producto o publicación activa y sus especificaciones) · `reviews` (nombre del destino) · `orders` (nombre, precio y stock del ítem) |
| `suppliers` (Esperanza) | `SupplierService`: consultar un proveedor o solo su nombre por id; registrar proveedor | `catalog` (búsqueda por nombre del proveedor) · `iam` (registro de proveedores y nombre en la sesión) · `quotes` (rechazar proveedores suspendidos) · `reviews` (nombre del proveedor reseñado) |
| `loyalty` (Esperanza) | `LoyaltyService.awardPoints`: sumar puntos a un usuario | `reviews` (50 puntos por reseña) · `orders` (1 punto por cada S/ 10) |
| `iam` (Benjamin) | `AuthService.isClient`: saber si un id es de un cliente; `getUser`: consultar un usuario por id; tablas `users`, `clients`, `administrators` | `quotes` (cliente válido al cotizar y comparar) · `reviews` (autor cliente y su nombre) · `orders` (cliente válido) · `loyalty` (la cuenta de puntos es de un cliente) · `suppliers` (`Supplier` hereda de `User`). Las tablas de `quotes`, `orders`, `reviews` y `loyalty` tienen FK a `clients` o `users` |
| `shared` (Esteban) | `NotFoundException`, `RestExceptionHandler`, eventos de dominio | Todos |

El detalle de cada relación está en [arquitectura-ddd.md](arquitectura-ddd.md).

## Clases de iam (para la exposición)

Qué hace cada clase del módulo `iam`, por capa, para que Benjamin pueda explicarlo de punta a punta.

| Clase | Capa | Qué hace |
|---|---|---|
| `Account` | domain | Vista de lectura de un usuario para iniciar sesión y consultarlo: id, correo, hash de la contraseña, rol, nombre completo y si está activo. |
| `User` | domain | Clase base abstracta con los datos comunes de todo usuario; valida id, nombres, correo y contraseña, y no expone la contraseña en el JSON. |
| `Client` | domain | Usuario cliente; añade DNI (8 dígitos si se indica), dirección y región. |
| `Administrator` | domain | Usuario administrador; añade el cargo, que es obligatorio. |
| `Role` | domain | Enum de los roles: `CLIENT`, `SUPPLIER` y `ADMIN`. |
| `AccountRepository` | domain | Puerto de lectura que busca una cuenta por correo o por id, sea cual sea su rol. |
| `ClientRepository` | domain | Puerto para buscar y guardar clientes. |
| `AdministratorRepository` | domain | Puerto para buscar y guardar administradores; ningún caso de uso lo consume todavía. |
| `AuthService` | application | Registra clientes y proveedores (el `Supplier` vive en `suppliers` y se crea vía `SupplierService`), hashea y compara contraseñas con BCrypt, inicia sesión (`401` si el correo o la contraseña no valen o la cuenta está inactiva), consulta usuarios y dice si un id es de un cliente. |
| `Session` | application | Respuesta de registro, login y consulta: id, nombre, correo, rol y `supplierId` (solo para proveedores), sin la contraseña. |
| `UserJpaEntity` | infrastructure | Entidad base de la tabla `users`, con correo único y herencia `JOINED` hacia las tablas de cada tipo de usuario. |
| `ClientJpaEntity` | infrastructure | Entidad de la tabla `clients`, con DNI único, dirección y región. |
| `AdministratorJpaEntity` | infrastructure | Entidad de la tabla `administrators`, con el cargo. |
| `UserJpaRepository` | infrastructure | Repositorio de Spring Data sobre `users`, con búsqueda por correo. |
| `ClientJpaRepository` | infrastructure | Repositorio de Spring Data sobre `clients`. |
| `AdministratorJpaRepository` | infrastructure | Repositorio de Spring Data sobre `administrators`. |
| `ClientPersistenceMapper` | infrastructure | Convierte entre `Client` y `ClientJpaEntity` en ambos sentidos. |
| `AdministratorPersistenceMapper` | infrastructure | Convierte entre `Administrator` y `AdministratorJpaEntity` en ambos sentidos. |
| `AccountRepositoryAdapter` | infrastructure | Busca usuarios por correo o id en `users` y deduce el rol por el tipo de fila: cliente, administrador o, si no, proveedor. |
| `ClientRepositoryAdapter` | infrastructure | Implementa `ClientRepository` con JPA y el mapper de clientes. |
| `AdministratorRepositoryAdapter` | infrastructure | Implementa `AdministratorRepository` con JPA y el mapper de administradores. |
| `AuthController` | interfaces | Expone `POST /api/v1/auth/register` (`201`; `409` si el correo o el RUC ya existen) y `POST /api/v1/auth/login` (`200`; `401` si las credenciales no valen). |
| `UserController` | interfaces | Expone `GET /api/v1/users/{userId}`, que devuelve la sesión del usuario o `404`. |
| `AuthApi` | interfaces | Interfaz con la documentación Swagger de registro y login. |
| `UserApi` | interfaces | Interfaz con la documentación Swagger de la consulta de usuario. |
| `RegisterRequest` | interfaces | Datos de entrada del registro, con las validaciones de formato y longitud (contraseña de 8 a 72, RUC de 11 dígitos). |
| `LoginRequest` | interfaces | Datos de entrada del login: correo válido y contraseña, ambos obligatorios. |

## Clases de reviews (para la exposición)

Qué hace cada clase del módulo `reviews`, por capa, para que Esperanza pueda explicarlo de punta a punta.

| Clase | Capa | Qué hace |
|---|---|---|
| `Review` | domain | Reseña de un cliente sobre un destino; exige cliente, destino y fecha, valida que el rating vaya de 1 a 5 y recorta el comentario, de hasta 1000 caracteres. |
| `ReviewRepository` | domain | Puerto para buscar una reseña por id, guardarla y listar las de un destino. |
| `ReviewService` | application | Lista las reseñas de un destino con su promedio a 1 decimal (`null` si no hay) y publica reseñas: el autor debe ser un cliente y el destino un producto, servicio o proveedor; fecha la reseña con el día de Lima y suma 50 puntos con la descripción `Reseña de {nombre}`. |
| `ReviewView` | application | Respuesta de una reseña: id, destino, cliente, nombre del autor, rating, comentario y fecha. |
| `TargetReviews` | application | Respuesta de la consulta por destino: la lista de reseñas y su promedio. |
| `ReviewJpaEntity` | infrastructure | Entidad de la tabla `reviews`, con id autoincremental, FK a `clients` y restricción única por cliente y destino. |
| `ReviewJpaRepository` | infrastructure | Repositorio de Spring Data sobre `reviews`, con búsqueda por destino de la más nueva a la más antigua. |
| `ReviewPersistenceMapper` | infrastructure | Convierte entre `Review` y `ReviewJpaEntity` en ambos sentidos. |
| `ReviewRepositoryAdapter` | infrastructure | Implementa `ReviewRepository` con JPA y el mapper de reseñas. |
| `ReviewController` | interfaces | Expone `GET /api/v1/reviews?targetId=` (`200`) y `POST /api/v1/reviews` (`201`; `400` si los datos, el autor o el destino no valen; `409` si el cliente ya reseñó ese destino, por la restricción única). |
| `ReviewApi` | interfaces | Interfaz con la documentación Swagger de la consulta y la publicación de reseñas. |
| `CreateReviewRequest` | interfaces | Datos de entrada de una reseña: cliente y destino obligatorios, rating de 1 a 5 y comentario de hasta 1000 caracteres. |

## Clases de suppliers (para la exposición)

Qué hace cada clase del módulo `suppliers`, por capa, para que Esperanza pueda explicarlo de punta a punta.

| Clase | Capa | Qué hace |
|---|---|---|
| `Supplier` | domain | Proveedor: hereda de `User` (de `iam`) y añade RUC (11 dígitos), razón social, región, distrito, descripción, año de inicio y los datos de revisión (estado, nota y fecha); `verified` y `suspended` salen del estado. No guarda valoración (no hay `reputation`): sale de las reseñas. |
| `SupplierStatus` | domain | Enum del estado de revisión: `VERIFIED`, `PENDING` y `SUSPENDED`. |
| `SupplierRepository` | domain | Puerto para listar, buscar por id y guardar proveedores. |
| `SupplierService` | application | Lista y consulta proveedores (`404` si no existe) y sus productos y servicios; publica y edita delegando en `CatalogService`, sin dejar publicar ni editar a un proveedor suspendido ni editar publicaciones de otro; aplica la revisión del administrador, y `registerSupplier`, que usa `iam`, crea el proveedor en `PENDING`. |
| `SupplierJpaEntity` | infrastructure | Entidad de la tabla `suppliers`, que extiende `UserJpaEntity`, con RUC único. |
| `SupplierJpaRepository` | infrastructure | Repositorio de Spring Data sobre `suppliers`. |
| `SupplierPersistenceMapper` | infrastructure | Convierte entre `Supplier` y `SupplierJpaEntity` en ambos sentidos. |
| `SupplierRepositoryAdapter` | infrastructure | Implementa `SupplierRepository` con JPA y el mapper de proveedores. |
| `SupplierController` | interfaces | Expone `GET /api/v1/suppliers`, `/{id}`, `/{id}/products` y `/{id}/services` (`200`; `404` si el proveedor no existe). |
| `SupplierListingController` | interfaces | Expone `POST` (`201`) y `PUT` (`200`) de `/api/v1/suppliers/{supplierId}/products` y `/services`; `400` si los datos no valen o el proveedor está suspendido, `404` si no existe el proveedor o la publicación, o es de otro. |
| `AdminSupplierController` | interfaces | Expone `GET /api/v1/admin/suppliers` y `PATCH /api/v1/admin/suppliers/{id}/review` (`200`; `400` si los datos no valen; `404` si el proveedor no existe). |
| `SupplierApi` | interfaces | Interfaz con la documentación Swagger de la consulta de proveedores y su oferta. |
| `SupplierListingApi` | interfaces | Interfaz con la documentación Swagger de la publicación y edición. |
| `AdminSupplierApi` | interfaces | Interfaz con la documentación Swagger de la revisión por el administrador. |
| `PublishProductRequest` | interfaces | Datos para publicar un producto: nombre, marca, categoría, precio positivo y descripción de 20 a 1000 caracteres. |
| `PublishServiceRequest` | interfaces | Datos para publicar un servicio: nombre, categoría, precio positivo, modalidad de precio, descripción de 20 a 1000 caracteres y cobertura. |
| `UpdateProductRequest` | interfaces | Datos para editar un producto: los de publicación sin la categoría. |
| `UpdateServiceRequest` | interfaces | Datos para editar un servicio: los de publicación sin la categoría. |
| `ReviewSupplierRequest` | interfaces | Datos de la revisión: estado obligatorio y nota de hasta 300 caracteres. |

## Clases de loyalty (para la exposición)

Qué hace cada clase del módulo `loyalty`, por capa, para que Esperanza pueda explicarlo de punta a punta.

| Clase | Capa | Qué hace |
|---|---|---|
| `Benefit` | domain | Beneficio canjeable: exige id, nombre y un costo en puntos mayor que cero. |
| `PointsMovement` | domain | Movimiento de puntos de un cliente: exige id, cliente, fecha y puntos distintos de cero; `MovementType` sale del signo de los puntos. `earn` crea un movimiento que suma y exige puntos mayores que cero. |
| `MovementType` | domain | Enum del tipo de movimiento: `EARN` (suma) y `REDEEM` (canje). |
| `PointsAccount` | domain | Cuenta de puntos de un cliente: calcula el saldo y los beneficios ya canjeados a partir de los movimientos, y `redeem` crea el canje solo si el saldo alcanza y el beneficio no se usó antes; corresponde a `CuentaFidelizacion` del diagrama y no se guarda. |
| `BenefitRepository` | domain | Puerto para listar los beneficios y buscar uno por id. |
| `PointsMovementRepository` | domain | Puerto para listar los movimientos de un cliente, guardarlos y generar el siguiente id. |
| `LoyaltyService` | application | Lista beneficios y arma la cuenta del cliente con sus movimientos; solo los clientes tienen puntos (`404` si no). El canje lo decide `PointsAccount` y aquí se guarda, en una transacción; `awardPoints`, que usan `reviews` y `orders`, suma puntos. |
| `LoyaltyAssembler` | application | Convierte beneficios, movimientos y la cuenta en los DTOs que devuelve la API. |
| `BenefitDto`, `PointsMovementDto`, `PointsSummaryDto` | application | Respuestas de la API: solo los datos que usa el front. |
| `BenefitJpaEntity` | infrastructure | Entidad de la tabla `benefits`. |
| `PointsMovementJpaEntity` | infrastructure | Entidad de la tabla `points_movements`, con FK al usuario y al beneficio canjeado. |
| `BenefitJpaRepository` | infrastructure | Repositorio de Spring Data sobre `benefits`. |
| `PointsMovementJpaRepository` | infrastructure | Repositorio de Spring Data sobre `points_movements`, con búsqueda por cliente. |
| `BenefitPersistenceMapper` | infrastructure | Convierte entre `Benefit` y `BenefitJpaEntity` en ambos sentidos. |
| `PointsMovementPersistenceMapper` | infrastructure | Convierte entre `PointsMovement` y `PointsMovementJpaEntity` en ambos sentidos. |
| `BenefitRepositoryAdapter` | infrastructure | Implementa `BenefitRepository` con JPA y el mapper de beneficios. |
| `PointsMovementRepositoryAdapter` | infrastructure | Implementa `PointsMovementRepository` con JPA; genera ids `pts-001` según cuántos movimientos hay. |
| `BenefitController` | interfaces | Expone `GET /api/v1/benefits` (`200`). |
| `PointsController` | interfaces | Expone `GET /api/v1/users/{userId}/points` (`200`) y `POST .../points/redemptions` (`201`; `400` si el saldo no alcanza, el beneficio ya se canjeó o el body no vale); `404` si el cliente o el beneficio no existe. |
| `BenefitApi` | interfaces | Interfaz con la documentación Swagger de los beneficios. |
| `PointsApi` | interfaces | Interfaz con la documentación Swagger de la consulta y el canje de puntos. |
| `RedeemBenefitRequest` | interfaces | Datos de entrada del canje: el id del beneficio, obligatorio. |

## Exposición

Cada integrante presenta su módulo con la misma estructura: qué problema resuelve, sus endpoints funcionando y
cómo están organizadas sus capas. Esteban abre con la arquitectura general y la base común (`shared`).

## Regla para todos

Lo del curso es la base, no el límite. Se puede agregar lo que no salió en clase, siempre que quien lo agrega lo
entienda: el profesor puede pedir que lo expliquen.

## Clases de orders (para la exposición)

Qué hace cada clase del módulo `orders`, por capa, para que Leyla pueda explicarlo de punta a punta.

| Clase | Capa | Qué hace |
|---|---|---|
| `Order` | domain | Pedido de un cliente: exige cliente, fecha, total no negativo, método de pago y al menos un detalle. `place` calcula el total y rechaza ítems repetidos; `earnedPoints` da 1 punto por cada S/ 10. |
| `OrderDetail` | domain | Línea del pedido: guarda el ítem, su nombre y precio al momento de comprar, la cantidad (mayor que cero) y el subtotal, que calcula `of`. |
| `PaymentMethod` | domain | Enum del método de pago simulado: `TRANSFER`, `CASH` y `CARD`, las tres opciones del checkout. |
| `OrderRepository` | domain | Puerto para guardar un pedido y listar los de un cliente, del más reciente al más antiguo. |
| `OrderService` | application | Valida que el usuario sea cliente (`404` si no), toma nombre y precio del catálogo (solo ítems `ACTIVE`), crea el pedido con `Order.place`, descuenta stock, guarda y suma con `LoyaltyService` los puntos que dice el pedido, todo en una transacción. |
| `OrderItem` | application | Ítem y cantidad que pide el cliente, sin precio: el precio lo pone el servidor. |
| `OrderView` | application | Pedido que devuelve la API: código `TL-AAAA-####`, fecha, método de pago, líneas, total y puntos ganados. |
| `OrderLineView` | application | Línea de `OrderView`: ítem, nombre, cantidad y precio unitario. |
| `OrderJpaEntity` | infrastructure | Entidad de la tabla `orders`, con FK al cliente y sus detalles en cascada. |
| `OrderDetailJpaEntity` | infrastructure | Entidad de la tabla `order_details`, con FK al ítem del catálogo. |
| `OrderJpaRepository` | infrastructure | Repositorio de Spring Data sobre `orders`, con búsqueda por cliente ordenada por fecha. |
| `OrderPersistenceMapper` | infrastructure | Convierte entre `Order` y `OrderJpaEntity` en ambos sentidos. |
| `OrderRepositoryAdapter` | infrastructure | Implementa `OrderRepository` con JPA y el mapper. |
| `OrderController` | interfaces | `GET` y `POST /api/v1/users/{userId}/orders`; el `POST` responde `201`. |
| `OrderApi` | interfaces | Documentación Swagger de los dos endpoints. |
| `CreateOrderRequest` | interfaces | Body del pedido: método de pago obligatorio y al menos una línea. |
| `OrderLineRequest` | interfaces | Línea del body: `itemId` obligatorio y cantidad mínima 1. |
