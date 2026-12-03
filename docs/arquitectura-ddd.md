# Arquitectura DDD

TecnoLink es un monolito modular: un paquete por contexto delimitado dentro de `apps/api`, cada uno con las capas `domain/`, `application/`, `infrastructure/` e `interfaces/`. Los contextos se llaman entre sí dentro del mismo proceso, de forma síncrona, a través de sus servicios de aplicación, y comparten una sola base de datos MySQL.

## Contextos delimitados

| Contexto | Tipo | Qué resuelve | Agregados | Responsable |
|---|---|---|---|---|
| `catalog` | Core | Publicaciones de productos y servicios, categorías y búsqueda | `Listing` (abstracta), `Product`, `TechService`, `Category` | Carlos Condori |
| `quotes` | Core | Solicitudes de cotización y comparador de productos | `QuoteRequest` (con la entidad `Quote`), `Comparison` | Esteban Abanto |
| `suppliers` | Supporting | Proveedores, su revisión por el administrador y su oferta publicada | `Supplier` | Esperanza Machado |
| `orders` | Supporting | Compra simulada | `Order` | Leyla Naragio |
| `reviews` | Supporting | Reseñas de productos, servicios y proveedores | `Review` | Esperanza Machado |
| `loyalty` | Supporting | Puntos y beneficios canjeables | `PointsAccount`, `PointsMovement`, `Benefit` | Esperanza Machado |
| `iam` | Generic | Registro, inicio de sesión y usuarios | `User` (abstracta), `Client`, `Administrator` | Benjamin Gallardo |

Son Core `catalog` y `quotes` porque buscar, comparar y cotizar es lo que diferencia a TecnoLink de una tienda cualquiera; comprar es simulado y por eso `orders` es de apoyo. `iam` es genérico: es autenticación estándar que cualquier sistema necesita.

`shared` es el Shared Kernel y no es un contexto de negocio: contiene las excepciones de dominio (`BusinessRuleException`, `ConflictException`, `NotFoundException`, `UnauthorizedException`), la base de eventos de dominio (`AbstractDomainAggregateRoot`, `DomainEventDispatcher` y su implementación `SpringDomainEventDispatcher`), el manejo de errores REST (`RestExceptionHandler` y `ApiError`), `CorsConfiguration` y la configuración de OpenAPI (`OpenApiConfiguration`). Todos los contextos lo usan, por eso no se dibuja con flechas.

## Context Map

```mermaid
flowchart LR
    subgraph Core
        catalog["catalog"]
        quotes["quotes"]
    end
    subgraph Supporting
        suppliers["suppliers"]
        orders["orders"]
        reviews["reviews"]
        loyalty["loyalty"]
    end
    subgraph Generic
        iam["iam"]
    end

    quotes -->|"ACL"| catalog
    quotes -->|"ACL"| suppliers
    quotes -->|"ACL"| iam
    orders -->|"C/S"| catalog
    orders -->|"C/S"| iam
    orders -->|"C/S"| loyalty
    reviews -->|"C/S"| catalog
    reviews -->|"C/S"| suppliers
    reviews -->|"C/S"| iam
    reviews -->|"C/S"| loyalty
    loyalty -->|"C/S"| iam
    suppliers -->|"CF"| catalog
    suppliers -->|"CF"| iam
    catalog -->|"CF"| suppliers
    iam -->|"CF"| suppliers
```

Cada flecha va del consumidor (downstream) al proveedor (upstream): el consumidor depende de lo que el proveedor expone, y los cambios del proveedor le afectan a él. Abreviaturas:

- **C/S (Customer/Supplier):** el consumidor pide algo al servicio de aplicación del proveedor y usa solo su respuesta.
- **ACL (Anti-Corruption Layer):** el consumidor define su propio puerto y una capa de traducción es la única que toca al proveedor.
- **CF (Conformist):** el consumidor usa tal cual las clases del proveedor, sin traducirlas.

`shared` (Shared Kernel) lo usan todos los contextos y no aparece en el diagrama.

## Relaciones

