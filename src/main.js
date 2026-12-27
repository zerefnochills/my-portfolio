import { createStage, nameScene, blockScene, planeScene } from "./stage.js";
import { POSTERS } from "./posters.js";
import { GROUPS } from "./skills.js";
import { play, PALETTE, doodle, startBugs, toggleBeat, shuffleBeat, drawPlay } from "./play.js";
import { startBot } from "./bot.js";
import { startBoard } from "./now.js";

const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)], html = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, EMAIL = "tech.deepakk@outlook.com";

/* ==========================================================
   1. Posters: each wipes over the last with its own shape
   ========================================================== */
const work = $("work"), posters = $$(".poster"), STEP = 1.35; // screens of scrolling per poster
const wipes = [null,
  k => `circle(${k * 150}% at 74% 58%)`,
  k => { const n = 7, p = ["0% 100%"]; for (let i = 0; i < n; i++) { const h = 100 - smooth(k, i * .09, .46 + i * .09) * 100; p.push(`${i / n * 100}% ${h}%`, `${(i + 1) / n * 100 + .05}% ${h}%`); } p.push("100% 100%"); return `polygon(${p.join(",")})`; },
  k => { const a = k * 230; return `polygon(100% 0%, ${100 - a}% 0%, 100% ${a}%)`; }];
let active = 0;
const art = posters.map(el => { const cv = el.querySelector("canvas"), st = { x: -1, y: -1, on: false, down: false, tap: false }; const set = e => { const r = cv.getBoundingClientRect(); st.x = e.clientX - r.left; st.y = e.clientY - r.top; }; el.addEventListener("pointermove", e => { set(e); st.on = true; }); el.addEventListener("pointerdown", e => { set(e); st.on = true; if (!e.target.closest("a,button")) st.tap = true; }); el.addEventListener("pointerleave", () => { st.on = false; }); return { el, cv, c: cv.getContext("2d"), st, draw: POSTERS[el.dataset.art] }; });
function sizeArt() { const d = Math.min(devicePixelRatio || 1, 1.75); art.forEach(a => { a.w = a.cv.clientWidth; a.h = a.cv.clientHeight; a.cv.width = a.w * d; a.cv.height = a.h * d; a.d = d; }); }
function drawArt(a, dt, t) {
  const tall = a.w < 860, s = a.st; Object.assign(s, { w: a.w, h: a.h, t, dt }, tall ? { ax: a.w * .1, ay: a.h * .54, aw: a.w * .8, ah: a.h * .3 } : { ax: a.w * .5, ay: a.h * .16, aw: a.w * .43, ah: a.h * .62 });
  if (a.el.dataset.art === "shikisynth") Object.assign(s, tall ? { ax: 10, aw: a.w - 20, ay: a.h * .6, ah: a.h * .4 } : { ax: a.w * .46, aw: a.w * .52, ay: a.h * .18, ah: a.h * .82 });
  a.c.setTransform(a.d, 0, 0, a.d, 0, 0); a.c.clearRect(0, 0, a.w, a.h); a.draw(a.c, s); s.tap = false;
}
const ticks = $$("#ticks button"); ticks.forEach((b, i) => { b.onclick = () => api.go(posters[i].id); });
let wp = 0, shownTick = -1;
function drawWork(vh, dt, t) {
  const goal = clamp(-work.getBoundingClientRect().top / (vh * STEP), 0, posters.length - 1); wp = calm ? Math.round(goal) : Math.abs(goal - wp) < .0004 ? goal : mix(wp, goal, .2); active = Math.round(wp); if (active !== shownTick) { shownTick = active; ticks.forEach((b, i) => b.setAttribute("aria-current", i === active)); }
  posters.forEach((el, i) => { const k = i ? smooth(wp - (i - 1), .3, .97) : 1, covered = i < 3 && smooth(wp - i, .3, .97) >= 1; el.style.visibility = k <= 0 || covered ? "hidden" : "visible"; if (i) el.style.clipPath = k >= 1 ? "none" : wipes[i](k); el.inert = i !== active; if (k > 0 && !covered) { el.style.setProperty("--in", i ? smooth(k, .3, 1).toFixed(3) : 1); drawArt(art[i], dt, t); } });
}

