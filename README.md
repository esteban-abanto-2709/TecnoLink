# TecnoLink

> Nombre de trabajo del proyecto descrito en *Plataforma Web para la Búsqueda,
> Comparación y Comercialización de Equipos y Servicios Tecnológicos*.

**TecnoLink** es una plataforma web que centraliza la oferta de equipos y
servicios tecnológicos de proveedores de Lima Metropolitana, para que un cliente
pueda buscar, comparar, cotizar y comprar desde un solo lugar.

Proyecto del curso **Marcos de Desarrollo Web**.

## El problema que resuelve

La oferta tecnológica de Lima está repartida entre redes sociales, páginas web,
marketplaces y tiendas físicas. El cliente tiene que revisar varios medios para
comparar precios, características y referencias de proveedores; y muchos usuarios
solo tienen conocimientos básicos de tecnología, así que comparar alternativas es
difícil.

Del otro lado, los proveedores pequeños y medianos no compiten en posicionamiento
digital contra las grandes plataformas de comercio electrónico, y sus productos
quedan sin exposición.

## Actores

| Actor | Qué hace |
|---|---|
| **Cliente** | Busca, filtra, compara equipos, consulta proveedores, solicita cotizaciones, compra (simulado), acumula puntos y deja reseñas. |
| **Proveedor** | Publica y administra sus productos y servicios, y responde solicitudes de cotización. |
| **Administrador** | Gestiona categorías, proveedores, usuarios y el contenido publicado. |

## Módulos

- **Catálogo y búsqueda** — categorías, búsqueda por texto y filtros.
- **Comparador** — atributos de varios equipos en columnas.
- **Cotizaciones** — solicitud y respuesta con un formato estandarizado.
- **Compra** — flujo completo, sin transacción monetaria real.
- **Proveedores** — perfil, oferta y reputación.
- **Reseñas** — calificación y comentario de productos, servicios y proveedores.
- **Fidelización** — puntos por compras y reseñas, canjeables por beneficios.
- **Gestión del proveedor** — publicaciones y bandeja de cotizaciones.
- **Administración** — categorías, proveedores, usuarios y contenido.

## Alcance de esta etapa

El front consume la API REST del backend, que persiste en MySQL. Sin logística de
entrega y **sin pasarela de pago real**: el flujo de compra se completa dentro de la
plataforma pero no mueve dinero. La primera versión apunta a proveedores y clientes
de Lima Metropolitana.

## Cómo está construido

- **Front:** **Next.js 16** + **React 19** (App Router) · **Tailwind CSS v4** ·
  **TypeScript** (strict) · **pnpm** — `apps/web`.
- **Back:** **Spring Boot 4.1** · **Java 21** · **Maven** · **MySQL** — `apps/api`.
- **Arquitectura:** contextos delimitados, Context Map y lenguaje ubicuo en
  [docs/arquitectura-ddd.md](docs/arquitectura-ddd.md).

> El informe entregado lista HTML5, CSS3, Bootstrap y JavaScript. El repositorio
> usa Next.js, React y Tailwind; falta reconciliar esa tabla con el docente.

## Cómo levantarlo

### Requisitos

- **Docker** (Docker Desktop en Windows o Mac) y **Git**.
- Los puertos 3000, 8080 y 3306 libres.

### Desde cero

```bash
git clone https://github.com/esteban-abanto-2709/TecnoLink.git
cd TecnoLink/apps/docker
cp .env.example .env
docker compose up -d --build --wait
```

Los comandos sirven igual en PowerShell y en Bash. El `.env.example` funciona
tal cual en local. El primer build tarda varios minutos. En el primer arranque
MySQL crea la base con las tablas y los datos de prueba.

| Servicio | URL |
|---|---|
| Web | `http://localhost:3000` |
| API | `http://localhost:8080/api/v1` |
| Swagger | `http://localhost:8080/swagger-ui/index.html` (también en `http://localhost:3000/swagger-ui/index.html`) |

### Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Cliente | `cliente@tecnolink.pe` | `demo1234` |
| Proveedor | `ventas@techperu.pe` | `demo1234` |
| Administrador | `admin@tecnolink.pe` | `demo1234` |

Cada integrante del equipo tiene además sus propias cuentas en
[`db/team-seed.sql`](db/team-seed.sql), con la misma contraseña.

### Detener y reiniciar

Desde `apps/docker`:

```bash
docker compose down      # detiene y conserva los datos
docker compose down -v   # detiene y borra la base; al volver a levantar se recrea con los datos de prueba
```

