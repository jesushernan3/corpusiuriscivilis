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

## CIC03 · Inglés de Scott alineado con el latín — 2026-12-07

**Estado:** terminada en la rama `astro`. La primera ejecución se había detenido en Nov.33; la decisión «Texto de Scott sin divisiones» permitió completar el parseo sin repartir texto a ciegas. Sin push, merge ni deploy.

**Archivos tocados:** `scripts/corpus-en.mjs`, `scripts/check-scott-samples.mjs`, `scripts/out/corpus-en-report.json`, 238 JSON ingleses en `src/content/corpus/`, esquema Zod, rutas de lectura, textos de interfaz y licencias, `package.json`, `docs/plan-astro.md`, tarea y bitácora. `.cache/scott/` está ignorada y fuera del commit.

**Verificación:** `pnpm corpus:en` pasó dos veces con hash SHA-256 idéntico en los 239 archivos generados: `11849ce69e31f62cdbd14f8b04ba2c63407db2d1cc7677b735d5c9e002ca2d9a`. El reporte no contiene errores de página. `pnpm build` generó 4632 páginas; `pnpm verify` pasó. La muestra contra el HTML de Scott coincidió palabra por palabra: C.1.1.1 (197 palabras), D.2.4.10 (701), Inst.1.1 (268) y las seis secciones de Nov.1 (418, 1653, 932, 203, 422 y 178 palabras).

**Alineación:** Codex 80.13% (3743/4671 fragmentos latinos); Digesto 99.16% (9061/9138 fragmentos latinos); Instituciones 96.97% (96/99 fragmentos latinos); Novelas 97.67% (924/946 fragmentos latinos). El reporte detalla por libro los títulos alineados, desalineados y faltantes, más los fragmentos `solo_en`.

**Títulos desalineados:**

- Codex (281): 1.1, 1.2, 1.3, 1.4, 1.5, 1.9, 1.10, 1.11, 1.12, 1.14, 1.15, 1.17, 1.33, 1.34, 1.35, 1.37, 1.40, 1.41, 1.44, 1.46, 1.51, 1.55, 2.2, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13, 2.14, 2.15, 2.17, 2.18, 2.19, 2.20, 2.21, 2.22, 2.24, 2.25, 2.26, 2.27, 2.30, 2.31, 2.33, 2.34, 2.35, 2.36, 2.37, 2.40, 2.41, 2.42, 2.43, 2.44, 2.45, 2.46, 2.47, 2.50, 2.51, 2.52, 2.53, 2.54, 2.55, 2.56, 2.57, 3.1, 3.2, 3.3, 3.10, 3.12, 3.43, 3.44, 4.1, 4.20, 4.21, 4.24, 4.33, 4.35, 4.59, 4.65, 4.66, 5.1, 5.4, 5.17, 5.29, 5.61, 6.4, 6.25, 6.34, 6.46, 6.61, 7.62, 7.65, 8.10, 8.11, 8.12, 8.13, 8.14, 8.15, 8.16, 8.17, 8.18, 8.19, 8.20, 8.21, 8.22, 8.23, 8.25, 8.26, 8.27, 8.28, 8.29, 8.30, 8.31, 8.33, 8.35, 8.36, 8.37, 8.38, 8.39, 8.40, 8.41, 8.42, 8.43, 8.44, 8.45, 8.46, 8.47, 8.48, 8.49, 8.50, 8.51, 8.53, 8.54, 8.55, 8.56, 8.57, 9.8, 9.9, 9.16, 9.29, 9.36, 9.47, 9.49, 10.9, 10.11, 10.19, 10.22, 10.27, 10.31, 10.32, 10.33, 10.34, 10.35, 10.38, 10.39, 10.40, 10.41, 10.42, 10.44, 10.46, 10.47, 10.48, 10.50, 10.51, 10.52, 10.53, 10.54, 10.55, 10.59, 10.60, 10.61, 10.62, 10.63, 10.64, 10.65, 10.66, 10.69, 10.70, 10.71, 10.72, 10.73, 10.75, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 11.10, 11.11, 11.13, 11.14, 11.16, 11.17, 11.22, 11.23, 11.25, 11.27, 11.28, 11.29, 11.30, 11.31, 11.32, 11.34, 11.35, 11.36, 11.37, 11.40, 11.41, 11.42, 11.43, 11.47, 11.48, 11.49, 11.50, 11.53, 11.55, 11.57, 11.58, 11.59, 11.61, 11.62, 11.63, 11.64, 11.65, 11.66, 11.67, 11.68, 11.69, 11.70, 11.71, 11.73, 11.74, 11.75, 11.77, 12.8, 12.17, 12.20, 12.21, 12.22, 12.23, 12.24, 12.25, 12.26, 12.27, 12.28, 12.29, 12.30, 12.33, 12.34, 12.35, 12.36, 12.37, 12.38, 12.39, 12.40, 12.41, 12.42, 12.44, 12.45, 12.46, 12.47, 12.48, 12.49, 12.50, 12.51, 12.52, 12.53, 12.54, 12.55, 12.56, 12.57, 12.58, 12.59, 12.60, 12.61, 12.63.
- Digesto (36): 3.5, 6.1, 6.3, 7.6, 10.2, 18.6, 22.3, 23.2, 26.4, 26.8, 26.9, 28.5, 30.0, 34.5, 34.9, 36.1, 36.4, 40.7, 40.13, 42.5, 42.6, 42.7, 42.8, 43.4, 43.20, 44.2, 46.8, 47.2, 48.5, 48.13, 48.22, 49.13, 49.14, 50.6, 50.7, 50.8.
- Instituciones (0): ninguno.
- Novelas (22): 10, 11, 14, 15, 18, 20, 23, 34, 38, 58, 65, 77, 114, 125, 134, 143, 145, 146, 147, 155, 159, 162.

