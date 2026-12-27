import { POSTERS } from "./posters.js";
import { GROUPS } from "./skills.js";
import { play, PALETTE, doodle, startBugs, toggleBeat, shuffleBeat, drawPlay } from "./play.js";
import { startBot } from "./bot.js";
import { startBoard } from "./now.js";
import { startWall } from "./wall.js";

const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)], html = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const touch = matchMedia("(hover: none)").matches, low = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4, buzz = ms => { if (!calm && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, EMAIL = "tech.deepakk@outlook.com";

/* ==========================================================
   1. Posters: each wipes over the last with its own shape
   ========================================================== */
const work = $("work"), posters = $$(".poster");
// Pixels of scrolling between two stops of a pinned scene. Measured, because phone address bars change what "100vh" means mid-scroll
const stride = (sec, stops) => Math.max(1, (sec.offsetHeight - sec.querySelector(".pin").offsetHeight) / (stops - 1));
const wipes = [null,
  k => `circle(${k * 150}% at 74% 58%)`,
  k => { const n = 7, p = ["0% 100%"]; for (let i = 0; i < n; i++) { const h = 100 - smooth(k, i * .09, .46 + i * .09) * 100; p.push(`${i / n * 100}% ${h}%`, `${(i + 1) / n * 100 + .05}% ${h}%`); } p.push("100% 100%"); return `polygon(${p.join(",")})`; },
  k => { const a = k * 230; return `polygon(100% 0%, ${100 - a}% 0%, 100% ${a}%)`; },
  k => { const a = k * 112; return `polygon(50% ${50 - a}%, ${50 + a}% 50%, 50% ${50 + a}%, ${50 - a}% 50%)`; }];
let active = 0;
const art = posters.map(el => { const cv = el.querySelector("canvas"), st = { x: -1, y: -1, on: false, down: false, tap: false }; const set = e => { const r = cv.getBoundingClientRect(); st.x = e.clientX - r.left; st.y = e.clientY - r.top; }; el.addEventListener("pointermove", e => { set(e); st.on = true; }); el.addEventListener("pointerdown", e => { set(e); st.on = true; if (!e.target.closest("a,button")) st.tap = true; }); el.addEventListener("pointerleave", () => { st.on = false; }); return { el, cv, c: cv.getContext("2d"), st, draw: POSTERS[el.dataset.art] }; });
function sizeArt() { const d = Math.min(devicePixelRatio || 1, low ? 1.25 : 1.75); art.forEach(a => { const k = a.el.querySelector(".poster-copy"), kids = [...k.children].filter(e => e.offsetHeight), tr = a.el.querySelector(".try"); a.stacked = k.offsetWidth > a.cv.clientWidth * .62; a.top = Math.max(...kids.map(e => e.offsetTop + e.offsetHeight)) + k.offsetTop; a.low = tr.offsetHeight ? tr.offsetTop : a.cv.clientHeight - 60; a.w = a.cv.clientWidth; a.h = a.cv.clientHeight; a.cv.width = a.w * d; a.cv.height = a.h * d; a.d = d; }); }
function drawArt(a, dt, t) {
  const tall = a.stacked, s = a.st, wide = a.h < 480; Object.assign(s, { w: a.w, h: a.h, t, dt }, tall ? { ax: a.w * .07, ay: a.top + 26, aw: a.w * .8, ah: Math.max(120, a.low - a.top - 46) } : wide ? { ax: a.w * .55, ay: a.h * .04, aw: a.w * .4, ah: a.h * .67 } : { ax: a.w * .5, ay: a.h * .1, aw: a.w * .43, ah: a.h * .7 });
  a.c.setTransform(a.d, 0, 0, a.d, 0, 0); a.c.clearRect(0, 0, a.w, a.h); a.draw(a.c, s); s.tap = false;
}
const ticks = $$("#ticks button"); ticks.forEach((b, i) => { b.onclick = () => api.go(posters[i].id); });
let wp = 0, shownTick = -1;
function drawWork(vh, dt, t) {
  const goal = clamp(-work.getBoundingClientRect().top / stride(work, posters.length), 0, posters.length - 1); wp = calm ? Math.round(goal) : Math.abs(goal - wp) < .0004 ? goal : mix(wp, goal, .2); active = Math.round(wp); if (active !== shownTick) { shownTick = active; ticks.forEach((b, i) => b.setAttribute("aria-current", i === active)); }
  posters.forEach((el, i) => { const k = i ? smooth(wp - (i - 1), .3, .97) : 1, covered = i < posters.length - 1 && smooth(wp - i, .3, .97) >= 1; el.style.visibility = k <= 0 || covered ? "hidden" : "visible"; if (i) el.style.clipPath = k >= 1 ? "none" : wipes[i](k); el.inert = i !== active; if (k > 0 && !covered) { el.style.setProperty("--in", i ? smooth(k, .3, 1).toFixed(3) : 1); drawArt(art[i], dt, t); } });
}

/* ==========================================================
   2. The lift
   ========================================================== */
const journey = $("journey"), tower = $("tower"), car = $("car"), dial = $("dial"), floors = $$(".floor"); let fp = 0, floor = -1;
function drawLift(vh) {
  const goal = clamp(-journey.getBoundingClientRect().top / stride(journey, 4), 0, 3); fp = calm ? Math.round(goal) : Math.abs(goal - fp) < .0004 ? goal : mix(fp, goal, .14);
  const i = Math.min(2, Math.floor(fp)), y = fp >= 3 ? 3 : i + smooth(fp - i, .22, .78), near = Math.abs(y - Math.round(y)); tower.style.transform = `translate3d(0,${(-(3 - y) * 100 / 4).toFixed(3)}%,0)`;
  car.style.setProperty("--open", smooth(1 - near * 9).toFixed(3)); car.style.setProperty("--jolt", (Math.sin(fp * 60) * smooth(near, 0, .1) * 1.5).toFixed(2) + "px"); journey.style.setProperty("--dawn", smooth(y, 1.6, 3).toFixed(3));
  const n = Math.round(y); if (n !== floor) { floor = n; dial.textContent = ["1", "2", "3", "R"][n]; floors.forEach(f => { const on = +f.dataset.floor === n; f.classList.toggle("on", on); f.querySelector(".floor-copy").inert = !on; }); $$("#panel button").forEach((b, k) => b.setAttribute("aria-pressed", k === n)); }
}
$$("#panel button").forEach((b, k) => { b.onclick = () => api.go(["job-ralph", "job-cluster", "job-synapse", "job-next"][k]); });
$$("[data-poke]").forEach(el => el.addEventListener("click", () => el.classList.toggle("poked")));

/* ==========================================================
   3. 3D scenes
   ========================================================== */
let stage, name, blocks, plane; const big = $("bigName"), rebuild = $("rebuild");
function start3d() {
  const { createStage, nameScene, blockScene, planeScene } = window.PortfolioStage;
  try { stage = createStage($("three"), low); } catch (e) { html.classList.add("no3d"); return; }
  stage.size(); name = stage.add(nameScene($("nameHost"))); blocks = stage.add(blockScene($("blockHost"))); plane = stage.add(planeScene($("planeHost"))); html.classList.add("ready");
  blocks.clear = () => { const c = document.querySelector(".skills-copy").getBoundingClientRect(), h = $("blockHost").getBoundingClientRect(); return c.right - 40 > h.left + h.width / 2 ? c.bottom - h.top : 0; }; blocks.pick(shownGroup); name.onready = () => buzz(18);
  rebuild.onclick = () => { if (name.messy) name.build(); else { name.shake(); buzz([12, 40, 24]); } askTilt(); };
  blocks.onover = i => { big.textContent = i ? i.skill.name : ""; $$("[data-skill].lit").forEach(e => e.classList.remove("lit")); if (i) { const c = $$("[data-skill]").find(e => e.dataset.skill === i.skill.name); if (c) c.classList.add("lit"); } };
  blocks.ontap = i => { blocks.onover(i); if (!i.slot) blocks.toss(i.skill.name); };
}
const groupBtns = $$("[data-group]"), lists = $$("[data-list]");
let shownGroup = 0;
function pick(g) { shownGroup = g; groupBtns.forEach(b => b.setAttribute("aria-pressed", +b.dataset.group === g)); lists.forEach(l => { l.hidden = +l.dataset.list !== g; }); if (blocks) blocks.pick(g); }
groupBtns.forEach(b => { b.onclick = () => pick(+b.dataset.group); });
$$("[data-skill]").forEach(e => { e.addEventListener("pointerenter", () => { if (!blocks) return; big.textContent = e.dataset.skill; blocks.over = blocks.items.find(i => i.skill.name === e.dataset.skill); }); e.addEventListener("pointerleave", () => { if (!blocks) return; big.textContent = ""; blocks.over = null; }); });

/* ==========================================================
   4. Play board
   ========================================================== */
startBoard($("flapBoard"));
startWall($("wall"));
const board = $("board"), bc = board.getContext("2d"), bs = { x: 0, y: 0, down: false, hover: false };
const bset = e => { const r = board.getBoundingClientRect(); bs.x = (e.clientX - r.left) / r.width * 960; bs.y = (e.clientY - r.top) / r.height * 512; };
board.addEventListener("pointerdown", e => { bset(e); bs.down = bs.hover = true; board.setPointerCapture(e.pointerId); e.preventDefault(); drawPlay(bc, { ...bs, t: clock, dt: 0 }); });
board.addEventListener("pointermove", e => { bset(e); bs.hover = true; if (bs.down) drawPlay(bc, { ...bs, t: clock, dt: 0 }); });
const lift = e => { bs.down = false; if (e.pointerType !== "mouse") bs.hover = false; }; board.addEventListener("pointerup", lift); board.addEventListener("pointercancel", lift); board.addEventListener("pointerleave", () => { if (!bs.down) bs.hover = false; });
const tabs = $$("[data-play]"), sets = $$("[data-tools]"), sws = $("swatches");
function setPlay(m) { play.mode = m; if (m !== "beats" && play.playing) toggleBeat(false); tabs.forEach(t => t.setAttribute("aria-pressed", t.dataset.play === m)); sets.forEach(t => { t.hidden = t.dataset.tools !== m; }); }
tabs.forEach(t => { t.onclick = () => setPlay(t.dataset.play); }); setPlay("doodle");
PALETTE.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--c", c); b.setAttribute("aria-label", ["Black", "Red", "Yellow", "Green", "Pink", "Purple"][i]); b.setAttribute("aria-pressed", c === play.colour); b.onclick = () => { play.colour = c; $$("button", sws).forEach(q => q.setAttribute("aria-pressed", q === b)); }; sws.append(b); });
$("penSize").oninput = e => { play.size = +e.target.value; }; $("dUndo").onclick = doodle.undo; $("dClear").onclick = doodle.clear; $("dSave").onclick = doodle.save; $("bugStart").onclick = startBugs; $("beatPlay").onclick = () => toggleBeat(); $("beatMix").onclick = shuffleBeat;
play.onchange = () => { $("beatPlay").textContent = play.playing ? "Stop" : "Play"; $("bugStart").textContent = play.running ? "Start again" : "Start"; $("bugScore").textContent = play.running ? `${play.score} fixed, ${Math.ceil(play.left)} seconds left` : play.score ? `You got ${play.score}. Your best is ${play.best}.` : play.best ? `Your best is ${play.best}.` : ""; }; play.onchange(); play.onhit = () => buzz(14);

/* ==========================================================
   5. Contact, links, small things
   ========================================================== */
const form = $("contactForm"), note = $("formNote");
$("copyEmail").onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(EMAIL); b.textContent = "Copied"; } catch (err) { getSelection().selectAllChildren($("emailLink")); b.textContent = "Selected"; } setTimeout(() => { b.textContent = "Copy"; }, 1800); };
form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
form.addEventListener("submit", e => {
  e.preventDefault(); const bad = $$("input,textarea", form).filter(f => { const no = !f.value.trim() || !f.checkValidity(); f.setAttribute("aria-invalid", no); return no; }); note.classList.toggle("bad", !!bad.length);
  if (bad.length) { note.textContent = bad[0].type === "email" && bad[0].value ? "That email looks a bit off. Mind checking it?" : "You missed a spot. Fill in the pink boxes."; bad[0].focus(); return; }
  if (plane) plane.send(); note.textContent = "Check your email app. It's all written, you just need to hit send.";
  const n = $("cName").value.trim(); setTimeout(() => { location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Message from " + n + " (via portfolio)")}&body=${encodeURIComponent($("cMessage").value.trim() + "\n\n--\nFrom: " + n + " <" + $("cEmail").value.trim() + ">")}`; }, calm ? 0 : 700);
});

// Headings slide up out of their own line, once
if (!calm && "IntersectionObserver" in window) {
  $$(".more h2, .wall h2, .about h2, .skills h2, .now h2, .play h2, .contact h2").forEach(h => { h.innerHTML = h.textContent.split(" ").map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" "); h.classList.add("rise"); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { h.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(h); });
  $$("[data-count]").forEach(b => { const end = +b.dataset.count, tail = b.textContent.replace(/\d+/, ""); new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(); (function tick(t) { const k = clamp((t - t0) / 900); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? tail : ""); if (k < 1) requestAnimationFrame(tick); })(t0); }, { threshold: .6 }).observe(b); });
}

