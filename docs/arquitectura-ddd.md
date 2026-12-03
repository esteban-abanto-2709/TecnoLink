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
