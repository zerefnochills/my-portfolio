import * as THREE from "three";
import { studio, lights } from "./studio.js";
import { buildDevice, CHIPS, SCREEN, KEY, W } from "./device.js";
import { MODES } from "./screens.js";
import { GROUPS } from "./skills.js";
import { play, PALETTE, doodle, startBugs, toggleBeat, shuffleBeat, drawPlay } from "./play.js";
import { startBot } from "./bot.js";
MODES.play = drawPlay;

const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, html = document.documentElement;
const phone = () => innerWidth <= 860;
const EMAIL = "tech.deepakk@outlook.com";

/* ==========================================================
   1. Page behaviour that never depends on 3D
   ========================================================== */

// Name: letters widen near the pointer and squeeze their neighbours, so each line keeps its length
const lines = $$("h1 [data-line]").map(el => {
  const text = el.textContent; el.textContent = "";
  return [...text].map(ch => { const s = document.createElement("span"); s.textContent = ch; el.append(s); return { el: s, w: calm ? 100 : 62, goal: 100, c: 0 }; });
});
const BASE = 100;
function nameTargets(x, y) {
  lines.forEach(L => {
    const box = L[0].el.parentElement.getBoundingClientRect(), near = x === null ? 0 : clamp(1 - Math.max(0, Math.abs(y - (box.top + box.height / 2)) - box.height / 2) / 160) * (x < box.right + 160 ? 1 : 0);
    const raw = L.map(l => { const r = l.el.getBoundingClientRect(), d = (x - (r.left + r.width / 2)) / (box.width / 6); return Math.exp(-d * d * .7); }), avg = raw.reduce((a, b) => a + b, 0) / L.length;
    L.forEach((l, i) => { l.goal = clamp(BASE + (raw[i] - avg) * 52 * near, 66, 125); });
  });
}
function drawName() { let busy = false; for (const L of lines) for (const l of L) if (Math.abs(l.goal - l.w) > .15) { l.w += (l.goal - l.w) * .13; l.el.style.fontVariationSettings = `"wdth" ${l.w.toFixed(1)}`; busy = true; } return busy; }

// Project links appear only once they point somewhere real
$$("[data-link]").forEach(a => { const u = a.dataset.link; if (/^https?:\/\//.test(u)) { a.href = u; a.hidden = false; } });

// Buttons and panels carry a light that follows the pointer
addEventListener("pointermove", e => { const b = e.target.closest && e.target.closest(".key,.lit"); if (b) { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); } }, { passive: true });

// Contact
const form = $("contactForm"), note = $("formNote"), msg = $("cMessage"), who = $("cName");
$("copyEmail").onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = "Copied"; } catch (err) { getSelection().selectAllChildren($("emailLink")); b.textContent = "Selected"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1800);
};
let typed = "", sentAt = -99;
form.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); typed = e.target.value; });
form.addEventListener("focusin", e => { if (e.target.value !== undefined) typed = e.target.value; });
form.addEventListener("submit", e => {
  e.preventDefault();
  const bad = $$("input,textarea", form).filter(f => { const no = !f.value.trim() || !f.checkValidity(); f.setAttribute("aria-invalid", no); return no; });
  note.classList.toggle("bad", !!bad.length);
  if (bad.length) { note.textContent = bad[0].type === "email" && bad[0].value ? "That email address looks incomplete. Check it and try again." : "Fill in the highlighted fields first."; bad[0].focus(); return; }
  sentAt = performance.now() / 1000; typed = "Message ready";
  note.textContent = "Your email app should be open with the message ready. Press send there.";
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Message from " + who.value.trim() + " (via portfolio)")}&body=${encodeURIComponent(msg.value.trim() + "\n\n--\nFrom: " + who.value.trim() + " <" + $("cEmail").value.trim() + ">")}`;
});

