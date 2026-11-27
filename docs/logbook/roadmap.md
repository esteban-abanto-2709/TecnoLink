# Roadmap

Trabajo comprometido: lo que sí se va a hacer. Código `RM-###` (nunca se reutiliza).
Al terminar una tarea se mueve al changelog y se borra de aquí.

**Formato de cada entrada:**
- **Objetivo:** qué se quiere lograr.
- **Hecho cuando:** criterio claro de finalización.
- **Fecha** y **Estado** (Abierto / En progreso).

---

**Front (cumplido):** prototipo web navegable de punta a punta en `apps/web`, con datos mock,
que permite recorrer las experiencias completas de cliente, proveedor y administrador
(RM-001 a RM-018). Lo siguiente del front es conectarlo a la API (plan 11 del macro plan).

**Meta de la API:** la API REST que necesita el frontend (`apps/web`) para dejar los datos mock.
Los endpoints salen de lo que hoy resuelven `src/data/catalog.ts` y los stores de `src/lib/*.ts`.
El contrato JSON usa los **mismos nombres de campos** que `src/data/types.ts`, para que el front
solo cambie de dónde lee y no cómo.

Criterios de toda la API:
- Prefijo `/api/v1`. JSON en inglés; los textos que ve el usuario se quedan en el front.
- Arquitectura DDD + hexagonal: cada módulo con `domain/`, `application/`, `infrastructure/` e `interfaces/rest/`.
  Se sigue el buen estándar de Spring Boot; el estilo del profesor ya no obliga.
- **APF2 (semana 8):** datos sintéticos en repositorios en memoria, cargados con el mismo contenido de `catalog.ts`.
  **APF3 (semana 12):** MySQL con Spring Data (hoy todos los módulos ya persisten así, ver RM-029).
  **Final (semana 18):** Spring Security.
- **Lo del curso es la base, no el límite.** Se puede usar lo que no se vio en clase si se entiende y se sabe
  explicar. Swagger UI es parte del curso (semana 11) y la sustentación se hace con él.
- Errores como en el lab de la semana 6: `NotFoundException` → `404 {"error": ...}`, validación →
  `400 {"errors": [...]}`, reglas de dominio (`IllegalArgumentException`) → `400 {"error": ...}`, y conflictos de
  estado (`IllegalStateException`) → `409 {"error": ...}`, agregado con el módulo `quotes`.
- El usuario va **en la ruta**: `/api/v1/users/{userId}/...` (puntos, compras, cotizaciones del cliente).
  Los datos de ejemplo son del usuario `demo-client`. Hasta RM-028 cualquier `userId` es válido.
- CORS se agrega al conectar el front, con `@CrossOrigin` en los controllers.
- Se quedan en el cliente (`localStorage`), sin endpoint: **carrito** (`lib/cart.ts`) y el cambio de rol del menú
  (`switchRole`, propio del prototipo). El comparador sí tiene API: `/comparisons` del módulo `quotes` (RM-023).
- Ids: se exponen los mismos ids **string tipo slug** del front (`"laptops"`, `"techperu"`), para no tocar el front.
- Enums en mayúsculas, como los del profesor (`PRODUCT`, `FIXED`, `SENT`...). La capa `src/data` del front los
  pasa a minúsculas al conectarse.

## Macro plan

Cada fila es un plan; cada paso de un plan es un commit. Se avanza en este orden porque
cada módulo usa lo del anterior. Los dueños son los de [`responsabilidades.md`](../responsabilidades.md).

| # | Módulo (dueño) | Plan | RM | Estado |
|---|---|---|---|---|
| 1 | `shared` (Esteban) | Base compartida: manejo de errores | RM-019 | Hecho |
| 2 | `catalog` (Carlos) | Lectura del catálogo: categorías, producto, servicio, búsqueda | RM-020 | Hecho |
| 3 | `catalog` (Carlos) | Escrituras del catálogo: (1) admin de categorías · (2) crear y editar productos y servicios | RM-027 (categorías) | Hecho |
| 4 | `suppliers` (Esperanza) | Proveedores: perfil, su oferta y el nombre del proveedor en la búsqueda | RM-021 | Hecho |
| 5 | `suppliers` (Esperanza) | Publicaciones del proveedor y verificación por el admin | RM-026 + RM-027 (proveedores) | Hecho |
| 6 | `loyalty` (Esperanza) | Puntos y beneficios. Antes que reseñas y compras, porque ambas suman puntos | RM-025 | Hecho |
| 7 | `reviews` (Esperanza) | Reseñas (+50 puntos) | RM-022 | En progreso |
| 7.1 | `suppliers` (Esperanza) | Reputación del proveedor calculada de sus reseñas | RM-038 | Pendiente |
| 7.2 | `suppliers`, `loyalty` (Esperanza) | Calidad al nivel de `quotes`: Swagger, tests, usuario validado y sin código muerto | RM-039 | Pendiente |
| 8 | `quotes` (Esteban) | Cotizaciones y comparador | RM-023 | Hecho |
| 9 | `orders` (Leyla) | Compra simulada (+ puntos) | RM-024 | Parcial: dominio y JPA; faltan servicio y endpoints |
| 10 | `iam` (Benjamin) | Registro e inicio de sesión | RM-028 | Hecho |
| 11 | Front (Esteban) | Conectar `apps/web` a la API, aplicando [`api.md`](../api.md), y CORS con `@CrossOrigin` | — | Pendiente |

Fuera de este plan: RM-029 (MySQL, APF3; en progreso) y RM-030 (Spring Security, entrega final).

