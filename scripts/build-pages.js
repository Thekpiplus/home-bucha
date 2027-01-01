const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const origin = "https://homebuchaphuket.shop";

const homeMeta = {
  en: {
    title: "Kombucha in Phuket | Home Bucha",
    description:
      "I brew sparkling kombucha in Phuket, Thailand. Original, Passion Fruit, Pandan and more at Sunday Market Old Town. Call, LINE or email.",
    h1: "Naturally sparkling kombucha, brewed in Phuket",
  },
  th: {
    title: "คอมบูชาหมักเองที่ภูเก็ต | Home Bucha",
    description:
      "Home Bucha คอมบูชาหมักเองที่ภูเก็ต ชาหมักซ่าเบา ๆ รสดั้งเดิม เสาวรส ใบเตย ที่ตลาดวันอาทิตย์เมืองเก่า ทัก LINE หรือโทร 088-392-2276",
    h1: "คอมบูชาหมักเองที่ภูเก็ต",
  },
};

const legalMeta = {
  privacy: {
    en: {
      title: "Privacy Policy | Home Bucha Phuket",
      description:
        "How Home Bucha in Phuket handles contact messages, language storage, Google Tag Manager, and third-party maps or videos.",
      h1: "Privacy Policy",
    },
    th: {
      title: "นโยบายความเป็นส่วนตัว | Home Bucha ภูเก็ต",
      description:
        "นโยบายความเป็นส่วนตัวของ Home Bucha ที่ภูเก็ต เรื่องข้อความ การจำภาษา Google Tag Manager และบริการอื่นบนเว็บ",
      h1: "นโยบายความเป็นส่วนตัว",
    },
  },
  terms: {
    en: {
      title: "Terms & Conditions | Home Bucha Phuket",
      description:
        "Terms for buying Home Bucha craft kombucha in Phuket: storage, orders, wholesale, Sunday Market sales, and website information.",
      h1: "Terms & Conditions",
    },
    th: {
      title: "ข้อกำหนดและเงื่อนไข | Home Bucha ภูเก็ต",
      description:
        "ข้อกำหนดการซื้อคอมบูชา Home Bucha ที่ภูเก็ต ทั้งการเก็บรักษา การสั่งซื้อ ขายส่ง การขายที่ตลาดวันอาทิตย์ และข้อมูลบนเว็บ",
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
      '<a href="mailto:homebucha.phuket@gmail.com">homebucha.phuket@gmail.com</a>'
    )
    .replace(/088-392-2276/g, '<a href="tel:+66883922276">088-392-2276</a>')
    .replace(
      /https:\/\/lin\.ee\/Ny1SDnQ/g,
      '<a href="https://lin.ee/Ny1SDnQ" target="_blank" rel="noopener noreferrer">lin.ee/Ny1SDnQ</a>'
    )
    .replace(
      /@homebucha\.phuket/g,
      '<a href="https://www.instagram.com/homebucha.phuket/" target="_blank" rel="noopener noreferrer">@homebucha.phuket</a>'
    )
    .replace(
      /\bLINE\b/g,
      '<a href="https://lin.ee/Ny1SDnQ" target="_blank" rel="noopener noreferrer">LINE</a>'
    );
}

function loadHomeData() {
  const src = read("script.js");
  const start = src.indexOf("const copy =");
  const end = src.indexOf("function siteOrigin");
  if (start < 0 || end < 0) throw new Error("Could not read homepage copy from script.js");
  return new Function(`${src.slice(start, end)}; return { copy, flavourGroups, faqs };`)();
}

function loadLegalData() {
  const src = read("legal.js");
  const end = src.indexOf("function pagePath");
  if (end < 0) throw new Error("Could not read legal copy from legal.js");
  return new Function(`${src.slice(0, end)}; return { legalCopy, termsCopy, privacyCopy };`)();
}

const homeData = loadHomeData();
const legalData = loadLegalData();

const imageAlts = {
  en: homeData.copy.en,
  th: homeData.copy.th,
};

const ogImageAlt = {
  en: "Home Bucha craft kombucha stall at Phuket Old Town Sunday Market",
  th: "แผงคอมบูชาคราฟต์ Home Bucha ที่ตลาดวันอาทิตย์ เมืองเก่าภูเก็ต",
};

function localizeImageAlts(html, lang) {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const keyMatch = tag.match(/data-i18n-alt="([^"]+)"/);
    if (!keyMatch) return tag;
    const alt = imageAlts[lang][keyMatch[1]];
    if (!alt) return tag;
    if (/\balt="[^"]*"/.test(tag)) return tag.replace(/\balt="[^"]*"/, `alt="${escapeHtml(alt)}"`);
    return tag.replace("<img", `<img alt="${escapeHtml(alt)}"`);
  });
}

