/* Legal page behaviour. Copy lives in legal-content.js. */
const { legalCopy, termsCopy, privacyCopy } = window.HB_LEGAL_CONTENT;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function linkifyLegal(text) {
  const site = window.HB_SITE || {};
  const email = site.email || "homebucha.phuket@gmail.com";
  const phoneDisplay = site.phoneDisplay || "088-392-2276";
  const phone = site.phone || "+66883922276";
  const line = site.line || "https://lin.ee/Ny1SDnQ";
  const instagram = site.instagram || "https://www.instagram.com/homebucha.phuket/";
  const instagramHandle = site.instagramHandle || "@homebucha.phuket";
  const lineLabel =
    currentLang === "th" ? "ทัก Home Bucha ทาง LINE" : "Message Home Bucha on LINE";

  return escapeHtml(text)
    .replace(new RegExp(escapeRegExp(email), "g"), `<a href="mailto:${email}">${email}</a>`)
    .replace(new RegExp(escapeRegExp(phoneDisplay), "g"), `<a href="tel:${phone}">${phoneDisplay}</a>`)
    .replace(new RegExp(escapeRegExp(line), "g"), "%%LINE_URL%%")
    .replace(
      /\bLINE\b/g,
      `<a href="${line}" target="_blank" rel="noopener noreferrer">LINE</a>`
    )
    .replace(
      /%%LINE_URL%%/g,
      `<a href="${line}" target="_blank" rel="noopener noreferrer">${lineLabel}</a>`
    )
    .replace(
      new RegExp(escapeRegExp(instagramHandle), "g"),
      `<a href="${instagram}" target="_blank" rel="noopener noreferrer">${instagramHandle}</a>`
    );
}

function pagePath(lang, page) {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "privacy") return `${prefix}/privacy/`;
  if (page === "terms") return `${prefix}/terms/`;
  return prefix ? `${prefix}/` : "/";
}

function routeFromPath() {
  const parts = window.location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts[0] === "th") {
    const page = parts[1] === "privacy" || parts[1] === "terms" ? parts[1] : "home";
    return { lang: "th", page };
  }
  if (parts[0] === "en") {
    const page = parts[1] === "privacy" || parts[1] === "terms" ? parts[1] : "home";
    return { lang: "en", page };
  }
  if (parts[0] === "privacy" || parts[0] === "terms") return { lang: "en", page: parts[0] };
  if (parts[0] === "privacy.html" || parts[0] === "terms.html") {
    return { lang: "en", page: parts[0].replace(".html", "") };
  }
  if (parts.length === 0) return { lang: "en", page: "home" };
  return { lang: null, page: null };
}

function langFromUrl() {
  const routed = routeFromPath().lang;
  if (routed) return routed;
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "th" || param === "en") return param;
  return null;
}

function redirectEnglishAlias() {
  const path = window.location.pathname;
  if (path === "/en/privacy" || path === "/en/privacy/" || path === "/en/privacy.html") {
    window.location.replace("/privacy/" + window.location.hash);
    return true;
  }
  if (path === "/en/terms" || path === "/en/terms/" || path === "/en/terms.html") {
    window.location.replace("/terms/" + window.location.hash);
    return true;
  }
  return false;
}

function siteOrigin() {
  const configured = window.HB_SITE && window.HB_SITE.origin;
  if (configured && !/localhost|127\.0\.0\.1/.test(window.location.hostname)) {
    return configured.replace(/\/$/, "");
  }
  if (window.location.protocol.startsWith("http")) return window.location.origin;
  return (configured || "https://homebuchaphuket.shop").replace(/\/$/, "");
}

let currentLang = langFromUrl() || localStorage.getItem("hb-lang") || "en";

