# Deuda Técnica

Registro de atajos, decisiones pendientes y riesgos a futuro de este proyecto.
Código `TD-###` (nunca se reutiliza). Al resolverse, la entrada se mueve al
changelog y se borra de aquí.

**Formato de cada entrada:**
- **Ubicación:** `archivo:línea` afectado.
- **Riesgo:** del 1 al 10 (1-3 cosmético · 4-6 ralentiza/moderado · 7-9 bug latente o seguridad · 10 crítico).
- **Problema:** qué está mal, sintetizado.
- **Impacto futuro:** qué puede causar si no se atiende.
- **Fecha** y **Estado** (Abierto / En progreso).


---

## [TD-019] La validación del navegador tapa los mensajes propios de algunos formularios
- **Ubicación:** `apps/web/src/components/quote-answer-dialog.tsx:123` (y `:138`)
- **Riesgo:** 2/10
- **Problema:** los inputs de subtotal y vigencia tienen `min`, y el form no usa `noValidate`, así que el navegador
  frena el envío antes de `handleSubmit`. Los mensajes "El subtotal tiene que ser mayor a cero." y "La vigencia tiene
  que ser de al menos un día." nunca se ven: el usuario recibe el aviso nativo del navegador, que puede salir en otro
  idioma y rompe la regla de mensajes propios en español.
- **Impacto futuro:** código muerto que parece probado, y textos inconsistentes entre formularios. Se corrige con
  `noValidate` en el form (o quitando `min`) para que valide el código; revisar el mismo patrón en los demás
  formularios con `required`, `min` o `minLength`.
- **Fecha:** 2026-11-28 · **Estado:** Abierto

## [TD-018] Las cotizaciones respondidas del seed ya vencieron
- **Ubicación:** `scripts/seed.sql` (tablas `quote_requests` y `quotes`)
- **Riesgo:** 3/10
- **Problema:** las dos cotizaciones respondidas tienen fechas fijas de 2026 cuya vigencia ya pasó, y
  `QuoteRequest.statusOn` las devuelve como `EXPIRED`. El proveedor demo muestra 0 cotizaciones respondidas y el
  cliente no tiene ninguna respuesta vigente.
- **Impacto futuro:** la demo de la sustentación no muestra una cotización respondida y vigente, y cada fecha fija del
  seed envejece igual. Se corrige con fechas relativas (`CURDATE() - INTERVAL n DAY`); al hacerlo cambian los conteos
  esperados en `apps/e2e/tests/supplier-panel.spec.ts` y `supplier-quotes.spec.ts`.
- **Fecha:** 2026-11-28 · **Estado:** Abierto

## [TD-017] Comprar no descuenta el stock
- **Ubicación:** `apps/api/src/main/java/com/tecnolink/tecnolink/orders/application/OrderService.java`
- **Riesgo:** 3/10
- **Problema:** `place` no toca `stock` de `products`: se puede comprar cualquier cantidad aunque el producto tenga 0
  unidades. Se dejó así porque la compra es simulada.
- **Impacto futuro:** si la demo muestra el stock, no baja al comprar. Se corrige con un método de `CatalogService` que
  descuente y rechace la compra cuando no alcance.
- **Fecha:** 2026-11-27 · **Estado:** Abierto

## [TD-013] El handler global convierte cualquier excepción genérica de Java en respuesta de negocio
- **Ubicación:** `apps/api/src/main/java/com/tecnolink/tecnolink/shared/interfaces/rest/RestExceptionHandler.java`
- **Riesgo:** 3/10
- **Problema:** `IllegalArgumentException` → 400 e `IllegalStateException` → 409 también atrapan las que lanza el
  framework, y su mensaje interno llega al cliente. Todos los módulos usan esas dos excepciones como reglas de dominio,
  así que no se puede cambiar solo desde `quotes`.
- **Impacto futuro:** un fallo técnico puede verse como un 409 con nombres de clases. Se corrige con excepciones de
  dominio propias en todos los módulos.
- **Fecha:** 2026-11-08 · **Estado:** Abierto

## [TD-012] MySQL ignora mayúsculas al validar ids
- **Ubicación:** `apps/api/src/main/java/com/tecnolink/tecnolink/quotes/infrastructure/persistence/jpa/adapters/`
- **Riesgo:** 2/10
- **Problema:** la colación por defecto compara sin distinguir mayúsculas. `DEMO-CLIENT` pasa como cliente válido y
  se guarda con otra grafía, y una comparación acepta el mismo producto escrito en mayúsculas como si fuera otro.