function applyI18n(html, strings) {
  let out = html.replace(
    /<([a-zA-Z0-9]+)([^>]*\sdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g,
    (full, tag, attrs, key) => {
      if (!strings[key]) return full;
      return `<${tag}${attrs}>${escapeHtml(strings[key])}</${tag}>`;
    }
  );

  out = out.replace(/<([a-zA-Z0-9]+)\b([^>]*\sdata-i18n-placeholder="([^"]+)"[^>]*)>/g, (full, tag, attrs, key) => {
    if (!strings[key]) return full;
    if (/\bplaceholder="[^"]*"/.test(attrs)) {
      return `<${tag}${attrs.replace(/\bplaceholder="[^"]*"/, `placeholder="${escapeHtml(strings[key])}"`)}>`;
    }
    return `<${tag}${attrs} placeholder="${escapeHtml(strings[key])}">`;
  });

  out = out.replace(/<([a-zA-Z0-9]+)\b([^>]*\sdata-i18n-aria="([^"]+)"[^>]*)>/g, (full, tag, attrs, key) => {
    if (!strings[key]) return full;
    if (/\baria-label="[^"]*"/.test(attrs)) {
      return `<${tag}${attrs.replace(/\baria-label="[^"]*"/, `aria-label="${escapeHtml(strings[key])}"`)}>`;
    }
    return `<${tag}${attrs} aria-label="${escapeHtml(strings[key])}">`;
  });

  out = out.replace(/<([a-zA-Z0-9]+)\b([^>]*\sdata-i18n-title="([^"]+)"[^>]*)>/g, (full, tag, attrs, key) => {
    if (!strings[key]) return full;
    if (/\btitle="[^"]*"/.test(attrs)) {
      return `<${tag}${attrs.replace(/\btitle="[^"]*"/, `title="${escapeHtml(strings[key])}"`)}>`;
    }
    return `<${tag}${attrs} title="${escapeHtml(strings[key])}">`;
  });

  return out;
}

function prerenderHow(html, lang) {
  const strings = homeData.copy[lang];
  const steps = [
    ["how.step1Title", "how.step1Body"],
    ["how.step2Title", "how.step2Body"],
    ["how.step3Title", "how.step3Body"],
    ["how.step4Title", "how.step4Body"],
  ]
    .map(
      ([titleKey, bodyKey], index) => `
        <li class="how-step">
          <span class="how-num">${index + 1}</span>
          <div>
            <h3>${escapeHtml(strings[titleKey])}</h3>
            <p>${escapeHtml(strings[bodyKey])}</p>
          </div>
        </li>`
    )
    .join("");

  return html.replace(
    /<ol class="how-steps reveal" id="how-steps">[\s\S]*?<\/ol>/,
    `<ol class="how-steps reveal" id="how-steps">${steps}\n      </ol>`
  );
}

