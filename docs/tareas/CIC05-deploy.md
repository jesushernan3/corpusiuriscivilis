# CIC05 · Deploy a Hostinger y merge a `master`

**Rama:** `astro` (con CIC03-b commiteado) · **Estimación:** 1–1,5 h · **Esfuerzo:** Medio
**Antes de empezar, confirmá que CIC03-b figura como terminada en la bitácora.** Si no, frená.

## Decisión (2026-12-07)
Deploy automático con GitHub Actions por FTPS, igual que crmode.com: cada push a `master` construye, verifica y sube `dist/` a `public_html/proyectos/corpusiuriscivilis/` (subdominio `corpusiuriscivilis.crmode.com`, SSL ya activo).

## Alcance

### 1. Workflow `.github/workflows/deploy.yml`
- Molde: el de crmode.com (`jesushernan3/crmode`, `.github/workflows/deploy.yml`). Disparadores: `push` a `master` y `workflow_dispatch`. `concurrency: deploy`, `permissions: contents: read`.
- Pasos: checkout → pnpm → Node 24 con caché pnpm → `pnpm install --frozen-lockfile` → `pnpm build` → `pnpm verify` → `SamKirkland/FTP-Deploy-Action@v4.3.5` con `protocol: ftps`, `local-dir: ./dist/` y secretos `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_SERVER_DIR`.
- **Nunca** `dangerous-clean-slate`. Comentario en el YAML: la carpeta vive dentro del `public_html` de crmode.com.
- `timeout-minutes: 120` en el job: la primera subida tiene miles de archivos.
- El build **no** corre `corpus:la` ni `corpus:en`: usa los JSON commiteados. No se descarga nada de Grenoble en CI.

### 2. Evitar contenido duplicado
El sitio también responde en `crmode.com/proyectos/corpusiuriscivilis/`. En `public/.htaccess`, antes de las reglas actuales: si el host no es `corpusiuriscivilis.crmode.com`, 301 a `https://corpusiuriscivilis.crmode.com/` + la ruta relativa a la carpeta. Forzar también HTTPS. Probalo con `curl -I` después del deploy (ver criterios).

### 3. SEO de lanzamiento
- `sitemap`: con `@astrojs/sitemap` o un `sitemap-index.xml` propio, con `hreflang` alternos. Excluir las páginas de redirección (`a-propos`).
- `public/robots.txt` con `Sitemap: https://corpusiuriscivilis.crmode.com/sitemap-index.xml`.
- `pnpm verify` comprueba que el sitemap existe y que todas sus URLs están en `dist/`.

### 4. Merge a `master`
- Merge de `astro` a `master` **sin fast-forward**, con el mensaje `Migración a Astro (CIC01–CIC05)`.
- `dist/` deja de estar en el repo (ya se quitó en CIC01; confirmá que `.gitignore` lo excluye en `master`).
- **No hagas push.** El push lo hace Hernán cuando haya cargado los secretos (ver abajo). El push a `master` publica.

## Lo que hace Hernán (no Codex)
1. En GitHub → `jesushernan3/corpusiuriscivilis` → Settings → Secrets and variables → Actions, cargar `FTP_SERVER`, `FTP_USERNAME` y `FTP_PASSWORD` (los mismos de crmode.com) y `FTP_SERVER_DIR` = el valor que usa crmode.com + `proyectos/corpusiuriscivilis/`.
2. `git push origin master` y mirar el workflow en la pestaña Actions.

## Criterios de aceptación (Codex, antes del merge)
- [ ] `pnpm build` y `pnpm verify` pasan, con sitemap.
- [ ] `actionlint` (o revisión manual si no está) sin errores en el workflow.
- [ ] `.htaccess` probado en local con un Apache en Docker, si está disponible; si no, anotalo en la bitácora y queda para la prueba en vivo.
- [ ] Merge hecho, árbol limpio, sin push.

## Criterios de aceptación (después del push de Hernán; los revisa Opus)
- [ ] El workflow termina en verde.
- [ ] `https://corpusiuriscivilis.crmode.com/` redirige a `/es/`; `/es/digesto/2/4/` responde 200 con el texto.
- [ ] `https://crmode.com/proyectos/corpusiuriscivilis/es/` responde 301 al subdominio.
- [ ] crmode.com sigue funcionando igual (home y los casos).

## Reporte
Entrada `CIC05` en la bitácora. Commits: `CIC05: Deploy con GitHub Actions y SEO de lanzamiento` en `astro`, y el merge en `master`.