// Photo card leans towards the pointer
const card = $("idCard");
if (!calm) { card.addEventListener("pointermove", e => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.transform = `perspective(700px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg)`; card.style.setProperty("--gx", (x + .5) * 100 + "%"); card.style.setProperty("--gy", (y + .5) * 100 + "%"); }); card.addEventListener("pointerleave", () => { card.style.transform = ""; }); }

/* ==========================================================
   2. The scroll story: each [data-pose] block owns a pose
   ========================================================== */
const ALL = ["back", "battery", "board", "keys", "screen", "front"], only = (...k) => Object.fromEntries(ALL.map(n => [n, k.includes(n) ? 0 : 1]));
const base = { rx: 0, ry: 0, rz: 0, fx: 0, fy: 0, fz: 0, size: 1, ax: .46, ay: 0, max: 0, may: .47, msize: 1, mh: .5, ex: 0, ant: 0, pulse: 0, ...only(...ALL) };
const P = (o, parts) => ({ ...base, ...(parts || {}), ...o });
const work = (ry, rz) => P({ rx: -.06, ry, rz, fx: SCREEN.x, fy: SCREEN.y, fz: .3, size: 1.58, msize: 1.42, ax: .45 }, only("screen"));
const chip = i => P({ rx: -.5, ry: [.32, -.12, .26, -.2][i], rz: [.08, -.06, .1, -.05][i], fx: CHIPS[i][0] * .72, fy: CHIPS[i][1] * .72, size: 1.7, msize: 1.45, ax: .5, ex: 0 }, only("board"));
const POSES = {
  hero: P({ rx: -.16, ry: -.44, rz: .07, size: .84, ax: .6, ay: -.1, may: .03, msize: .98, mh: .38 }),
  about: P({ rx: .3, ry: -.86, rz: .1, ex: 1, size: .68, ax: .46, ay: -.08, msize: .66, may: .5, ant: .6 }),
  "work-0": work(-.3, .03), "work-1": work(.26, -.03), "work-2": work(-.22, -.03), "work-3": work(.24, .03),
  skills: P({ rx: -.78, ry: -.16, rz: .05, fx: 0, fy: .12, size: 1.0, msize: 1, ax: .47, ay: -.02 }, only("keys", "screen")),
  "job-0": chip(0), "job-1": chip(1), "job-2": chip(2), "job-3": chip(3),
  play: P({ rx: -.1, ry: -.16, rz: .02, size: .97, ax: .48, ay: -.02, msize: .98, may: .46 }),
  contact: P({ rx: -.06, ry: -.3, rz: -.04, size: .92, ax: .5, ay: -.1, may: .42, msize: .8, ant: 1 })
};
const blocks = $$("[data-pose]").map(el => ({ el, pose: el.dataset.pose, mode: el.dataset.screen || "eyes", mood: el.dataset.mood || "", group: el.dataset.group ? +el.dataset.group : -1 }));
const readLine = () => innerHeight * (phone() ? .72 : .5);
function index() {
  const y = readLine(), c = blocks.map(b => { const r = b.el.getBoundingClientRect(); return r.top + r.height / 2; });
  if (y <= c[0]) return 0; for (let i = 1; i < c.length; i++) if (y <= c[i]) return i - 1 + (y - c[i - 1]) / (c[i] - c[i - 1]); return c.length - 1;
}

