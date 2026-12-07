# Bitácora de tareas · CIC

Formato de cada entrada: `## CICxx · Nombre — fecha`, luego **Estado**, **Archivos tocados**, **Verificación** (comandos y resultados) y **Desvíos o dudas**.

## CIC01 · Base Astro con el diseño actual — 2026-12-07

**Estado:** terminada en la rama astro, creada desde master (d2e023a). Sin push, merge ni deploy.

**Archivos tocados:** se retiraron la SPA React, dist versionado, los .md y .js de contenido anterior, el script de sincronización anterior y los archivos de plantilla. Se agregaron la configuración Astro 7/Tailwind 4, rutas estáticas, colección corpus, layout, componentes, textos de interfaz, JSON de prueba, .htaccess y scripts/verify-build.mjs. Se incluyen AGENTS.md, CLAUDE.md, docs/, pnpm-lock.yaml y pnpm-workspace.yaml.

**Verificación:** pnpm install --frozen-lockfile, pnpm build y pnpm verify pasaron. Se generaron 44 páginas: 16 es, 14 la, 14 en; el verificador revisó H1 único, idioma, canonical, hreflang, enlaces y anclas internos, aviso de latín y JS de hasta 5 KB por página. En pnpm preview, comparación con capturas del dist de master a 390 y 1440 px: header, barra sticky, menú lateral, tarjetas y texto conservan el diseño. Se probaron además el menú móvil, el aviso de traducción, el selector de idioma y «volver arriba» en ambos anchos. Capturas guardadas fuera del repositorio en %TEMP%\cic01-captures-20261207\.

**Desvíos o dudas:** el JSON src/content/corpus/digesto/1.la.json es **dato de prueba**: copia los títulos 1.1 y 1.2 y sus 14 fragmentos del .md anterior; CIC02 lo reemplaza con la nueva descarga y el parseo definitivo. No hay JSON es ni en: esas rutas muestran latín y el aviso. Donde la interfaz anterior carecía de la (Footer, páginas fijas, introducciones de obra y algunos controles) se reutilizó literalmente el inglés; no se tradujo al latín. Los libros sin JSON se muestran en el menú sin enlace hasta que CIC02 los cargue. La redirección histórica a-propos se entrega como página estática de redirección; la raíz conserva el 301 de .htaccess. Quedan fuera del corpus previsto el Epítome de Juliano, índices sueltos como tituli.htm e iust_tit.htm, y otras páginas ajenas a las cuatro obras. No se implementaron contenido real, descargas, traducción española ni deploy.

## CIC02 · Latín completo desde Grenoble — 2026-12-07

**Estado:** terminada en la rama `astro`. La primera revisión se detuvo por C.10.31; la decisión posterior «Huecos de la fuente» permitió representarlo sin inventar texto. El formato se hizo antes en `b806d98` (`CIC02-a: Formato con Prettier`). Sin push, merge ni deploy.

**Archivos tocados:** `scripts/corpus-la.mjs`, `scripts/check-samples.mjs`, `scripts/out/corpus-la-report.json`, 238 JSON latinos en `src/content/corpus/`, esquema Zod, rutas y componentes para índices, lectura y navegación, `package.json` y `pnpm-lock.yaml` (`cheerio`), `AGENTS.md`, `CLAUDE.md`, `docs/plan-astro.md`, tarea y bitácora. `.cache/grenoble/` conserva los HTML descargados y está ignorada por Git.

**Verificación:** `pnpm install --frozen-lockfile`, `pnpm corpus:la`, `pnpm corpus:la:check`, `pnpm build` y `pnpm verify` pasaron. Dos generaciones consecutivas produjeron hashes idénticos en los 239 archivos generados (238 JSON y reporte). El build final tardó **41,57 s** y creó **4631 páginas**: es 1545, la 1543, en 1543. Ninguna página de título supera 300 KB de HTML. `verify` comprobó enlaces y anclas; C.10.31 aparece sin enlace ni página propia, y anterior/siguiente saltean ese título. Las cinco muestras coincidieron palabra por palabra con los HTML de Grenoble: D.2.4.10 (429 palabras), D.50.17.1 (50), C.1.1.1 (120), Inst.1.1 (162) y Nov.1 cap.1 (1043).

**Conteos:** Codex 15 libros, 768 títulos, 4671 fragmentos; Digesto 53, 435, 9138; Instituciones 5, 99, 99; Novelas 165, 165, 946. No hay IDs duplicados en el reporte. Hay un título sin texto y una rúbrica faltante (C.10.31), 146 fragmentos con marcador de texto griego no disponible en el Codex, y cinco fragmentos vacíos (C.4.20.6–10). El reporte registra el salto de capítulos 5→7 en Nov.20.

**Reglas de parseo y particularidades:** Codex y Digesto usan anclas de título, fragmento y párrafo; la rúbrica se toma del cuerpo y, si falta, del índice. La `inscriptio` del Digesto se separa del primer párrafo de cada fragmento; Grenoble la presenta a veces en negrita en lugar de cursiva. Los libros 30–32 del Digesto tienen un título único y fragmentos numerados directamente por libro; en 41.1 y 50.1 el encabezado carece de ancla de título, aunque el texto está en el cuerpo. Instituciones usan encabezados `TIT.` y anclas de párrafo; se conservan también las celdas de texto justificado sin anclas. Novelas usan anclas de prefacio, `CAPUT` y epílogo, más celdas sin ancla; cuando una Novela no tiene anclas de sección, se conserva el texto de sus celdas justificadas. Las constituciones introductorias usan el ancla de proemio y sus números internos. El griego UTF-8 se conservó.

**Omisiones de la fuente y alcance:** `Novellae.htm` enlaza 165 Novelas; 136, 137 y 163 figuran sin enlace y no se fabricaron páginas. Quedan fuera los índices sueltos `tituli.htm` e `iust_tit.htm`, el Epítome latino de Juliano, los trece edictos y el apéndice de constituciones dispersas. No se hizo traducción inglesa ni española, rediseño o deploy.
