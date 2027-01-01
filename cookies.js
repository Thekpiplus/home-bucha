(function () {
  const STORAGE_KEY = "hb-cookies";

  const copy = {
    en: {
      title: "Cookies on this site",
      body: "I use Google Tag Manager for visit statistics, and simple browser storage to remember your language and this notice.",
      privacy: "Read the Privacy Policy",
      ok: "Got it",
      close: "Close cookie notice",
    },
    th: {
      title: "คุกกี้บนเว็บนี้",
      body: "เว็บนี้ใช้ Google Tag Manager เพื่อดูสถิติการเข้าชม และเก็บค่าในเบราว์เซอร์เพื่อจำภาษาและข้อความนี้",
      privacy: "อ่านนโยบายความเป็นส่วนตัว",
      ok: "เข้าใจแล้ว",
      close: "ปิดข้อความคุกกี้",
    },
  };

  function pageLang() {
    const path = location.pathname;
    if (path === "/th" || path.startsWith("/th/")) return "th";
    if (document.documentElement.lang === "th") return "th";
    return "en";
  }

  function privacyHref(lang) {
    return lang === "th" ? "/th/privacy/" : "/privacy/";
  }

  function alreadyClosed() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "closed";
    } catch (_) {
      return false;
    }
  }

  function rememberClosed() {
    try {
      localStorage.setItem(STORAGE_KEY, "closed");
    } catch (_) {
      /* storage may be blocked; still hide the banner */
    }
  }

  function hideBanner(banner) {
    rememberClosed();
    banner.remove();
    document.body.classList.remove("cookie-banner-open");
  }

  function showBanner() {
    if (alreadyClosed() || document.querySelector(".cookie-banner")) return;

    const lang = pageLang();
    const strings = copy[lang];
    const banner = document.createElement("aside");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-labelledby", "cookie-banner-title");
    banner.setAttribute("aria-describedby", "cookie-banner-text");

    const textWrap = document.createElement("div");
    textWrap.className = "cookie-banner-copy";

    const title = document.createElement("p");
    title.id = "cookie-banner-title";
    title.className = "cookie-banner-title";
    title.textContent = strings.title;

    const text = document.createElement("p");
    text.id = "cookie-banner-text";
    text.className = "cookie-banner-text";
    text.textContent = strings.body;

    const privacy = document.createElement("a");
    privacy.className = "cookie-banner-privacy";
    privacy.href = privacyHref(lang);
    privacy.textContent = strings.privacy;

    textWrap.append(title, text, privacy);

    const actions = document.createElement("div");
    actions.className = "cookie-banner-actions";

    const ok = document.createElement("button");
    ok.type = "button";
    ok.className = "btn btn-primary btn-small";
    ok.textContent = strings.ok;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "cookie-banner-close";
    close.setAttribute("aria-label", strings.close);
    close.innerHTML = "<span aria-hidden=\"true\">&times;</span>";

    ok.addEventListener("click", () => hideBanner(banner));
    close.addEventListener("click", () => hideBanner(banner));

    actions.append(ok, close);
    banner.append(textWrap, actions);
    document.body.append(banner);
    document.body.classList.add("cookie-banner-open");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showBanner);
  } else {
    showBanner();
  }
})();