const three = $("three"); let gl; const bot3d = { skill() { }, spin() { }, happy() { } };
try { gl = new THREE.WebGLRenderer({ canvas: three, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { html.classList.add("no3d"); }

/* Without WebGL the page is still complete; only the name effect runs */
if (!gl) { const tick = () => { if (drawName()) requestAnimationFrame(tick); }; tick(); addEventListener("pointermove", e => { nameTargets(e.clientX, e.clientY); requestAnimationFrame(tick); }, { passive: true }); }
else (document.fonts ? Promise.all(['500 40px "Archivo"', '600 40px "Archivo"'].map(f => document.fonts.load(f))) : Promise.resolve()).catch(() => { }).then(start);

function start() {
  /* ==========================================================
     3. Scene
     ========================================================== */
  const low = phone() || (navigator.hardwareConcurrency || 8) < 4;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 80), D = 16; cam.position.z = D;
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = !low; gl.shadowMap.type = THREE.PCFShadowMap;
  scene.environment = studio(gl); const { key: sun, warm } = lights(scene, low);
  const dev = buildDevice({ low }), holder = new THREE.Group(), pivot = new THREE.Group(); pivot.add(dev.root); holder.add(pivot); scene.add(holder);
  const ctx = dev.screenCanvas.getContext("2d");

  let dpr = Math.min(devicePixelRatio || 1, low ? 1.75 : 2), vw, vh, Vw, Vh;
  function size() { vw = innerWidth; vh = three.clientHeight || innerHeight; gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix(); Vh = 2 * D * Math.tan(15 * Math.PI / 180); Vw = Vh * cam.aspect; }
  size(); addEventListener("resize", size);

  /* ==========================================================
     4. Pointer: tilt, drag to spin, touch the screen, press keys
     ========================================================== */
  const ptr = { x: 0, y: 0, cx: -1, cy: -1, down: false, moved: 0, over: null }, ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const spin = { x: 0, y: 0, vx: 0, vy: 0, on: false }; let poke = 0, hovered = -1, uv = null;
  const passive = { passive: true }, busyUI = t => t.closest && t.closest("a,button,input,textarea,label,.copy,.nav,.zeref");
  addEventListener("pointermove", e => {
    if (spin.on) { const dx = e.clientX - ptr.cx, dy = e.clientY - ptr.cy; spin.y += dx * .009; spin.x += dy * .006; spin.vy = dx * .009; spin.vx = dy * .006; ptr.moved += Math.abs(dx) + Math.abs(dy); }
    ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; ptr.over = e.target; if (scrollY < innerHeight) nameTargets(e.clientX, e.clientY);
  }, passive);
  addEventListener("pointerdown", e => { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.over = e.target; ptr.moved = 0; if (busyUI(e.target)) return; ptr.down = true; uv = null; pick(); const n = now.name; if (hit && (n === "hero" || n === "about" || n === "contact" || (n === "play" && !uv))) { spin.on = true; html.classList.add("grabbing"); } if (n === "skills" && hovered >= 0) press(hovered, 1); }, passive);
  const up = () => { if (spin.on && ptr.moved < 6) { poke = 1; } spin.on = ptr.down = false; html.classList.remove("grabbing"); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up); document.addEventListener("pointerleave", () => { ptr.cx = -1; nameTargets(null); });

  let hit = false;
  function pick() {
    hit = false; uv = null; let h = -1;
    if (ptr.cx >= 0 && !(ptr.over && busyUI(ptr.over))) {
      v2.set(ptr.cx / vw * 2 - 1, 1 - ptr.cy / vh * 2); ray.setFromCamera(v2, cam);
      const n = now.name;
      if (n.startsWith("work") || n === "play") { const r = ray.intersectObject(dev.display)[0]; if (r) { uv = r.uv; hit = true; } }
      else if (n === "skills") { dev.caps.computeBoundingSphere(); const r = ray.intersectObject(dev.caps)[0]; if (r) { h = r.instanceId; hit = true; } }
      if (!hit && /hero|contact|about|play/.test(n)) hit = ray.intersectObjects([dev.parts.back, dev.parts.screen, dev.parts.front], true).length > 0;
    }
    if (h !== hovered) { hovered = h; hoverKey(h); }
    html.classList.toggle("can-grab", hit && !uv && /hero|about|contact|play/.test(now.name)); html.classList.toggle("can-draw", hit && !!uv); html.classList.toggle("can-press", h >= 0);
  }

  /* Keys <-> skill names in the text */
  const chips = $$("[data-skill]"), byName = Object.fromEntries(chips.map(c => [c.dataset.skill, c])); let linked = -1;
  function press(i, k = 1) { dev.keys[i].v -= .035 * k; if (dev.keys[i].group < 0) dev.keys.forEach((q, j) => setTimeout(() => { q.v += .03; q.glow = 1.6; }, Math.hypot(q.x - dev.keys[i].x, q.y - dev.keys[i].y) * 140)); }
  function hoverKey(i) { chips.forEach(c => c.classList.remove("lit")); if (i >= 0) { press(i, .8); const s = dev.skills[i]; if (s && byName[s.name]) byName[s.name].classList.add("lit"); } }
  chips.forEach(c => { const i = dev.skills.findIndex(s => s.name === c.dataset.skill); c.addEventListener("pointerenter", () => { linked = i; press(i); }); c.addEventListener("pointerleave", () => { linked = -1; }); });
  addEventListener("keydown", e => {
    if (now.name !== "skills" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || !/^[a-z]$/i.test(e.key)) return;
    const f = dev.skills.map((s, i) => [s, i]).filter(([s]) => s.name[0].toLowerCase() === e.key.toLowerCase()); f.forEach(([, i], k) => setTimeout(() => { dev.keys[i].v += .05; dev.keys[i].glow = 2; }, k * 60)); if (f.length) { typedSkill = f.map(([s]) => s.name).join(", "); typedAt = clock; }
  });
  let typedSkill = "", typedAt = -9;

  /* ==========================================================
     5. Exploded view labels
     ========================================================== */
  const calls = $$(".callout").map(el => ({ el, line: el.querySelector("i"), part: el.dataset.part, a: el.dataset.at.split(",").map(Number), dx: +el.dataset.dx, dy: +el.dataset.dy })), tmp = new THREE.Vector3(), layer = $("callouts");
  function drawCalls(k) {
    layer.style.opacity = k; layer.classList.toggle("on", k > .6); if (k <= 0) return;
    for (const c of calls) {
      tmp.set(...c.a); dev.parts[c.part].localToWorld(tmp).project(cam); const x = (tmp.x * .5 + .5) * vw, y = (.5 - tmp.y * .5) * vh, len = Math.hypot(c.dx, c.dy);
      c.el.style.transform = `translate(${x + c.dx}px,${y + c.dy}px)`; c.line.style.width = len + "px"; c.line.style.transform = `rotate(${Math.atan2(-c.dy, -c.dx)}rad)`;
    }
  }

  /* ==========================================================
     6. Frame
     ========================================================== */
  const now = { name: "hero", i: 0 }; let at = index(), clock = 0, last = performance.now(), slow = 0, drop = calm ? 1 : 0, tilt = { x: 0, y: 0 };
  const pad = $("pad"), zeref = $("zeref"); let aside = 0; let pinned = -1, pinnedAt = -9;
  bot3d.skill = name => { const i = dev.skills.findIndex(q => q.name === name); pinned = i; pinnedAt = clock; setTimeout(() => { dev.keys[i].v += .06; }, 700); };
  bot3d.spin = () => { spin.vy = .42; poke = 1; }; bot3d.happy = () => { poke = 1.6; };
  const cur = { ...POSES.hero }, OFF = { front: [3, 10, 7], screen: [0, 10, 3], keys: [0, -10, 3], board: [-3, -10, -1], battery: [10, -5, -3], back: [7, -10, -6] };
  const screenState = { t: 0, x: 0, y: 0, lookX: 0, lookY: 0 }; let rings = $$(".signal i"), slowFrames = 0, texSkip = 0;

  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = t; return; }
    const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; clock += dt; const k60 = dt * 60, follow = a => 1 - Math.pow(1 - a, k60);
    // Drop resolution, then shadows, if the device can't keep up
    slow = mix(slow, raw, .06); if (clock > 3 && slow > 27 && ++slowFrames > 40) { slowFrames = 0; if (dpr > .8) { dpr = Math.max(.75, dpr * .78); size(); } else if (gl.shadowMap.enabled) { gl.shadowMap.enabled = false; sun.castShadow = false; } }
    drawName();

    const goal = index(); at = calm ? Math.round(goal) : Math.abs(goal - at) < .0005 ? goal : mix(at, goal, follow(.11));
    const i = Math.min(blocks.length - 1, Math.floor(at)), j = Math.min(blocks.length - 1, i + 1), f = clamp((at - i - .2) / .6), e = f * f * (3 - 2 * f), A = POSES[blocks[i].pose], B = POSES[blocks[j].pose];
    for (const q in base) cur[q] = mix(A[q], B[q], e);
    const n = Math.round(at), b = blocks[n]; now.name = b.pose; now.i = n; if (html.dataset.scene !== b.pose) html.dataset.scene = b.pose;
    // The pulse runs from chip to chip as you move between jobs
    const J = blocks.findIndex(q => q.pose === "job-0"), jp = at - J; const R = [0, ...dev.route, 1]; const jq = clamp(jp + 1, 0, 5), ji = Math.min(4, Math.floor(jq)); dev.pulse(mix(R[ji], R[Math.min(5, ji + 1)], clamp((jq - ji - .1) / .8))); if (cur.front < .5) dev.glow.visible = false;

    /* pose */
    const m = phone(), S = (m ? Math.min(Vw * .94, Vh * cur.mh) * cur.msize : Math.min(Vw * .47, Vh * .86) * mix(cur.size, Math.min(cur.size, .95) * .52, aside)) / W;
    aside = mix(aside, !m && zeref.classList.contains("open") ? 1 : 0, follow(.09)); // make room for the chat
    if (!spin.on) { spin.x += spin.vx *= .95; spin.y += spin.vy *= .95; const back = follow(.035); spin.x -= spin.x * back; spin.y -= Math.sin(clamp(spin.y, -Math.PI, Math.PI) / 2) * 2 * back * .8; if (Math.abs(spin.y) > Math.PI) spin.y -= Math.sign(spin.y) * Math.PI * 2; }
    tilt.x = mix(tilt.x, ptr.y, follow(.06)); tilt.y = mix(tilt.y, ptr.x, follow(.06)); const live = calm ? 0 : 1, deep = b.pose === "hero" || b.pose === "contact" ? 1 : b.pose === "play" ? .12 : .45;
    drop = Math.min(1, drop + dt / 1.5); const d = 1 - Math.pow(1 - drop, 4);
    holder.position.set((m ? cur.max : mix(cur.ax, .15, aside)) * Vw / 2, (m ? cur.may : cur.ay) * Vh / 2 + Math.sin(clock * 1.1) * .07 * live + (1 - d) * 7, 0);
    holder.scale.set(S, S, S); holder.rotation.set(cur.rx + tilt.x * .16 * deep * live + spin.x, cur.ry + tilt.y * .3 * deep * live + spin.y + (1 - d) * -5, cur.rz + Math.sin(clock * .8) * .012 * live);
    pivot.position.set(-cur.fx, -cur.fy, -cur.fz);
    for (const p of ALL) { const o = cur[p], g = dev.parts[p], rest = dev.REST[p] * (1 + cur.ex * 5.2); g.visible = o < .985; const q = o * o; g.position.set(OFF[p][0] * q, OFF[p][1] * q, rest + OFF[p][2] * q); g.rotation.set(q * OFF[p][1] * .08, 0, q * OFF[p][0] * .12); }
    dev.setAntenna(cur.ant); dev.knob.rotation.z = -at * 1.3 - clock * .15 * live;
    dev.led.material.color.setScalar(.35 + .65 * (.5 + .5 * Math.sin(clock * 2.2)));
    // the warm light walks round the object as you scroll, so highlights slide along the edges
    warm.position.set(8, 2 + 3 * Math.sin(at * .7), 1.5 + 2 * Math.cos(at * .6));

    /* keys */
    pick(); const g = b.pose === "skills" ? b.group : -1; let moving = false;
    dev.keys.forEach((q, x) => { const wave = g === -2 && !calm ? Math.max(0, Math.sin(clock * 3 - q.col * .55 - q.row * .4)) * .05 : 0, on = x === hovered || x === linked, pin = x === pinned && clock - pinnedAt < 7; q.goal = (g >= 0 && q.group === g ? .07 : 0) + (pin ? .12 : 0) + wave - (on ? .09 : 0); q.glowGoal = on || pin ? 1.5 : g >= 0 ? (q.group === g ? 1.1 : .22) : .5 + wave * 9; q.glow += (q.glowGoal - q.glow) * follow(.14); if (Math.abs(q.glowGoal - q.glow) > .01) moving = true; q.v += (q.goal - q.z) * .16 * k60; q.v *= Math.pow(.74, k60); q.z = clamp(q.z + q.v * k60, -.09, .4); if (Math.abs(q.v) > .0004) moving = true; }); if (moving) dev.placeKeys();

    /* screen */
    const s = screenState; poke = Math.max(0, poke - dt); s.t = clock; s.dt = dt; s.down = ptr.down; s.hover = !!uv; if (uv) { s.x = uv.x * SCREEN.pw; s.y = (1 - uv.y) * SCREEN.ph; } s.energy = Math.min(1, poke) + (b.pose === "contact" && typed ? .12 : 0); s.mood = b.mood;
    tmp.set(SCREEN.x, SCREEN.y, .3); dev.parts.screen.localToWorld(tmp).project(cam); s.lookX = ptr.cx < 0 ? Math.sin(clock * .7) * .4 : clamp((ptr.x - tmp.x) * 1.3, -1, 1); s.lookY = ptr.cx < 0 ? 0 : clamp((ptr.y + tmp.y) * 1.3, -1, 1);
    s.text = b.pose === "contact" ? (typed || "") : ""; if (typed && b.pose === "contact" && clock - sentAt > 1e9) typed = "";
    const hk = hovered >= 0 ? hovered : linked >= 0 ? linked : clock - pinnedAt < 7 ? pinned : -1, hs = dev.skills[hk]; s.skill = hs ? hs.name : clock - typedAt < 2.2 ? typedSkill : hk >= 0 ? "Hi!" : ""; s.group = hs ? hs.groupTitle : g >= 0 ? GROUPS[g].title : s.skill ? "" : "Press a key";
    if (dev.parts.screen.visible && (!low || (texSkip ^= 1))) { ctx.save(); MODES[b.mode](ctx, s, SCREEN.pw, SCREEN.ph); ctx.restore(); dev.screenTex.needsUpdate = true; }

    // An invisible pad sits on the screen so fingers can draw without scrolling the page
    const padOn = b.pose === "play" && Math.abs(at - n) < .3; pad.style.display = padOn ? "block" : "none";
    if (padOn) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { tmp.set(SCREEN.x + q * 1.8, SCREEN.y + w * .92, .33); dev.parts.screen.localToWorld(tmp).project(cam); const X = (tmp.x * .5 + .5) * vw, Y = (.5 - tmp.y * .5) * vh; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } pad.style.transform = `translate(${x0}px,${y0}px)`; pad.style.width = x1 - x0 + "px"; pad.style.height = y1 - y0 + "px"; }
    drawCalls(m ? 0 : clamp(1 - Math.abs(at - 1) * 3.2));
    rings.forEach((r, k) => { if (b.pose === "contact" && !m) { tmp.set(2.2, 5.3, 0); dev.parts.back.localToWorld(tmp).project(cam); const q = calm ? (k + 1) / 4 : (clock * .45 + k / 3) % 1; r.style.transform = `translate(${(tmp.x * .5 + .5) * vw}px,${(.5 - tmp.y * .5) * vh}px) scale(${.15 + q * 1.5})`; r.style.opacity = (1 - q) * .8; } else r.style.opacity = 0; });
    gl.render(scene, cam);
    if (!html.classList.contains("ready")) html.classList.add("ready");
  }
  requestAnimationFrame(frame); setTimeout(() => lines.flat().forEach(l => { l.goal = BASE; }), 0);

  // For the tests
  window.__pc = { state: () => ({ at, scene: now.name, hovered, visible: ALL.filter(p => dev.parts[p].visible), dpr, slow }), poke: up, keyAt: i => { const q = dev.keys[i]; tmp.set(q.x, q.y, .45); dev.parts.keys.localToWorld(tmp).project(cam); return [(tmp.x * .5 + .5) * vw, (.5 - tmp.y * .5) * vh]; }, screenAt: (u, w) => { tmp.set(SCREEN.x + (u - .5) * 3.5, SCREEN.y + (w - .5) * 1.8, .33); dev.parts.screen.localToWorld(tmp).project(cam); return [(tmp.x * .5 + .5) * vw, (.5 - tmp.y * .5) * vh]; }, inked: () => !doodle.isBlank(), pixels: () => ctx.getImageData(0, 0, SCREEN.pw, SCREEN.ph).data.reduce((a, v, i) => (a * 31 + v * (i % 97)) % 1e9, 7) };
}

