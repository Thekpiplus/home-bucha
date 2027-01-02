/* Homepage behaviour. Copy lives in content.js; contact details live in seo-config.js. */
const { copy, flavourGroups, faqs } = window.HB_CONTENT;

function siteOrigin() {
  const configured = window.HB_SITE && window.HB_SITE.origin;
  if (configured && !/localhost|127\.0\.0\.1/.test(window.location.hostname)) {
    return configured.replace(/\/$/, "");
  }
  if (window.location.protocol.startsWith("http")) {
    return window.location.origin;
  }
  return (configured || "https://homebuchaphuket.shop").replace(/\/$/, "");
}

function pagePath(lang, page = "home") {
  const prefix = lang === "th" ? "/th" : "";
  if (page === "privacy") return `${prefix}/privacy/`;
  if (page === "terms") return `${prefix}/terms/`;
  if (page === "about") return `${prefix}/about/`;
  if (page === "contact") return `${prefix}/contact/`;
  if (page === "pricing") return `${prefix}/pricing/`;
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
  if (parts.length === 0) return { lang: "en", page: "home" };
  if (parts[0] === "privacy" || parts[0] === "terms") return { lang: "en", page: parts[0] };
  return { lang: null, page: "home" };
}

function redirectEnglishAlias() {
  const path = window.location.pathname;
  if (path === "/en" || path === "/en/") {
    window.location.replace("/" + window.location.hash);
    return true;
  }
  if (path === "/en/privacy" || path === "/en/privacy/") {
    window.location.replace("/privacy/" + window.location.hash);
    return true;
  }
  if (path === "/en/terms" || path === "/en/terms/") {
    window.location.replace("/terms/" + window.location.hash);
    return true;
  }
  return false;
}

function langFromUrl() {
  const routed = routeFromPath().lang;
  if (routed) return routed;
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "th" || param === "en") return param;
  return null;
}

let currentLang =
  langFromUrl() || localStorage.getItem("hb-lang") || "en";

function setMeta(selector, attr, value) {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
}

function updateSeo(lang) {
  const strings = copy[lang];
  const origin = siteOrigin();
  const pageUrl = `${origin}${pagePath(lang, "home")}`;
  const image = `${origin}/images/stall-front.webp`;

  document.title = strings.metaTitle;
  setMeta('meta[name="description"]', "content", strings.metaDescription);
  setMeta("#canonical-link", "href", pageUrl);
  setMeta("#og-url", "content", pageUrl);
  setMeta('meta[property="og:title"]', "content", strings.metaTitle);
  setMeta('meta[property="og:description"]', "content", strings.metaDescription);
  setMeta('meta[property="og:image"]', "content", image);
  setMeta('meta[property="og:locale"]', "content", lang === "th" ? "th_TH" : "en_TH");
  setMeta('meta[property="og:locale:alternate"]', "content", lang === "th" ? "en_TH" : "th_TH");
  setMeta('meta[property="og:image:alt"]', "content", lang === "th" ? "แผงคอมบูชาคราฟต์ Home Bucha ที่ตลาดวันอาทิตย์ เมืองเก่าภูเก็ต" : "Home Bucha craft kombucha stall at Phuket Old Town Sunday Market");
  setMeta('meta[name="twitter:title"]', "content", strings.metaTitle);
  setMeta('meta[name="twitter:description"]', "content", strings.metaDescription);
  setMeta('meta[name="twitter:image"]', "content", image);
  setMeta(
    'meta[name="twitter:image:alt"]',
    "content",
    lang === "th"
      ? "แผงคอมบูชาคราฟต์ Home Bucha ที่ตลาดวันอาทิตย์ เมืองเก่าภูเก็ต"
      : "Home Bucha craft kombucha stall at Phuket Old Town Sunday Market"
  );
  setMeta(
    'meta[name="keywords"]',
    "content",
    lang === "th"
      ? "คอมบูชาภูเก็ต, คอมบูชาหมักเอง, ชาหมักคอมบูชา, ตลาดวันอาทิตย์เมืองเก่า, Home Bucha"
      : "kombucha Phuket, sparkling kombucha Phuket, kombucha in Phuket, Home Bucha, craft kombucha Phuket, Sunday Market Phuket Old Town, pandan kombucha, passion fruit kombucha, tom yum kombucha"
  );

  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
    const code = link.getAttribute("hreflang");
    if (code === "en") link.href = `${origin}/`;
    if (code === "th") link.href = `${origin}/th/`;
    if (code === "x-default") link.href = `${origin}/`;
  });

  updateSchema(lang, origin, pageUrl, image);
}

