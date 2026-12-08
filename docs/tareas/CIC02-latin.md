# CIC02 · Latín completo desde Grenoble

**Rama:** `astro` (con CIC01 commiteado) · **Estimación:** 3–4 h · **Esfuerzo:** Alto
**Antes de empezar, confirmá que CIC01 figura como terminado en la bitácora.** Si no, frená.

## Objetivo
Un script que descarga el texto latino de las cuatro obras desde Grenoble y genera los JSON de `src/content/corpus/**/{libro}.la.json` con el modelo del plan (§3), validando que no falte nada.

## Fuentes
Base: `https://droitromain.univ-grenoble-alpes.fr/Corpus/`
- Codex: índice `codjust.htm` → constituciones introductorias y `CJ1.htm` … `CJ12.htm` (algunos libros pueden tener otro nombre de archivo: seguí los enlaces del índice, no armes URLs a mano).
- Digesto: índice `digest.htm` → constituciones y `d-01.htm` … `d-50.htm`.
- Instituciones: índice `iust_institut.html` → proemio y libros I–IV.
- Novelas: índice `Novellae.htm` → `Nov01.htm` …
- Las páginas vienen en `us-ascii`/`latin-1` con entidades HTML: decodificá entidades y guardá en UTF-8. El griego de algunas Novelas e Instituciones se conserva tal cual.

## Cómo parsear (observado el 2026-12-07)
- Cada fragmento tiene un ancla con su número: `<a name="2.4.10">2.4.10</a>`. Los párrafos internos tienen anclas `2.4.10.pr.`, `1.1.2.1`, etc.: úsalas para separar `parrafos`, conservando el marcador visible (`pr.`, `1.`, …) al inicio del párrafo.
- En el Digesto, el párrafo en itálica inmediatamente después del número es la `inscriptio` (ej. `Ulpianus libro quinto ad edictum`).
- Las rúbricas de los títulos están en el índice al inicio de cada página (`1.1.0. De summa trinitate…`) y como encabezado antes de cada título. Usá el encabezado del cuerpo; si falta, el del índice, y anotalo.
- Descartá menús, créditos de la página ("The Roman Law Library", "Text submitted by…", "Proofreading by…") y el índice duplicado. **Los créditos de edición y corrector sí van al campo `fuente`** (ej. `"edicion": "Schoell–Kroll"`, `"nota": "Text submitted by Dr. Ingo Maier"`).
- Instituciones y Novelas no siempre tienen anclas numéricas: inspeccioná su HTML y adaptá el parser (TIT. / CAPUT / párrafos numerados). Documentá en la bitácora la regla usada en cada obra.

## Script
- `scripts/corpus-la.mjs` (Node 22, `cheerio`), comando `pnpm corpus:la`.
- Caché obligatoria: cada HTML se guarda en `.cache/grenoble/` y no se vuelve a pedir si existe. Máximo 1 pedido por segundo, `User-Agent` identificable (`CIC-corpus/1.0 (+https://github.com/jesushernan3/corpusiuriscivilis)`).
- Determinista: dos corridas seguidas generan exactamente los mismos archivos.
- Reporte `scripts/out/corpus-la-report.json` (fuera del build, sí en el repo): por libro, cantidad de títulos y fragmentos, ids duplicados, saltos de numeración, fragmentos vacíos, páginas omitidas.

## Validación (el script falla si no se cumple)
- Libros: Codex 3 + 12, Digesto 3 + 50, Instituciones 1 + 4, Novelas = cantidad de enlaces de novelas del índice (esperado ≈168; reportá el número real).
- Cada título del índice de una página aparece en el cuerpo. Si no tiene fragmentos, debe figurar en el reporte como `sin_texto` (ver "Huecos de la fuente").
- Ningún párrafo contiene HTML, `undefined` ni texto de menú.
- Muestra de control (comparar a mano contra la web y anotar en la bitácora): D. 2.4.10, D. 50.17.1, C. 1.1.1, Inst. 1.1, Nov. 1 cap. 1.

## Sitio
- Borrá el JSON de prueba de CIC01 (lo pisa el generado).
- Revisá que el build con el corpus completo funcione y anotá tiempo de build y cantidad de páginas.
- Si alguna página de título pesa más de 300 KB de HTML, reportala (no la partas).

## Huecos de la fuente (decisión del 2026-12-07)
Grenoble tiene lagunas: por ejemplo, C. 10.31 aparece en el índice y en el cuerpo solo como `10.31.0. .......` sin rúbrica ni fragmentos. Regla general: **se representa lo que hay, se reporta y se sigue**. Solo se frena si el parser falla, no si la fuente tiene un hueco.
- **Título sin fragmentos:** va al JSON con `"fragmentos": []`, `"sin_texto": true` y `"rubrica": null` si la fuente no la da (no se completa con otra edición). No genera página propia: en el índice del libro aparece como "C. 10.31 — sin texto en la fuente" sin enlace (texto en `ui.ts`, en los tres idiomas), y anterior/siguiente lo saltean. `pnpm verify` no debe contarlo como enlace roto.
- **Título con rúbrica pero sin fragmentos:** igual que arriba, pero con su rúbrica.
- **Marcadores de la fuente** como `[Here there is a Greek text. Sorry, it is not yet in the Library.]`: se conservan como párrafo tal cual, con `"marcador": true` en el fragmento. En la página se muestran en itálica y gris. Se cuentan en el reporte.
- **Rúbrica truncada o con puntos suspensivos `(..)`:** se conserva tal cual.
- El reporte suma, por obra: `titulos_sin_texto` (con ids), `fragmentos_marcador` (con ids) y `rubricas_faltantes`. La bitácora resume los totales.
- Esquema (zod): `rubrica` pasa a `string | null`, se agregan `sin_texto?: boolean` en el título y `marcador?: boolean` en el fragmento. Actualizá `docs/plan-astro.md` §3 en el mismo commit.

## Ajustes de la revisión de CIC01
- Las migas muestran el slug de la obra en minúsculas (`digesto`). Mostrá el nombre de la obra en el idioma de la interfaz, el mismo que usa la barra sticky.
- Formateá con Prettier (con `prettier-plugin-astro`, como dependencia de desarrollo) los `.astro`, `.ts` y `.mjs` de `src/` y `scripts/`, y sumá el comando `pnpm format`. Hoy hay archivos en una sola línea, difíciles de revisar. Hacelo en un commit aparte, antes del de CIC02: `CIC02-a: Formato con Prettier`, sin cambios de lógica.

## Fuera de alcance
Inglés, español, rediseño, deploy, Epítome de Juliano y otras páginas que no sean texto de las cuatro obras (listalas en el reporte como omitidas).

## Criterios de aceptación
- [ ] `pnpm corpus:la` corre sin errores, y una segunda corrida no cambia ningún archivo (`git status` limpio).
- [ ] `pnpm build` y `pnpm verify` pasan con todo el corpus.
- [ ] Las 5 muestras de control coinciden palabra por palabra con Grenoble.
- [ ] El reporte no tiene ids duplicados sin explicar.

## Reporte
Entrada `CIC02` en la bitácora con conteos por obra, tiempo de build, páginas por idioma, reglas de parseo por obra y todo lo raro que haya en la fuente. Commit: `CIC02: Latín completo desde Grenoble`. `.cache/` fuera del commit.