Usuario de cada petición (decidido en el plan 6): va en la ruta, `/api/v1/users/{userId}/...`, leído con
`@PathVariable`. Los datos de ejemplo (movimientos, compras) son del usuario `demo-client`. Hasta RM-028 cualquier
`userId` es válido (uno desconocido tiene 0 puntos y nada registrado).

## [RM-022] Reseñas y valoraciones
- **Objetivo:** reemplazar `reviewsFor`, `ratingFor` y el store `lib/reviews.ts` (`ReviewList`, `Rating`,
  `ReviewDialog`, `SupplierReviewDialog`). `targetId` puede ser un producto, un servicio o un proveedor.

  | Método | Ruta | Body / Respuesta |
  |---|---|---|
  | GET | `/api/v1/reviews?targetId={id}` | `{ reviews: Review[], average: number \| null }`, con el promedio redondeado a 1 decimal |
  | POST | `/api/v1/reviews` | `{ targetId, rating, comment }` → `201 Review`. El autor es el usuario actual |

  Reglas: el autor va como `clientId` en el body y debe ser un cliente (`400` si no). El destino debe existir
  (`400` si no). Una reseña por cliente y por destino, con restricción única en la base (`409` si repite). Cada
  reseña trae `author`, el nombre del cliente, sacado de `AuthService`. Publicar una reseña suma **50 puntos**
  (`REVIEW_POINTS`, ver RM-025) con la descripción `Reseña de {nombre del destino}`.
- **Hecho cuando:** una reseña creada aparece en el GET de su destino, el promedio cambia y no se puede reseñar dos veces lo mismo.
- **Fecha:** 2026-10-02 · **Estado:** En progreso (2026-11-27)

## [RM-038] Reputación del proveedor calculada de sus reseñas
- **Objetivo:** que `Supplier.reputation` deje de ser un número guardado y sea el promedio de las reseñas del
  proveedor (`ReviewService`), igual que `ratingFor` en el front. Una sola fuente de verdad.
- **Prerequisito:** RM-022.
- **Hecho cuando:** reseñar un proveedor cambia su reputación en `GET /suppliers/{id}`, y la columna `reputation` ya no existe.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-039] Calidad de `suppliers` y `loyalty`
- **Objetivo:** dejar ambos módulos al nivel de `quotes` e `iam`: interfaces de Swagger, tests de dominio y servicio,
  `loyalty` valida al usuario con `AuthService` (hoy acepta cualquier `userId`), se borran `LoyaltyAccount`,
  `LoyaltyLevel` y los repositorios en memoria (TD-009), y queda la tabla de "qué hace cada clase" de los tres
  módulos de Esperanza en `responsabilidades.md` (`CuentaFidelizacion` → `PointsSummary`).
- **Prerequisito:** RM-038, para que la tabla incluya lo final.
- **Hecho cuando:** Swagger documenta todos sus endpoints, un `userId` desconocido da `404` en puntos y no queda código sin uso.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-024] Pedidos: compra simulada
- **Objetivo:** reemplazar `placeOrder` y `useOrders` de `lib/orders.ts` (`/checkout`, `/orders`).
  Sin pasarela de pago: el pedido se registra como hecho.

  | Método | Ruta | Body / Respuesta |
  |---|---|---|
  | POST | `/api/v1/orders` | `{ lines: [{ itemId, quantity }] }` → `201 Order` (`id, date, lines[{itemId, name, quantity, price}], total, pointsEarned`) |
  | GET | `/api/v1/orders` | `Order[]` del cliente actual, del más reciente al más antiguo |

  El **servidor** toma nombre y precio del catálogo (no confía en el precio que manda el cliente), calcula `total`,
  `pointsEarned = floor(total / 10)` (`pointsFor`) y genera el código `TL-AAAA-####`.
- **Hecho cuando:** un pedido creado aparece en `/orders` con el total y los puntos correctos, y un `itemId` inexistente da 400.
- **Fecha:** 2026-10-02 · **Estado:** Abierto

## [RM-029] Persistencia en MySQL (APF3)
- **Objetivo:** pasar los repositorios en memoria a Spring Data JPA + MySQL con las 4 piezas del profesor
  (entity, JpaRepository, assembler, adapter) sin tocar el dominio ni los controllers, y dejar los scripts
  de creación y carga inicial en `/scripts`, como pide la rúbrica.
- **Avance:** todos los módulos ya persisten con JPA en MySQL (las tablas las crea Hibernate con `ddl-auto=update`).
  MySQL se levanta con Docker Compose desde `apps/docker` y los datos de prueba están en `scripts/seed.sql`.
  Faltan: el script de creación de las tablas en `/scripts` y borrar los repositorios en memoria que quedaron sin
  uso (TD-009).
- **Hecho cuando:** con MySQL levantado y los scripts aplicados, todos los endpoints de RM-020 a RM-028 responden igual que en memoria y los datos sobreviven a un reinicio.
- **Fecha:** 2026-10-02 · **Estado:** En progreso

## [RM-030] Seguridad con Spring Security y JWT (entrega final)
- **Objetivo:** proteger la API: el login devuelve un JWT, el usuario actual sale del token, y cada ruta exige
  su rol (`/admin/**` solo admin; publicar y responder cotizaciones solo el proveedor dueño; pedidos, puntos y
  cotizaciones propias solo el cliente). El catálogo, los proveedores y las reseñas siguen siendo públicos en lectura.
- **Hecho cuando:** sin token, las rutas protegidas dan 401; con el rol equivocado dan 403; con el rol correcto responden.
- **Fecha:** 2026-10-02 · **Estado:** Abierto

> Las entradas de esta página y el macro plan vienen del repo `TecnoLink-backend` del grupo, importado en `apps/api` el 2026-11-07. Se renumeraron a continuación de las del front: `RM-n` pasó a `RM-(n+18)`.