| Consumidor (downstream) | Proveedor (upstream) | Para qué | Patrón | Punto de contacto |
|---|---|---|---|---|
| `quotes` | `iam` | Comprobar que quien cotiza o compara es un cliente | ACL | Puerto `QuoteReferences.requireClient`, implementado por `QuoteReferencesAdapter` con `AuthService.isClient` |
| `quotes` | `catalog` | Comprobar que el producto o la publicación existe y está `ACTIVE`, y leer las especificaciones de los productos a comparar | ACL | `QuoteReferences` / `QuoteReferencesAdapter` con `CatalogService`; las `Specification` se traducen a `ProductSpecification` |
| `quotes` | `suppliers` | Rechazar publicaciones de un proveedor suspendido | ACL | `QuoteReferencesAdapter` con `SupplierService.getSupplier` (solo lee `isSuspended`) |
| `orders` | `catalog` | Tomar nombre y precio del ítem (solo `ACTIVE`) y descontar stock | Customer/Supplier | `OrderService` con `CatalogService.findActiveListing` (devuelve `ListingSummary`) y `reserveStock` |
| `orders` | `iam` | Validar que el comprador es cliente | Customer/Supplier | `OrderService` con `AuthService.isClient` |
| `orders` | `loyalty` | Sumar los puntos de la compra | Customer/Supplier | `OrderService` con `LoyaltyService.awardPoints` |
| `reviews` | `catalog` | Obtener el nombre del producto o servicio reseñado | Customer/Supplier | `ReviewService` con `CatalogService.findListingName` |
| `reviews` | `suppliers` | Obtener el nombre del proveedor reseñado | Customer/Supplier | `ReviewService` con `SupplierService.findSupplierName` |
| `reviews` | `iam` | Validar que el autor es cliente y mostrar su nombre | Customer/Supplier | `ReviewService` con `AuthService.isClient` y `getUser` |
| `reviews` | `loyalty` | Sumar 50 puntos por reseña | Customer/Supplier | `ReviewService` con `LoyaltyService.awardPoints` |
| `loyalty` | `iam` | Comprobar que el dueño de la cuenta de puntos es cliente | Customer/Supplier | `LoyaltyService` con `AuthService.isClient` |
| `suppliers` | `catalog` | Publicar, editar y listar la oferta del proveedor | Conformist | `SupplierService` con `CatalogService` y las clases `Product`, `TechService`, `Specification`, `ServicePricing`; los controladores usan `ProductAssembler`, `TechServiceAssembler`, `ProductDto` y `TechServiceDto` tal como están |
| `suppliers` | `iam` | Heredar los datos de usuario (id, nombre, correo, contraseña) | Conformist | `Supplier extends User`; `SupplierJpaEntity extends UserJpaEntity` |
| `catalog` | `suppliers` | Encontrar publicaciones también por el nombre de su proveedor | Conformist | `CatalogController` con `SupplierService.getSuppliers` y el agregado `Supplier`; `ListingJpaEntity` referencia a `SupplierJpaEntity` |
| `iam` | `suppliers` | Crear al proveedor al registrarse y mostrar su nombre en la sesión | Conformist | `AuthService` con `SupplierService.registerSupplier` / `getSupplier` y el agregado `Supplier` |

## Dependencias aceptadas

Son dependencias conocidas que no se refactorizan en esta entrega.