**Huecos y bloques:** faltan en Scott Codex: 1.42, 1.43, 6.48, 10.77, 10.78, 11.78; Digesto: 43.5; Instituciones: 1.25, 2.25, 3.25; Novelas: ninguno. Los títulos ingleses sin divisiones que tienen varios fragmentos latinos se conservan como `bloque_sin_secciones`: 62, 150, 166, 167. Nov.33, que tiene un único fragmento latino, recibió todo el inglés en ese fragmento. Los fragmentos latinos vacíos muestran el aviso «sin texto en la fuente»; los fragmentos sin inglés muestran el latín con «Not translated by Scott».

**Particularidades:** los títulos del Digesto sin ancla se reconocen por su encabezado visible y los libros 30–32 usan sus IDs de fragmento latinos. Las diferencias de numeración de Scott se dejaron en el reporte y no se forzó la alineación. Los títulos faltantes indicados no se identificaron en el inglés; las omisiones se muestran en latín. C.10.31 no tiene texto latino, pero Scott sí trae 66 fragmentos: se publican solo en /en/codex/10/31/ y las rutas latina y española conservan el hueco del índice.

## CIC03-b · Títulos de Scott absorbidos por el anterior — 2026-12-07

**Estado:** terminada en la rama `astro`. Sin push, merge ni deploy.

**Archivos tocados:** `scripts/corpus-en.mjs`, `scripts/out/corpus-en-report.json`, cinco JSON ingleses regenerados (C.1, D.43, Inst.1–3), esta bitácora y `docs/tareas/CIC03-b-titulos-perdidos.md`. `.cache/` queda ignorada y fuera del commit.

**Corrección:** el parser admite `TIT.`, `TIT`, `TITLE`, `Title`, punto opcional y numeración arábiga o romana; en Instituciones el ancla romana también inicia el título. Inst.1.25, 2.25 y 3.25 tienen ahora texto propio. La comparación directa con los HTML confirmó que los últimos párrafos de Inst.1.24, 2.24 y 3.24 terminan respectivamente en «demand security», «all are employed together» y «on the same terms», antes de `TITLE 25`. D.43.5 se recuperó del encabezado `Title V.`. El marcador plural `Titles 42-43` deja de incorporarse a C.1.41. El script falla ante encabezados de título o rúbricas de otro título dentro de párrafos ingleses; el control pasó.

