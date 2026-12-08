# CIC03-b · Títulos de Scott absorbidos por el anterior

**Rama:** `astro` (con CIC03 commiteado) · **Estimación:** 30–45 min · **Esfuerzo:** Bajo

## Problema (revisión de Opus, 2026-12-07)
CIC03 reportó como **faltantes** en Scott Inst. 1.25, 2.25 y 3.25, pero el texto existe. En `just1_Scott.htm` todos los títulos dicen `TIT. 24`, `TIT. 26`, etc., pero el 25 dice `TITLE 25`. El parser no lo reconoce como encabezado: el texto del título 25 queda **pegado al final del 24** (en `instituciones/1.en.json`, la frase "most frequently on account of their children" está dentro de 1.24) y el encabezado se descarta. En `/en/`, el título 24 muestra además la traducción del 25, y el 25 aparece en latín como si Scott no lo hubiera traducido. Es un error nuestro, no un hueco de la fuente.

## Alcance
1. Reconocer todas las variantes de encabezado de título de Scott: `TIT.`, `TITLE`, `Title`, con o sin punto, en números arábigos o romanos. Usar además el ancla `<a name="XXV">` como señal de inicio de título cuando exista.
2. Control nuevo en `corpus-en.mjs` (falla el script si se cumple): ningún párrafo inglés contiene un encabezado de título (`/^\s*(TIT\.?|TITLE|Title)\s+[0-9IVXLC]+\b/`) ni la rúbrica de otro título del mismo libro.
3. Revisar con el mismo criterio los 7 títulos faltantes restantes (C. 1.42, 1.43, 6.48, 10.77, 10.78, 11.78; D. 43.5). Para cada uno, anotar en la bitácora si es un hueco real de Scott (con la evidencia) o el mismo error. Si es el error, corregirlo.
4. Regenerar con `pnpm corpus:en` (dos corridas, mismo hash), `pnpm build` y `pnpm verify`.

## Criterios de aceptación
- [ ] Inst. 1.25, 2.25 y 3.25 tienen inglés propio, y Inst. 1.24, 2.24 y 3.24 terminan donde termina su texto en Scott (comparar el último párrafo a mano).
- [ ] Control nuevo: la cantidad de palabras inglesas por libro en los JSON es al menos el 98 % de las palabras del cuerpo de la página de Scott (sin menús). Si un libro queda por debajo, se lista en la bitácora con la diferencia.
- [ ] El control del punto 2 pasa en todo el corpus.
- [ ] La bitácora trae los porcentajes de alineación actualizados y el veredicto de cada faltante.

## Reporte
Entrada `CIC03-b` en la bitácora. Commit: `CIC03-b: Títulos de Scott absorbidos por el anterior`. Sin push, merge ni deploy.