| Dependencia | Por qué se dejó así | Costo | Cómo se corregiría |
|---|---|---|---|
| `Supplier extends User` | El proveedor es también una cuenta que inicia sesión; la herencia `JOINED` (`users` y `suppliers` comparten el id) evita duplicar datos de acceso. `SupplierJpaEntity extends UserJpaEntity` | `suppliers` queda acoplado a `iam`; cambiar `User` afecta a `Supplier` | Que `Supplier` guarde solo el id de la cuenta y los datos de acceso queden en `iam` |
| `catalog` e `iam` usan el agregado `Supplier` | Solo necesitan el id y el nombre (`getName`) y la solución fue directa: `CatalogController` arma el mapa de nombres y `AuthService` arma la `Session` | Ven todo el agregado cuando necesitan dos datos | Que `SupplierService` devuelva un resumen (id y nombre), como ya hace `findSupplierName` |
| `suppliers` usa `Product`, `TechService`, `Specification` y `ServicePricing` de `catalog` | Publicar y editar son operaciones del catálogo, y el proveedor las pasa tal cual (también los DTO y assemblers en sus controladores) | Un cambio en esas clases rompe a `suppliers` | Que `catalog` exponga comandos y respuestas propios y `suppliers` no use sus clases de dominio |
| Ciclo `catalog` <-> `suppliers` | La búsqueda del catálogo necesita el nombre del proveedor (se resuelve en `CatalogController`) y `suppliers` publica a través de `CatalogService` | Ninguno se puede separar en otro servicio sin el otro | Que el catálogo guarde una copia del nombre del proveedor, o que la unión se haga en una capa superior |
| Ciclo `iam` <-> `suppliers` | El registro de un proveedor lo crea `suppliers` desde `AuthService`, y `Supplier` hereda de `User` | Igual que el anterior: `iam` llama a `SupplierService` y `Supplier` depende de `User` | Quitar la herencia y que el registro publique un evento que `suppliers` escuche |
| Claves foráneas JPA entre módulos | Una sola base de datos con integridad referencial; la navegación es de solo lectura (`insertable = false, updatable = false`) y la escritura va por el id | Los módulos no se pueden separar en bases distintas sin quitar estas relaciones | Guardar solo el id y quitar la entidad referenciada; la integridad pasaría a la aplicación |

Pares de entidades con clave foránea entre módulos: `ListingJpaEntity` -> `SupplierJpaEntity`; `OrderJpaEntity` -> `ClientJpaEntity`; `OrderDetailJpaEntity` -> `ListingJpaEntity`; `QuoteRequestJpaEntity` -> `ClientJpaEntity` y `ListingJpaEntity`; `ComparisonJpaEntity` -> `ClientJpaEntity`; `ReviewJpaEntity` -> `ClientJpaEntity`; `PointsMovementJpaEntity` -> `UserJpaEntity`. Además `SupplierJpaEntity` extiende `UserJpaEntity`.

Sin dependencia de clases de dominio de otro módulo: `orders`, `reviews` y `loyalty` (usan servicios de aplicación y sus respuestas, como `ListingSummary`) y `quotes`, cuyo dominio y aplicación no conocen otros módulos: solo los toca `QuoteReferencesAdapter`. En los cuatro, las entidades JPA sí referencian a las de otro módulo, como se lista arriba.

## Lenguaje ubicuo

Las mismas palabras se usan al hablar, en el código y en la base de datos; el código está en inglés y el negocio en español, y cada tabla da la equivalencia.

### `catalog`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Publicación | `Listing` | Lo que un proveedor ofrece: producto o servicio | Nombre obligatorio, precio no negativo, con categoría y proveedor; nace `ACTIVE` |
| Producto | `Product` | Publicación con marca, modelo, stock y especificaciones | Stock no negativo; no se puede descontar más stock del que hay |
| Servicio | `TechService` | Publicación con tarifa, cobertura, modalidad y duración estimada | Debe tener `ServicePricing` |
| Categoría | `Category`, `CategoryKind` | Agrupa publicaciones; es de producto (`PRODUCT`) o de servicio (`SERVICE`) | Id y tipo obligatorios; nace activa; el nombre no puede estar vacío ni repetirse |
| Especificación | `Specification` | Característica de un producto: nombre, valor y unidad opcional | Nombre y valor obligatorios; un producto no repite el nombre |
| Stock | `stock` en `Product` | Unidades disponibles | `decreaseStock` falla con `ConflictException` si la cantidad supera el stock |
| Precio | `price` en `Listing`, `ServicePricing` | Monto de la publicación; en servicios, cómo se cobra: `FIXED` (fijo), `FROM` (desde) o `HOURLY` (por hora) | Nunca negativo |

