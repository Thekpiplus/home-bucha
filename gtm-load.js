window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());

(function () {
  var loaded = false;

  function loadGtm() {
    if (loaded) return;
    loaded = true;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-TW5V228Q";
    document.head.appendChild(script);
  }

  ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (eventName) {
    window.addEventListener(eventName, loadGtm, { once: true, passive: true });
  });

  function loadCookies() {
    if (document.querySelector('script[src="/cookies.js"]')) return;
    var script = document.createElement("script");
    script.src = "/cookies.js";
    document.body.appendChild(script);
  }

  ["pointerdown", "keydown", "touchstart"].forEach(function (eventName) {
    window.addEventListener(eventName, loadCookies, { once: true, passive: true });
  });

  function scheduleCookies() {
    window.setTimeout(loadCookies, 8000);
  }

  if (document.readyState === "complete") scheduleCookies();
  else window.addEventListener("load", scheduleCookies, { once: true });
})();
