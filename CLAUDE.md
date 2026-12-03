# CLAUDE.md

Guía para Claude Code en este repositorio.

## Qué es TecnoLink

Plataforma web que centraliza equipos y servicios tecnológicos de proveedores de
Lima Metropolitana: buscar, comparar, cotizar y comprar en un solo lugar.
Proyecto del curso Marcos de Desarrollo Web. Ver [README.md](README.md) para el
panorama y `docs/logbook/` para el estado.

**Al empezar cualquier conversación, leer primero
[`docs/informe-marcos-de-desarrollo-web.md`](docs/informe-marcos-de-desarrollo-web.md).**
Ahí está la idea completa del proyecto: problema, actores, módulos, alcance, Lean
Canvas y las 20 historias de usuario. Es el punto de partida, no un anexo.

**Etapa actual.** El front (`apps/web`) está integrado con la API (`apps/api`),
que persiste en MySQL: el plan 11 del macro plan de
[`docs/logbook/roadmap.md`](docs/logbook/roadmap.md) quitó los datos mock. Sin
pasarela de pago ni Spring Security todavía (RM-030). No hay app móvil.

## Estructura

- `apps/web/` — app **Next.js autónoma**. Tiene su propio lockfile y
  `node_modules`; **NO es un monorepo pnpm**.
- `apps/api/` — API **Spring Boot** (Maven). Antes vivía en el repo
  `TecnoLink-backend` del grupo; se trajo con su historial. Al trabajar en él,
  seguir la sección **API (`apps/api`)** de este archivo.
- `apps/e2e/` — tests de punta a punta con Playwright, paquete pnpm propio que
  corre en el contenedor `e2e` de `apps/docker` (macro plan 12).
- `apps/docker/` — Docker Compose con la API y su MySQL (`compose.yaml` base +
  `compose.override.yaml` de desarrollo, `compose.prod.yaml` de despliegue, `.env` por máquina). Ver su `README.md`.
- `docs/` — material conceptual del proyecto, en markdown.
- `docs/api.md` — endpoints, lo que cambia en el front al conectarse y contratos
  entre módulos de la API.
- `docs/modelo-datos.md` — tablas de MySQL de cada módulo de la API.
- `docs/responsabilidades.md` — dueño de cada módulo de la API (cada integrante
  expone el suyo) y equivalencia entre el diagrama de clases y el código.
- `docs/originales/` — los entregables tal cual salen del grupo (`.docx`, `.pdf`).
  No se editan acá; son el original.
- `docs/logbook/` — seguimiento del proyecto (ver abajo).

**Al agregar una ruta, agregarla también al mapa del pie de página**
(`src/components/site-footer.tsx`). Es cómo el equipo descubre las pantallas,
y `pnpm check` falla si alguna queda fuera.

## Documentos derivados — regla dura

Cada documento de `docs/originales/` tiene su gemelo en markdown en `docs/`, con el
**mismo nombre base**:

```
docs/originales/informe-marcos-de-desarrollo-web.docx   ← original, lo edita el grupo
docs/informe-marcos-de-desarrollo-web.md                ← derivado, lo lee Claude
```

**Si el original se actualiza, el `.md` se regenera en el mismo commit.** Un `.md`
desfasado es peor que no tenerlo: es la fuente que se lee al arrancar. El markdown
nunca se edita por su cuenta para "mejorarlo" — refleja el original, y si algo del
original está mal, se corrige el original.

## Comandos (dentro de `apps/web`)

- `pnpm build` — build de producción; **es la forma de validar** (corre el
  type-check de Next). `pnpm lint` solo revisa estilo, no tipos.
- `pnpm check` — verifica los formatos (`formatDate`, `formatServicePrice`,
  `isValidRuc`) y que el mapa del pie de página cubra **todas** las rutas, una a
  una. Correrlo al agregar una ruta.
- Probar de punta a punta: el front corre como servicio `web` de `apps/docker`
  (`localhost:3000`) junto a la API y MySQL; mismo procedimiento de Docker y seed
  que la sección API.
- Tests e2e (`apps/e2e`, Playwright): desde `apps/docker`,
  `docker compose up -d --build --wait` y luego
  `docker compose --profile e2e run --rm --build e2e`. Cada spec empieza con
  `test.beforeAll(resetDatabase)` (vacía las tablas y carga el seed, porque el seed
  usa `INSERT IGNORE`) y entra con `signInAs(page, role)`. Ojo con los locators:
  `ButtonLink` queda con rol `button` al hidratar (no `link`), y el header repite
  textos de la página ("Crear cuenta", el buscador), así que se acota con
  `getByRole("banner")` o `getByRole("main")`. Bajar con
  `docker compose --profile e2e down -v`.
