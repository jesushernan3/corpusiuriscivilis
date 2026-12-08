# CIC01 · Base Astro con el diseño actual

**Rama:** `astro` (creala desde `master`) · **Estimación:** 2–3 h · **Esfuerzo:** Medio
**Antes de empezar, confirmá que `docs/plan-astro.md` dice `Estado: APROBADO` (las decisiones de granularidad y páginas fijas ya están tomadas en §2).** Si no, frená y reportá.

## Objetivo
Reemplazar la SPA de React por un proyecto Astro 7 + Tailwind 4 que se vea igual que hoy, con todas las rutas del plan funcionando sobre un contenido de prueba. El contenido real entra en CIC02.

## Reglas (de AGENTS.md)
pnpm, sin React, sitio estático, diseño 1:1. Sin push, merge ni deploy.

## Alcance

### 1. Proyecto
- En la rama `astro`, eliminá la app React (`src/`, `index.html`, `vite.config.js`, `eslint.config.js`, `dist/`, `package-lock.json`, `public/vite.svg`) y el `README.md` de plantilla. Quedan en el historial (`d2e023a`); no hace falta copia.
- Eliminá también `src/content/**/*.md`, `src/content/**/*.js` y `scripts/sync-cic-academico.cjs`: CIC02 los reemplaza.
- Creá el proyecto Astro 7 + Tailwind 4 (`@tailwindcss/vite`) con pnpm, `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`. Regenerá `pnpm-lock.yaml`.
- `.gitignore`: `node_modules`, `dist`, `.cache`, `.astro`.
- Conservá `.htaccess` pero sin la regla de SPA: solo redirección de `/` a `/es/` (301) y `ErrorDocument 404 /404.html`. Copialo a `public/`.
- `AGENTS.md`, `CLAUDE.md` y `docs/` entran en este commit.

### 2. Idiomas e i18n
- `src/i18n/ui.ts`: textos de interfaz en `es`, `la`, `en`, tomados **literalmente** de los componentes actuales (Header, Footer, LanguageSwitcher, BookMenu, BackToTop, Home, About, Contact y legales, del commit `d2e023a`). Donde hoy hay `fr`, se descarta. Donde falta el `la`, usá el texto en inglés y anotalo en la bitácora (no traduzcas al latín).
- Agregá el aviso `traduccionEnCurso` en los tres idiomas: es "Traducción en curso. Se muestra el texto original en latín.", en "Translation in progress. The original Latin text is shown.", la: mismo que en.

### 3. Layout y componentes (`.astro`)
Migrá 1:1 desde React, mismas clases de Tailwind:
- `BaseLayout.astro`: `<html lang>`, título, descripción, canonical, `hreflang` (es, la, en y `x-default` → es), el script de Umami que está en el `index.html` actual (mismo `data-website-id`).
- `Header`, `Footer`, `LanguageSwitcher` (cambia el prefijo de idioma manteniendo el resto de la ruta), `BookMenu` (menú lateral), `BackToTop` (JS mínimo), migas.
- En móvil, el menú lateral queda arriba del texto como hoy. Sin librerías.

### 4. Rutas
- `src/content.config.ts`: colección `corpus` con loader `glob` sobre `src/content/corpus/**/*.json` y el esquema de `docs/plan-astro.md` §3 (zod).
- Páginas según el plan §4: home, obra, libro, título, y las páginas fijas con sus slugs actuales (`terminos/terms`, `privacidad/privacy`, `licencias/licenses`, `acerca/about/a-propos`, `contacto/contact`). `a-propos` redirige a `acerca` o `about` según idioma (no hay francés).
- Si falta el JSON del idioma pedido, la página usa el latín, muestra el aviso y marca el bloque de texto con `lang="la"`.
- Anterior/siguiente entre títulos y, al final de un libro, al primer título del siguiente.
- `404.astro` con el estilo del `NotFound` actual.

### 5. Contenido de prueba
- Creá a mano `src/content/corpus/digesto/1.la.json` con los títulos 1.1 y 1.2 completos, copiados del `.md` actual del Digesto libro 1 (`src/content/digesto/04.Book_01.md` en `d2e023a`). Marcalo con `"estado": "original"` y anotá en la bitácora que es un dato de prueba que CIC02 pisa.
- Sin JSON en `es` ni `en`: así se prueba el aviso.

### 6. `pnpm verify` (`scripts/verify-build.mjs`)
Recorre `dist/` y falla si alguna página:
- no tiene exactamente un `<h1>`;
- no tiene `<html lang>` en `es`, `la` o `en`, canonical absoluto o los tres `hreflang` + `x-default`;
- tiene enlaces internos o anclas que no existen en `dist/`;
- muestra texto en latín sin el aviso cuando el idioma de la URL no es `la`.
Al final imprime la cantidad de páginas por idioma.

## Fuera de alcance
Contenido real, scripts de descarga, rediseño, deploy, Lighthouse.

## Criterios de aceptación
- [ ] `pnpm build` y `pnpm verify` pasan.
- [ ] Existen `/es/`, `/la/`, `/en/`, las cuatro obras en los tres idiomas, `/es/digesto/1/`, `/es/digesto/1/1/`, `/es/digesto/1/2/` (con aviso), `/la/digesto/1/1/` (sin aviso) y las páginas fijas.
- [ ] En `pnpm preview`, a 390 px y 1440 px, header, barra sticky, menú lateral, footer y volver arriba se ven como en `master` (compará con capturas de `pnpm dev` de `master`; guardalas fuera del repo).
- [ ] No queda ninguna dependencia de React ni archivos `.jsx`.
- [ ] `dist/` no contiene JS de más de 5 KB por página (sin contar Umami).

## Reporte
Entrada `CIC01` en `docs/tareas/BITACORA.md` (estado, archivos tocados, verificación, desvíos o dudas). Commit: `CIC01: Base Astro con el diseño actual`.
