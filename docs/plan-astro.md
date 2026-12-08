# CIC · Migración a Astro y contenido trilingüe

**Estado: APROBADO** (2026-12-07, Hernán) para CIC01–CIC03. CIC04 y CIC05 se detallan después.
Fecha: 2026-12-07 · Plan: Claude Opus · Ejecución: Codex.

## 1. Diagnóstico (2026-12-06)
- Hoy: React 19 + Vite + Tailwind 4 + React Router, SPA. Rama `master`, último commit `d2e023a` (2026-10-10), `dist/` commiteado para Hostinger.
- El sitio solo muestra 9 archivos `.js` trilingües (constituciones del Codex, Codex libro I con 3 títulos de 57, constituciones del Digesto, proemio de las Instituciones, Novela 1): menos del 2 % del corpus.
- El latín completo está bajado en `src/content/**/*.md` (≈1,6 M de palabras), pero el sitio no lo usa y el parseo es irregular: el Digesto perdió las rúbricas de los títulos, Instituciones y Novelas quedaron sin estructura, hay encabezados rotos (`#### "1.1.4",`).
- La traducción existente es automática y tiene errores graves (ej.: "GRAT. VALENTIN. ET THEOD. AAA." → "Gracias SAN VALENTÍN"). **No se reutiliza.**
- `toc.js` hecho a mano con errores (clave `fr` en lugar de `la`, Novelas mal numeradas, índices incompletos). Se reemplaza por un índice generado.
- Una SPA no indexa: Google ve un `<div id="root">` vacío. Astro genera HTML por página.

## 2. Decisiones tomadas
1. Migrar a Astro 7 + Tailwind 4, estático, sin React, pnpm (mismo stack que crmode.com).
2. Diseño: migración 1:1 del aspecto actual. El rediseño queda para después.
3. Latín: se vuelve a descargar de Grenoble con un script robusto (no se reaprovechan los `.md` actuales).
4. Inglés: traducción de S. P. Scott (1932), publicada en el mismo sitio de Grenoble (`/Anglica/`). Copyright vencido sin renovación.
5. Español: **no se traduce con IA generativa**. Se usará traducción automática (Google Translate, DeepL u otra herramienta similar) más adelante, en CIC04. Mientras tanto, las páginas en español muestran el latín con el aviso "Traducción en curso".
7. Hosting: Hostinger. Repo: `jesushernan3/corpusiuriscivilis`. Es un proyecto propio de CrMoDe, no un caso de estudio.
10. Dominio: `https://corpusiuriscivilis.crmode.com` (subdominio creado el 2026-12-07). Carpeta: `public_html/proyectos/corpusiuriscivilis/` dentro de crmode.com. Canonical y `site` de Astro apuntan a este dominio.
8. Granularidad: una página por título (Novelas y constituciones introductorias: una página por texto).
9. Home y páginas fijas: se migran con el texto actual tal cual.
6. Trabajo en la rama `astro`. `master` queda intacto hasta aprobar el merge.

## 3. Modelo de contenido
Un JSON por libro e idioma, generado por scripts. Nunca se edita a mano.

```
src/content/corpus/{obra}/{libro}.{lang}.json
```

```json
{
  "obra": "digesto",
  "libro": "2",
  "lang": "la",
  "estado": "original",
  "fuente": { "edicion": "Mommsen–Krueger", "url": "https://droitromain.univ-grenoble-alpes.fr/Corpus/d-02.htm" },
  "titulo_libro": "Liber II",
  "titulos": [
    {
      "id": "2.4",
      "rubrica": "De in ius vocando",
      "fragmentos": [
        { "id": "2.4.10", "inscriptio": "Ulpianus libro quinto ad edictum", "parrafos": ["pr. Sed si hac lege emi…", "1. …"] }
      ]
    }
  ]
}
```