**Siete faltantes revisados:** C.1.42 y 1.43 son huecos reales: Scott dice explícitamente `Titles 42-43. The Latin texts of these two titles are missing.` entre C.1.41 y 1.44. C.6.48 es hueco real: la rúbrica de Scott termina `This title is lacking.` y no tiene constituciones. C.10.77 y 10.78 son huecos reales: la página de Scott termina en `Title 76.` y su única constitución. C.11.78 es hueco real: la página termina en `Title 77.` y dos constituciones. D.43.5 era error de parser: `Title V.` existe entre `Tit. 4.` y `Tit. 6.`; ya tiene sus 35 párrafos en inglés.

**Alineación actualizada:** Codex 80,13 % (3743/4671); Digesto 99,17 % (9062/9138); Instituciones 100 % (99/99); Novelas 97,67 % (924/946).

**Verificación:** `pnpm corpus:en` pasó dos veces con SHA-256 idéntico para los 239 archivos generados: `ba30bdb946b781c17e72b870fed02c432c056e8c84303d53361ab1acd7416a86`. `pnpm build` y `pnpm verify` pasaron.

**Cobertura de palabras:** el reporte cuenta palabras del cuerpo justificado de Scott (sin menús) y de los párrafos/inscripciones incluidos en cada JSON; en Codex y Digesto parte del primer encabezado de título y omite los encabezados de título y la numeración inicial de fragmentos. 95 libros quedan bajo el 98 %. Se listan con su diferencia `palabras fuente − palabras JSON`; el reporte conserva ambos conteos y el porcentaje por libro. Este control cuantitativo señala diferencias existentes fuera de los títulos corregidos aquí, especialmente D.42 y Nov.9, 38 y 155, para revisión posterior.

- Codex (1): 2 (1.469).
- Digesto (2): 32 (698), 42 (5.995).
- Novelas (92): 9 (515), 11 (34), 16 (23), 19 (24), 27 (24), 32 (33), 34 (39), 36 (8), 37 (8), 38 (1.069), 39 (41), 40 (28), 41 (8), 42 (45), 43 (94), 45 (60), 46 (35), 47 (33), 48 (23), 49 (41), 50 (38), 51 (33), 52 (58), 53 (125), 54 (77), 55 (88), 56 (34), 57 (91), 60 (55), 61 (71), 65 (76), 66 (81), 67 (73), 68 (65), 69 (50), 70 (54), 71 (75), 72 (131), 73 (115), 76 (34), 77 (31), 78 (96), 81 (27), 82 (78), 83 (42), 84 (24), 86 (59), 88 (38), 91 (124), 92 (24), 93 (71), 94 (55), 95 (24), 96 (43), 97 (118), 98 (157), 99 (24), 100 (39), 104 (8), 107 (63), 108 (30), 109 (37), 110 (24), 111 (27), 113 (37), 114 (8), 115 (263), 116 (23), 122 (22), 124 (57), 125 (24), 127 (112), 132 (24), 138 (12), 139 (17), 143 (28), 145 (36), 146 (56), 147 (23), 149 (87), 150 (8), 151 (34), 152 (40), 155 (421), 156 (8), 157 (8), 158 (22), 162 (58), 165 (25), 166 (23), 167 (19), 168 (23).

## CIC05 · Deploy con GitHub Actions y SEO de lanzamiento — 2026-12-08

**Estado:** terminada en `astro` e integrada localmente en `master` con merge sin fast-forward. Sin push ni deploy: la publicación ocurrirá cuando Hernán haga `git push origin master`.

**Archivos tocados:** `.github/workflows/deploy.yml`, `public/.htaccess`, `public/robots.txt`, `scripts/generate-sitemap.mjs`, `scripts/verify-build.mjs`, `package.json`, `docs/plan-astro.md`, `docs/tareas/CIC05-deploy.md` y esta bitácora. `dist/` sigue fuera del repo; el build toma los JSON commiteados y no descarga contenido de Grenoble.

