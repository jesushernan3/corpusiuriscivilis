# CIC06 · Lectura y navegación (primera tanda de mejoras)

**Rama:** `tarea/CIC06` (desde `master`) · **Estimación:** 3–4 h · **Esfuerzo:** Medio
**Plan aprobado:** este archivo (Hernán eligió las mejoras 1, 2, 5, 6, 7, 11 y 15 el 2026-12-08).

## Objetivo
Que leer y orientarse sea cómodo en celular y escritorio. Hoy, a 390 px, la primera línea de texto queda dos pantallas abajo; en escritorio las líneas tienen unos 140 caracteres, justificadas y sin serifa. No cambia el contenido ni las rutas.

## Reglas (de AGENTS.md)
Astro estático, sin React, pnpm. JS mínimo y sin librerías nuevas, salvo la fuente indicada abajo. Sin push: el push a `master` publica, así que lo hace Hernán.

## Alcance

### 1. Tipografía de lectura (mejora 1)
- Solo para el texto del corpus (fragmentos, `inscriptio`, bloques de Scott): **Source Serif 4** self-hosted con `@fontsource-variable/source-serif-4` (normal e itálica, subconjunto latin y latin-ext; el griego cae a la fuente del sistema). La interfaz sigue en la sans actual.
- Texto a 1.125rem (18 px), `line-height: 1.7`, ancho máximo `66ch`, **alineado a la izquierda** (sin `text-justify`) y `hyphens: auto`. El `lang` correcto del bloque (`la`, `en`, `es`) ya existe: hace falta para que la división en sílabas funcione.
- `font-display: swap`. Precargá solo el archivo normal.

### 2. Fragmentos más limpios (mejora 2)
- El número del fragmento pasa a ser un enlace a su propia ancla, pequeño (0.8rem), gris (`zinc-500`), con `tabular-nums`. En ≥ md va **en el margen izquierdo**, en una columna de ~4rem fuera de los 66ch; en móvil va arriba del texto, en la misma línea que el botón de cita.
- `inscriptio`: itálica, peso normal, `zinc-600`. Sin negrita.
- Fuera los `border-t border-gray-400` entre fragmentos: separación con espacio (1.5–2rem). Entre títulos o capítulos, una línea fina `zinc-200`.
- Marcadores de la fuente y avisos ("sin texto en la fuente", "Not translated by Scott"): siguen en itálica gris, con la misma tipografía de interfaz.

### 3. Encabezado compacto (mejora 7)
- Una sola barra fija de ~56 px en todas las páginas: a la izquierda, "CORPUS IURIS CIVILIS" en pequeño (enlace a la portada del idioma); al centro o a continuación, las 4 obras; a la derecha, el selector de idioma. Fondo blanco con borde inferior `zinc-200`.
- El subtítulo "Cuerpo de derecho civil" sale del encabezado y pasa a la portada, arriba del texto actual.
- En móvil (< md), la barra muestra el nombre corto "CIC", el botón **Índice** (en páginas de obra, libro y título) y el selector de idioma. Las 4 obras van en una segunda fila con scroll horizontal, como hoy, pero sin repetir el selector.
- Ajustá `scroll-margin-top` de las anclas a la altura nueva.

### 4. Índice plegable en celular (mejora 5)
- Por debajo de md, el `<aside>` del menú no se renderiza en el flujo. El botón "Índice" abre un `<dialog>` nativo (`showModal()`) con el mismo contenido del menú lateral (punto 5): cierra con Esc, con el botón ✕ y al tocar un enlace. El foco vuelve al botón al cerrar.
- Criterio medible: en 390×844, en `/es/digesto/2/4/`, **el H1 y el primer párrafo del texto están dentro del primer viewport**.

### 5. Índice del libro actual en el lateral (mejora 6)
- En páginas de título y de libro, el lateral (y el diálogo móvil) muestra arriba la lista de **títulos del libro actual**: número + rúbrica, una línea con `…` y el texto completo en `title`. El actual va resaltado con `aria-current="page"`. Los títulos `sin_texto` aparecen sin enlace, en gris.
- Debajo, el cambio de libro: lista compacta de libros, como hoy, pero **plegada** dentro de un `<details>` cerrado ("Otros libros", en los tres idiomas), salvo en la página índice de la obra, donde se ve abierta.
- En ≥ md el lateral es `sticky` debajo del encabezado, con scroll propio (`max-height: calc(100vh - altura del encabezado - margen)`). Al cargar, el título actual se lleva a la vista del lateral (`scrollIntoView({block:'center'})`, sin animación si `prefers-reduced-motion`).
- Novelas y constituciones introductorias no tienen títulos internos: muestran solo la lista de libros/Novelas, con la actual resaltada y visible.