### `quotes`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Solicitud de cotización | `QuoteRequest` | Pedido de un cliente a una publicación, con cantidad y requerimiento | Cantidad mínima 1; cliente, publicación y requerimiento obligatorios; nace `SENT` |
| Cotización | `Quote` | Respuesta del proveedor: fecha de emisión, vigencia, montos, condiciones y notas | Vigencia mínima 1 día; condiciones obligatorias; solo se responde una solicitud `SENT` |
| Monto | `QuoteAmounts` | Subtotal, IGV y total | IGV = 18 % del subtotal redondeado a 2 decimales (`HALF_UP`); total = subtotal + IGV; subtotal mayor que 0, máximo 9999999.99 y hasta 2 decimales |
| Vigencia | `validityDays`, `validUntil()` | Días en que la cotización sigue vigente | Vale hasta `issueDate` + días, inclusive; después de esa fecha está vencida |
| Comparación | `Comparison` | Lista de productos que un cliente pone lado a lado | Hasta 4 productos (`MAX_PRODUCTS`), sin repetir |
| Cuadro comparativo | `Comparison.buildTable`, `ProductSpecification` | Una fila por especificación y una columna por producto | Necesita al menos 2 productos (`MIN_PRODUCTS`); si un producto no tiene la especificación, la celda lleva `-` |

### `suppliers`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Proveedor | `Supplier` | Vendedor con razón social, RUC, región, distrito y año de inicio | Nombre obligatorio; el año de inicio no puede ser futuro; es también un `User` |
| RUC | `ruc` | Registro único de contribuyente | Exactamente 11 dígitos |
| Revisión | `Supplier.review`, `SupplierService.reviewSupplier` | Decisión del administrador sobre el estado del proveedor | Fija el estado, la nota y la fecha de hoy; la expone `AdminSupplierController` |
| Nota de revisión | `reviewNote`, `reviewedOn` | Motivo y fecha de la última revisión | Si no hay nota queda vacía |
| Verificado | `SupplierStatus.VERIFIED`, `isVerified()` | Proveedor aprobado | Solo es un estado; ninguna regla lo exige para publicar |
| Suspendido | `SupplierStatus.SUSPENDED`, `isSuspended()` | Proveedor bloqueado | No puede publicar ni editar (`SupplierService`) y `quotes` rechaza sus publicaciones |

### `orders`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Pedido | `Order` | Compra de un cliente, con fecha, total y método de pago | Debe tener al menos un detalle; total no negativo; `Order.place` suma los subtotales y redondea a 2 decimales |
| Detalle | `OrderDetail` | Línea del pedido: publicación, nombre, cantidad, precio unitario y subtotal | Cantidad mayor que 0; una publicación no se repite en el mismo pedido |
| Método de pago | `PaymentMethod` | `TRANSFER`, `CASH` o `CARD` | Obligatorio |
| Puntos ganados | `Order.earnedPoints()` | Puntos que da la compra | 1 punto por cada 10 soles del total, redondeado hacia abajo; se suman al cliente si son más de 0 |

### `reviews`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Reseña | `Review` | Opinión de un cliente sobre un destino | Cliente, destino y fecha obligatorios; comentario de hasta 1000 caracteres; un cliente reseña una sola vez cada destino |
| Calificación | `rating` | Nota entera | De 1 a 5 |
| Destino | `targetId` | Id de lo reseñado: una publicación o un proveedor | Debe existir como publicación o como proveedor (`ReviewService.publish`) |
| Promedio | `TargetReviews` | Promedio de calificaciones del destino | Redondeado a 1 decimal; sin reseñas no hay promedio (`null`) |

### `loyalty`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Cuenta de puntos | `PointsAccount` | Los movimientos de un cliente | El saldo (`balance()`) es la suma de los puntos de sus movimientos; solo clientes tienen cuenta |
| Movimiento | `PointsMovement`, `MovementType` | Variación de puntos; `EARN` si es positiva y `REDEEM` si es negativa | Los puntos no pueden ser 0; `earn` exige puntos mayores que 0 |
| Beneficio | `Benefit` | Premio que se obtiene con puntos, con un costo | Costo mayor que 0 |
| Canje | `PointsAccount.redeem` | Cambiar puntos por un beneficio | Cada beneficio se canjea una sola vez; el saldo debe cubrir el costo |

Los puntos se ganan por compra (ver `orders`) y 50 por cada reseña (`ReviewService.REVIEW_POINTS`).

### `iam`