function prerenderFlavours(html, lang) {
  const groups = homeData.flavourGroups
    .map((group) => {
      const chips = group.items
        .map((item) => {
          const primary = lang === "th" ? item.th : item.en;
          const secondary = lang === "th" ? item.en : item.th;
          return `
            <span class="flavour-chip">
              <span class="flavour-swatch" style="background:${item.color}"></span>
              <span class="flavour-chip-name">${escapeHtml(primary)} · ${escapeHtml(secondary)}</span>
            </span>`;
        })
        .join("");

      return `
        <div class="flavour-group">
          <h3>${escapeHtml(group[lang])}</h3>
          <div class="flavour-chips">${chips}
          </div>
        </div>`;
    })
    .join("");

  return html.replace(
    /<div class="flavour-groups" id="flavour-groups">[\s\S]*?<\/div>\s*<p class="product-note/,
    `<div class="flavour-groups" id="flavour-groups">${groups}\n      </div>\n\n      <p class="product-note`
  );
}

function prerenderFaqs(html, lang) {
  const items = homeData.faqs
    .map((item, index) => {
      const entry = item[lang];
      return `
        <details class="faq-item"${index === 0 ? " open" : ""}>
          <summary>${escapeHtml(entry.q)}</summary>
          <p>${escapeHtml(entry.a)}</p>
        </details>`;
    })
    .join("");

  return html.replace(
    /<div class="faq-list reveal" id="faq-list">[\s\S]*?<\/div>\s*<\/section>/,
    `<div class="faq-list reveal" id="faq-list">${items}\n      </div>\n    </section>`
  );
}

function homeSchema(lang) {
  const strings = homeData.copy[lang];
  const flavourNames = homeData.flavourGroups.flatMap((group) =>
    group.items.map((item) => (lang === "th" ? item.th : item.en))
  );
  const pageUrl = `${origin}${pagePath(lang, "home")}`;
  const image = `${origin}/images/stall-front.webp`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: "Home Bucha",
        inLanguage: ["en", "th"],
        description: strings.metaDescription,
        publisher: { "@id": `${origin}/#business` },
      },
      {
        "@type": ["LocalBusiness", "FoodEstablishment"],
        "@id": `${origin}/#business`,
        name: "Home Bucha",
        alternateName: ["Home Bucha Phuket", "ชาหมัก Home Bucha"],
        description: strings.metaDescription,
        url: `${origin}/`,
        image: [image, `${origin}/images/logo.webp`, `${origin}/images/stall-serving.webp`],
        telephone: "+66883922276",
        email: "homebucha.phuket@gmail.com",
        founder: { "@type": "Person", name: "Adam" },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Wichit",
          addressRegion: "Phuket",
          addressCountry: "TH",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 7.8858769,
          longitude: 98.3905459,
        },
        areaServed: { "@type": "AdministrativeArea", name: "Phuket" },
        knowsLanguage: ["en", "th"],
        sameAs: ["https://www.instagram.com/homebucha.phuket/", "https://lin.ee/Ny1SDnQ"],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            telephone: "+66883922276",
            email: "homebucha.phuket@gmail.com",
            availableLanguage: ["English", "Thai"],
          },
        ],
        hasMap: "https://www.google.com/maps?q=Phuket+Old+Town+Sunday+Night+Market+Walking+Street",
        keywords:
          lang === "th"
            ? "คอมบูชาภูเก็ต, คอมบูชาหมักเอง, ชาหมัก, ตลาดวันอาทิตย์เมืองเก่า, Home Bucha"
            : "kombucha Phuket, sparkling kombucha Phuket, craft kombucha, Sunday Market Phuket Old Town, Home Bucha",
        servesCuisine: "Kombucha",
        priceRange: "$$",
        makesOffer: {
          "@type": "Offer",
          url: `${origin}${pagePath(lang, "pricing")}`,
          priceCurrency: "THB",
          availability: "https://schema.org/LimitedAvailability",
          itemOffered: {
            "@type": "Product",
            name: lang === "th" ? "คอมบูชา Home Bucha 190 มล." : "Home Bucha kombucha, 190 ml",
            description:
              lang === "th"
                ? "ขวดคอมบูชาซ่า 190 มล. ราคาเป็นเงินบาท และยืนยันเมื่อผมตอบกลับ"
                : "190 ml sparkling kombucha bottle. Price is in Thai baht and confirmed when I reply.",
          },
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: "Sunday",
          opens: "16:00",
          closes: "22:00",
          description:
            lang === "th"
              ? "ตลาดวันอาทิตย์เมืองเก่าภูเก็ต (เวลาโดยประมาณ ยืนยันวันนั้นอีกครั้ง)"
              : "Phuket Old Town Sunday Night Market Walking Street (typical market hours; confirm on the day)",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${origin}/#faq`,
        url: `${origin}/#faq`,
        inLanguage: lang,
        mainEntity: homeData.faqs.map((item) => ({
          "@type": "Question",
          name: item[lang].q,
          acceptedAnswer: { "@type": "Answer", text: item[lang].a },
        })),
      },
      {
        "@type": "ItemList",
        "@id": `${origin}/#flavours`,
        name: lang === "th" ? "รสชาติ Home Bucha" : "Home Bucha flavours",
        numberOfItems: flavourNames.length,
        itemListElement: flavourNames.map((name, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
        })),
      },
      {
        "@type": "HowTo",
        "@id": `${origin}/#howto`,
        name: strings["how.title"],
        description: strings["how.lede"],
        inLanguage: lang,
        totalTime: "P7D",
        step: [1, 2, 3, 4].map((position) => ({
          "@type": "HowToStep",
          position,
          name: strings[`how.step${position}Title`],
          text: strings[`how.step${position}Body`],
        })),
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: strings.metaTitle,
        description: strings.metaDescription,
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#business` },
        inLanguage: lang,
        primaryImageOfPage: image,
        mainEntity: [
          { "@id": `${origin}/#business` },
          { "@id": `${origin}/#faq` },
          { "@id": `${origin}/#howto` },
          { "@id": `${origin}/#flavours` },
        ],
      },
    ],
  };
}

