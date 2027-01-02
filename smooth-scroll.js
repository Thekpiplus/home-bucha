(function () {
  if (!window.Lenis) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let lenis = null;

  function start() {
    if (lenis) return;
    lenis = new window.Lenis({
      autoRaf: true,
      autoToggle: true,
      anchors: {
        offset: 0,
      },
      allowNestedScroll: true,
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
    });
    window.HB_LENIS = lenis;
    if (document.body.classList.contains("nav-open")) lenis.stop();
  }

  function schedule() {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(start, { timeout: 1200 });
    } else {
      window.setTimeout(start, 1);
    }
  }

  window.addEventListener("wheel", start, { once: true, passive: true });

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
})();
