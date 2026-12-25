/* ==========================================================
   voyage.js: everything that moves on the home page.
   Plain JavaScript, no libraries.
   ========================================================== */

/* Project details. Replace "#" and the bare GitHub link with real URLs and
   the matching buttons appear in the project window. */
const PROJECTS = {
  inkflow: {
    title: "InkFlow Journal", category: "Notes and sketching app",
    tags: ["React", "TypeScript", "Node.js", "SQLite", "Canvas API", "PWA"],
    description: "A notes app where you can type and sketch by hand on the same page. It works offline and keeps everything private on your device.",
    highlights: ["Handwriting and sketches look smooth and natural, like real ink.", "Works without internet and syncs automatically when you're back online.", "Export any note as a clean PDF.", "No tracking. It can be installed on a phone or laptop like a regular app."],
    liveUrl: "#", githubUrl: "https://github.com"
  },
  voyagemap: {
    title: "VoyageMap Explorer", category: "Interactive map",
    tags: ["TypeScript", "SVG animations", "Canvas API", "CSS Grid", "GeoJSON"],
    description: "An interactive map that draws journeys as hand-drawn trails, so you can follow a story or a trip stop by stop.",
    highlights: ["Generates hand-drawn style islands and coastlines.", "A timeline slider plays the journey forward and backward.", "Stays smooth even with thousands of points on screen."],
    liveUrl: "#", githubUrl: "https://github.com"
  },
  paperpulse: {
    title: "PaperPulse Sync", category: "Live collaboration",
    tags: ["WebSockets", "Go", "Redis", "Yjs / CRDT", "Canvas physics"],
    description: "A shared whiteboard where several people can draw together live, and nothing gets lost if someone's internet drops.",
    highlights: ["Everyone sees each other's drawing instantly.", "When two people edit at the same moment, both changes are kept.", "Zoom and move around an endless canvas without slowdowns."],
    liveUrl: "#", githubUrl: "https://github.com"
  },
  shikisynth: {
    title: "ShikiSynth Audio", category: "Sound experiment",
    tags: ["Web Audio API", "Vanilla JavaScript", "Custom oscillators", "Canvas"],
    description: "A drawing toy that turns your pen strokes into music: faster, bigger or curvier strokes change the sound.",
    highlights: ["Turns the speed and direction of your drawing into notes.", "Curved strokes make the sound softer or brighter.", "Runs in any browser with nothing to install and loads almost instantly."],
    liveUrl: "#", githubUrl: "https://github.com"
  }
};
const EMAIL = "tech.deepakk@outlook.com";

