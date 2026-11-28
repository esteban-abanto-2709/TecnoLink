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
| 11 | Front (Esteban) | Conectar `apps/web` a la API: ver "Macro plan 11" | RM-040 a RM-049 | En progreso |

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
| 1 | RM-040 | Base: CORS, cliente `src/lib/api.ts` y el front en Docker | — | En progreso |
| 2 | RM-041 | Sesión contra `iam` | RM-040 | Pendiente |
| 3 | RM-042 | Catálogo público | RM-040 | Pendiente |
| 4 | RM-043 | Reseñas | RM-041, RM-042 | Pendiente |
| 5 | RM-044 | Cotizaciones y comparador del cliente | RM-041, RM-042 | Pendiente |
| 6 | RM-045 | Pedidos | RM-041, RM-042 | Pendiente |
| 7 | RM-046 | Puntos y beneficios | RM-041 | Pendiente |
| 8 | RM-047 | Panel del proveedor | RM-041, RM-042, RM-044 | Pendiente |
| 9 | RM-048 | Panel del administrador | RM-041 | Pendiente |
| 10 | RM-049 | Limpieza del mock | RM-040 a RM-048 | Pendiente |

## [RM-040] Base para conectar el front
- **Objetivo:** CORS en la API, cliente `src/lib/api.ts` (errores y enums), variables `API_URL` (servidor) y
  `NEXT_PUBLIC_API_URL` (navegador), y el front como servicio `web` de `apps/docker`.
- **Hecho cuando:** con `docker compose up`, `localhost:3000` carga y una llamada desde el navegador a
  `localhost:8080` pasa CORS; un origen distinto se rechaza.
- **Fecha:** 2026-11-27 · **Estado:** En progreso

## [RM-041] Sesión contra `iam`
- **Objetivo:** `/login` y `/register` usan `POST /auth/login` y el registro de cliente y proveedor; `switchRole`
  entra con los usuarios demo del seed (`demo-client`, `techperu`, `demo-admin`). `lib/session.ts` guarda el
  `userId`, el rol y el `supplierId` reales.
- **Hecho cuando:** entrar con `cliente@tecnolink.pe` / `demo1234` o cambiar de rol deja el `userId` real en la
  sesión, y unas credenciales malas muestran un error en español.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-042] Catálogo público
- **Objetivo:** `/search`, `/products/[id]`, `/services/[id]`, `/suppliers/[id]` y las categorías leen de la API con
  `await` en componentes servidor.
- **Hecho cuando:** la búsqueda y las fichas muestran los datos del seed, y un id inexistente da la página 404 del front.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-043] Reseñas
- **Objetivo:** `ReviewList` y `Rating` leen `GET /reviews?targetId=`; publicar usa `POST /reviews` con el `userId`
  de la sesión.
- **Hecho cuando:** una reseña nueva aparece en la ficha y suma 50 puntos, y una segunda del mismo cliente muestra el error.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-044] Cotizaciones y comparador del cliente
- **Objetivo:** `/quotes`, `/quotes/new` y `/compare` usan `/quote-requests` y `/comparisons`; el comparador guarda en
  el navegador solo el id de la comparación del cliente.
- **Hecho cuando:** una cotización solicitada aparece en `/quotes`, y el cuadro de `/compare` sale de
  `/comparisons/{id}/table`.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-045] Pedidos
- **Objetivo:** `/checkout` usa `POST /users/{userId}/orders` con el método de pago elegido y `/orders` lee el `GET`;
  el carrito sigue en el navegador.
- **Hecho cuando:** comprar el carrito crea un pedido `TL-AAAA-####` que aparece en `/orders` con sus puntos.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-046] Puntos y beneficios
- **Objetivo:** `/points` lee `GET /users/{userId}/points` y `GET /benefits`, y canjea con `POST .../redemptions`.
- **Hecho cuando:** el saldo coincide con la API, canjear lo descuenta y un canje sin saldo muestra el error.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-047] Panel del proveedor
- **Objetivo:** el registro de proveedor, `/supplier/listings` (publicar y editar con especificaciones) y
  `/supplier/quotes` (responder) usan las rutas de `suppliers` y `quotes`.
- **Hecho cuando:** un producto publicado aparece en la búsqueda pública con su ficha, y una cotización respondida la
  ve el cliente.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-048] Panel del administrador
- **Objetivo:** `/admin/categories` y `/admin/suppliers` usan `/admin/categories` y `/admin/suppliers`.
- **Hecho cuando:** desactivar una categoría la saca de la búsqueda y suspender un proveedor le impide publicar.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [RM-049] Limpieza del mock
- **Objetivo:** borrar los datos de `src/data/catalog.ts` y los stores que la API reemplazó (el carrito se queda),
  cerrar TD-002 y actualizar `CLAUDE.md` (las reglas de prototipo con datos mock dejan de aplicar).
- **Hecho cuando:** ningún archivo de `apps/web` lee datos de `src/data/catalog.ts`, `pnpm build` pasa y la demo de
  punta a punta corre con Docker.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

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