- Cuando un título figura en la fuente sin fragmentos, se conserva con `"fragmentos": []`, `"sin_texto": true` y `"rubrica": null` si la rúbrica falta. Queda en el índice sin enlace ni página propia; anterior/siguiente lo saltean.
- Un fragmento que reproduce un aviso de ausencia en Grenoble (por ejemplo, texto griego aún no disponible) lleva `"marcador": true`; el aviso se conserva literalmente y se muestra en itálica y gris. Ambos casos se cuentan en el reporte del corpus latino.
- `fuente.nota` conserva los créditos de edición o corrección cuando la página los declara.
- Si Scott no divide un título en secciones y el latín tiene un solo fragmento, todo el inglés se asigna a ese fragmento. Si el latín tiene varios, el título inglés lleva `"bloque": true`, `"parrafos": [...]` y `"fragmentos": []`; se muestra como bloque único y se reporta `bloque_sin_secciones`, sin contar esos fragmentos como alineados. Si Scott no tiene texto, el título queda faltante.
- Si un título latino está `sin_texto` pero Scott sí trae fragmentos (C.10.31), el texto inglés tiene página propia solo en `/en/`; `/la/` y `/es/` conservan el hueco en el índice del libro. Los alternates de la página inglesa apuntan a esos índices.
- `estado`: `original` (latín), `scott` (inglés), `automatica` (español con traducción automática, en revisión).
- Los `id` son **los mismos en los tres idiomas**: así se alinea cada fragmento y más adelante se puede mostrar latín y traducción lado a lado.
- `inscriptio` solo existe en el Digesto (autor y obra del jurista). En el Codex, la suscripción (fecha, cónsules) queda dentro de `parrafos` tal como viene.
- Libros por obra (slug del libro en la URL):
  - Codex: `haec`, `summa`, `cordi` (constituciones introductorias) y `1`…`12`.
  - Digesto: `deo-auctore`, `omnem`, `tanta` y `1`…`50`.
  - Instituciones: `imperatoriam` (proemio) y `1`…`4`.
  - Novelas: un "libro" por novela, `1`…`168`, sin títulos internos (un único título con `id` = número).
- Fuera de alcance por ahora: Epítome de Juliano, índices de títulos sueltos (`tituli.htm`, `iust_tit.htm`) y cualquier otra página que no sea texto de las cuatro obras. Se listan en la bitácora.

## 4. Rutas y páginas
- `/{lang}/` → home (contenido actual de Home).
- `/{lang}/{obra}/` → índice de libros.
- `/{lang}/{obra}/{libro}/` → índice de títulos del libro (rúbricas con enlace). Para constituciones introductorias y Novelas, esta página ya es el texto.
- `/{lang}/{obra}/{libro}/{titulo}/` → texto del título (ej.: `/es/digesto/2/4/`). El `{titulo}` es la segunda parte del id (`2.4` → `4`).
- Páginas fijas actuales: acerca, contacto, términos, privacidad, licencias, con los slugs que ya existen por idioma.
- Volumen estimado: ≈1.500 páginas de texto por idioma (≈4.500 en total). Astro lo resuelve; el build puede tardar unos minutos.
- Cada página de texto: H1 con rúbrica, migas (Obra › Libro › Título), anterior/siguiente, ancla por fragmento (`#2.4.10`), fuente al pie, `<link rel="alternate" hreflang>` a los otros dos idiomas y canonical propio.

## 5. Tareas
| Tarea | Qué hace | Depende de |
|---|---|---|
| CIC01 | Base Astro: proyecto, layout 1:1, páginas fijas, rutas con contenido de prueba, `verify` | plan APROBADO |
| CIC02 | Script de latín: descarga de Grenoble → JSON, validación de conteos, páginas reales | CIC01 |
| CIC03 | Script de inglés (Scott) → JSON alineado por id, reporte de desalineaciones | CIC02 |
| CIC04 | Español con traducción automática (herramienta a definir) | CIC03 |
| CIC05 | Deploy a Hostinger y merge a `master` | CIC03-b y decisión de deploy |

## 6. Decisiones posteriores a CIC03
1. **Forma de deploy (CIC05, decidida 2026-12-07):** GitHub Actions por FTPS hacia `public_html/proyectos/corpusiuriscivilis/` (como crmode.com, sin `dangerous-clean-slate`). Cada push a `master` construye, verifica y sube `dist/`; los JSON del corpus ya están commiteados. `.htaccess` redirige al subdominio canónico cuando se entra por `crmode.com/proyectos/corpusiuriscivilis/`.
2. **Herramienta para el español (CIC04):** Google Cloud Translation o DeepL, y si se traduce desde el latín o desde el inglés de Scott. Nota de Opus: DeepL no acepta latín como idioma de origen; Google sí, pero con calidad baja en latín jurídico. Traducir desde el inglés de Scott con cualquiera de las dos da un español bastante mejor, a costa de heredar las imprecisiones de Scott. Se decide con una prueba comparativa sobre 3 o 4 títulos antes de traducir todo.