/* ==========================================================
   7. Nav
   ========================================================== */
const nav = $("nav"), links = $$("a[data-sec]", nav); let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY; if (Math.abs(y - lastY) > 8) { nav.classList.toggle("away", y > lastY && y > 200); lastY = y; }
  let here = ""; links.forEach(a => { const r = $(a.dataset.sec).getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) here = a.dataset.sec; }); links.forEach(a => a.dataset.sec === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}, { passive: true });

/* ==========================================================
   8. Fun zone controls and Zeref
   ========================================================== */
const tabs = $$("[data-play]"), sets = $$("[data-tools]"), sws = $("swatches");
function setPlay(m) { play.mode = m; if (m !== "beats" && play.playing) toggleBeat(false); tabs.forEach(t => t.setAttribute("aria-pressed", t.dataset.play === m)); sets.forEach(t => { t.hidden = t.dataset.tools !== m; }); }
tabs.forEach(t => { t.onclick = () => setPlay(t.dataset.play); }); setPlay("doodle");
PALETTE.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--c", c); b.setAttribute("aria-label", ["Black", "Red", "Ochre", "Green", "Blue", "Plum"][i]); b.setAttribute("aria-pressed", c === play.colour); b.onclick = () => { play.colour = c; $$("button", sws).forEach(q => q.setAttribute("aria-pressed", q === b)); }; sws.append(b); });
$("penSize").oninput = e => { play.size = +e.target.value; }; $("dUndo").onclick = doodle.undo; $("dClear").onclick = doodle.clear; $("dSave").onclick = doodle.save;
$("bugStart").onclick = startBugs; $("beatPlay").onclick = () => toggleBeat(); $("beatMix").onclick = shuffleBeat;
play.onchange = () => { $("beatPlay").textContent = play.playing ? "Stop" : "Play"; $("bugStart").textContent = play.running ? "Start again" : "Start"; $("bugScore").textContent = play.running ? `${play.score} fixed, ${Math.ceil(play.left)} seconds left` : play.score ? `You fixed ${play.score}. Your best is ${play.best}.` : play.best ? `Your best is ${play.best}.` : ""; }; play.onchange();
document.addEventListener("visibilitychange", () => { if (document.hidden && play.playing) toggleBeat(false); });

startBot({
  go(id) { const el = $(id); const r = el.getBoundingClientRect(), y = el.dataset.pose ? r.top + r.height / 2 - readLine() : r.top; scrollTo({ top: scrollY + y + (el.dataset.pose || id === "footer" ? 0 : 2), behavior: calm ? "auto" : "smooth" }); },
  play: setPlay, skill: n => bot3d.skill(n), spin: () => bot3d.spin(), happy: () => bot3d.happy()
});
