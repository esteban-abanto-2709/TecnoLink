# Docker

Levanta el **front** (`apps/web`), la **API** (`apps/api`) y su **MySQL** con Docker
Compose; solo hace falta Docker.

## Inicio rápido

```bash
cd apps/docker
cp .env.example .env
docker compose up -d --build --wait
```

| Servicio | Contenedor | URL |
|---|---|---|
| Web | `tecnolink-web` | `http://localhost:3000` |
| API | `tecnolink-api` | `http://localhost:8080/api/v1/...` |
| Swagger | `tecnolink-api` | `http://localhost:8080/swagger-ui/index.html` |
| Salud | `tecnolink-api` | `http://localhost:8080/actuator/health` |
| MySQL | `tecnolink-sql` | `localhost:3306`, base `tecnolink` |

Al crear el volumen, MySQL corre `db/schema.sql` (las tablas), `db/seed.sql` y
`db/team-seed.sql` (los datos de prueba). La API solo valida que las
tablas calcen con sus entidades (`ddl-auto=validate`) y no arranca si no calzan.
Si cambia una entidad, hay que cambiar `schema.sql` y recrear la base con
`docker compose down -v`.

## Datos de prueba

`db/seed.sql` (en la raíz del repo) es la fuente de los datos de prueba:
proveedores, catálogo, reseñas, cotizaciones, pedidos, beneficios y puntos de
`demo-client`. Se carga solo al crear el volumen. Para recargarlo sobre una base
que ya existe:

```bash
docker compose exec -T mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" < /db/seed.sql'
```

Se puede correr varias veces: `INSERT IGNORE` no duplica.

`db/team-seed.sql` agrega las cuentas del equipo (cliente, proveedor y
administrador por integrante, contraseña `demo1234`) con compras, publicaciones,
cotizaciones, reseñas y puntos propios. También se carga al crear el volumen; los
tests e2e no lo cargan, así que después de correrlos hay que recrear la base con
`docker compose down -v`. Para recargarlo a mano, el mismo comando con
`/db/team-seed.sql`.

## Cómo está organizado

Un archivo base y uno por entorno, que Compose fusiona:

```
apps/docker/
├── compose.yaml           # lo común: servicios, builds, healthchecks, red, volumen
├── compose.override.yaml  # desarrollo: publica 3000, 8080 y 3306, monta db/ y carga el seed al crear el volumen
├── compose.prod.yaml      # despliegue: sin puertos publicados, carga el seed, sale por Cloudflare Tunnel
├── .env.example           # plantilla; funciona tal cual en desarrollo
└── .env                   # uno por máquina (ignorado por git)
```

Los nombres son fijos: proyecto `tecnolink`, contenedores `tecnolink-{sql,api,web}` y
volumen `tecnolink_mysql_data`.

## Variables

| Variable | Para qué |
|---|---|
| `MYSQL_DATABASE` | base que se crea al iniciar |
| `MYSQL_USER` | usuario con el que la API entra a la base |
| `MYSQL_PASSWORD` | contraseña de ese usuario |
| `MYSQL_ROOT_PASSWORD` | contraseña de `root`; solo para administrar la base y para los e2e |

Quien ya tenía un `.env` debe agregar las variables nuevas y recrear la base con `docker compose down -v`.

**No las cambies después del primer arranque.** MySQL solo las aplica al crear el
volumen; si las cambias luego, la API ya no se conecta. Para cambiarlas, borra el
volumen con `docker compose down -v`.

`application.properties` no trae credenciales. Fuera de Docker, la API lee
`MYSQL_DATABASE`, `MYSQL_USER` y `MYSQL_PASSWORD` de este mismo `.env` (corriendo
desde la raíz del repo o desde `apps/api`). Dentro de Docker, el compose pasa la
conexión con `SPRING_DATASOURCE_*`, porque MySQL está en `mysql:3306`, no en
`localhost`.