**Implementación:** el workflow sigue el de crmode.com: push a `master` o despacho manual, concurrencia `deploy`, permisos de lectura, Node 24 y pnpm 11.22.0, instalación congelada, build, verify y subida FTPS con `SamKirkland/FTP-Deploy-Action@v4.3.5`. Usa los cuatro secretos indicados en la tarea; no activa `dangerous-clean-slate` y tiene 120 minutos de timeout. `.htaccess` redirige el host alternativo al subdominio canónico, fuerza HTTPS y luego manda la raíz a `/es/`. El sitemap se genera desde las páginas del build, con alternates recíprocos de idiomas, y excluye `/`, `404` y `a-propos`; `robots.txt` apunta al índice.

**Verificación:** `pnpm install --frozen-lockfile` pasó; `pnpm build` generó 4632 páginas y un sitemap con 4627 URLs publicables; `pnpm verify` pasó, incluida la comprobación de que las URLs y alternates del sitemap existen en `dist/`. Se confirmó que `dist/.htaccess`, `dist/robots.txt`, `dist/sitemap-index.xml` y `dist/sitemap-0.xml` existen. Revisión manual del YAML sin errores evidentes: `actionlint` no está instalado. Docker y Apache no están disponibles en este equipo, así que `.htaccess` queda pendiente de la prueba HTTP en vivo después del push. Tras el merge, `.gitignore` excluye `dist/` en `master` y el árbol está limpio.

**Desvíos o dudas:** el workflow aún no se ejecutó y no se hicieron pruebas `curl -I` contra el sitio publicado; esas verificaciones dependen del push de Hernán. La carpeta FTPS la define `FTP_SERVER_DIR` en los secretos de GitHub, según la tarea.

## CIC06 · Lectura y navegación — 2026-12-08

**Estado:** terminada en `tarea/CIC06`, integrada localmente en `master` con merge sin fast-forward. Sin push ni deploy; Hernán publicará con el push a `master`.

**Implementación:** Source Serif 4 variable, autohospedada en latin y latin-ext normal e itálica, solo para el corpus; cuerpo de 18 px, interlínea 1,7, ancho máximo 66ch, alineación izquierda y división silábica. Fragmentos sin borde grueso, número enlazado en el margen de escritorio y botón delegado para copiar cita; los avisos de la fuente siguen en sans gris. Encabezado fijo compacto, subtítulo en la portada, índice lateral con títulos activos y libros plegados, y diálogo nativo en móvil. El menú se mueve al diálogo al abrirlo, por lo que conserva el mismo contenido sin duplicar miles de enlaces en el HTML. Las Novelas separan los capítulos con línea fina. El título y las migas del libro usan `bookName` (Libro, Liber, Book).

**Rúbricas verificadas contra Grenoble:** se corrigieron las dos erratas previstas (`Constitutio Deo auctore`, `Constitutio Tanta`) y además `summa` (`De Iustiniano codice confirmando`), `cordi` (mayúscula en `Iustiniani`) e `imperatoriam` (sin el prefijo espurio `Libro`). `haec` y `omnem` ya coincidían. Los identificadores de las constituciones introductorias no contienen subdivisión clara: la cita usa el nombre de la constitución, sin inventar un `pr.`. No se modificó ningún JSON del corpus.

**Workflow:** se actualizaron solo las cuatro acciones indicadas: `actions/checkout@v7`, `pnpm/action-setup@v6`, `actions/setup-node@v7` y `SamKirkland/FTP-Deploy-Action@v4.4.0`. Las releases y los `action.yml` oficiales confirman que las cuatro ejecutan Node 24.