### 6. Copiar cita (mejora 11)
- Al lado de cada número de fragmento, un botón pequeño "Copiar cita" (ícono SVG inline + texto oculto para lectores de pantalla). En escritorio aparece al pasar el mouse o con foco sobre el fragmento; en pantallas táctiles (`@media (hover: none)`) está siempre visible, en gris claro.
- Copia: `{cita} — {URL absoluta con ancla}`. Formato de cita por obra:
  - Digesto: `D. 2.4.10`
  - Codex: `C. 1.1.1`
  - Instituciones: `Inst. 1.1` (título) o `Inst. 1.1.3` si el párrafo tiene número propio. Si no se puede saber, el del título.
  - Novelas: `Nov. 33` y, si hay capítulo, `Nov. 1.1`
  - Constituciones introductorias: `Const. Tanta pr.` o similar; si no hay forma clara, la del título con su nombre y anotalo en la bitácora.
- Las URL se arman con `Astro.site`, no con `location`, así el texto es el mismo en preview y en producción.
- Usá `navigator.clipboard.writeText`; si falla, seleccioná el texto en un `<input>` oculto. Confirmación con un aviso breve "Cita copiada" (en los tres idiomas) en una región `aria-live="polite"`.
- Un único `<script>` delegado para todos los botones de la página, no uno por fragmento.

### 7. Textos heredados (mejora 15)
- `src/i18n/routes.ts`: "Constituio Deo auctorevre" → "Constitutio Deo auctore", "Consititutio Tanta" → "Constitutio Tanta". Revisá los otros nombres de `introNames` contra los títulos de Grenoble y anotá en la bitácora si cambiaste algo más.
- Migas: el libro se nombra con `bookName(libro, lang, obra)` (Libro II / Book II / Liber II), no con `titulo_libro` del JSON. Lo mismo en el H1 y el `<title>` de las páginas de libro.

### Extra: aviso de Node 20 en el workflow
- Actualizá en `.github/workflows/deploy.yml` las acciones que avisan de Node 20 (`actions/checkout`, `actions/setup-node`, `pnpm/action-setup`, `SamKirkland/FTP-Deploy-Action`) a la última versión mayor publicada que corra en Node 24. Verificá cada versión en su página de releases. Si alguna no tiene versión para Node 24, dejala como está y anotalo. No cambies nada más del workflow.

## Fuera de alcance
Vista bilingüe, búsqueda, ajustes "Aa", portada nueva, identidad visual (colores y logo), impresión. Contenido de los JSON.

## Criterios de aceptación
- [ ] `pnpm build` y `pnpm verify` pasan.
- [ ] A 390×844, en `/es/digesto/2/4/`, `/en/codex/1/1/` y `/la/novelas/1/`, el H1 y el primer párrafo de texto están en el primer viewport.
- [ ] A 1440×900, el bloque de texto mide como máximo 66ch y está alineado a la izquierda; los números de fragmento están en el margen.
- [ ] El lateral muestra los títulos del libro con el actual resaltado y visible sin scrollear, también en D. 50 y C. 10, que son largos.
- [ ] El diálogo de índice se abre, cierra con Esc y devuelve el foco. Se navega con teclado.
- [ ] "Copiar cita" copia `D. 2.4.10 — https://corpusiuriscivilis.crmode.com/es/digesto/2/4/#2.4.10` (comprobalo leyendo el portapapeles en Playwright).
- [ ] Ninguna página con JS propio de más de 5 KB (sin contar Umami), y el CSS total no aumenta más de 15 KB.
- [ ] Lighthouse móvil en `/es/digesto/2/4/` y `/es/`: Performance ≥ 90 y Accesibilidad ≥ 95 (3 corridas, informá las tres).
- [ ] Capturas antes/después a 390 y 1440 px de `/es/`, `/es/digesto/2/4/` y `/en/novelas/1/`, guardadas **fuera del repo**, con su ruta en la bitácora.

## Cierre
Entrada `CIC06` en `docs/tareas/BITACORA.md`. Commit `CIC06: Lectura y navegación` en `tarea/CIC06` (incluí este archivo), y después merge a `master` sin fast-forward: `CIC06 a master`. **Sin push.**
