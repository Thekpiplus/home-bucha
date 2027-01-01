const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const imagesDir = path.join(root, "images");
const incomingDir = path.join(imagesDir, "incoming");
const archiveDir = path.join(imagesDir, "archive");
const rasterExt = /\.(jpe?g|png|gif|tiff?|bmp)$/i;
const keepPng = new Set(["apple-touch-icon.png"]);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

async function toWebp(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(src).rotate().webp({ quality: 80, alphaQuality: 90 }).toFile(dest);
}

function uniqueDest(dir, baseName) {
  return path.join(dir, `${baseName}.webp`);
}

async function convertIncoming() {
  fs.mkdirSync(incomingDir, { recursive: true });
  const files = walk(incomingDir);
  for (const file of files) {
    const name = path.basename(file);
    if (name.startsWith(".")) continue;
    const dest = uniqueDest(imagesDir, path.basename(file, path.extname(file)));
    if (/\.webp$/i.test(file)) {
      fs.copyFileSync(file, dest);
    } else if (rasterExt.test(file)) {
      await toWebp(file, dest);
    } else {
      continue;
    }
    fs.unlinkSync(file);
    console.log(`incoming/${path.relative(incomingDir, file)} -> images/${path.basename(dest)}`);
  }
}

async function convertLooseImages() {
  if (!fs.existsSync(imagesDir)) return;
  for (const name of fs.readdirSync(imagesDir)) {
    const file = path.join(imagesDir, name);
    if (!fs.statSync(file).isFile() || keepPng.has(name) || !rasterExt.test(name)) continue;
    const dest = path.join(imagesDir, `${path.basename(name, path.extname(name))}.webp`);
    await toWebp(file, dest);
    fs.unlinkSync(file);
    console.log(`images/${name} -> images/${path.basename(dest)}`);
  }
}

async function convertArchive() {
  const files = walk(archiveDir).filter((file) => rasterExt.test(file));
  for (const file of files) {
    const dest = file.replace(rasterExt, ".webp");
    await toWebp(file, dest);
    fs.unlinkSync(file);
    console.log(`${path.relative(root, file)} -> ${path.relative(root, dest)}`);
  }
}

function pngToIco(pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry[0] = 32;
  entry[1] = 32;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, pngBuffer]);
}

async function refreshIcons() {
  const logo = path.join(imagesDir, "logo.webp");
  if (!fs.existsSync(logo)) return;

  await sharp(logo)
    .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(path.join(imagesDir, "favicon-32.webp"));

  const faviconPng = await sharp(logo)
    .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(root, "favicon.ico"), pngToIco(faviconPng));

  await sharp(logo)
    .resize(180, 180, { fit: "contain", background: { r: 247, g: 226, b: 200, alpha: 1 } })
    .png()
    .toFile(path.join(imagesDir, "apple-touch-icon.png"));
}

async function run() {
  fs.mkdirSync(imagesDir, { recursive: true });
  fs.mkdirSync(incomingDir, { recursive: true });
  await convertIncoming();
  await convertLooseImages();
  await convertArchive();
  await refreshIcons();
}

if (process.argv.includes("--watch")) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
  fs.mkdirSync(incomingDir, { recursive: true });
  let timer = null;
  fs.watch(incomingDir, { persistent: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      convertIncoming()
        .then(refreshIcons)
        .catch((err) => console.error(err));
    }, 250);
  });
  console.log("Watching images/incoming for new files...");
} else {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