**Verificación:** `pnpm build` generó 4.632 páginas y `pnpm verify` pasó. Playwright a 390×844 encontró H1 e inicio del primer párrafo en el primer viewport: D. 2.4 (212 y 391 px), C. 1.1 en inglés (460 y 512 px), Nov. 1 en latín (212 y 264 px). A 1440×900, el cuerpo mide 628 px (66ch) y está alineado a la izquierda; el número queda fuera de su columna. El título activo de D. 50.17 y C. 10.78 quedó visible en el lateral sin desplazar el documento (`scrollY=0`). El diálogo abrió y cerró con Esc y devolvió el foco; Enter sobre el primer enlace navegó al título D. 2.1. El portapapeles devolvió exactamente `D. 2.4.10 — https://corpusiuriscivilis.crmode.com/es/digesto/2/4/#2.4.10`.

**Lighthouse móvil (tres corridas sin tareas pesadas en paralelo, rendimiento/accesibilidad):** `/es/digesto/2/4/`: 97/100, 97/100, 99/100. `/es/`: 100/100, 100/100, 98/100. Informes JSON en `C:\Users\Asus\AppData\Local\Temp\cic06-captures-20261208\lh-*.json`.

**Tamaños:** CSS generado en `master`: 20.916 bytes; CSS final: 23.942 bytes, incremento de 3.026 bytes (límite: 15 KB). No hay archivos `.js` en `dist/_astro`; el JavaScript inline propio suma 1.616 bytes como máximo en las plantillas de lectura verificadas (inicio: 470; obra/libro: 1.146).

**Capturas fuera del repo:** `C:\Users\Asus\AppData\Local\Temp\cic06-captures-20261208\`. Para cada ruta `/es/`, `/es/digesto/2/4/` y `/en/novelas/1/` se guardaron `before-` y `after-` con los nombres `es-home`, `es-digesto-2-4`, `en-novelas-1` y sufijos `-390.png` y `-1440.png`. `.cache/` y `dist/` quedaron fuera del commit.
## CIC06-b · Ajustes de la revisión en vivo — 2026-12-08

**Estado:** terminada en `tarea/CIC06-b` e integrada localmente en `master` con merge sin fast-forward. Sin push ni deploy.

**Cambios:** la tarjeta de lectura reserva 4,5 rem para la numeración en ≥ md y se limita a 50 rem en ≥ lg, dejando el espacio sobrante sobre el fondo gris. Las migas, el H1, el aviso, el texto y las referencias quedan alineados. La `inscriptio` se separa 0,375 rem del texto; los párrafos de un fragmento, 0,75 rem; los fragmentos, 1,75 rem. La portada usa “Corpus Iuris Civilis” en los tres idiomas, con la bajada traducida debajo del H1, y el párrafo original alineado a la izquierda en Source Serif 4 con ancho máximo de 66ch.

**Mediciones Playwright (1440×900):** en `/es/digesto/2/4/`, tarjeta x=376–1176 px, número más a la izquierda x=400,03 px (24,03 px dentro), texto x=472–1100,44 px y blanco interior derecho 75,56 px. En `/en/codex/1/1/`, tarjeta x=376–1176 px, número más a la izquierda x=407,16 px (31,16 px dentro), texto x=472–1100,44 px y blanco interior derecho 75,56 px. La separación entre `inscriptio` y texto medida en Digesto fue 6 px.

**Móvil (390×844):** `/es/digesto/2/4/` conserva H1 a y=176–212 px y primer párrafo a y=380,59–441,78 px; `/en/codex/1/1/` conserva H1 a y=244–460 px y primer párrafo a y=512–603,78 px. Ambos quedan dentro del primer viewport.

**Verificación:** `pnpm build` generó 4.632 páginas y `pnpm verify` pasó. Lighthouse móvil en `/es/digesto/2/4/`: Performance 97 y Accesibilidad 100.

**Capturas fuera del repo:** `F:\Proyects\Proyect - CrMoDe\06. Proyectos\codigojustiniano\capturas\CIC06-b\` contiene las seis capturas posteriores a 1440 y 390 px para `/es/`, `/es/digesto/2/4/` y `/en/codex/1/1/`, además de `mediciones.json` y el informe JSON de Lighthouse.
