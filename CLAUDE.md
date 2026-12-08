# CIC — Corpus Iuris Civilis (corpusiuriscivilis)

## Qué es
Sitio de consulta del *Corpus Iuris Civilis* de Justiniano (Codex, Digesta, Institutiones, Novellae) en latín, inglés y español. Es una versión mejorada y navegable del sitio de la Universidad de Grenoble-Alpes (https://droitromain.univ-grenoble-alpes.fr/corpjurciv.htm). Es un proyecto propio de CrMoDe (crmode.com), publicado en `corpusiuriscivilis.crmode.com`. No es un caso de estudio.

El plan, las decisiones tomadas y las pendientes están en `docs/plan-astro.md`. Las tareas para ejecutar están en `docs/tareas/`.

## Stack (no cambiar sin preguntar)
- Astro 7 + Tailwind 4 (vía `@tailwindcss/vite`). Sitio 100 % estático. Sin React: lo interactivo (menú lateral móvil, volver arriba, selector de idioma) se hace con JS mínimo en `<script>` de Astro.
- Gestor de paquetes: pnpm. No usar `npm install`.
- El contenido vive en `src/content/corpus/` como JSON generado por scripts (ver `docs/plan-astro.md`, "Modelo de contenido"). **No se edita a mano**: se corrige el script y se regenera.
- Salida: `dist/` → `public_html` en Hostinger.

## Comandos
- `pnpm install --frozen-lockfile`
- `pnpm build` → genera `dist/`.
- `pnpm verify` → comprueba el build (ver CIC01).
- `pnpm preview`
- `pnpm corpus:la`, `pnpm corpus:en` → regeneran el contenido latino e inglés desde Grenoble (con caché en `.cache/`).

## Idiomas y rutas
- `es` (por defecto), `la`, `en`. Rutas: `/{lang}/`, `/{lang}/{obra}/`, `/{lang}/{obra}/{libro}/`, `/{lang}/{obra}/{libro}/{titulo}/`.
- Slugs de obra fijos en todos los idiomas: `codex`, `digesto`, `instituciones`, `novelas`. La raíz `/` redirige a `/es/`.
- Si un texto no existe en el idioma pedido, la página muestra el latín con el aviso "Traducción en curso" (texto del aviso en el idioma de la interfaz). Nunca una página vacía.
- Cada página declara `lang` real del texto mostrado (`<html lang>` de la interfaz y `lang="la"` en el bloque si cae al latín).

## Fidelidad del texto (lo más importante)
- El latín y el inglés de Scott se reproducen **tal cual** vienen de la fuente. No corregir, modernizar ni "limpiar" palabras. Solo se normalizan espacios y saltos de línea.
- Toda página de texto muestra su fuente (edición y URL de Grenoble; para el inglés, "S. P. Scott, *The Civil Law*, Cincinnati, 1932").
- El español no se traduce con IA generativa. Cuando llegue (CIC04), será traducción automática (Google Translate, DeepL o similar), marcada como "Traducción automática, en revisión". Nunca se presenta como traducción publicada.
- No inventar numeraciones: si la fuente salta un número o repite uno, se respeta y se reporta en la bitácora.
- Los huecos de la fuente (títulos sin texto, marcadores como "Here there is a Greek text") se representan tal cual y se reportan; no frenan la tarea. La regla completa está en CIC02, "Huecos de la fuente".

## Estética (migración 1:1)
- Se mantiene el diseño actual: fondo `gray-100`, tarjetas blancas `rounded-md`, tipografía y grises `zinc`, header con "CORPUS IURIS CIVILIS" + barra sticky con las 4 obras y el selector de idioma, menú lateral de 260 px en escritorio, texto justificado.
- No rediseñar en estas tareas. El rediseño, si se hace, es una tarea aparte.

## Cómo trabajar
- GitHub (`jesushernan3/corpusiuriscivilis`) es la fuente de verdad. La migración se hace en la rama `astro`. `master` no se toca hasta que Hernán apruebe el merge.
- Una tarea = un commit con el mensaje que indica la tarea. Sin push, sin merge y sin deploy.
- Al terminar cada tarea: `pnpm build` y `pnpm verify` deben pasar, y se agrega la entrada en `docs/tareas/BITACORA.md`.
- Si algo del plan no se puede cumplir, frenar y reportar en la bitácora en vez de improvisar.