function legalSchema(lang, page) {
  const meta = legalMeta[page][lang];
  const pageUrl = `${origin}${pagePath(lang, page)}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    inLanguage: lang,
    isPartOf: { "@id": `${origin}/#website` },
    about: { "@id": `${origin}/#business` },
    dateModified: "2027-01-01",
  };
}

function prerenderLegalSections(html, lang, page) {
  const content = (page === "privacy" ? legalData.privacyCopy : legalData.termsCopy)[lang];
  const sections = content.sections
    .map(
      (section) => `
      <section class="legal-block">
        <h2>${escapeHtml(section.h)}</h2>
        <p>${section.html ? linkifyLegal(section.p) : escapeHtml(section.p)}</p>
      </section>`
    )
    .join("");

  return html.replace(
    /<div id="legal-sections" class="legal-sections">[\s\S]*?<\/div>\s*<p class="legal-back">/,
    `<div id="legal-sections" class="legal-sections">${sections}\n    </div>\n    <p class="legal-back">`
  );
}

function pagePath(lang, page) {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "privacy") return `${prefix}/privacy/`;
  if (page === "terms") return `${prefix}/terms/`;
  if (page === "about") return `${prefix}/about/`;
  if (page === "contact") return `${prefix}/contact/`;
  if (page === "pricing") return `${prefix}/pricing/`;
  return prefix ? `${prefix}/` : "/";
}