/* ==========================================================
   6. Moving around. Anchors inside pinned scenes are points along the scroll
   ========================================================== */
const pinned = { ...Object.fromEntries(posters.map((p, i) => [p.id, [work, posters.length, i]])), "job-ralph": [journey, 4, 0], "job-cluster": [journey, 4, 1], "job-synapse": [journey, 4, 2], "job-next": [journey, 4, 3] };
const topOf = id => pinned[id] ? pinned[id][0].getBoundingClientRect().top + scrollY + pinned[id][2] * stride(pinned[id][0], pinned[id][1]) + 2 : $(id).getBoundingClientRect().top + scrollY + 1;
const api = {
  go(id) { scrollTo({ top: topOf(id), behavior: calm ? "auto" : "smooth" }); }, play: setPlay, shake() { if (name) { name.shake(); } },
  skill(n) { const g = GROUPS.findIndex(q => q.skills.some(s => s.name === n)); setTimeout(() => { pick(g); big.textContent = n; setTimeout(() => { if (big.textContent === n) big.textContent = ""; }, 5000); }, 900); }
};
startBot(api);
const cells = $$("#nav a[data-sec]"), secs = $$("main > section");
const tint = document.querySelector("meta[name=theme-color]"); let lastHere = "";
function markNav() { const y = innerHeight / 2; let here = ""; for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) here = s.id; } if (here !== lastHere) { lastHere = here; const s = $(here); if (s) tint.content = s.dataset.tint || "#ffb20f"; } cells.forEach(a => a.dataset.sec === (here === "more" ? "work" : here) ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
addEventListener("scroll", markNav, { passive: true }); markNav();

/* ==========================================================
   7. One loop for everything, drawing only what is on screen
   ========================================================== */
const burst = $("burst"); let clock = 0, last = performance.now(); const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
function frame(t) {
  requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; clock += dt; const vh = innerHeight;
  if (seen(work)) drawWork(vh, calm ? 0 : dt, clock); if (seen(journey)) drawLift(vh); if (!calm && seen(burst)) burst.style.transform = `rotate(${(burst.parentElement.getBoundingClientRect().top * .06 + clock * 4).toFixed(2)}deg)`; if (seen(board)) drawPlay(bc, { ...bs, t: clock, dt });
  if (stage) { stage.frame(dt, raw, clock); if (name.visible) { const m = name.messy ? "Put it back" : "Knock it over"; if (rebuild.textContent !== m) rebuild.textContent = m; } }
}
/* The page is up before any 3D is fetched. It then arrives in the background, or not at all if the visitor asked to save data */
function boot() {
  sizeArt(); pick(0); requestAnimationFrame(frame); if (navigator.connection && navigator.connection.saveData) { html.classList.add("no3d"); return; }
  const go = () => { if (window.PortfolioStage) return start3d(); const s = document.createElement("script"); s.src = "js/stage.js"; s.onload = start3d; s.onerror = () => html.classList.add("no3d"); document.head.append(s); }; "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 700 }) : setTimeout(go, 200);
}
// Sliding address bars fire "resize" constantly on phones. Only a real change in size is worth a new layout
let rw = innerWidth, rh = innerHeight, rt; addEventListener("resize", () => { if (touch && innerWidth === rw && Math.abs(innerHeight - rh) < 170) return; rw = innerWidth; rh = innerHeight; clearTimeout(rt); rt = setTimeout(() => { sizeArt(); if (stage) stage.size(); }, touch ? 120 : 0); });

/* Tilt a phone and the loose letters and blocks slide. iPhones ask first, Android doesn't need to */
let tilting = false; const lean = e => { if (e.gamma === null || !stage) return; const a = (screen.orientation && screen.orientation.angle) || 0, deg = a === 90 ? e.beta : a === 270 ? -e.beta : e.gamma, x = clamp(deg / 42, -1, 1); if (blocks.visible) blocks.tilt(x); if (name.visible && name.touched) name.tilt(x); };
function askTilt() { if (tilting || calm || !touch || !window.DeviceOrientationEvent) return; tilting = true; if (DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => { if (r === "granted") addEventListener("deviceorientation", lean); }).catch(() => { }); else addEventListener("deviceorientation", lean); }
if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) askTilt();

/* Keep Zeref's text box above the on-screen keyboard */
if (window.visualViewport) { const vv = visualViewport, up = () => { const k = Math.max(0, innerHeight - vv.height - vv.offsetTop); html.style.setProperty("--kb", (k > 90 ? k : 0) + "px"); }; vv.addEventListener("resize", up); vv.addEventListener("scroll", up); }
(document.fonts ? Promise.race([Promise.all([document.fonts.load('900 40px "Archivo"'), document.fonts.load('700 40px "Bricolage Grotesque"')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => { }).then(boot);
document.addEventListener("visibilitychange", () => { if (document.hidden && play.playing) toggleBeat(false); });

window.__pf = { go: id => scrollTo({ top: topOf(id), behavior: "instant" }), state: () => ({ poster: active, floor, messy: name && name.messy, dropping: name && name.dropping, dpr: stage && stage.dpr, inked: !doodle.isBlank(), slots: blocks ? blocks.items.filter(i => i.slot).length : 0 }), letter: i => { const q = name.items[i].mesh.position.clone().project(name.cam), r = name.host.getBoundingClientRect(); return [r.left + (q.x * .5 + .5) * r.width, r.top + (.5 - q.y * .5) * r.height]; } };
