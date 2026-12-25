/* ==========================================================
   DISPATCHES: a small feed of recent activity.
   To post, add an object at the TOP of the list:
     {
       date: "2026-12-17",            // YYYY-MM-DD
       title: "Short headline",
       text: "One or two sentences.",
       link: "https://...",           // optional
       linkLabel: "Read more",        // optional
       image: "images/your-pic.jpg"   // optional
     }
   ========================================================== */
const DISPATCHES = [
  {
    date: "2026-12-25",
    title: "The site has set sail",
    text: "The whole site is now an illustrated voyage: a sea king, a wanted poster, flipping project cards and a skills scanner. Every drawing is code.",
    link: "#skills",
    linkLabel: "Run the scanner"
  },
  {
    date: "2026-12-17",
    title: "Portfolio redesign is live",
    text: "Rebuilt this site in a manga-ink style: new journey panels, a redesigned Doodle Studio and a fresh secret trial.",
    link: "doodle.html",
    linkLabel: "Try the Doodle Studio"
  }
];

(function () {
  "use strict";
  if (!DISPATCHES.length) return;

  const SEEN_KEY = "dispatches_seen";
  const latest = DISPATCHES[0].date;
  const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function seenLatest() {
    try { return localStorage.getItem(SEEN_KEY) === latest; } catch (e) { return true; }
  }

  // Floating button
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dispatch-fab";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-controls", "dispatchPanel");
  btn.innerHTML = '<span class="dispatch-fab-dot" aria-hidden="true"></span><span>Dispatches</span>';
  if (!seenLatest()) btn.classList.add("has-new");

  // Panel
  const wrap = document.createElement("div");
  wrap.className = "dispatch-layer";
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="dispatch-backdrop" data-close></div>
    <aside class="dispatch-panel" id="dispatchPanel" role="dialog" aria-modal="true" aria-labelledby="dispatchTitle" tabindex="-1">
      <header class="dispatch-head">
        <div>
          <p class="dispatch-kicker">Latest from Deepak</p>
          <h2 id="dispatchTitle">Dispatches</h2>
        </div>
        <button type="button" class="dispatch-close" data-close aria-label="Close dispatches">✕</button>
      </header>
      <ol class="dispatch-list">
        ${DISPATCHES.map((d, i) => `
          <li class="dispatch-item" style="--i:${i}">
            <time datetime="${esc(d.date)}">${esc(fmt.format(new Date(d.date + "T00:00:00")))}</time>
            <h3>${esc(d.title)}</h3>
            ${d.image ? `<img src="${esc(d.image)}" alt="" loading="lazy">` : ""}
            <p>${esc(d.text)}</p>
            ${d.link ? `<a href="${esc(d.link)}"${/^https?:/.test(d.link) ? ' target="_blank" rel="noopener"' : ""}>${esc(d.linkLabel || "Open")}</a>` : ""}
          </li>`).join("")}
      </ol>
    </aside>`;

  document.body.appendChild(btn);
  document.body.appendChild(wrap);
  const panel = wrap.querySelector(".dispatch-panel");

  function open() {
    wrap.hidden = false;
    requestAnimationFrame(() => wrap.classList.add("is-open"));
    btn.classList.remove("has-new");
    btn.setAttribute("aria-expanded", "true");
    try { localStorage.setItem(SEEN_KEY, latest); } catch (e) { }
    panel.focus();
  }

  function close() {
    wrap.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    setTimeout(() => { wrap.hidden = true; }, 320);
    btn.focus();
  }

  btn.addEventListener("click", open);
  wrap.addEventListener("click", e => { if (e.target.closest('[data-close], a[href^="#"]')) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !wrap.hidden) close(); });
})();