## Desplegar con un link público (Cloudflare Tunnel)

`compose.prod.yaml` no publica ningún puerto: el contenedor `tecnolink-tunnel` saca
el front en un link aleatorio de `trycloudflare.com` (sin cuenta de Cloudflare).
En el servidor, desde `apps/docker`:

```bash
cp .env.example .env   # y cambiar las contraseñas antes del primer arranque
docker compose -f compose.yaml -f compose.prod.yaml up -d --build --wait
docker compose -f compose.yaml -f compose.prod.yaml logs tunnel | grep trycloudflare.com
```

Al pasar los `-f`, Compose ignora `compose.override.yaml`. La base nace con las
tablas y los datos de prueba, incluidas las cuentas con contraseña `demo1234`. El link cambia cada vez que se reinicia el túnel y
cualquiera que lo tenga entra: compártelo solo con el grupo.

Swagger queda en `/swagger-ui/index.html` del mismo link.

Para detenerlo: `docker compose -f compose.yaml -f compose.prod.yaml down`.

## Tests e2e

Los tests de Playwright viven en `apps/e2e` y corren en el contenedor `tecnolink-e2e` (perfil `e2e`) contra `web`, `api` y `mysql`. Antes de cada archivo de test vacían la base y cargan `db/seed.sql`, así que usan las cuentas demo.

```bash
docker compose up -d --build --wait
docker compose --profile e2e run --rm --build e2e
```

El reporte queda en `apps/e2e/playwright-report/index.html`; los videos y traces de los tests que fallan, en `apps/e2e/test-results/`. Para correr un solo archivo: `docker compose --profile e2e run --rm --build e2e pnpm exec playwright test tests/smoke.spec.ts`.

## Solo la base (para correr la API desde IntelliJ)

```bash
docker compose up -d mysql
```

Luego arranca `TecnolinkApplication` desde IntelliJ. Si la API en Docker está
arriba ocupa el 8080: es una o la otra.

Con Docker, el esquema y el seed ya vienen cargados. Si usas un MySQL local en
vez del contenedor, corre `db/schema.sql` (y si quieres, `db/seed.sql`)
una vez antes de arrancar la API. Ese MySQL necesita la base y el usuario del
`.env` (`MYSQL_DATABASE`, `MYSQL_USER` y `MYSQL_PASSWORD`).

## Comandos

```bash
# desde apps/docker/
docker compose up -d --build --wait   # construir y levantar todo
docker compose --profile e2e run --rm --build e2e     # correr los tests e2e
docker compose ps                     # estado y healthcheck
docker compose logs -f api            # ver los logs de la API
docker compose logs -f web            # ver los logs del front
docker compose down                   # detener (conserva los datos)
docker compose down -v                # detener y borrar la base
```

## Cómo se construye la imagen

El `Dockerfile` está en `apps/api` y tiene dos etapas:

1. **build:** Maven y Java 21 compilan el proyecto y generan el `.jar`. Los tests
   se compilan pero no se ejecutan, porque necesitan MySQL. Las dependencias
   quedan en una caché de BuildKit y no se descargan en cada build.
2. **runtime:** una imagen solo con la JRE recibe el `.jar` y lo ejecuta con un
   usuario sin privilegios.

El front usa `apps/web/Dockerfile`, en tres etapas: dependencias con pnpm,
`next build` con `NEXT_PUBLIC_API_URL` y `API_PROXY_URL` como build args, y un
runtime solo con la salida `standalone`. Dentro de Docker el servidor de Next llama
a la API por `API_URL=http://api:8080`, y el navegador la llama en el mismo origen
(`/api/v1/...`), que Next reenvía a `API_PROXY_URL=http://api:8080`. Por eso
funciona igual en `localhost:3000` y por el túnel. La API acepta los orígenes de
`TECNOLINK_CORS_ALLOWEDORIGINS` (`localhost:3000` en desarrollo, `*.trycloudflare.com`
en el despliegue).
