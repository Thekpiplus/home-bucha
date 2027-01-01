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

function linkifyLegal(text) {
  return escapeHtml(text)
    .replace(
      /homebucha\.phuket@gmail\.com/g,
      `<a href="mailto:${site.email}">${site.email}</a>`
    )
    .replace(new RegExp(site.phoneDisplay, "g"), `<a href="tel:${site.phone}">${site.phoneDisplay}</a>`)
    .replace(
      new RegExp(site.line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"),
      `<a href="${site.line}" target="_blank" rel="noopener noreferrer">lin.ee/Ny1SDnQ</a>`
    )
    .replace(
      new RegExp(site.instagramHandle, "g"),
      `<a href="${site.instagram}" target="_blank" rel="noopener noreferrer">${site.instagramHandle}</a>`
    )
    .replace(
      /\bLINE\b/g,
      `<a href="${site.line}" target="_blank" rel="noopener noreferrer">LINE</a>`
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
  linkifyLegal,
  pagePath,
  mdPath,
  redirectPage,
};