- **Impacto futuro:** solo ocurre si alguien escribe el id a mano; el front siempre manda los slugs tal cual.
- **Fecha:** 2026-11-08 · **Estado:** Abierto

## [TD-010] El único test de la API necesita MySQL levantado
- **Ubicación:** `apps/api/src/test/java/com/tecnolink/tecnolink/TecnolinkApplicationTests.java`
- **Riesgo:** 4/10
- **Problema:** `contextLoads` arranca Spring completo y se conecta a `localhost:3306`. Sin el contenedor de
  MySQL, `./mvnw test` falla con `Communications link failure` aunque el código esté bien.
- **Impacto futuro:** "los tests pasan" depende de tener Docker corriendo; un error real se confunde con una base
  apagada. Antes de testear: `docker compose up -d` en `apps/docker`.
- **Fecha:** 2026-11-07 · **Estado:** Abierto

## [TD-006] Estructura del repo distinta a la que pide la rúbrica
- **Ubicación:** `apps/api/`, `apps/web/`, `apps/api/src/main/java/com/tecnolink/tecnolink/`
- **Riesgo:** 4/10
- **Problema:** la rúbrica pide `/docs`, `/scripts`, `/app-frontend`, `/app-backend`, y el repo usa `apps/web` y `apps/api`. Además, el paquete raíz repite el nombre (`com.tecnolink.tecnolink`).
- **Impacto futuro:** riesgo de descuento por no seguir el formato de entrega. Cuanto más código haya, más caro será mover la carpeta o renombrar el paquete.
- **Fecha:** 2026-10-02 · **Estado:** Abierto

> Las entradas de arriba vienen del repo `TecnoLink-backend` del grupo, importado en `apps/api` el 2026-11-07. Se renumeraron a continuación de las del front: `RM-n` pasó a `RM-(n+18)` y `TD-n` a `TD-(n+4)`.

## [TD-004] El informe dice que los puntos salen solo de las compras
- **Ubicación:** `docs/originales/informe-marcos-de-desarrollo-web.docx`, objetivo
  específico 6 y sección 10
- **Riesgo:** 4/10
- **Problema:** RM-017 hace que publicar una reseña sume 50 puntos, pero el informe
  declara un programa de fidelización que otorga puntos "a partir de las compras
  realizadas". La aplicación entrega más de lo que el documento promete.
- **Impacto futuro:** es un entregable calificado; la incoherencia entre el documento y
  la demo salta apenas alguien abre las dos cosas a la vez. Lo corrige el grupo en el
  `.docx`, y el `.md` derivado se regenera en el mismo commit.
- **Fecha:** 2026-09-04 · **Estado:** Abierto

## [TD-003] Los controles táctiles quedan por debajo de 44 px
- **Ubicación:** `apps/web/src/components/ui/button.tsx`
- **Riesgo:** 3/10
- **Problema:** la escala de `base-nova` da botones de 28 a 32 px de alto. Las pautas de
  accesibilidad piden 44 px de área táctil. En el carrito y el comparador se subió a 36 px
  en móvil con una clase puntual, pero el resto de la interfaz sigue en la escala chica.
- **Impacto futuro:** en celular cuesta acertarle a los botones secundarios. Resolverlo
  bien es tocar la escala del sistema de diseño, no cada pantalla, así que conviene
  decidirlo de una vez antes de que haya más pantallas.
- **Fecha:** 2026-08-31 · **Estado:** Abierto

## [TD-001] El buscador del header no conserva el término
- **Ubicación:** `apps/web/src/components/site-header.tsx`
- **Riesgo:** 3/10
- **Problema:** el input del header siempre arranca vacío. Al llegar a `/search?q=laptop`
  el término se ve en el título de la pantalla pero no en la caja, así que refinar una
  búsqueda obliga a reescribirla completa.
- **Impacto futuro:** se nota apenas se encadenan dos búsquedas, que es lo que hace
  cualquiera comparando equipos. Resolverlo pide leer `useSearchParams` en un componente
  cliente con su frontera de Suspense, o mover el buscador dentro de cada página.
- **Fecha:** 2026-08-31 · **Estado:** Abierto
