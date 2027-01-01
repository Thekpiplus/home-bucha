const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");

const files = [
  "index.html",
  "privacy.html",
  "terms.html",
  "styles.css",
  "script.js",
  "legal.js",
  "seo-config.js",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  ".htaccess",
];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "assets"), { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

for (const name of fs.readdirSync(path.join(root, "assets"))) {
  fs.copyFileSync(path.join(root, "assets", name), path.join(dist, "assets", name));
}

console.log("Packed static site into dist/");