| Término | En el código | Qué significa | Regla principal |
|---|---|---|---|
| Usuario | `User` | Persona con cuenta: nombre, apellido, correo, contraseña y teléfono | Correo con `@`; contraseña de al menos 8 caracteres |
| Cliente | `Client` | Usuario que compra, cotiza, reseña y acumula puntos | DNI opcional, pero si se da son 8 dígitos |
| Administrador | `Administrator` | Usuario que gestiona la plataforma | Cargo obligatorio |
| Rol | `Role` | `CLIENT`, `SUPPLIER` o `ADMIN` | Un proveedor inicia sesión con el rol `SUPPLIER` |
| Sesión | `Session` | Quién inició sesión: id, nombre, correo, rol y, si es proveedor, `supplierId` | `AuthService` la arma al registrar o iniciar sesión |

### Palabras que cambian según el contexto

| Palabra | Contexto y significado |
|---|---|
| Proveedor | `iam`: rol (`SUPPLIER`) y cuenta que inicia sesión. `suppliers`: vendedor con RUC y estado de revisión (`Supplier`). `catalog`: solo un id, `supplierId`, y su nombre para buscar |
| Producto | `catalog`: `Product`, con precio, stock y especificaciones. `quotes`: un id dentro de una `Comparison` y las columnas de su cuadro (`ProductSpecification`) |
| Precio | `catalog`: `price`, vigente y editable. `orders`: `unitPrice` en `OrderDetail`, copia fija del precio al comprar. `quotes`: subtotal que ofrece el proveedor más IGV (`QuoteAmounts`) |
| Cliente | `iam`: la cuenta `Client`. En el resto: solo un `clientId` o `userId` |
| Estado | Cada contexto tiene su propio enum: `ListingStatus`, `SupplierStatus`, `QuoteRequestStatus`; no se mezclan |

### Estados y eventos

| Objeto | Estados | Cómo cambia |
|---|---|---|
| `QuoteRequest` (`QuoteRequestStatus`) | `SENT`, `ANSWERED`, `EXPIRED` | `SENT` al crearse; `answer` lo pasa a `ANSWERED` (solo desde `SENT`); `expire` lo pasa a `EXPIRED` (solo desde `ANSWERED` y con la vigencia ya pasada). Además `statusOn` informa `EXPIRED` sin guardarlo cuando una `ANSWERED` ya venció |
| `Supplier` (`SupplierStatus`) | `PENDING`, `VERIFIED`, `SUSPENDED` | `PENDING` al registrarse (`SupplierService.registerSupplier`); `review` lo cambia a cualquiera de los tres, sin restricción de orden |
| `Listing` (`ListingStatus`) | `ACTIVE`, `PAUSED`, `ARCHIVED` | `CatalogService` siempre crea `ACTIVE` y el campo es `final`: ningún código cambia el estado después, así que `PAUSED` y `ARCHIVED` hoy no se alcanzan desde la aplicación. Solo `ACTIVE` se puede pedir o cotizar |
| `Category` (`active`) | activa / inactiva | Nace activa; `SetCategoryActiveCommand` llama a `activate` o `deactivate` |

```mermaid
stateDiagram-v2
    [*] --> SENT
    SENT --> ANSWERED: answer
    ANSWERED --> EXPIRED: expire (vigencia vencida)
    EXPIRED --> [*]
```

| Evento | Cuándo se publica | Quién lo escucha | Qué hace |
|---|---|---|---|
| `QuoteRequestedEvent` | Al guardar una solicitud nueva (`announceRequested` en `QuoteRequestCommandHandler`) | `QuoteRequestEventHandler` | Escribe en el log: id, cliente y publicación |
| `QuoteAnsweredEvent` | Al responder la solicitud (`QuoteRequest.answer`) | `QuoteRequestEventHandler` | Escribe en el log: id, cliente y total |
| `CategoryCreatedEvent` | Al crear una categoría (`Category.create`) | `CategoryCreatedEventHandler` | Escribe en el log: id y nombre |

Hoy los tres oyentes solo registran en el log; no disparan otro proceso. Vencer una solicitud (`expire`) no publica evento.

Cómo viajan: el agregado, que hereda de `AbstractDomainAggregateRoot`, guarda sus eventos con `registerDomainEvent`; el handler de comandos llama a `DomainEventDispatcher.dispatch` y `SpringDomainEventDispatcher` los publica con `ApplicationEventPublisher` después del commit de la transacción (exige una activa). `CategoryCommandHandler` usa el mismo mecanismo que `QuoteRequestCommandHandler`.
