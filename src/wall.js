/* The photo wall. Photos live in /photos and are listed in photos/wall.json, newest first:
   { "file": "2026-12-12-name.webp", "small": "2026-12-12-name-s.webp", "w": 1600, "h": 1200, "caption": "", "date": "2026-12-12", "place": "", "kind": "win" | "event" | "life" }
   Add photos with post.html, not by hand. */
export const KINDS = { win: "Wins", event: "Events", life: "Life" };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, MATS = ["#fff6e3", "#ffb20f", "#17120d", "#f0431f", "#35a5a0", "#e3b8fb"];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
export const when = d => { const t = new Date(d + "T12:00:00"); return isNaN(t) ? "" : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(t); };
export const src = (p, big) => p.data || "photos/" + encodeURIComponent(big ? p.file : p.small || p.file);

export async function loadWall() {
  if (window.__wallDemo || /[?&]wall=demo\b/.test(location.search)) return samples();
  try { const r = await fetch("photos/wall.json", { cache: "no-cache" }); if (!r.ok) return []; const d = await r.json(); return Array.isArray(d) ? d.filter(p => p && typeof p.file === "string" && p.w > 0 && p.h > 0) : []; } catch (e) { return []; }
}

/* A framed print. Used on the home page and on the full wall */
export function print(p, i) {
  const b = el("button", "print"); b.type = "button"; b.style.setProperty("--mat", MATS[i % MATS.length]); if (i % MATS.length === 2) b.classList.add("dark-mat");
  const im = el("img"); im.src = src(p); im.width = p.w; im.height = p.h; im.alt = p.caption || "Photo"; im.loading = "lazy"; im.decoding = "async"; im.draggable = false; b.append(im, el("span", "print-cap", p.caption)); if (p.kind === "win") { const s = el("span", "seal", "Win"); s.setAttribute("aria-hidden", "true"); b.append(s); } return b;
}

/* ---- Big view ---- */
let box, list = [], at = 0;
function build() {
  box = el("dialog", "big-view"); box.setAttribute("aria-label", "Photo"); const fig = el("figure"), im = el("img"), cap = el("figcaption"), h = el("strong"), m = el("span"), bar = el("div", "row"), prev = el("button", "btn", "Previous"), next = el("button", "btn", "Next"), shut = el("button", "btn dark", "Close"); [prev, next, shut].forEach(b => { b.type = "button"; });
  cap.append(h, m); bar.append(prev, next, shut); fig.append(im, cap); box.append(fig, bar); document.body.append(box); prev.onclick = () => show(at - 1); next.onclick = () => show(at + 1); shut.onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.onkeydown = e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); };
  box.parts = { im, h, m, prev, next };
}
function show(i) { at = (i + list.length) % list.length; const p = list[at], q = box.parts; q.im.src = src(p, true); q.im.width = p.w; q.im.height = p.h; q.im.alt = p.caption || "Photo"; q.h.textContent = p.caption || ""; q.m.textContent = [when(p.date), p.place].filter(Boolean).join(", "); q.prev.hidden = q.next.hidden = list.length < 2; }
export function openPhoto(photos, i) { if (!box) build(); list = photos; show(i); box.showModal(); }

/* ---- Home page: the newest prints, loose on the wall ---- */
export async function startWall(section) {
  const all = await loadWall(); if (!all.length) return 0; // nothing posted yet: the section stays hidden
  section.hidden = false; const room = section.querySelector(".wall-room"), tidy = section.querySelector("[data-tidy]"), photos = all.slice(0, 9), small = matchMedia("(max-width: 860px)");
  const more = section.querySelector("[data-all]"); if (all.length > photos.length) more.textContent = `See all ${all.length}`;
  let neat = false, z = 1, raf = 0; const P = photos.map((p, i) => { const e = print(p, i); room.append(e); return { p, e, x: 0, y: 0, r: 0, tx: null, vx: 0, vy: 0, w: 0, h: 0 }; });
  const put = q => { q.e.style.transform = `translate(${q.x}px,${q.y}px) rotate(${q.r}deg)`; };
  function plan(jump) {
    if (small.matches) { P.forEach(q => { q.e.style.transform = q.e.style.width = ""; }); return; }
    const W = room.clientWidth, H = room.clientHeight, n = P.length, cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * W / H * .8)))), rows = Math.ceil(n / cols), cw = W / cols, ch = H / rows;
    P.forEach((q, i) => { const row = Math.floor(i / cols), inRow = row === rows - 1 ? n - row * cols : cols, a = q.p.w / q.p.h, k = neat ? .84 : 1.02; q.w = Math.min(cw * k, (ch * k - 72) * a + 24, 560); q.e.style.width = q.w + "px"; q.h = (q.w - 24) / a + 60; const j = neat ? 0 : 1; q.tx = (W - inRow * cw) / 2 + (i - row * cols + .5) * cw - q.w / 2 + j * (Math.random() - .5) * cw * .2; q.ty = (row + .5) * ch - q.h / 2 + j * (Math.random() - .5) * ch * .16; q.tr = j * (Math.random() - .5) * 15; if (jump || calm) { q.x = q.tx; q.y = q.ty; q.r = q.tr; q.tx = null; put(q); } }); go();
  }
  function step() {
    let busy = false; const W = room.clientWidth, H = room.clientHeight;
    for (const q of P) {
      if (q === held) { busy = true; continue; }
      if (q.tx !== null) { q.x += (q.tx - q.x) * .13; q.y += (q.ty - q.y) * .13; q.r += (q.tr - q.r) * .13; if (Math.abs(q.tx - q.x) + Math.abs(q.ty - q.y) + Math.abs(q.tr - q.r) < .4) q.tx = null; busy = true; put(q); }
      else if (Math.abs(q.vx) + Math.abs(q.vy) > .15) { q.x += q.vx; q.y += q.vy; q.r += q.vx * .09; q.vx *= .94; q.vy *= .94; const l = -q.w * .4, t = -q.h * .35, r = W - q.w * .6, b = H - q.h * .65; if (q.x < l || q.x > r) { q.vx *= -.55; q.x = Math.min(r, Math.max(l, q.x)); } if (q.y < t || q.y > b) { q.vy *= -.55; q.y = Math.min(b, Math.max(t, q.y)); } busy = true; put(q); }
    }
    raf = busy ? requestAnimationFrame(step) : 0;
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(step); };
  let held = null, moved = 0, lx = 0, ly = 0;
  P.forEach((q, i) => {
    q.e.addEventListener("pointerdown", e => { if (small.matches || e.button) return; held = q; moved = 0; lx = e.clientX; ly = e.clientY; q.tx = null; q.vx = q.vy = 0; q.e.style.zIndex = ++z; q.e.classList.add("held"); q.e.setPointerCapture(e.pointerId); go(); });
    q.e.addEventListener("pointermove", e => { if (held !== q) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); q.x += dx; q.y += dy; q.r += (Math.max(-14, Math.min(14, dx * .9)) - q.r) * .12; q.vx = q.vx * .6 + dx * .4; q.vy = q.vy * .6 + dy * .4; put(q); });
    const up = () => { if (held !== q) return; held = null; q.e.classList.remove("held"); go(); }; q.e.addEventListener("pointerup", up); q.e.addEventListener("pointercancel", up);
    q.e.addEventListener("click", () => { if (moved > 8) { moved = 0; return; } openPhoto(photos, i); });
  });
  tidy.onclick = () => { neat = !neat; tidy.textContent = neat ? "Mess it up" : "Tidy up"; plan(); };
  plan(true); let w = room.clientWidth; addEventListener("resize", () => { if (Math.abs(room.clientWidth - w) > 4) { w = room.clientWidth; plan(true); } });
  if (!calm) { room.classList.add("waiting"); P.forEach((q, i) => q.e.style.setProperty("--n", i)); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { room.classList.remove("waiting"); o.disconnect(); } }, { threshold: .15 }).observe(room); }
  return all.length;
}