Si tenías un `.env` antiguo sin `MYSQL_USER` y `MYSQL_PASSWORD`, agrégalos y
recrea la base con `down -v`.

### Tests

- **e2e (Playwright):** desde `apps/docker`,
  `docker compose --profile e2e run --rm --build e2e`. Reinician la base, así que
  después corre `docker compose down -v` para recuperar los datos del equipo.
- **API:** desde `apps/api`, `./mvnw test` (`.\mvnw.cmd test` en PowerShell).
  Necesita Java 21 o superior y el contenedor de MySQL arriba; lee las
  credenciales de `apps/docker/.env`.

### Base de datos

En [`db/`](db/): `schema.sql` (las tablas), `seed.sql` (datos de demostración) y
`team-seed.sql` (datos del equipo). MySQL los carga solos al crear el volumen.

### Despliegue

Se despliega en una máquina virtual (AWS EC2) con el mismo Docker.
`compose.prod.yaml` no publica puertos: sale a internet por un Cloudflare Tunnel
con un link HTTPS. Desde `apps/docker`:

```bash
cp .env.example .env   # cambia las contraseñas antes del primer arranque
docker compose -f compose.yaml -f compose.prod.yaml up -d --build --wait
docker compose -f compose.yaml -f compose.prod.yaml logs tunnel | grep trycloudflare.com
```

Para actualizar: `git pull` y
`docker compose -f compose.yaml -f compose.prod.yaml up -d --build --no-deps --wait api web`,
que conserva el link. Detalle en [`apps/docker/README.md`](apps/docker/README.md).

## Estructura del repositorio

```
TecnoLink/
├── apps/
│   ├── web/                                   # Aplicación Next.js (autónoma, con su propio lockfile)
│   │   ├── src/
│   │   │   └── app/                           # Rutas (App Router)
│   │   └── public/
│   ├── api/                                   # API Spring Boot (Maven)
│   │   └── src/main/java/com/tecnolink/tecnolink/
│   ├── e2e/                                   # Pruebas de punta a punta con Playwright
│   └── docker/                                # Docker Compose: web, API, MySQL y despliegue
├── db/                                        # Esquema y datos de prueba de MySQL
└── docs/
    ├── arquitectura-ddd.md                    # Contextos, Context Map y lenguaje ubicuo
    ├── informe-marcos-de-desarrollo-web.md    # El informe, legible y versionable
    ├── originales/                            # Los entregables tal cual (.docx, .pdf)
    ├── api.md                                 # Endpoints, cambios en el front y contratos entre módulos
    ├── modelo-datos.md                        # Tablas de MySQL de la API
    ├── responsabilidades.md                   # Dueño de cada módulo de la API
    └── logbook/                               # Seguimiento del proyecto
```

`docs/` es el punto de partida del proyecto. Cada entregable del grupo vive dos veces:
el original en `docs/originales/` y su derivado en markdown al lado, con el mismo
nombre. Si el original cambia, el markdown se regenera en el mismo commit.

## Estado

**API completa** en `apps/api`, con persistencia en MySQL: catálogo, proveedores y
publicaciones, administración, puntos y beneficios, cotizaciones con el comparador,
reseñas, pedidos y usuarios. El avance por módulo está en el macro plan de
[`docs/logbook/roadmap.md`](docs/logbook/roadmap.md).

**Front: integrado con la API.** Las 23 pantallas están construidas y las 20 historias de
usuario del informe (HU-01 … HU-20) están cubiertas, con los datos de la API.
Se recorren de punta a punta las tres experiencias: cliente, proveedor y
administrador.

El pie de página de la aplicación funciona como mapa: lista todas las pantallas con
la historia de usuario que cubre cada una.

Lo terminado está en [`docs/logbook/changelog.md`](docs/logbook/changelog.md);
lo comprometido, en [`docs/logbook/roadmap.md`](docs/logbook/roadmap.md); y lo que
quedó pendiente, en
[`docs/logbook/technical-debt.md`](docs/logbook/technical-debt.md) y
[`docs/logbook/wishlist.md`](docs/logbook/wishlist.md).

## Equipo

- Abanto García, Wilder Esteban — U23310744
- Gallardo Sicha, Benjamin Estuar — U24252186
- Condori Zegovia, Carlos Alberto — U23328458
- Machado Ninapaytan, Esperanza — U23269478
- Naragio Chávez, Leyla Viviana — U24219412

El módulo de la API que expone cada uno está en
[`docs/responsabilidades.md`](docs/responsabilidades.md).

Docente: Robles Fernandez, Ivan · Sección 45315 · Lima, 2026