function setLangSwitch(html, lang, page) {
  const languageLabel = lang === "th" ? "ภาษา" : "Language";
  return html.replace(
    /<div class="lang-switch([^"]*)" role="group" aria-label="[^"]*"(?: data-i18n-aria="a11y.language")?>[\s\S]*?<\/div>/g,
    `<div class="lang-switch$1" role="group" aria-label="${languageLabel}" data-i18n-aria="a11y.language">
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
      /<meta property="og:locale:alternate" content="[^"]*" \/>/,
      `<meta property="og:locale:alternate" content="${lang === "th" ? "en_TH" : "th_TH"}" />`
    )
    .replace(
      /<meta name="keywords" content="[^"]*" \/>/,
      `<meta name="keywords" content="${
        lang === "th"
          ? "คอมบูชาภูเก็ต, คอมบูชาหมักเอง, ชาหมักคอมบูชา, ตลาดวันอาทิตย์เมืองเก่า, Home Bucha"
          : "kombucha Phuket, sparkling kombucha Phuket, kombucha in Phuket, Home Bucha, craft kombucha Phuket, Sunday Market Phuket Old Town, pandan kombucha, passion fruit kombucha, tom yum kombucha"
      }" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${meta.title}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${meta.description}" />`
    )
    .replace(
      /<meta name="twitter:image:alt" content="[^"]*" \/>/,
      `<meta name="twitter:image:alt" content="${ogImageAlt[lang]}" />`
    )
    .replace(
      /<h1 id="hero-heading"[^>]*>[\s\S]*?<\/h1>/,
      `<h1 id="hero-heading" data-i18n="hero.title">${meta.h1}</h1>`
    )
    .replaceAll('href="/terms/"', `href="${pagePath(lang, "terms")}"`)
    .replaceAll('href="/privacy/"', `href="${pagePath(lang, "privacy")}"`)
    .replaceAll('href="/about/"', `href="${pagePath(lang, "about")}"`)
    .replaceAll('href="/contact/"', `href="${pagePath(lang, "contact")}"`)
    .replaceAll('href="/pricing/"', `href="${pagePath(lang, "pricing")}"`)
    .replaceAll('href="/index.md"', `href="${lang === "th" ? "/th/index.md" : "/index.md"}"`)
    .replaceAll('href="/"', `href="${pagePath(lang, "home")}"`)
    .replaceAll('href="/th/"', `href="${pagePath("th", "home")}"`)
    .replace(
      /<meta property="og:image:alt" content="[^"]*" \/>/,
      `<meta property="og:image:alt" content="${ogImageAlt[lang]}" />`
    )
    .replace(
      /<script type="application\/ld\+json" id="schema-graph">[\s\S]*?<\/script>/,
      () =>
        `<script type="application/ld+json" id="schema-graph">\n  ${JSON.stringify(homeSchema(lang), null, 2)}\n  </script>`
    );

  out = applyI18n(out, homeData.copy[lang]);
  out = prerenderHow(out, lang);
  out = prerenderFlavours(out, lang);
  out = prerenderFaqs(out, lang);
  out = localizeImageAlts(setLangSwitch(out, lang, "home"), lang);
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
    .replace(
      /<meta property="og:locale:alternate" content="[^"]*" \/>/,
      `<meta property="og:locale:alternate" content="${lang === "th" ? "en_TH" : "th_TH"}" />`
    )
    .replace(
      /<meta property="og:image:alt" content="[^"]*" \/>/,
      `<meta property="og:image:alt" content="${ogImageAlt[lang]}" />`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${meta.title}" />`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${meta.description}" />`
    )
    .replace(
      /<meta name="twitter:image:alt" content="[^"]*" \/>/,
      `<meta name="twitter:image:alt" content="${ogImageAlt[lang]}" />`
    )
    .replace(/<h1 id="legal-title">[\s\S]*?<\/h1>/, `<h1 id="legal-title">${meta.h1}</h1>`)
    .replace(
      /<script type="application\/ld\+json" id="legal-schema">[\s\S]*?<\/script>/,
      () =>
        `<script type="application/ld+json" id="legal-schema">\n  ${JSON.stringify(legalSchema(lang, page), null, 2)}\n  </script>`
    )
    .replaceAll('href="/"', `href="${pagePath(lang, "home")}"`)
    .replaceAll('href="/terms/"', `href="${pagePath(lang, "terms")}"`)
    .replaceAll('href="/privacy/"', `href="${pagePath(lang, "privacy")}"`)
    .replaceAll('href="/th/terms/"', `href="${pagePath("th", "terms")}"`)
    .replaceAll('href="/th/privacy/"', `href="${pagePath("th", "privacy")}"`);

  out = prerenderLegalSections(out, lang, page);
  out = applyI18n(out, legalData.legalCopy[lang]);
  out = localizeImageAlts(setLangSwitch(out, lang, page), lang);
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
