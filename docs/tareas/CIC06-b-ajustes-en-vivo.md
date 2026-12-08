# CIC06-b · Ajustes de la revisión en vivo de CIC06

**Rama:** `tarea/CIC06-b` (desde `master`) · **Estimación:** 30–45 min · **Esfuerzo:** Bajo

## Hallazgos (Opus, revisión en vivo del 2026-12-08, 1440×900 y 390×844)
1. **Números de fragmento fuera de la tarjeta (escritorio):** en `/es/digesto/2/4/`, los números `2.4.1`, `2.4.2`… quedan a la izquierda del borde de la tarjeta blanca de texto, sobre el fondo gris y pegados al menú lateral (x ≈ 335–363 px; la tarjeta empieza en ≈ 376 px). Parecen pertenecer al menú.
2. **Mucho blanco a la derecha (escritorio):** el texto mide 66ch, pero la tarjeta ocupa todo el ancho restante, y queda una franja vacía de unos 300 px a la derecha.
3. **Inscriptio muy separada del texto:** hay más aire entre la `inscriptio` y su párrafo que entre fragmentos. Se lee como si fueran bloques distintos.
4. **Portada:** el texto sigue justificado (ríos de espacio) y el H1 dice "Código Justiniano", que es solo una de las cuatro obras.
En celular, CIC06 se ve bien: no hay que tocar nada más.

## Alcance
1. Reservá dentro de la tarjeta, en ≥ md, una columna de margen para los números (padding izquierdo de ~4.5rem en el contenedor del texto, no en la tarjeta entera), de modo que el número quede **dentro** del blanco, alineado con la primera línea de su fragmento. Las migas, el H1 y el aviso de traducción se alinean con el texto, no con el margen.
2. En ≥ lg, la tarjeta de texto se ajusta al contenido: ancho máximo = columna de números + 66ch + padding. Sobrante a la derecha del grid, sobre el fondo gris. El lateral no cambia.
3. Espaciado vertical: `inscriptio` → texto: 0.25–0.5rem; entre párrafos del mismo fragmento: 0.75rem; entre fragmentos: 1.75rem. El número queda pegado al bloque de su fragmento, nunca más cerca del anterior.
4. Portada: el texto alineado a la izquierda, con 66ch y la misma Source Serif 4 del corpus. El H1 pasa a "Corpus Iuris Civilis" (igual en los tres idiomas), y "Cuerpo de derecho civil" / "Body of Civil Law" / el equivalente en latín de `ui.ts` queda como bajada **debajo** del H1. El texto del párrafo no cambia.

## Fuera de alcance
Cualquier otro cambio de diseño, la portada nueva (mejora 13) y el contenido.

## Criterios de aceptación
- [ ] `pnpm build` y `pnpm verify` pasan.
- [ ] A 1440×900 en `/es/digesto/2/4/` y `/en/codex/1/1/`: el borde izquierdo de cada número es ≥ el borde izquierdo de la tarjeta + 16 px (medilo con Playwright y anotá los valores), y no queda una franja vacía de más de 120 px a la derecha del texto dentro de la tarjeta.
- [ ] A 390×844 no cambia nada respecto de CIC06: el H1 y el primer párrafo siguen en el primer viewport.
- [ ] Lighthouse móvil en `/es/digesto/2/4/`: Performance ≥ 90 y Accesibilidad 100.
- [ ] Capturas después a 1440 y 390 px de `/es/`, `/es/digesto/2/4/` y `/en/codex/1/1/`, guardadas **dentro** de `06. Proyectos/codigojustiniano/capturas/CIC06-b/` (fuera del repo `cic(clean)`), para que Opus pueda verlas.

## Cierre
Entrada `CIC06-b` en la bitácora. Commit `CIC06-b: Ajustes de la revisión en vivo` (incluí este archivo) y merge a `master` sin fast-forward. **Sin push.**