function updateSchema(lang, origin, pageUrl, image) {
  const site = window.HB_SITE || {};
  const faqPairs = faqs.map((item) => item[lang]);
  const flavourNames = flavourGroups.flatMap((group) =>
    group.items.map((item) => (lang === "th" ? item.th : item.en))
  );

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin + "/",
        name: "Home Bucha",
        inLanguage: ["en", "th"],
        description: copy[lang].metaDescription,
        publisher: { "@id": `${origin}/#business` },
      },
      {
        "@type": ["LocalBusiness", "FoodEstablishment"],
        "@id": `${origin}/#business`,
        name: "Home Bucha",
        alternateName: ["Home Bucha Phuket", "ชาหมัก Home Bucha"],
        description: copy[lang].metaDescription,
        url: origin + "/",
        image: [image, `${origin}/images/logo.webp`, `${origin}/images/stall-serving.webp`],
        telephone: site.phone || "+66883922276",
        email: site.email || "homebucha.phuket@gmail.com",
        founder: {
          "@type": "Person",
          name: site.maker || "Adam",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Wichit",
          addressRegion: "Phuket",
          addressCountry: "TH",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: (site.geo && site.geo.lat) || 7.8858769,
          longitude: (site.geo && site.geo.lng) || 98.3905459,
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Phuket",
        },
        knowsLanguage: ["en", "th"],
        sameAs: site.sameAs || [],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            telephone: site.phone || "+66883922276",
            email: site.email || "homebucha.phuket@gmail.com",
            availableLanguage: ["English", "Thai"],
          },
        ],
        hasMap:
          "https://www.google.com/maps?q=Phuket+Old+Town+Sunday+Night+Market+Walking+Street",
        keywords:
          lang === "th"
            ? "คอมบูชาภูเก็ต, คอมบูชาหมักเอง, ชาหมัก, ตลาดวันอาทิตย์เมืองเก่า, Home Bucha"
            : "kombucha Phuket, sparkling kombucha Phuket, craft kombucha, Sunday Market Phuket Old Town, Home Bucha",
        servesCuisine: "Kombucha",
        priceRange: "$$",
        makesOffer: {
          "@type": "Offer",
          url: `${origin}${lang === "th" ? "/th/pricing/" : "/pricing/"}`,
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
        mainEntity: faqPairs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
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
        name: copy[lang]["how.title"],
        description: copy[lang]["how.lede"],
        inLanguage: lang,
        totalTime: "P7D",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: copy[lang]["how.step1Title"],
            text: copy[lang]["how.step1Body"],
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: copy[lang]["how.step2Title"],
            text: copy[lang]["how.step2Body"],
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: copy[lang]["how.step3Title"],
            text: copy[lang]["how.step3Body"],
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: copy[lang]["how.step4Title"],
            text: copy[lang]["how.step4Body"],
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: copy[lang].metaTitle,
        description: copy[lang].metaDescription,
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

  const node = document.getElementById("schema-graph");
  if (node) node.textContent = JSON.stringify(graph);
}

function applyCopy(lang) {
  const strings = copy[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (strings[key]) el.textContent = strings[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (strings[key]) el.setAttribute("placeholder", strings[key]);
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    if (strings[key]) el.setAttribute("alt", strings[key]);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (strings[key]) el.setAttribute("aria-label", strings[key]);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (strings[key]) el.setAttribute("title", strings[key]);
  });

  syncLangButtons(lang);
  updateSeo(lang);
  renderHow(lang);
  renderFlavours(lang);
  renderFaqs(lang);

  document.querySelectorAll(".footer-legal a, .nav-links a, .about-copy a, .product-note a, .header-order, .nav-drawer-actions a, .find-note a, .flavours .btn, .mobile-order-bar a, .float-cta").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (href.includes("/terms")) link.setAttribute("href", pagePath(lang, "terms"));
    if (href.includes("/privacy")) link.setAttribute("href", pagePath(lang, "privacy"));
    if (href.includes("/about")) link.setAttribute("href", pagePath(lang, "about"));
    if (href.includes("/contact")) link.setAttribute("href", pagePath(lang, "contact"));
    if (href.includes("/pricing")) link.setAttribute("href", pagePath(lang, "pricing"));
  });

  document.querySelectorAll(".lang-btn").forEach((link) => {
    const nextLang = link.dataset.lang === "th" ? "th" : "en";
    link.setAttribute("href", pagePath(nextLang, "home") + window.location.hash);
  });
}

function syncLangButtons(lang) {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
}

