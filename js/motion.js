/* ==========================================================
   motion.js: comic "ink wipe" reveals as panels scroll in.
   Positions are measured on scroll (IntersectionObserver
   ignores fully clipped elements). Uses clip-path + opacity
   only, so layout and hover transforms are untouched.
   ========================================================== */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var SELECTOR = [
    ".about-card", ".card", ".playground-card", ".manga-panel",
    ".skill-category-block", ".speech-bubble", ".email-copy-box",
    ".contact-sticky-note", ".transmission-card"
  ].join(",");

  var pending = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
  if (!pending.length) return;

  document.documentElement.classList.add("mo-ready");

  pending.forEach(function (el) {
    el.classList.add("mo");
    // Stagger siblings that share a parent (e.g. a grid of cards)
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(SELECTOR); });
    el.style.setProperty("--mo-d", (siblings.indexOf(el) % 6) * 0.08 + "s");
  });

  var ticking = false;
  function check() {
    ticking = false;
    var vh = window.innerHeight;
    var rects = pending.map(function (el) { return el.getBoundingClientRect(); }); // read all first
    var still = [];
    pending.forEach(function (el, i) {
      var r = rects[i];
      if (r.top < vh * 0.9 && r.bottom > 0) el.classList.add("mo-in");
      else if (r.bottom <= 0) el.classList.add("mo-in"); // already scrolled past
      else still.push(el);
    });
    pending = still;
    if (!pending.length) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(check); }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  // Wait for the loader to clear before the first check
  setTimeout(check, 700);
})();
