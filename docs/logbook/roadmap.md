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
(RM-001 a RM-018). El plan 11 del macro plan lo conectó a la API (RM-040 a RM-049) y ya no usa datos mock.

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
  Los datos de ejemplo son del usuario `demo-client`. Un `userId` que no es de un cliente da `404`.
- CORS se configura en un solo lugar (`shared/infrastructure/web/CorsConfiguration`), con el origen del front en `tecnolink.cors.allowed-origins`.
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
| 7 | `reviews` (Esperanza) | Reseñas (+50 puntos) | RM-022 | Hecho |
| 7.1 | `suppliers` (Esperanza) | Reputación del proveedor tomada de sus reseñas (se borra la guardada) | RM-038 | Hecho |
| 7.2 | `suppliers`, `loyalty` (Esperanza) | Calidad al nivel de `quotes`: Swagger, tests, usuario validado y sin código muerto | RM-039 | Hecho |
| 8 | `quotes` (Esteban) | Cotizaciones y comparador | RM-023 | Hecho |
| 9 | `orders` (Leyla) | Compra simulada (+ puntos) | RM-024 | Hecho |
| 10 | `iam` (Benjamin) | Registro e inicio de sesión | RM-028 | Hecho |
| 11 | Front (Esteban) | Conectar `apps/web` a la API: ver "Macro plan 11" | RM-040 a RM-049 | Hecho |
| 12 | Tests e2e (Esteban) | Pruebas de punta a punta con Playwright: ver "Macro plan 12" | RM-050 a RM-057 | En progreso |

Fuera de este plan: RM-029 (MySQL, APF3; en progreso) y RM-030 (Spring Security, entrega final).

Usuario de cada petición (decidido en el plan 6): va en la ruta, `/api/v1/users/{userId}/...`, leído con
`@PathVariable`. Los datos de ejemplo (movimientos, compras) son del usuario `demo-client`. Un `userId` que no es de
un cliente da `404`.

## Macro plan 11: conectar el front

Decisiones (2026-11-27): las páginas públicas piden a la API con `await fetch` desde el servidor y las del usuario
desde el navegador (por eso CORS); el cambio de rol entra con los usuarios demo del seed; cada formulario muestra su
propio mensaje en español según el código HTTP, nunca el texto de la API; el front se prueba como servicio `web` de
`apps/docker`; el mock se borra al final (RM-049). El carrito sigue en el navegador.

| # | RM | Funcionalidad | Depende de | Estado |
|---|---|---|---|---|
| 1 | RM-040 | Base: CORS, cliente `src/lib/api.ts` y el front en Docker | — | Hecho |
| 2 | RM-041 | Sesión contra `iam` | RM-040 | Hecho |
| 3 | RM-042 | Catálogo público | RM-040 | Hecho |
| 4 | RM-043 | Reseñas | RM-041, RM-042 | Hecho |
| 5 | RM-044 | Cotizaciones y comparador del cliente | RM-041, RM-042 | Hecho |
| 6 | RM-045 | Pedidos | RM-041, RM-042 | Hecho |
| 7 | RM-046 | Puntos y beneficios | RM-041 | Hecho |
| 8 | RM-047 | Panel del proveedor | RM-041, RM-042, RM-044 | Hecho |
| 9 | RM-048 | Panel del administrador | RM-041 | Hecho |
| 10 | RM-049 | Limpieza del mock | RM-040 a RM-048 | Hecho |

## Macro plan 12: tests de punta a punta con Playwright

Decisiones (2026-11-28): los tests viven en `apps/e2e`, paquete propio con su lockfile; corren en un contenedor con
la imagen oficial de Playwright, como servicio de `apps/docker` bajo el profile `e2e`, contra `web` y `api`; antes
de cada archivo de test se recarga `scripts/seed.sql`, así que usan las cuentas demo y corren en serie; solo
Chromium, escritorio y un proyecto móvil; selectores por rol y texto visible, sin `data-testid`; video solo al
fallar, salvo los recorridos de RM-057, que siempre graban. Cada RM crea sus propios datos de partida y no depende
de otro test.

| # | RM | Funcionalidad | Depende de | Estado |
|---|---|---|---|---|
| 1 | RM-050 | Base: `apps/e2e`, servicio en compose, recarga del seed, login por rol y un test de humo | — | Hecho |
| 2 | RM-051 | Público: búsqueda y filtros, fichas, perfil del proveedor, comparador, carrito y links del pie | RM-050 | Abierto |
| 3 | RM-052 | Cuenta: registro de cliente y proveedor, login, menú y cambio de rol, guardas de rol | RM-050 | Abierto |
| 4 | RM-053 | Cliente: checkout, mis compras, reseña, cotizaciones y puntos | RM-050 | Abierto |
| 5 | RM-054 | Proveedor: panel, publicar y editar, responder cotizaciones | RM-050 | Abierto |
| 6 | RM-055 | Administrador: categorías y revisión de proveedores | RM-050 | Abierto |
| 7 | RM-056 | Transversal: móvil sin desborde (HU-20) y errores sin conexión | RM-051 a RM-055 | Abierto |
| 8 | RM-057 | Videos por rol para la sustentación | RM-053 a RM-055 | Abierto |

## [RM-029] Persistencia en MySQL (APF3)
- **Objetivo:** pasar los repositorios en memoria a Spring Data JPA + MySQL con las 4 piezas del profesor
  (entity, JpaRepository, assembler, adapter) sin tocar el dominio ni los controllers, y dejar los scripts
  de creación y carga inicial en `/scripts`, como pide la rúbrica.
- **Avance:** todos los módulos ya persisten con JPA en MySQL (las tablas las crea Hibernate con `ddl-auto=update`).
  MySQL se levanta con Docker Compose desde `apps/docker` y los datos de prueba están en `scripts/seed.sql`.
  Falta el script de creación de las tablas en `/scripts`.
- **Hecho cuando:** con MySQL levantado y los scripts aplicados, todos los endpoints de RM-020 a RM-028 responden igual que en memoria y los datos sobreviven a un reinicio.
- **Fecha:** 2026-10-02 · **Estado:** En progreso

## [RM-030] Seguridad con Spring Security y JWT (entrega final)
- **Objetivo:** proteger la API: el login devuelve un JWT, el usuario actual sale del token, y cada ruta exige
  su rol (`/admin/**` solo admin; publicar y responder cotizaciones solo el proveedor dueño; pedidos, puntos y
  cotizaciones propias solo el cliente). El catálogo, los proveedores y las reseñas siguen siendo públicos en lectura.
- **Hecho cuando:** sin token, las rutas protegidas dan 401; con el rol equivocado dan 403; con el rol correcto responden.
- **Fecha:** 2026-10-02 · **Estado:** Abierto

> Las entradas de esta página y el macro plan vienen del repo `TecnoLink-backend` del grupo, importado en `apps/api` el 2026-11-07. Se renumeraron a continuación de las del front: `RM-n` pasó a `RM-(n+18)`.
