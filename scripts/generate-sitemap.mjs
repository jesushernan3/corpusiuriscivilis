import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const dist = "dist";
const site = "https://corpusiuriscivilis.crmode.com";
const pages = [];
const pageFiles = new Map();

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.name === "index.html") {
      const path = relative(dist, file)
        .split(sep)
        .join("/")
        .replace(/index\.html$/, "");
      const url = `/${path}`;
      if (url !== "/" && !/^\/(?:es|la|en)\/a-propos\/$/.test(url)) {
        pages.push(url);
        pageFiles.set(url, file);
      }
    }
  }
}
await walk(dist);
pages.sort();
const all = new Set(pages);
const alternatesByPage = new Map();
for (const path of pages) {
  const html = await readFile(pageFiles.get(path), "utf8");
  const alternates = [
    ...html.matchAll(
      /<link[^>]*rel="alternate"[^>]*hreflang="(?:es|la|en)"[^>]*href="([^"]+)"/g,
    ),
  ]
    .map((match) => new URL(match[1]))
    .filter((url) => url.origin === site && all.has(url.pathname))
    .map((url) => url.pathname);
  alternatesByPage.set(path, alternates);
}
const escapeXml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
const absolute = (path) => escapeXml(site + path);
const entries = pages.map((path) => {
  const alternates = (alternatesByPage.get(path) ?? []).filter((candidate) =>
    alternatesByPage.get(candidate)?.includes(path),
  );
  const links =
    alternates.length > 1
      ? alternates
          .map((candidate) => {
            const lang = candidate.split("/")[1];
            return `    <xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(candidate)}"/>`;
          })
          .join("\n")
      : "";
  return `  <url>\n    <loc>${absolute(path)}</loc>${links ? `\n${links}` : ""}\n  </url>`;
});
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${site}/sitemap-0.xml</loc></sitemap>\n</sitemapindex>\n`;
await writeFile(join(dist, "sitemap-0.xml"), sitemap);
await writeFile(join(dist, "sitemap-index.xml"), index);
console.log(`Sitemap: ${pages.length} URLs publicables`);
