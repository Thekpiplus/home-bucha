const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { buildPages } = require("./build-pages");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const imagesDir = path.join(root, "images");

const files = [
  "styles.css",
  "script.js",
  "legal.js",
  "cookies.js",
  "seo-config.js",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  "404.html",
  "favicon.ico",
  "googleae982971d2c000ce.html",
  ".htaccess",
];

const convert = spawnSync(process.execPath, [path.join(__dirname, "convert-images.js")], {
  cwd: root,
  stdio: "inherit",
});
if (convert.status !== 0) process.exit(convert.status || 1);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "images"), { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

buildPages();

for (const name of fs.readdirSync(imagesDir)) {
  const src = path.join(imagesDir, name);
  if (!fs.statSync(src).isFile()) continue;
  const isWebp = /\.webp$/i.test(name);
  const isAppleIcon = name === "apple-touch-icon.png";
  if (!isWebp && !isAppleIcon) continue;
  fs.copyFileSync(src, path.join(dist, "images", name));
}

console.log("Packed static site into dist/");
