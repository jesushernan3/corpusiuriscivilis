# CIC03 · Inglés: traducción de S. P. Scott

**Rama:** `astro` (con CIC02 commiteado) · **Estimación:** 3–4 h · **Esfuerzo:** Alto
**Antes de empezar, confirmá que CIC02 figura como terminado en la bitácora.** Si no, frená.

## Objetivo
Generar `src/content/corpus/**/{libro}.en.json` con la traducción de Scott, alineada por id con el latín de CIC02, y mostrarla en `/en/`.

## Fuente
`https://droitromain.univ-grenoble-alpes.fr/Anglica/`: índices `codjust_Scott.htm`, `digest_Scott.htm`, `iust_institut_Scott.html`, `Novellae_Scott.htm`. Seguí los enlaces del índice (hay nombres irregulares, como `CJ8_Scott.gr.htm` o `CJ10_Scott.gr.html`). Hay páginas en UTF-8 y en ISO-8859-1: detectá la codificación por archivo.

## Cómo alinear (observado el 2026-12-07)
- Los títulos tienen anclas (`<a name="IV">` en el Digesto, `<a name="1">` en el Codex) y encabezado "Title 1. Concerning…". El número de título define `id` = `{libro}.{titulo}`; el encabezado es la `rubrica`.
- Cada fragmento empieza con su número: `8. Gaius, On the Provincial Edict, Book I` (Digesto: eso es la `inscriptio`) o `1. The Emperors Gratian, Valentinian, and Theodosius…` (Codex: va dentro del texto). Los párrafos internos van como `(1)`, `(2)`. Separalos en `parrafos` conservando el marcador.
- Scott tradujo sobre la edición de Godefroy, así que **la numeración puede no coincidir** con la del latín de Grenoble (sobre todo en el Codex). Regla:
  1. Si el título existe en ambos y tiene la misma cantidad de fragmentos, se alinean por orden.
  2. Si no coincide, se alinean por número y se registra el título en el reporte como `desalineado`, con las diferencias.
  3. Nunca se mueve ni se fusiona texto para forzar la alineación.
- Un fragmento latino sin inglés queda sin `en`: la página `/en/` muestra ese fragmento en latín con una nota breve ("Not translated by Scott"). Agregá ese texto a `ui.ts` en los tres idiomas.

## Script
- `scripts/corpus-en.mjs`, comando `pnpm corpus:en`. Mismas reglas de caché, ritmo, `User-Agent` y determinismo que CIC02.
- `fuente`: `{ "edicion": "S. P. Scott, The Civil Law, Cincinnati, 1932", "url": … }`, `estado: "scott"`.
- Reporte `scripts/out/corpus-en-report.json`: por libro, títulos alineados, desalineados y faltantes, con porcentaje de fragmentos alineados por obra.

## Sitio
- Al pie de cada página en inglés, además de la fuente: "Scott's translation (1932) is often criticized and does not always meet scholarly standards." (dejalo en `ui.ts`; en `es` y `la` no se muestra).
- Página de licencias: sumá Scott (copyright de 1932 vencido sin renovación) y Grenoble como fuente.

## Criterios de aceptación
- [ ] `pnpm corpus:en` corre sin errores y es determinista.
- [ ] `pnpm build` y `pnpm verify` pasan.
- [ ] Muestra de control contra la web de Scott, palabra por palabra: D. 2.4.10, C. 1.1.1, Inst. 1.1, Nov. 1.
- [ ] En la bitácora: porcentaje de fragmentos alineados por obra y lista de títulos desalineados.

## Reporte
Entrada `CIC03` en la bitácora. Commit: `CIC03: Inglés de Scott alineado con el latín`.
