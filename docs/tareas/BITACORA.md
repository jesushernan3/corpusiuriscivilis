# Bitácora de tareas · CIC

Formato de cada entrada: `## CICxx · Nombre — fecha`, luego **Estado**, **Archivos tocados**, **Verificación** (comandos y resultados) y **Desvíos o dudas**.

## CIC01 · Base Astro con el diseño actual — 2026-12-07

**Estado:** terminada en la rama astro, creada desde master (d2e023a). Sin push, merge ni deploy.

**Archivos tocados:** se retiraron la SPA React, dist versionado, los .md y .js de contenido anterior, el script de sincronización anterior y los archivos de plantilla. Se agregaron la configuración Astro 7/Tailwind 4, rutas estáticas, colección corpus, layout, componentes, textos de interfaz, JSON de prueba, .htaccess y scripts/verify-build.mjs. Se incluyen AGENTS.md, CLAUDE.md, docs/, pnpm-lock.yaml y pnpm-workspace.yaml.

**Verificación:** pnpm install --frozen-lockfile, pnpm build y pnpm verify pasaron. Se generaron 44 páginas: 16 es, 14 la, 14 en; el verificador revisó H1 único, idioma, canonical, hreflang, enlaces y anclas internos, aviso de latín y JS de hasta 5 KB por página. En pnpm preview, comparación con capturas del dist de master a 390 y 1440 px: header, barra sticky, menú lateral, tarjetas y texto conservan el diseño. Se probaron además el menú móvil, el aviso de traducción, el selector de idioma y «volver arriba» en ambos anchos. Capturas guardadas fuera del repositorio en %TEMP%\cic01-captures-20261207\.

**Desvíos o dudas:** el JSON src/content/corpus/digesto/1.la.json es **dato de prueba**: copia los títulos 1.1 y 1.2 y sus 14 fragmentos del .md anterior; CIC02 lo reemplaza con la nueva descarga y el parseo definitivo. No hay JSON es ni en: esas rutas muestran latín y el aviso. Donde la interfaz anterior carecía de la (Footer, páginas fijas, introducciones de obra y algunos controles) se reutilizó literalmente el inglés; no se tradujo al latín. Los libros sin JSON se muestran en el menú sin enlace hasta que CIC02 los cargue. La redirección histórica a-propos se entrega como página estática de redirección; la raíz conserva el 301 de .htaccess. Quedan fuera del corpus previsto el Epítome de Juliano, índices sueltos como tituli.htm e iust_tit.htm, y otras páginas ajenas a las cuatro obras. No se implementaron contenido real, descargas, traducción española ni deploy.