/* ==========================================================
   2. The lift
   ========================================================== */
const journey = $("journey"), tower = $("tower"), car = $("car"), dial = $("dial"), floors = $$(".floor"), FL = 1.25; let fp = 0, floor = -1;
function drawLift(vh) {
  const goal = clamp(-journey.getBoundingClientRect().top / (vh * FL), 0, 3); fp = calm ? Math.round(goal) : Math.abs(goal - fp) < .0004 ? goal : mix(fp, goal, .14);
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
  try { stage = createStage($("three")); } catch (e) { html.classList.add("no3d"); return; }
  stage.size(); name = stage.add(nameScene($("nameHost"))); blocks = stage.add(blockScene($("blockHost"))); plane = stage.add(planeScene($("planeHost"))); html.classList.add("ready");
  blocks.clear = () => document.querySelector(".skills-copy").getBoundingClientRect().bottom - $("skills").getBoundingClientRect().top; blocks.pick(0);
  rebuild.onclick = () => name.messy ? name.build() : name.shake();
  blocks.onover = i => { big.textContent = i ? i.skill.name : ""; $$("[data-skill].lit").forEach(e => e.classList.remove("lit")); if (i) { const c = $$("[data-skill]").find(e => e.dataset.skill === i.skill.name); if (c) c.classList.add("lit"); } };
  blocks.ontap = i => { blocks.onover(i); if (!i.slot) blocks.toss(i.skill.name); };
}
const groupBtns = $$("[data-group]"), lists = $$("[data-list]");
function pick(g) { groupBtns.forEach(b => b.setAttribute("aria-pressed", +b.dataset.group === g)); lists.forEach(l => { l.hidden = +l.dataset.list !== g; }); if (blocks) blocks.pick(g); }
groupBtns.forEach(b => { b.onclick = () => pick(+b.dataset.group); });
$$("[data-skill]").forEach(e => { e.addEventListener("pointerenter", () => { if (!blocks) return; big.textContent = e.dataset.skill; blocks.over = blocks.items.find(i => i.skill.name === e.dataset.skill); }); e.addEventListener("pointerleave", () => { if (!blocks) return; big.textContent = ""; blocks.over = null; }); });

/* ==========================================================
   4. Play board
   ========================================================== */
startBoard($("flapBoard"));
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
play.onchange = () => { $("beatPlay").textContent = play.playing ? "Stop" : "Play"; $("bugStart").textContent = play.running ? "Start again" : "Start"; $("bugScore").textContent = play.running ? `${play.score} fixed, ${Math.ceil(play.left)} seconds left` : play.score ? `You fixed ${play.score}. Your best is ${play.best}.` : play.best ? `Your best is ${play.best}.` : ""; }; play.onchange();

/* ==========================================================
   5. Contact, links, small things
   ========================================================== */
$$("[data-link]").forEach(a => { const u = a.dataset.link; if (/^https?:\/\//.test(u)) { a.href = u; a.hidden = false; } });
const form = $("contactForm"), note = $("formNote");
$("copyEmail").onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(EMAIL); b.textContent = "Copied"; } catch (err) { getSelection().selectAllChildren($("emailLink")); b.textContent = "Selected"; } setTimeout(() => { b.textContent = "Copy"; }, 1800); };
form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
form.addEventListener("submit", e => {
  e.preventDefault(); const bad = $$("input,textarea", form).filter(f => { const no = !f.value.trim() || !f.checkValidity(); f.setAttribute("aria-invalid", no); return no; }); note.classList.toggle("bad", !!bad.length);
  if (bad.length) { note.textContent = bad[0].type === "email" && bad[0].value ? "That email address looks incomplete. Check it and try again." : "Fill in the highlighted fields first."; bad[0].focus(); return; }
  if (plane) plane.send(); note.textContent = "Your email app should be open with the message ready. Press send there.";
  const n = $("cName").value.trim(); setTimeout(() => { location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Message from " + n + " (via portfolio)")}&body=${encodeURIComponent($("cMessage").value.trim() + "\n\n--\nFrom: " + n + " <" + $("cEmail").value.trim() + ">")}`; }, calm ? 0 : 700);
});

// Headings slide up out of their own line, once
if (!calm && "IntersectionObserver" in window) {
  $$(".about h2, .skills h2, .now h2, .play h2, .contact h2").forEach(h => { h.innerHTML = h.textContent.split(" ").map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" "); h.classList.add("rise"); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { h.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(h); });
  $$("[data-count]").forEach(b => { const end = +b.dataset.count, tail = b.textContent.replace(/\d+/, ""); new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(); (function tick(t) { const k = clamp((t - t0) / 900); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? tail : ""); if (k < 1) requestAnimationFrame(tick); })(t0); }, { threshold: .6 }).observe(b); });
}

