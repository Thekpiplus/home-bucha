const fs = require("fs");
const path = require("path");
const site = require("../seo-config.js");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const origin = site.origin;

function read(name) {
  return fs.readFileSync(path.join(root, name), "utf8");
}

function write(rel, contents) {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FONT_PRELOADS = {
  en: [
    "/fonts/v9-_Xms-HUzqDCFdgfMm4S9DQ.woff2",
    "/fonts/v23-wXKrE3kTposypRyd51jcAA.woff2",
  ],
  th: [
    "/fonts/v13-LDI1apSCOBt_aeQQ7ftydoa8SsLLq7s.woff2",
    "/fonts/v13-LDI1apSCOBt_aeQQ7ftydoa8XsLL.woff2",
    "/fonts/v13-LDIqapSCOBt_aeQQ7ftydoa05efegJo0yyg.woff2",
    "/fonts/v13-LDIqapSCOBt_aeQQ7ftydoa05efelJo0.woff2",
    "/fonts/v18-ea8ZadcqV_zkHY-XBcOt9lZE.woff2",
    "/fonts/v18-ea8ZadcqV_zkHY-XBdet9g.woff2",
  ],
};

function fontPreloadHtml(lang) {
  return (FONT_PRELOADS[lang] || FONT_PRELOADS.en)
    .map(
      (href) =>
        `  <link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`
    )
    .join("\n");
}

function replaceFontPreloads(html, lang) {
  return html.replace(
    /(?:\s*<link rel="preload" href="\/fonts\/[^"]+" as="font" type="font\/woff2" crossorigin \/>)+/,
    `\n${fontPreloadHtml(lang)}`
  );
}

function stylesheetHref(lang) {
  return lang === "th" ? "/styles-th.css" : "/styles.css";
}

function replaceStylesheet(html, lang) {
  const href = stylesheetHref(lang);
  return html
    .replaceAll('href="/styles.css"', `href="${href}"`)
    .replaceAll('href="/styles-th.css"', `href="${href}"`);
}

function lineLinkLabel(lang) {
  return lang === "th" ? "ทัก Home Bucha ทาง LINE" : "Message Home Bucha on LINE";
}

function linkifyLegal(text, lang = "en") {
  return escapeHtml(text)
    .replace(
      /homebucha\.phuket@gmail\.com/g,
      `<a href="mailto:${site.email}">${site.email}</a>`
    )
    .replace(new RegExp(site.phoneDisplay, "g"), `<a href="tel:${site.phone}">${site.phoneDisplay}</a>`)
    .replace(new RegExp(site.line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "%%LINE_URL%%")
    .replace(
      /\bLINE\b/g,
      `<a href="${site.line}" target="_blank" rel="noopener noreferrer">LINE</a>`
    )
    .replace(
      /%%LINE_URL%%/g,
      `<a href="${site.line}" target="_blank" rel="noopener noreferrer">${lineLinkLabel(lang)}</a>`
    )
    .replace(
      new RegExp(site.instagramHandle, "g"),
      `<a href="${site.instagram}" target="_blank" rel="noopener noreferrer">${site.instagramHandle}</a>`
    );
}

function pagePath(lang, page = "home") {
  const prefix = lang === "th" ? "/th" : "";
  if (!page || page === "home") return prefix ? `${prefix}/` : "/";
  return `${prefix}/${page}/`;
}

function mdPath(lang, page = "home") {
  const prefix = lang === "th" ? "/th" : "";
  if (!page || page === "home") return `${prefix}/index.md`;
  return `${prefix}/${page}.md`;
}

function redirectPage(target) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="canonical" href="${origin}${target}" />
  <meta http-equiv="refresh" content="0; url=${target}" />
  <meta name="robots" content="noindex, follow" />
  <title>Redirecting to Home Bucha</title>
  <script>location.replace(${JSON.stringify(target)} + location.hash);</script>
</head>
<body>
  <p><a href="${target}">Home Bucha</a></p>
</body>
</html>
`;
}

module.exports = {
  root,
  dist,
  origin,
  site,
  read,
  write,
  escapeHtml,
  fontPreloadHtml,
  replaceFontPreloads,
  stylesheetHref,
  replaceStylesheet,
  lineLinkLabel,
  linkifyLegal,
  pagePath,
  mdPath,
  redirectPage,
};