(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const still = root.classList.contains("static");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---------- Pause loops that are off screen ---------- */
  const onScreen = new Map();
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => { onScreen.set(e.target, e.isIntersecting); e.target.classList.toggle("hold", !e.isIntersecting); });
      if (!still) wake(); // a section that just came into view may need redrawing
    }, { rootMargin: "80px" });
    document.querySelectorAll("main > section").forEach(s => { onScreen.set(s, true); io.observe(s); });
  }
  const seen = el => onScreen.get(el) !== false;

  /* ---------- Hero: camera pulls back into the poster ---------- */
  const voyage = $("top"), stage = $("stage"), world = $("world"), clip = $("worldClip"), dim = $("stageDim"), portrait = $("portrait"), bounty = $("bounty");
  const TILT = 2.2 * Math.PI / 180;
  let W, H, cam;

  function layoutHero() {
    W = stage.offsetWidth; H = stage.offsetHeight;
    const p = $("poster"), h = $("posterHole");
    // Poster is centred on its left edge (translateX -50%) and rotated about its middle
    const pcx = p.offsetLeft, pcy = p.offsetTop + p.offsetHeight / 2;
    const x0 = h.offsetLeft - p.offsetWidth / 2, y0 = h.offsetTop - p.offsetHeight / 2, w = h.offsetWidth, hh = h.offsetHeight;
    const at = (x, y) => [pcx + x * Math.cos(TILT) - y * Math.sin(TILT), pcy + x * Math.sin(TILT) + y * Math.cos(TILT)];
    const c = [at(x0, y0), at(x0 + w, y0), at(x0 + w, y0 + hh), at(x0, y0 + hh)];
    const hole = c.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join("") + "Z";
    clip.style.clipPath = `path(evenodd, "M-20 -20H${W + 20}V${H + 20}H-20Z${hole}")`;
    cam = { cx: (c[0][0] + c[2][0]) / 2, cy: (c[0][1] + c[2][1]) / 2, w, h: hh, z0: Math.max(W / w, H / hh) * 1.22 };
  }

  let counted = false;
  function countBounty() {
    if (counted) return; counted = true;
    const t0 = performance.now(), end = 3e9;
    (function tick(t) {
      const k = clamp((t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - k, 4)) / 1e6) * 1e6;
      bounty.textContent = v.toLocaleString("en-US");
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  let lastE = -1, lastSy = "", lastPhoto = -1;
  function drawHero(vh) { // vh: how many screens we have scrolled
    const t = clamp((vh - .06) / 1.2), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const sy = clamp(vh, 0, .6).toFixed(3);
    if (sy !== lastSy) stage.style.setProperty("--sy", lastSy = sy);
    if (e !== lastE) {
      lastE = e;
      const z = Math.pow(cam.z0, 1 - e), k = (cam.z0 - z) / (cam.z0 - 1);
      const px = mix(W / 2, cam.cx, k), py = mix(H / 2, cam.cy, k);
      // The hero must cover whatever part of the poster window is on screen, plus a margin for the tilt
      const pad = 1 + .08 * Math.min(1, e * 6);
      const s = Math.max(Math.min(cam.w * z, 2 * Math.max(px, W - px)) / W, Math.min(cam.h * z, 2 * Math.max(py, H - py)) / H) * pad;
      world.style.visibility = e > 0 ? "visible" : "hidden";
      world.style.transform = `translate(${px - cam.cx * z}px,${py - cam.cy * z}px) scale(${z})`;
      stage.style.transform = e > 0 ? `translate(${px - W / 2}px,${py - H / 2}px) rotate(${2.2 * e}deg) scale(${s})` : "none";
      dim.style.opacity = smooth(e, .3, .95) * .72;
      stage.style.pointerEvents = e > .05 ? "none" : "";
    }
    const photo = smooth(vh, 1.08, 1.4);
    if (photo !== lastPhoto) {
      portrait.style.setProperty("--photo", lastPhoto = photo);
      stage.style.visibility = photo >= 1 ? "hidden" : "visible";
    }
    stage.classList.toggle("hold", t > .12); // the game pauses as we step away from it
    if (photo > .6) countBounty();
  }

  /* ---------- Skills: scanner ---------- */
  const fig = $("fig"), panel = $("scanPanel"), scanner = $("scanner"), scanIn = $("scannerIn"), xray = $("xray"), scanLabel = $("scanLabel");
  const blocks = [...document.querySelectorAll(".scan-block")];
  const TARGET = [.185, .445, .545, .675, .79, .905]; // where each part sits on the figure, 0 top to 1 bottom
  let part = -1, scanAt = TARGET[0];

  function sizeScanner() {
    scanIn.style.width = fig.offsetWidth + "px"; scanIn.style.height = fig.offsetHeight + "px";
  }
  function placeScanner(y) {
    const fh = fig.offsetHeight, ph = panel.offsetHeight;
    const camY = clamp(ph / 2 - y * fh, ph - fh * 1.1, ph * .06);
    fig.style.transform = `translate3d(0,${camY}px,0)`;
    scanner.style.transform = `translate3d(0,${y * fh}px,0)`;
    const scr = scanIn.parentElement; // counter-move the skeleton so it lines up with the skin
    const ox = scanner.offsetLeft + scanner.clientLeft + scr.offsetLeft + scr.clientLeft;
    const oy = scanner.offsetTop + scanner.clientTop + scr.offsetTop + scr.clientTop + y * fh;
    scanIn.style.transform = `translate3d(${-ox}px,${-oy}px,0)`;
  }
  function centreOf(list, line) { // fractional index of the block sitting on `line`
    const c = list.map(b => { const r = b.getBoundingClientRect(); return r.top + r.height / 2; });
    if (line <= c[0]) return 0;
    for (let i = 1; i < c.length; i++) if (line <= c[i]) return i - 1 + (line - c[i - 1]) / (c[i] - c[i - 1]);
    return c.length - 1;
  }
  const readingLine = p => innerWidth <= 820 ? (p.offsetHeight + innerHeight) / 2 : innerHeight / 2;
  function setPart(i) {
    if (i === part) return; part = i;
    blocks.forEach((b, k) => b.classList.toggle("on", k === i));
    for (let k = 0; k < 6; k++) xray.style.setProperty("--o" + k, k === i ? 1 : .32);
    scanLabel.textContent = blocks[i].dataset.part;
  }
  function drawScan() {
    const f = centreOf(blocks, readingLine(panel)), i = Math.floor(f), g = smooth(f - i, .2, .8);
    setPart(Math.round(f));
    const to = mix(TARGET[i], TARGET[Math.min(i + 1, 5)], g);
    scanAt = Math.abs(to - scanAt) < .0005 ? to : mix(scanAt, to, .16);
    placeScanner(scanAt);
    return scanAt !== to;
  }

  /* ---------- Journey: cards rise from the table ---------- */
  const chapters = [...document.querySelectorAll(".chapter")], tcards = [...document.querySelectorAll(".tcard")], table = $("tableScene");
  let chapter = -1;
  function drawTable() {
    const near = chapters[0].getBoundingClientRect().top < innerHeight * .85;
    const i = near ? Math.round(centreOf(chapters, readingLine(table))) : -1;
    if (i === chapter) return; chapter = i;
    chapters.forEach((c, k) => c.classList.toggle("on", k === Math.max(i, 0)));
    tcards.forEach((c, k) => c.classList.toggle("on", k === i));
  }

  /* ---------- Frame loop: only runs while something changes ---------- */
  let vhNow = 0, running = false, mx = 0, my = 0, tx = 0, ty = 0;
  const skills = $("skills"), journey = $("journey"), pin = document.querySelector(".voyage-pin");
  function frame() {
    let busy = false;
    if (seen(voyage)) {
      const goal = Math.max(0, -voyage.getBoundingClientRect().top / pin.offsetHeight);
      vhNow = Math.abs(goal - vhNow) < .0008 ? goal : mix(vhNow, goal, .2);
      drawHero(vhNow); busy = vhNow !== goal;
      if (Math.abs(tx - mx) + Math.abs(ty - my) > .002) {
        mx = mix(mx, tx, .07); my = mix(my, ty, .07); busy = true;
        stage.style.setProperty("--mx", mx.toFixed(3)); stage.style.setProperty("--my", my.toFixed(3));
      }
    }
    if (seen(skills)) busy = drawScan() || busy;
    if (seen(journey)) drawTable();
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  if (still) {
    addEventListener("load", () => { sizeScanner(); placeScanner(TARGET[1]); setPart(1); layoutStatic(); });
    addEventListener("resize", () => { sizeScanner(); placeScanner(TARGET[1]); });
  } else {
    const relayout = () => { layoutHero(); lastE = -1; sizeScanner(); wake(); };
    relayout();
    addEventListener("load", relayout); addEventListener("resize", relayout);
    if (document.fonts) document.fonts.ready.then(relayout);
    addEventListener("scroll", wake, { passive: true });
    if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => {
      tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
      if (seen(voyage) && vhNow < .2) {
        const king = document.querySelector(".seaking").getBoundingClientRect();
        const dx = e.clientX - (king.left + king.width * .34), dy = e.clientY - (king.top + king.height * .36), d = Math.hypot(dx, dy) || 1;
        stage.style.setProperty("--ex", (dx / d).toFixed(2)); stage.style.setProperty("--ey", (dy / d).toFixed(2));
        wake();
      }
    }, { passive: true });
  }
  function layoutStatic() { chapters.forEach(c => c.classList.add("on")); blocks.forEach(b => b.classList.add("on")); }

  /* ---------- Nav ---------- */
  const nav = $("nav"); let lastY = scrollY;
  const navLinks = [...nav.querySelectorAll('a:not(.nav-mark)')];
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("solid", y > innerHeight * .5);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle("away", y > lastY && y > 120); lastY = y; }
    const down = nav.classList.contains("away");
    let here = "";
    navLinks.forEach(a => { const r = document.querySelector(a.hash).getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) here = a.hash; });
    navLinks.forEach(a => a.hash === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    const fab = document.querySelector(".dispatch-fab"), end = scrollY + innerHeight > document.body.scrollHeight - 420;
    if (fab) fab.classList.toggle("tucked", end || down);
  }, { passive: true });

  /* ---------- Work: flipping deck ---------- */
  const deck = $("deck"), cards = [...deck.querySelectorAll(".pcard")], dots = $("deckDots"), N = cards.length;
  let cur = 0, flipTimer, opened = false;
  function deal(i, flip = true) {
    cur = (i + N) % N;
    cards.forEach((c, k) => {
      let d = (k - cur + N) % N; if (d === N - 1) d = -1;
      c.dataset.pos = Math.abs(d) > 1 ? 2 : d;
      c.classList.remove("flipped"); c.querySelector(".pcard-front").inert = true;
    });
    [...dots.children].forEach((b, k) => k === cur ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    clearTimeout(flipTimer);
    if (flip) flipTimer = setTimeout(() => turn(cards[cur], true), 520);
  }
  function turn(c, on) { c.classList.toggle("flipped", on); c.querySelector(".pcard-front").inert = !c.classList.contains("flipped"); }
  if (!still) {
    cards.forEach((c, k) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show " + c.getAttribute("aria-label")); b.onclick = () => deal(k); dots.append(b);
      c.addEventListener("click", e => { if (e.target.closest("button") || swiped) return; k === cur ? turn(c) : deal(k); });
    });
    deal(0, false);
    $("prevCard").onclick = () => deal(cur - 1); $("nextCard").onclick = () => deal(cur + 1);
    deck.addEventListener("keydown", e => { if (e.key === "ArrowLeft") deal(cur - 1); if (e.key === "ArrowRight") deal(cur + 1); });
    const first = new IntersectionObserver(es => { if (es[0].isIntersecting && !opened) { opened = true; first.disconnect(); flipTimer = setTimeout(() => turn(cards[cur], true), 650); } }, { threshold: .55 });
    first.observe(deck);
  }
  let downX = null, swiped = false;
  deck.addEventListener("pointerdown", e => { downX = e.clientX; swiped = false; });
  addEventListener("pointerup", e => { if (downX === null) return; const d = e.clientX - downX; downX = null; if (!still && Math.abs(d) > 45) { swiped = true; deal(cur + (d < 0 ? 1 : -1)); setTimeout(() => { swiped = false; }, 50); } });
  addEventListener("pointercancel", () => { downX = null; });

  /* ---------- Project window ---------- */
  const modal = $("sketchModal");
  const real = u => /^https?:\/\/[^/]+\/[^/?#]+/.test(u || "") || /^https?:\/\/(?!github\.com\/?$)[^/]+\/?$/.test(u || "");
  function link(el, u) { el.hidden = !real(u); if (real(u)) el.href = u; else el.removeAttribute("href"); }
  deck.addEventListener("click", e => {
    const b = e.target.closest("[data-open]"); if (!b) return;
    const p = PROJECTS[b.dataset.open];
    $("modalHeading").textContent = p.title; $("modalBadge").textContent = p.category; $("modalDescription").textContent = p.description;
    $("modalHighlights").replaceChildren(...p.highlights.map(h => { const li = document.createElement("li"); li.textContent = h; return li; }));
    $("modalTags").textContent = p.tags.join(", "); $("modalArt").setAttribute("href", "#front-" + b.dataset.open);
    link($("modalLiveLink"), p.liveUrl); link($("modalGithubLink"), p.githubUrl);
    modal.showModal(); modal.scrollTop = 0;
  });
  $("modalCloseBtn").onclick = () => modal.close();
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });

  /* ---------- Doodle: sketch to colour ---------- */
  const room = $("room"), inkBtn = $("inkBtn");
  let inkTimer;
  function ink(on) {
    room.classList.toggle("inked", on); room.classList.remove("done"); clearTimeout(inkTimer); inkTimer = setTimeout(() => room.classList.add("done"), still ? 0 : 2000);
    inkBtn.setAttribute("aria-pressed", on); inkBtn.textContent = on ? "Back to pencil" : "Colour the sketch";
  }
  if (still) { inkBtn.hidden = true; inkBtn.style.display = "none"; }
  else {
    inkBtn.onclick = () => ink(!room.classList.contains("inked"));
    const once = new IntersectionObserver(es => { if (es[0].isIntersecting) { once.disconnect(); setTimeout(() => ink(true), 700); } }, { threshold: .6 });
    once.observe(room);
  }

  /* ---------- Contact ---------- */
  const note = $("transFeedback"), copy = $("copyEmailBtn");
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(EMAIL); copy.textContent = "Copied"; }
    catch (err) { getSelection().selectAllChildren($("contactEmailDisplay")); copy.textContent = "Selected"; }
    setTimeout(() => { copy.textContent = "Copy"; }, 2000);
  };
  const form = $("transmissionForm");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll("input,textarea")].filter(f => { const no = !f.value.trim() || !f.checkValidity(); f.setAttribute("aria-invalid", no); return no; });
    note.classList.toggle("bad", !!bad.length);
    if (bad.length) { note.textContent = bad[0].type === "email" && bad[0].value ? "That email address looks incomplete. Check it and try again." : "Fill in the highlighted fields first."; bad[0].focus(); return; }
    const name = $("transName").value.trim(), from = $("transEmail").value.trim(), msg = $("transProblem").value.trim();
    const snail = $("snail"); snail.classList.remove("ring"); void snail.offsetWidth; snail.classList.add("ring");
    note.textContent = "Your email app should be open with the message ready. Press send there.";
    location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Message from " + name + " (via portfolio)") + "&body=" + encodeURIComponent(msg + "\n\n--\nFrom: " + name + " <" + from + ">");
  });
  form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));

  /* ---------- Petals and fireflies ---------- */
  function particles(canvas, host, count, make, draw, alive) {
    const ctx = canvas.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 1.5); let w, h, ps = [], last = 0;
    const size = () => { w = canvas.offsetWidth; h = canvas.offsetHeight; canvas.width = w * dpr; canvas.height = h * dpr; };
    size(); addEventListener("resize", size);
    for (let i = 0; i < count; i++) ps.push(make(w, h, true));
    (function loop(t) {
      requestAnimationFrame(loop);
      if (!seen(host) || document.hidden || !alive()) { last = t; return; }
      const dt = Math.min(50, t - last) / 16.7; last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ps.forEach((p, i) => { if (draw(ctx, p, dt, t, w, h)) ps[i] = make(w, h, false); });
    })(0);
  }
  if (!still) {
    const small = innerWidth < 821;
    particles($("petals"), voyage, small ? 16 : 34, (w, h, any) => ({ x: any ? Math.random() * w : -30 - Math.random() * 80, y: Math.random() * h * .9, s: Math.random() < .12 ? 20 + Math.random() * 10 : 6 + Math.random() * 8, v: 1.1 + Math.random() * 1.8, a: Math.random() * 6, r: .02 + Math.random() * .04 }),
      (c, p, dt, t, w, h) => {
        p.x += p.v * dt * (1 + p.s / 26); p.y += (Math.sin(t / 900 + p.a) * .7 + .45) * dt; p.a += p.r * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .45 + Math.abs(Math.sin(p.a * 1.3)) * .55);
        c.globalAlpha = p.s > 19 ? .75 : .95; c.fillStyle = p.s % 2 > 1 ? "#ffd0e4" : "#ff9cc8";
        c.beginPath(); c.moveTo(0, -p.s); c.bezierCurveTo(p.s, -p.s * .7, p.s * .8, p.s * .7, 0, p.s); c.bezierCurveTo(-p.s * .8, p.s * .7, -p.s, -p.s * .7, 0, -p.s); c.fill(); c.restore();
        return p.x > w + 40 || p.y > h + 40;
      }, () => !stage.classList.contains("hold"));
    particles($("flies"), $("contact"), small ? 16 : 32, (w, h) => ({ x: Math.random() * w, y: h * (.25 + Math.random() * .7), s: 2 + Math.random() * 4, a: Math.random() * 6.3, b: Math.random() * 6.3, v: .2 + Math.random() * .4 }),
      (c, p, dt, t) => {
        p.a += (Math.random() - .5) * .16 * dt; p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * .7 * dt;
        const g = .35 + .65 * Math.abs(Math.sin(t / 1300 + p.b));
        c.globalAlpha = g * .28; c.fillStyle = "#ffb52e"; c.beginPath(); c.arc(p.x, p.y, p.s * 3.4, 0, 7); c.fill();
        c.globalAlpha = g; c.fillStyle = "#ffe98a"; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill();
        return false;
      }, () => true);
  }
})();