function renderHow(lang) {
  const root = document.getElementById("how-steps");
  if (!root) return;
  const strings = copy[lang];
  const steps = [
    ["how.step1Title", "how.step1Body"],
    ["how.step2Title", "how.step2Body"],
    ["how.step3Title", "how.step3Body"],
    ["how.step4Title", "how.step4Body"],
  ];
  root.innerHTML = steps
    .map(
      ([titleKey, bodyKey], index) => `
      <li class="how-step">
        <span class="how-num">${index + 1}</span>
        <div>
          <h3>${strings[titleKey]}</h3>
          <p>${strings[bodyKey]}</p>
        </div>
      </li>
    `
    )
    .join("");
}

function renderFlavours(lang) {
  const root = document.getElementById("flavour-groups");
  if (!root) return;

  root.innerHTML = flavourGroups
    .map((group) => {
      const chips = group.items
        .map((item) => {
          const primary = lang === "th" ? item.th : item.en;
          const secondary = lang === "th" ? item.en : item.th;
          return `
            <span class="flavour-chip">
              <span class="flavour-swatch" style="background:${item.color}"></span>
              <span class="flavour-chip-name">${primary} · ${secondary}</span>
            </span>
          `;
        })
        .join("");

      return `
        <div class="flavour-group">
          <h3>${group[lang]}</h3>
          <div class="flavour-chips">${chips}</div>
        </div>
      `;
    })
    .join("");
}

function renderFaqs(lang) {
  const root = document.getElementById("faq-list");
  if (!root) return;

  root.innerHTML = faqs
    .map((item, index) => {
      const entry = item[lang];
      return `
        <details class="faq-item"${index === 0 ? " open" : ""}>
          <summary>${entry.q}</summary>
          <p>${entry.a}</p>
        </details>
      `;
    })
    .join("");
}

function setupLangSwitch() {
  document.querySelectorAll(".lang-btn").forEach((link) => {
    link.addEventListener("click", () => {
      localStorage.setItem("hb-lang", link.dataset.lang === "th" ? "th" : "en");
    });
  });
}

function setupNav() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const closeNav = () => {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    if (window.HB_LENIS) window.HB_LENIS.start();
  };

  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
    if (!window.HB_LENIS) return;
    if (open) window.HB_LENIS.stop();
    else window.HB_LENIS.start();
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1200px)").matches) closeNav();
  });
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "80px 0px 80px 0px" }
  );

  items.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add("is-visible");
      return;
    }
    observer.observe(el);
  });
}

function buildEnquiryMessage() {
  const strings = copy[currentLang];
  const form = document.getElementById("enquiry-form");
  if (!form) return null;

  const type =
    (form.querySelector('input[name="enquiry-type"]:checked') || {}).value ||
    "order";
  const details = (form.querySelector("#enquiry-details")?.value || "").trim();
  if (!details) return null;

  const intro =
    type === "wholesale" ? strings["enquiry.msgWholesale"] : strings["enquiry.msgOrder"];
  const subject =
    type === "wholesale"
      ? strings["enquiry.subjectWholesale"]
      : strings["enquiry.subjectOrder"];
  const body = `${intro}\n\n${strings["enquiry.msgDetails"]}\n${details}`;

  return { type, details, subject, body };
}

function setupEnquiryForm() {
  const form = document.getElementById("enquiry-form");
  const hint = document.getElementById("enquiry-hint");
  if (!form) return;

  const site = window.HB_SITE || {};
  const lineUrl = site.line || "https://lin.ee/Ny1SDnQ";
  const email = site.email || "homebucha.phuket@gmail.com";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const sendVia = event.submitter?.dataset?.send || "line";
    const payload = buildEnquiryMessage();
    const details = form.querySelector("#enquiry-details");

    if (!payload) {
      details?.focus();
      details?.reportValidity?.();
      return;
    }

    if (hint) hint.hidden = true;

    if (sendVia === "email") {
      const mailto = `mailto:${email}?subject=${encodeURIComponent(
        payload.subject
      )}&body=${encodeURIComponent(payload.body)}`;
      window.location.href = mailto;
      return;
    }

    try {
      await navigator.clipboard.writeText(payload.body);
      if (hint) hint.hidden = false;
    } catch (_) {
      /* clipboard may be blocked; still open LINE */
    }

    window.open(lineUrl, "_blank", "noopener,noreferrer");
  });
}

document.getElementById("year").textContent = String(new Date().getFullYear());
setupLangSwitch();
setupNav();
setupReveal();
setupEnquiryForm();
if (redirectEnglishAlias()) {
  /* old /en/ URLs move to the English paths */
} else if (document.documentElement.lang === currentLang) {
  syncLangButtons(currentLang);
  localStorage.setItem("hb-lang", currentLang);
} else {
  applyCopy(currentLang);
  localStorage.setItem("hb-lang", currentLang);
}