- **No levantar el dev server** (`pnpm dev`); la validación se hace con `build`.

## Commits en este proyecto (reemplaza a "Git es mío" del CLAUDE.md global)

- **Claude commitea cada paso.** La subsesión ejecuta y nunca toca git. El orquestador revisa el diff y corre las
  verificaciones (y la prueba de punta a punta con Docker en el último paso). Si todo está bien, hace
  `git add <solo los archivos del paso>` y `git commit -m "tipo(app/módulo): ..."`.
- **Sin atribuciones:** nada de `Co-Authored-By` ni menciones a Claude. El commit sale como si lo hiciera Esteban.
- **Sigue al siguiente paso sin esperar** y, al terminar la funcionalidad, entrega la lista de commits. Esteban los
  revisa y hace el push.
- **Nunca** `git add -A`/`.`, push, pull, merge, rebase, reset, stash ni ramas. Si un paso no pasa la revisión y no se
  corrige dentro de su alcance, no se commitea: Claude se detiene y avisa.
- **`CLAUDE.md` se commitea como cualquier archivo:** si un paso lo modifica, va en el mismo commit.

## API (`apps/api`)

El avance por módulo está en el macro plan de `docs/logbook/roadmap.md`.

### Reglas de trabajo

- **Lo del curso es la base, no el límite** (clases y labs resumidos en `marcos-de-desarrollo-web/procesado/`). Se
  puede usar lo que no se vio en clase, siempre que quien lo agrega lo entienda y lo sepa explicar.
- **Buen estándar de Spring Boot, haciéndonos responsables del código.** El estilo del profesor ya no obliga: los
  defectos se corrigen. El alcance está cerrado, así que se evita lo que solo serviría si el proyecto creciera. Se
  conserva lo que califica la rúbrica de sustentación DDD (`procesado/semana-12.md`), porque hay que saber explicarlo.
- **Arquitectura DDD + hexagonal** en cada módulo. Las dependencias apuntan al dominio:
  ```
  <modulo>/
  ├── domain/                            agregados, entidades, value objects, excepciones y repositorios (puertos), sin Spring ni JPA
  ├── application/                       casos de uso: un @Service, o commands/queries/handlers (CQRS)
  ├── infrastructure/persistence/jpa/    entities/, repositories/, mappers/, adapters/
  └── interfaces/rest/                   @RestController y requests validados con @Valid
  ```
- Un módulo no usa repositorios ni dominio de otro: le pide las cosas a su `@Service`.
- **Errores** centralizados en `RestExceptionHandler` con `ApiError`: `NotFoundException` y sus subclases → `404
  {"error"}`, validación → `400 {"errors": [...]}`, reglas de dominio con `BusinessRuleException` → `400 {"error"}`,
  conflictos de estado con `ConflictException` → `409 {"error"}` (ambas en `shared/domain/exceptions`), y cualquier
  otra excepción → `500 {"error": "Unexpected error"}` con el detalle solo en el log. No lanzar
  `IllegalArgumentException`/`IllegalStateException` para reglas de negocio.
- Ids `String` tipo slug (los registrados por `iam` son UUID). Enums en mayúsculas. Precios en `double`.
- **Persistencia en MySQL** con Spring Data JPA (`application.properties`: `localhost:3306/tecnolink`). Las tablas
  salen de `db/schema.sql` (la API las valida con `ddl-auto=validate`; si cambia una entidad, se cambia el script);
  `db/seed.sql` es la fuente de los datos de prueba. MySQL carga los dos al crear el volumen.
- Si algo de la API no calza con lo que espera el front, se anota en `docs/api.md`.

### Forma de trabajar

- Plan en pasos numerados; **cada paso es un commit** y deja el proyecto compilando con los tests en verde.
  Claude lo commitea según "Commits en este proyecto".
- Commits: `tipo(módulo): descripción en inglés, imperativo y minúscula`, por ejemplo `feat(catalog): ...`.
- Verificación, desde `apps/docker` y sin Java local: revisar los puertos, `docker compose up -d --build --wait`, cargar
  `db/seed.sql` (comando en `apps/docker/README.md`), probar con `curl` lo que cambió, caso feliz y errores, y
  terminar con `docker compose down -v`. La base es desechable. Si hace falta un dato que el seed no tiene, se agrega
  al seed. En el repo solo queda `TecnolinkApplicationTests`, que necesita MySQL levantado (TD-010).