/* ---- Stand-in pictures for trying the wall out: open the site with ?wall=demo ---- */
function samples() {
  const I = "#17120d", s = (w, h, bg, art) => ({ w, h, data: "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path fill="${bg}" d="M0 0h${w}v${h}H0z"/>${art}</svg>`) });
  const heads = (y, n, w, r) => [...Array(n)].map((_, i) => `<circle cx="${(i + .5) * w / n}" cy="${y + (i % 2) * 14}" r="${r}" fill="${I}"/><path d="M${(i + .5) * w / n - r * 1.7} 900v-${900 - y - r * 1.4}q${r * 1.7} -${r * 1.6} ${r * 3.4} 0V900z" fill="${I}"/>`).join("");
  return [
    [s(1200, 900, "#0a6b50", `<path d="M430 200h340v190a170 170 0 0 1-340 0z" fill="#ffb20f"/><path d="M430 240H320q0 180 130 200M770 240h110q0 180-130 200" fill="none" stroke="#ffb20f" stroke-width="40"/><path d="M570 550h60v110h-60zM470 660h260v70H470z" fill="#ffb20f"/>`), "Sample: a trophy moment", "win", "Your event here"],
    [s(1200, 900, "#38204f", `<path d="M250 0l-210 640h420zM950 0L740 640h420z" fill="#ffb20f" opacity=".85"/><path d="M400 330h400v230H400z" fill="#fff6e3"/>${heads(720, 9, 1200, 46)}`), "Sample: on stage", "event", "Main hall"],
    [s(900, 1125, "#ff93c4", `<circle cx="450" cy="430" r="190" fill="${I}"/><path d="M130 1125q0-430 320-430t320 430z" fill="#f0431f"/>`), "Sample: a portrait shot", "life", ""],
    [s(1200, 900, "#ffb20f", `<path d="M170 170h860v560H170z" fill="#fff6e3"/><path d="M220 220h760v460H220z" fill="none" stroke="${I}" stroke-width="14"/><path d="M380 340h440M320 430h560M440 510h320" stroke="${I}" stroke-width="26"/><circle cx="850" cy="590" r="62" fill="#f0431f"/>`), "Sample: a certificate", "win", ""],
    [s(1200, 800, "#35a5a0", `${[0, 1, 2, 3].map(i => `<path d="M${100 + i * 270} 380h190v130H${100 + i * 270}z" fill="${I}"/><path d="M${118 + i * 270} 398h154v94H${118 + i * 270}z" fill="${["#ffb20f", "#ff93c4", "#fff6e3", "#f0431f"][i]}"/>`).join("")}<path d="M0 520h1200v40H0z" fill="${I}"/>`), "Sample: hackathon, 3 am", "event", "Lab"],
    [s(1000, 1000, "#f0431f", `<path d="M280 400h380v260a110 110 0 0 1-110 110H390a110 110 0 0 1-110-110z" fill="#fff6e3"/><path d="M660 460h90v140h-90" fill="none" stroke="#fff6e3" stroke-width="44"/><path d="M390 340q-40-60 0-120M530 340q-40-60 0-120" stroke="${I}" stroke-width="26" fill="none"/>`), "Sample: chai break", "life", ""]
  ].map(([p, caption, kind, place], i) => ({ ...p, file: "sample-" + i, caption, kind, place, date: `2026-1${2 - (i > 2)}-1${i}` }));
}