/* ==========================================================
   6. Moving around. Anchors inside pinned scenes are points along the scroll
   ========================================================== */
const pinned = { "p-inkflow": [work, STEP, 0], "p-voyagemap": [work, STEP, 1], "p-paperpulse": [work, STEP, 2], "p-shikisynth": [work, STEP, 3], "job-ralph": [journey, FL, 0], "job-cluster": [journey, FL, 1], "job-synapse": [journey, FL, 2], "job-next": [journey, FL, 3] };
const topOf = id => pinned[id] ? pinned[id][0].getBoundingClientRect().top + scrollY + pinned[id][2] * pinned[id][1] * innerHeight + 2 : $(id).getBoundingClientRect().top + scrollY + 1;
const api = {
  go(id) { scrollTo({ top: topOf(id), behavior: calm ? "auto" : "smooth" }); }, play: setPlay, shake() { if (name) { name.shake(); } },
  skill(n) { const g = GROUPS.findIndex(q => q.skills.some(s => s.name === n)); setTimeout(() => { pick(g); big.textContent = n; setTimeout(() => { if (big.textContent === n) big.textContent = ""; }, 5000); }, 900); }
};
startBot(api);
const cells = $$("#nav a[data-sec]"), secs = $$("main > section");
function markNav() { const y = innerHeight / 2; let here = ""; for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) here = s.id; } cells.forEach(a => a.dataset.sec === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
addEventListener("scroll", markNav, { passive: true }); markNav();

/* ==========================================================
   7. One loop for everything, drawing only what is on screen
   ========================================================== */
const burst = $("burst"); let clock = 0, last = performance.now(); const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
function frame(t) {
  requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; clock += dt; const vh = innerHeight;
  if (seen(work)) drawWork(vh, calm ? 0 : dt, clock); if (seen(journey)) drawLift(vh); if (!calm && seen(burst)) burst.style.transform = `rotate(${(burst.parentElement.getBoundingClientRect().top * .06 + clock * 4).toFixed(2)}deg)`; if (seen(board)) drawPlay(bc, { ...bs, t: clock, dt });
  if (stage) { stage.frame(dt, raw, clock); if (name.visible) { const m = name.messy ? "Put it back" : "Shake it"; if (rebuild.textContent !== m) rebuild.textContent = m; } }
}
function boot() { sizeArt(); start3d(); pick(0); requestAnimationFrame(frame); }
addEventListener("resize", sizeArt);
(document.fonts ? Promise.race([document.fonts.load('900 40px "Archivo"'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => { }).then(boot);
document.addEventListener("visibilitychange", () => { if (document.hidden && play.playing) toggleBeat(false); });

window.__pf = { go: id => scrollTo({ top: topOf(id), behavior: "instant" }), state: () => ({ poster: active, floor, messy: name && name.messy, dropping: name && name.dropping, dpr: stage && stage.dpr, inked: !doodle.isBlank(), slots: blocks ? blocks.items.filter(i => i.slot).length : 0 }), letter: i => { const q = name.items[i].mesh.position.clone().project(name.cam), r = name.host.getBoundingClientRect(); return [r.left + (q.x * .5 + .5) * r.width, r.top + (.5 - q.y * .5) * r.height]; } };