- Claude puede levantar lo que esté en `apps/docker`, siempre con `docker compose up -d`. **Antes revisa los puertos
  8080 y 3306:** si están ocupados por algo que no es un contenedor de TecnoLink (el IntelliJ de un compañero, un MySQL
  local), no toca nada y avisa.
- El proyecto Maven vive en `apps/api/`; los comandos `./mvnw` se corren ahí. Para correr Maven desde terminal hace falta Java 21 o superior:
  `JAVA_HOME=C:/Users/Esteban/.jdks/openjdk-24.0.1`. El Java por defecto del sistema es el 17.
- Logbook: al empezar un RM se marca `En progreso`; al cerrarlo pasa al `changelog.md` en el mismo commit.
- Al cerrar cada módulo, Claude deja una tabla de "qué hace cada clase" para quien lo expone.

## Stack

- Front: Next.js 16 + React 19 (App Router, `src/`), Tailwind CSS v4,
  TypeScript (strict), pnpm
- Back: Spring Boot 4.1 + Java 21, Maven, MySQL

## Convenciones

- **Sin comentarios en el código** salvo que se pidan; la deuda técnica se
  registra en `docs/logbook/technical-debt.md`, nunca como comentario.
- **Sin emojis en la UI** ni en el código que la genera. Íconos por librería.
- **Idioma — regla dura:** todo lo que el usuario **no ve** va en **inglés**
  (funciones, tipos, variables, rutas, nombres de archivo). Todo lo que el usuario
  **sí ve** (textos de UI) va en **español**. No mezclar.
- **Trazabilidad con el informe:** las pantallas salen de las 20 historias de
  usuario (HU-01…HU-20), sección 13 del informe derivado. Al construir una,
  referenciar su código.
- **Los datos salen de la API por `src/lib/*.ts`.** Cada módulo (`catalog`,
  `orders`, `points`, `quotes`, `listings`, `admin`...) expone funciones `async`
  sobre `src/lib/api.ts` y convierte enums con `fromApiEnum`/`toApiEnum`.
  `src/data/types.ts` tiene los tipos del dominio; ya no hay datos mock.
- **Páginas públicas desde el servidor, las del usuario desde el navegador.** Las
  públicas (portada, búsqueda, fichas, perfil del proveedor) hacen `await` en el
  servidor. Las del usuario son cliente: cargan en un `useEffect` con un tipo
  `Result` atado al id de la sesión, muestran "Cargando…" y un error propio, y
  recargan con un contador tras cada cambio.
- **Errores con mensajes propios.** Cada formulario muestra su texto en español
  según `ApiError.status` (0 = sin conexión), nunca el texto de la API.
- **Estado de cliente en stores de módulo, no en Context.** El carrito
  (`src/lib/cart.ts`), la sesión (`src/lib/session.ts`) y la comparación
  (`src/lib/compare.ts`, solo guarda su id) son el patrón: `useSyncExternalStore`,
  funciones sueltas para mutar, `getServerSnapshot` y `localStorage` dentro del
  módulo. El carrito sigue solo en el navegador.
- **Cada rol pide su sesión.** `useClientId()`, `useSupplierId()` y
  `useSession()?.role === "admin"` (`src/lib/session.ts`) dan el usuario de las
  rutas `/users/{id}/...` y demás; sin el rol correcto la página muestra
  `<SignInNotice as="cliente|proveedor|administrador" />`. El cambio de rol del
  menú entra con las cuentas demo del seed (contraseña `demo1234`).
- **Precios y fechas por `src/lib/format.ts`.** Soles con `Intl` en `es-PE`, y las
  fechas ISO se parsean a fecha local — construirlas con `new Date("2026-07-14")`
  corre el día en Lima.

## Next.js 16 — ojo

Esta versión trae breaking changes respecto a versiones previas (APIs,
convenciones, estructura). Ante dudas, consultar los docs de la versión instalada
en `apps/web/node_modules/next/dist/docs/` antes de escribir código
Next-específico. `apps/web/AGENTS.md` lo recuerda y lo regenera `next dev`.

## Logbook (`docs/logbook/`)

Trabajo comprometido en `roadmap.md` (`RM-###`), deuda en `technical-debt.md`
(`TD-###`), ideas en `wishlist.md` (`WL-###`), terminado en `changelog.md`. Al
empezar una tarea se marca `En progreso`; al terminar se mueve al `changelog`
conservando su código. Los códigos nunca se reutilizan. Un solo logbook para
`apps/web` y `apps/api`.
