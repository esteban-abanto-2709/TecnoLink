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
| **Naragio Chávez, Leyla Viviana** (U24219412) | Compra simulada | `orders` | `Pedido` → `Order` · `DetallePedido` → `OrderDetail` · `Carrito` → `Cart` · `ItemCarrito` → `CartItem` |
| **Abanto García, Wilder Esteban** (U23310744) | Cotizaciones y comparador | `quotes` | `SolicitudCotizacion` → `QuoteRequest` · `Cotizacion` → `Quote` · `Comparacion` → `Comparison` · `Especificacion` → `Specification` |
| **Condori Zegovia, Carlos Alberto** (U23328458) | Catálogo | `catalog` | `Publicacion` → `Listing` · `Producto` → `Product` · `Servicio` → `TechService` · `Categoria` → `Category` |
| **Machado Ninapaytan, Esperanza** (U23269478) | Proveedor, reseñas y fidelización | `suppliers`, `reviews`, `loyalty` | `Proveedor` → `Supplier` · `Resena` → `Review` · `CuentaFidelizacion` → `PointsSummary` (saldo calculado de los movimientos) · `MovimientoPuntos` → `PointsMovement` (además `Benefit`) |
| **Gallardo Sicha, Benjamin Estuar** (U24252186) | Usuarios y acceso | `iam` | `Usuario` → `User` · `Cliente` → `Client` · `Administrador` → `Administrator` |

La base común (`shared`: manejo de errores, eventos de dominio y Swagger) la expone Esteban.

Todas las rutas llevan el prefijo `/api/v1`. El estado de cada módulo está en el macro plan del roadmap.

## Dependencias entre módulos

| Provee | Qué expone | Lo usan |
|---|---|---|
| `catalog` (Carlos) | `CatalogService`: consultar producto o servicio por id; crear y editar publicaciones | `suppliers` (publicaciones del proveedor) · `reviews` (nombre del destino). Previsto: `orders` (ítem válido) |
| `suppliers` (Esperanza) | `SupplierService`: consultar proveedor por id; registrar proveedor | `catalog` (búsqueda por nombre del proveedor) · `iam` (registro de proveedores y nombre en la sesión) · `reviews` (nombre del proveedor reseñado) |
| `loyalty` (Esperanza) | `LoyaltyService.awardPoints`: sumar puntos a un usuario | `reviews` (50 puntos por reseña). Previsto: `orders` (puntos por compra) |
| `iam` (Benjamin) | `AuthService.isClient`: saber si un id es de un cliente; `getUser`: consultar un usuario por id; tablas `users`, `clients`, `administrators` | `quotes` (cliente válido al cotizar y comparar) · `reviews` (autor cliente y su nombre). Las tablas de `quotes`, `orders`, `reviews` y `loyalty` tienen FK a `clients` |
| `shared` (Esteban) | `NotFoundException`, `RestExceptionHandler`, eventos de dominio | Todos |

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

## Exposición

Cada integrante presenta su módulo con la misma estructura: qué problema resuelve, sus endpoints funcionando y
cómo están organizadas sus capas. Esteban abre con la arquitectura general y la base común (`shared`).

## Regla para todos

Lo del curso es la base, no el límite. Se puede agregar lo que no salió en clase, siempre que quien lo agrega lo
entienda: el profesor puede pedir que lo expliquen.
