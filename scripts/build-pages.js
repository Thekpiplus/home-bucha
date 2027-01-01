const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const origin = "https://homebuchaphuket.shop";

const homeMeta = {
  en: {
    title: "Kombucha in Phuket | Home Bucha",
    description:
      "I brew craft kombucha in Phuket — Home Bucha. Naturally sparkling tea: Original, Passion Fruit, Pandan and more at Sunday Market Old Town. Call, LINE, Instagram or email.",
  },
  th: {
    title: "คอมบูชาหมักเองที่ภูเก็ต | Home Bucha",
    description:
      "Home Bucha คอมบูชาหมักเองที่ภูเก็ต ชาหมักรสเปรี้ยวสดชื่น ซ่าเบา ๆ รสดั้งเดิม เสาวรส ใบเตย และอีกหลายรส ที่ตลาดวันอาทิตย์เมืองเก่า ทัก LINE อีเมล หรือโทร 088-392-2276",
  },
};

const legalMeta = {
  privacy: {
    en: {
      title: "Privacy Policy | Home Bucha",
      description: "How Home Bucha handles contact and website privacy in Phuket.",
      h1: "Privacy Policy",
    },
    th: {
      title: "นโยบายความเป็นส่วนตัว | Home Bucha",
      description: "Home Bucha จัดการข้อมูลการติดต่อและความเป็นส่วนตัวบนเว็บอย่างไร",
      h1: "นโยบายความเป็นส่วนตัว",
    },
  },
  terms: {
    en: {
      title: "Terms & Conditions | Home Bucha",
      description: "Terms for buying and enquiring about Home Bucha craft kombucha in Phuket.",
      h1: "Terms & Conditions",
    },
    th: {
      title: "ข้อกำหนดและเงื่อนไข | Home Bucha",
      description: "เงื่อนไขการสั่งซื้อและสอบถามคอมบูชา Home Bucha ที่ภูเก็ต",
      h1: "ข้อกำหนดและเงื่อนไข",
    },
  },
};

function read(name) {
  return fs.readFileSync(path.join(root, name), "utf8");
}

function write(rel, contents) {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function pagePath(lang, page) {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "privacy") return `${prefix}/privacy/`;
  if (page === "terms") return `${prefix}/terms/`;
  return prefix ? `${prefix}/` : "/";
}

function setLangSwitch(html, lang, page) {
  return html.replace(
    /<div class="lang-switch([^"]*)" role="group" aria-label="Language">[\s\S]*?<\/div>/g,
    `<div class="lang-switch$1" role="group" aria-label="Language">
            <a class="lang-btn${lang === "en" ? " is-active" : ""}" data-lang="en" href="${pagePath("en", page)}" hreflang="en"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>
            <a class="lang-btn${lang === "th" ? " is-active" : ""}" data-lang="th" href="${pagePath("th", page)}" hreflang="th"${lang === "th" ? ' aria-current="true"' : ""}>TH</a>
          </div>`
  );
}

function localizeHome(html, lang) {
  const meta = homeMeta[lang];
  const url = `${origin}${pagePath(lang, "home")}`;
  let out = html
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${meta.description}" />`
    )
    .replace(
      /<link rel="canonical" id="canonical-link" href="[^"]*" \/>/,
      `<link rel="canonical" id="canonical-link" href="${url}" />`
    )
    .replace(
      /<link rel="alternate" hreflang="en" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="en" href="${origin}${pagePath("en", "home")}" />`
    )
    .replace(
      /<link rel="alternate" hreflang="th" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="th" href="${origin}${pagePath("th", "home")}" />`
    )
    .replace(
      /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="x-default" href="${origin}${pagePath("en", "home")}" />`
    )
    .replace(
      /<meta property="og:url" id="og-url" content="[^"]*" \/>/,
      `<meta property="og:url" id="og-url" content="${url}" />`
    )
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${meta.title}" />`
    )
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${meta.description}" />`
    )
    .replace(
      /<meta property="og:locale" content="[^"]*" \/>/,
      `<meta property="og:locale" content="${lang === "th" ? "th_TH" : "en_TH"}" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${meta.title}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${meta.description}" />`
    )
    .replaceAll('href="/terms/"', `href="${pagePath(lang, "terms")}"`)
    .replaceAll('href="/privacy/"', `href="${pagePath(lang, "privacy")}"`)
    .replaceAll('href="/"', `href="${pagePath(lang, "home")}"`)
    .replaceAll('href="/th/"', `href="${pagePath("th", "home")}"`);

  out = setLangSwitch(out, lang, "home");
  return out;
}

function localizeLegal(html, lang, page) {
  const meta = legalMeta[page][lang];
  const url = `${origin}${pagePath(lang, page)}`;
  let out = html
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${meta.description}" />`
    )
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(
      /<link rel="alternate" hreflang="en" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="en" href="${origin}${pagePath("en", page)}" />`
    )
    .replace(
      /<link rel="alternate" hreflang="th" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="th" href="${origin}${pagePath("th", page)}" />`
    )
    .replace(
      /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="x-default" href="${origin}${pagePath("en", page)}" />`
    )
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${meta.title}" />`)
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${meta.description}" />`
    )
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(
      /<meta property="og:locale" content="[^"]*" \/>/,
      `<meta property="og:locale" content="${lang === "th" ? "th_TH" : "en_TH"}" />`
    )
    .replace(/<h1 id="legal-title">[\s\S]*?<\/h1>/, `<h1 id="legal-title">${meta.h1}</h1>`)
    .replaceAll('href="/"', `href="${pagePath(lang, "home")}"`)
    .replaceAll('href="/terms/"', `href="${pagePath(lang, "terms")}"`)
    .replaceAll('href="/privacy/"', `href="${pagePath(lang, "privacy")}"`)
    .replaceAll('href="/th/terms/"', `href="${pagePath("th", "terms")}"`)
    .replaceAll('href="/th/privacy/"', `href="${pagePath("th", "privacy")}"`);

  out = setLangSwitch(out, lang, page);
  return out;
}

function redirectPage(target) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="canonical" href="${origin}${target}" />
  <meta http-equiv="refresh" content="0; url=${target}" />
  <title>Home Bucha</title>
  <script>location.replace(${JSON.stringify(target)} + location.hash);</script>
</head>
<body>
  <p><a href="${target}">Home Bucha</a></p>
</body>
</html>
`;
}

function buildPages() {
  fs.mkdirSync(dist, { recursive: true });
  const home = read("index.html");
  const privacy = read("privacy.html");
  const terms = read("terms.html");

  write("index.html", localizeHome(home, "en"));
  write("th/index.html", localizeHome(home, "th"));
  write("privacy/index.html", localizeLegal(privacy, "en", "privacy"));
  write("th/privacy/index.html", localizeLegal(privacy, "th", "privacy"));
  write("terms/index.html", localizeLegal(terms, "en", "terms"));
  write("th/terms/index.html", localizeLegal(terms, "th", "terms"));
  write("en/index.html", redirectPage("/"));
  write("en/privacy/index.html", redirectPage("/privacy/"));
  write("en/terms/index.html", redirectPage("/terms/"));
}

if (require.main === module) buildPages();

module.exports = { buildPages };