function applyLegalShell(lang) {
  const strings = legalCopy[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (strings[key]) el.textContent = strings[key];
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    if (strings[key]) el.setAttribute("alt", strings[key]);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (strings[key]) el.setAttribute("aria-label", strings[key]);
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
  const page = routeFromPath().page || (document.title.toLowerCase().includes("privacy") || document.title.includes("ส่วนตัว") ? "privacy" : "terms");
  document.querySelectorAll('a[data-lang-link]').forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.includes("privacy")) link.setAttribute("href", pagePath(lang, "privacy"));
    if (href.includes("terms")) link.setAttribute("href", pagePath(lang, "terms"));
  });
  document.querySelectorAll(".legal-nav a[data-i18n='nav.home'], .brand, .legal-back a").forEach((link) => {
    link.setAttribute("href", pagePath(lang, "home"));
  });
  document.querySelectorAll(".lang-btn").forEach((link) => {
    const nextLang = link.dataset.lang === "th" ? "th" : "en";
    link.setAttribute("href", pagePath(nextLang, page));
  });
}

function setAttr(selector, attr, value) {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
}

function renderLegalPage(pageCopy) {
  if (redirectEnglishAlias()) return;
  const prerendered = document.getElementById("legal-sections");
  if (
    prerendered &&
    prerendered.children.length &&
    document.documentElement.lang === currentLang
  ) {
    applyLegalShell(currentLang);
    localStorage.setItem("hb-lang", currentLang);
    return;
  }
  const content = pageCopy[currentLang];
  const page = pageCopy === privacyCopy ? "privacy" : "terms";
  const origin = siteOrigin();
  const pageUrl = `${origin}${pagePath(currentLang, page)}`;

  document.title = content.title;
  setAttr('meta[name="description"]', "content", content.description);
  setAttr('link[rel="canonical"]', "href", pageUrl);
  setAttr('meta[property="og:title"]', "content", content.title);
  setAttr('meta[property="og:description"]', "content", content.description);
  setAttr('meta[name="twitter:title"]', "content", content.title);
  setAttr('meta[name="twitter:description"]', "content", content.description);
  setAttr('meta[property="og:url"]', "content", pageUrl);
  setAttr('meta[property="og:locale"]', "content", currentLang === "th" ? "th_TH" : "en_TH");
  setAttr('meta[property="og:locale:alternate"]', "content", currentLang === "th" ? "en_TH" : "th_TH");
  setAttr(
    'meta[property="og:image:alt"]',
    "content",
    currentLang === "th"
      ? "แผงคอมบูชาคราฟต์ Home Bucha ที่ตลาดวันอาทิตย์ เมืองเก่าภูเก็ต"
      : "Home Bucha craft kombucha stall at Phuket Old Town Sunday Market"
  );
  setAttr(
    'meta[name="twitter:image:alt"]',
    "content",
    currentLang === "th"
      ? "แผงคอมบูชาคราฟต์ Home Bucha ที่ตลาดวันอาทิตย์ เมืองเก่าภูเก็ต"
      : "Home Bucha craft kombucha stall at Phuket Old Town Sunday Market"
  );

  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
    const code = link.getAttribute("hreflang");
    if (code === "en") link.href = `${origin}${pagePath("en", page)}`;
    if (code === "th") link.href = `${origin}${pagePath("th", page)}`;
    if (code === "x-default") link.href = `${origin}${pagePath("en", page)}`;
  });

  const h1 = document.getElementById("legal-title");
  if (h1) h1.textContent = content.h1;

  const root = document.getElementById("legal-sections");
  if (root) {
    root.innerHTML = content.sections
      .map(
        (section) => `
      <section class="legal-block">
        <h2>${escapeHtml(section.h)}</h2>
        <p>${section.html ? linkifyLegal(section.p) : escapeHtml(section.p)}</p>
      </section>
    `
      )
      .join("");
  }

  const schema = document.getElementById("legal-schema");
  if (schema) {
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: content.title,
      description: content.description,
      inLanguage: currentLang,
      isPartOf: { "@id": `${origin}/#website` },
      about: { "@id": `${origin}/#business` },
      dateModified: "2027-01-01",
    });
  }

  applyLegalShell(currentLang);
  localStorage.setItem("hb-lang", currentLang);
}

function setupLegalLang() {
  document.querySelectorAll(".lang-btn").forEach((link) => {
    link.addEventListener("click", () => {
      localStorage.setItem("hb-lang", link.dataset.lang === "th" ? "th" : "en");
    });
  });
}

window.HB_LEGAL = {
  termsCopy,
  privacyCopy,
  renderLegalPage,
  setupLegalLang,
};
