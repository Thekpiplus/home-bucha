const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const sharp = require("sharp");
const { buildPages } = require("./build-pages");
const { buildAgentPages } = require("./build-agent-pages");
const { root, dist } = require("./lib");

const imagesDir = path.join(root, "images");
const fontsDir = path.join(root, "fonts");
const distImages = path.join(dist, "images");

const files = [
  "styles.css",
  "script.js",
  "content.js",
  "legal.js",
  "legal-content.js",
  "cookies.js",
  "seo-config.js",
  "webmcp.js",
  "gtm-load.js",
  "smooth-scroll.js",
  "mcp.php",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  "404.html",
  "favicon.ico",
  "googleae982971d2c000ce.html",
  ".htaccess",
];

const photoImages = [
  "stall-serving.webp",
  "stall-front.webp",
  "market-street.webp",
  "flavours-labels.webp",
  "bottles-hero.webp",
];

const generatedName = /-(?:480|720)\.webp$|^logo-120\.webp$/i;

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function thaiStylesheet(css) {
  return css
    .replace(/@font-face\s*\{[^}]*font-family:\s*'(?:Baloo 2|Figtree|Caveat)'[^}]*\}/g, "")
    .replace(/@font-face\s*\{[^}]*font-family:\s*'Bai Jamjuree';[^}]*font-weight:\s*(?:500|600);[^}]*\}/g, "")
    .replace(/font-display:\s*swap/g, "font-display:optional")
    .replace(/font-weight:\s*500/g, "font-weight:400")
    .replace(/font-weight:\s*600/g, "font-weight:700");
}

async function writeOptimizedImages() {
  fs.mkdirSync(distImages, { recursive: true });

  for (const name of fs.readdirSync(imagesDir)) {
    const src = path.join(imagesDir, name);
    if (!fs.statSync(src).isFile() || generatedName.test(name)) continue;

    const dest = path.join(distImages, name);
    if (photoImages.includes(name)) {
      const quality = name === "stall-serving.webp" ? 42 : 50;
      await sharp(src).webp({ quality, effort: 6 }).toFile(dest);
      continue;
    }
    if (name === "logo.webp") {
      await sharp(src).webp({ quality: 64, alphaQuality: 80, effort: 6 }).toFile(dest);
      continue;
    }
    if (name === "apple-touch-icon.png") {
      await sharp(src).png({ compressionLevel: 9, palette: true }).toFile(dest);
      continue;
    }
    if (/\.webp$/i.test(name)) {
      fs.copyFileSync(src, dest);
    }
  }

  await sharp(path.join(imagesDir, "logo.webp"))
    .resize({ width: 120, withoutEnlargement: true })
    .webp({ quality: 64, alphaQuality: 80, effort: 6 })
    .toFile(path.join(distImages, "logo-120.webp"));

  for (const name of photoImages) {
    const src = path.join(imagesDir, name);
    if (!fs.existsSync(src)) continue;
    const base = name.replace(/\.webp$/i, "");
    for (const width of [480, 720]) {
      await sharp(src)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 50, effort: 6 })
        .toFile(path.join(distImages, `${base}-${width}.webp`));
    }
  }
}

async function pack() {
  const convert = spawnSync(process.execPath, [path.join(__dirname, "convert-images.js")], {
    cwd: root,
    stdio: "inherit",
  });
  if (convert.status !== 0) process.exit(convert.status || 1);

  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(distImages, { recursive: true });

  for (const file of files) {
    fs.copyFileSync(path.join(root, file), path.join(dist, file));
  }

  const sourceCss = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  fs.writeFileSync(path.join(dist, "styles.css"), minifyCss(sourceCss));
  fs.writeFileSync(path.join(dist, "styles-th.css"), minifyCss(thaiStylesheet(sourceCss)));
  copyDir(fontsDir, path.join(dist, "fonts"));
  copyDir(path.join(root, "vendor"), path.join(dist, "vendor"));

  buildPages();
  buildAgentPages();
  copyDir(path.join(root, ".well-known"), path.join(dist, ".well-known"));
  fs.mkdirSync(path.join(dist, "mcp"), { recursive: true });
  fs.copyFileSync(path.join(root, "mcp.php"), path.join(dist, "mcp", "index.php"));

  await writeOptimizedImages();

  console.log("Packed static site into dist/");
}

pack().catch((err) => {
  console.error(err);
  process.exit(1);
});
