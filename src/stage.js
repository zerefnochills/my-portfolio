/* One renderer, several scenes. Each scene draws into the part of the window its section occupies. */
import * as THREE from "three";
import * as CANNON from "cannon-es";
import { GLYPHS } from "./glyphs.js";
import { GROUPS } from "./skills.js";
import { ICONS } from "./icons.js";
export const C = { gold: "#ffb20f", ink: "#17120d", paper: "#fff6e3", red: "#f0431f", pink: "#ff93c4", green: "#0a6b50", dusk: "#38204f" };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;

let LOW = false;
export function createStage(canvas, low) {
  LOW = low; const gl = new THREE.WebGLRenderer({ canvas, antialias: (devicePixelRatio || 1) < 2, alpha: true, powerPreference: "high-performance" });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.setScissorTest(true); gl.autoClear = false;
  let dpr = Math.min(devicePixelRatio || 1, low ? 1.5 : 2), blank = false, vw, vh, slow = 0, bad = 0; const scenes = [];
  function size() { vw = innerWidth; vh = canvas.clientHeight || innerHeight; gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); scenes.forEach(s => { s.layout(); s.at = null; }); }
  return {
    scenes, size, get dpr() { return dpr; },
    add(s) { scenes.push(s); s.layout(); return s; },
    frame(dt, raw, t) {
      slow = mix(slow, raw, .06); if (t > 3 && slow > 28 && ++bad > 45) { bad = 0; if (dpr > .8) { dpr = Math.max(.75, dpr * .8); size(); } }
      // Work out what changed first. If nothing did, keep the last picture and save the battery
      let draw = false, any = false; for (const s of scenes) { const r = s.host.getBoundingClientRect(); s.visible = r.bottom > 0 && r.top < vh && r.width > 0; if (!s.visible) { s.at = null; continue; } any = true; s.r = r; s.step(dt, t); if (s.dirty !== false || s.at !== r.top) draw = true; s.at = r.top; }
      if (!draw && (any || blank)) return; blank = !any; gl.setScissor(0, 0, vw, vh); gl.clear();
      for (const s of scenes) { if (!s.visible) continue; const r = s.r; gl.setViewport(r.left, vh - r.bottom, r.width, r.height); gl.setScissor(r.left, vh - r.bottom, r.width, r.height); gl.render(s.scene, s.cam); }
    }
  };
}

/* ---- Shared: a shallow box with gravity, seen straight on, with hard printed-looking shadows ---- */
function makeBox(host, wall, fov = 20) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 200), world = new CANNON.World({ gravity: new CANNON.Vec3(0, -16, 0) });
  world.allowSleep = true; world.solver.iterations = LOW ? 8 : 14; world.defaultContactMaterial.friction = .5; world.defaultContactMaterial.restitution = .16;
  const sun = new THREE.DirectionalLight("#fff", 3); sun.castShadow = true; sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048); sun.shadow.radius = 1; sun.shadow.bias = -.001; sun.shadow.autoUpdate = false; scene.add(sun, sun.target);
  const shade = new THREE.ShadowMaterial({ color: wall, opacity: 1 }), back = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), shade), floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), shade); back.receiveShadow = floor.receiveShadow = true; floor.rotation.x = -Math.PI / 2; scene.add(back, floor);
  const plane = (n, p) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.quaternion.setFromVectors(new CANNON.Vec3(0, 0, 1), new CANNON.Vec3(...n)); b.position.set(...p); world.addBody(b); return b; };
  const walls = { ground: plane([0, 1, 0], [0, 0, 0]), left: plane([1, 0, 0], [-9, 0, 0]), right: plane([-1, 0, 0], [9, 0, 0]), back: plane([0, 0, 1], [0, 0, -1]), front: plane([0, 0, -1], [0, 0, 1]) };
  const o = { host, scene, cam, world, sun, walls, items: [], w: 1, h: 1, ptr: null, held: null, over: null };
  // width: world units that must fit across; base: pixels to keep free under the floor
  o.fit = (width, depth, base = 0, tall = 0) => {
    const W = host.clientWidth || 1, H = host.clientHeight || 1; cam.aspect = W / H; let vh = Math.max(width / cam.aspect, tall * H / Math.max(1, H - base)); const D = vh / 2 / Math.tan(fov * Math.PI / 360);
    cam.position.set(0, vh / 2 - base / H * vh, D + depth / 2); cam.updateProjectionMatrix(); o.w = vh * cam.aspect; o.h = vh; o.home = cam.position.clone();
    back.position.z = -depth / 2 - .02; walls.left.position.x = -o.w / 2; walls.right.position.x = o.w / 2; walls.back.position.z = -depth / 2; walls.front.position.z = depth / 2;
    sun.position.set(-vh * .5, vh * 1.25, vh * 1.1); sun.target.position.set(0, vh * .3, 0); const q = Math.max(o.w, vh) * .75; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: .1, far: vh * 5 }); sun.shadow.camera.updateProjectionMatrix();
  };
  /* pointer: hover, grab, throw */
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), hit = new THREE.Vector3(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const aim = e => { const r = host.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); o.ptr = [v2.x, v2.y]; ray.setFromCamera(v2, cam); };
  const inv = new THREE.Matrix4(), lr = new THREE.Ray(), lp = new THREE.Vector3();
  const find = () => { // test each item's whole box, so holes in letters can be grabbed too
    let best = null, near = 1e9; for (const i of o.items) { if (!i.mesh.geometry.boundingBox) i.mesh.geometry.computeBoundingBox(); lr.copy(ray.ray).applyMatrix4(inv.copy(i.mesh.matrixWorld).invert()); if (lr.intersectBox(i.mesh.geometry.boundingBox, lp)) { const d = lp.applyMatrix4(i.mesh.matrixWorld).distanceTo(ray.ray.origin); if (d < near) { near = d; best = i; } } } return best;
  };
  host.addEventListener("pointermove", e => { aim(e); if (o.held) { ray.ray.intersectPlane(pl, hit); o.held.to = [hit.x, Math.max(.2, hit.y)]; } else { const f = find(); if (f !== o.over) { o.over = f; o.onover && o.onover(f); } host.style.cursor = f ? "grab" : ""; } });
  host.addEventListener("pointerdown", e => { aim(e); const f = find(); if (!f) return; if (e.pointerType !== "mouse" && !o.touchGrab) { o.ontap && o.ontap(f); return; } e.preventDefault(); host.setPointerCapture(e.pointerId); ray.ray.intersectPlane(pl, hit); o.held = { item: f, to: [hit.x, hit.y], off: [f.body.position.x - hit.x, f.body.position.y - hit.y], moved: 0 }; o.items.forEach(i => i.body.wakeUp()); host.style.cursor = "grabbing"; o.touched = true; });
  const drop = () => { if (!o.held) return; if (o.held.moved < .15) o.ontap && o.ontap(o.held.item); o.held = null; host.style.cursor = ""; };
  host.addEventListener("pointerup", drop); host.addEventListener("pointercancel", drop); host.addEventListener("pointerleave", () => { o.ptr = null; if (!o.held && o.over) { o.over = null; o.onover && o.onover(null); } });
  // Tilting a phone tips the floor. Small wobbles are ignored so things can come to rest
  o.tilt = x => { if (Math.abs(x - (o.gx || 0)) < .07) return; o.gx = x; world.gravity.set(x * 17, -16, 0); o.items.forEach(i => { if (!i.slot) i.body.wakeUp(); }); };
  o.simulate = dt => {
    if (o.held) { const b = o.held.item.body, t = o.held.to, dx = t[0] + o.held.off[0] - b.position.x, dy = t[1] + o.held.off[1] - b.position.y; o.held.moved += Math.hypot(dx, dy) * .1; b.wakeUp(); b.velocity.set(clamp(dx * 13, -26, 26), clamp(dy * 13, -26, 26), -b.position.z * 8); b.angularVelocity.scale(.88, b.angularVelocity); }
    // shadows and physics only cost anything while something moves
    const busy = o.held || o.dropping || world.hasActiveBodies || o.items.some(i => i.slot); if (busy || !o.still) sun.shadow.needsUpdate = true; o.still = !busy; if (busy) world.step(1 / 60, dt, 3);
    for (const i of o.items) { i.mesh.position.copy(i.body.interpolatedPosition); i.mesh.quaternion.copy(i.body.interpolatedQuaternion); i.lift = mix(i.lift || 0, i === o.over && !o.held ? .3 : 0, .16); i.mesh.position.z += i.lift; }
    const p = o.ptr || [0, 0]; cam.position.x += (o.home.x + p[0] * o.w * .055 - cam.position.x) * .06; cam.position.y += (o.home.y + p[1] * o.h * .03 - cam.position.y) * .06; cam.lookAt(cam.position.x * .35, o.home.y, 0);
    const c = cam.position.x * 7 + cam.position.y * 13, lifted = o.items.reduce((a, i) => a + (i.lift || 0), 0); o.dirty = busy || Math.abs(c - (o.c || 0)) > .002 || Math.abs(lifted - (o.l || 0)) > .001 || o.fresh; o.c = c; o.l = lifted; o.fresh = false;
  };
  return o;
}
/* Flat, printed look: every face gets one solid colour, chosen by the way it points */
function paintFaces(g, front, top, side, under) {
  if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const n = g.attributes.normal, c = new Float32Array(n.count * 3), q = [front, top, side, under].map(x => new THREE.Color(x));
  for (let i = 0; i < n.count; i++) { const k = Math.abs(n.getZ(i)) > .7 ? q[0] : n.getY(i) > .5 ? q[1] : n.getY(i) < -.5 ? q[3] : q[2]; c.set([k.r, k.g, k.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
}

/* ==========================================================
   Hero: the name as heavy letters
   ========================================================== */
export function nameScene(host) {
  const o = makeBox(host, "#d98e00"), D = .5, mat = new THREE.MeshBasicMaterial({ vertexColors: true }), word = "DEEPAKPANDEY"; o.touchGrab = true; o.ontap = i => { i.body.wakeUp(); i.body.velocity.set((Math.random() - .5) * 5, 11, 0); i.body.angularVelocity.set(0, 0, (Math.random() - .5) * 7); };
  const geo = {}; for (const ch in GLYPHS) {
    const p = new THREE.ShapePath(); for (const [t, ...a] of GLYPHS[ch].d) t === "M" ? p.moveTo(...a) : t === "L" ? p.lineTo(...a) : t === "Q" ? p.quadraticCurveTo(...a) : t === "C" ? p.bezierCurveTo(...a) : 0;
    const g = new THREE.ExtrudeGeometry(p.toShapes(false), { depth: D, bevelEnabled: false, curveSegments: 14 }); g.translate(-GLYPHS[ch].w / 2, -.5, -D / 2); geo[ch] = [paintFaces(g.clone(), C.ink, C.pink, C.red, "#8f1f0a"), paintFaces(g, C.red, C.pink, C.ink, C.ink)];
  }
  for (const [k, ch] of [...word].entries()) { const mesh = new THREE.Mesh(geo[ch][k < 6 ? 0 : 1], mat); mesh.castShadow = true; o.scene.add(mesh); const w = GLYPHS[ch].w, body = new CANNON.Body({ mass: w * 2, shape: new CANNON.Box(new CANNON.Vec3(w / 2, .5, D / 2)), linearDamping: .04, angularDamping: .16, sleepSpeedLimit: .25, sleepTimeLimit: .5 }); o.world.addBody(body); o.items.push({ mesh, body, w }); }
  let rows = [], t0 = -1;
  function plan() { // two rows of six, or four rows of three on tall screens
    const n = host.clientWidth / host.clientHeight < .8 ? 3 : 6, gap = .13; rows = []; for (let i = 0; i < 12; i += n) { const it = o.items.slice(i, i + n); rows.push({ it, w: it.reduce((a, b) => a + b.w, 0) + gap * (n - 1) }); }
    const W = Math.max(...rows.map(r => r.w)); rows.forEach((r, k) => { let x = -r.w / 2; const y = (rows.length - 1 - k) + .5; r.it.forEach((it, j) => { it.home = [x + it.w / 2, y]; x += it.w + gap; it.delay = (rows.length - 1 - k) * .28 + j * .06; }); }); return W;
  }
  o.build = () => { o.touched = false; o.gx = 0; o.world.gravity.set(0, -16, 0); t0 = o.time || 0; o.dropping = true; o.items.forEach(i => { i.body.type = CANNON.Body.KINEMATIC; i.body.velocity.setZero(); i.body.angularVelocity.setZero(); i.spin = (Math.random() - .5) * 1.4; i.from = [i.body.position.x, i.body.position.y, i.body.quaternion.clone()]; }); };
  let first = true, last = "";
  o.layout = () => { const key = host.clientWidth + "x" + host.clientHeight; if (key === last) return; last = key; const W = plan(); o.fit(W / .92, 1.7, 0, rows.length / (rows.length > 2 ? .56 : .64)); if (first) o.items.forEach(i => i.body.position.set(i.home[0], o.h + 3 + i.home[1], 0)); first = false; o.build(); };
  o.step = (dt, t) => {
    o.time = t; if (t0 < 0) t0 = t;
    if (o.dropping) { let done = true; for (const i of o.items) { const k = clamp((t - t0 - i.delay) / .62), e = k * k * (2.2 - 1.2 * k), b = i.body; if (k < 1) done = false; b.position.set(mix(i.from[0], i.home[0], e), mix(i.from[1], i.home[1], e), 0); const q = new CANNON.Quaternion(); q.setFromEuler(0, 0, i.spin * (1 - e) * (i.from[1] > o.h ? 1 : 0)); if (i.from[1] <= o.h) i.from[2].slerp(q, e, q); b.quaternion.copy(q); b.interpolatedPosition.copy(b.position); b.interpolatedQuaternion.copy(b.quaternion); }
      if (done) { o.dropping = false; o.items.forEach(i => { i.body.type = CANNON.Body.DYNAMIC; i.body.velocity.setZero(); i.body.angularVelocity.setZero(); i.body.sleep(); }); o.onready && o.onready(); } }
    o.simulate(dt); o.messy = !o.dropping && o.items.some(i => Math.hypot(i.body.position.x - i.home[0], i.body.position.y - i.home[1]) > .35);
  };
  o.shake = () => { o.touched = true; o.items.forEach(i => { i.body.wakeUp(); i.body.velocity.set((Math.random() - .5) * 13, 8 + Math.random() * 8, 0); i.body.angularVelocity.set(0, 0, (Math.random() - .5) * 9); }); };
  return o;
}

/* ==========================================================
   Skills: a pile of blocks
   ========================================================== */
const TILE = [["#fff6e3", C.ink], [C.red, C.ink], [C.ink, C.gold], [C.pink, C.ink], ["#0a6b50", "#fff6e3"], ["#ffb20f", C.ink]];
export function blockScene(host) {
  const o = makeBox(host, "#d8a5f5"), S = 1, skills = GROUPS.flatMap((g, gi) => g.skills.map(s => ({ ...s, svg: ICONS[s.name], group: gi }))), N = 8, cell = 160;
  const cv = document.createElement("canvas"); cv.width = cv.height = N * cell; const c = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  skills.forEach((s, i) => { const x = (i % N) * cell, y = Math.floor(i / N) * cell, [bg, fg] = TILE[s.group]; c.fillStyle = bg; c.fillRect(x, y, cell, cell); const im = new Image(); im.onload = () => { const t = document.createElement("canvas"); t.width = t.height = cell; const q = t.getContext("2d"), k = Math.min(cell / im.width, cell / im.height) * .62; q.drawImage(im, (cell - im.width * k) / 2, (cell - im.height * k) / 2, im.width * k, im.height * k); q.globalCompositeOperation = "source-in"; q.fillStyle = fg; q.fillRect(0, 0, cell, cell); c.drawImage(t, x, y); tex.needsUpdate = true; o.fresh = true; }; im.src = "data:image/svg+xml;utf8," + encodeURIComponent(s.svg); });
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true });
  skills.forEach((s, i) => { let g = new THREE.BoxGeometry(S, S, S); const uv = g.attributes.uv, u = (i % N) / N, v = 1 - (Math.floor(i / N) + 1) / N, m = .004; for (let k = 0; k < uv.count; k++) uv.setXY(k, u + m + uv.getX(k) * (1 / N - 2 * m), v + m + uv.getY(k) * (1 / N - 2 * m)); const n = g.attributes.normal, col = new Float32Array(n.count * 3); for (let k = 0; k < n.count; k++) { const q = Math.abs(n.getZ(k)) > .5 ? 1 : Math.abs(n.getY(k)) > .5 ? .86 : .7; col.set([q, q, q], k * 3); } g.setAttribute("color", new THREE.BufferAttribute(col, 3)); const mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; o.scene.add(mesh); const body = new CANNON.Body({ mass: 1, shape: new CANNON.Box(new CANNON.Vec3(S / 2, S / 2, S / 2)), angularDamping: .2, linearDamping: .05, sleepSpeedLimit: .3, sleepTimeLimit: .4 }); o.world.addBody(body); o.items.push({ mesh, body, skill: s }); });
  let last = "", poured = false; o.group = -1; o.touchGrab = false;
  const scatter = () => { o.items.forEach((i, k) => { i.body.type = CANNON.Body.DYNAMIC; i.body.position.set((Math.random() - .5) * (o.w - 2), o.h + 1 + k * .42, (Math.random() - .5) * .9); i.body.quaternion.setFromEuler(Math.random() * 6, Math.random() * 6, Math.random() * 6); i.body.velocity.setZero(); i.body.angularVelocity.setZero(); i.body.wakeUp(); }); if (o.group >= 0) o.pick(o.group); };
  o.layout = () => { const k = host.clientWidth + "x" + host.clientHeight; if (k === last) return; last = k; const px = Math.min(85, Math.sqrt(.42 * host.clientWidth * host.clientHeight / 31)); o.fit(host.clientWidth / px, 2.6); // blocks sized so the pile fills under half the space
    if (poured) scatter(); };
  o.pick = g => { if (!poured) { o.group = g; return; } // the chosen group floats out and lines up; the rest stay in the pile
    o.group = g; const L = o.items.filter(i => i.skill.group === g), cols = Math.max(1, Math.min(L.length, Math.floor((o.w - 1) / 1.35))), rows = Math.ceil(L.length / cols), under = o.clear ? o.clear() : 0, mid = Math.max(rows * .68 + .4, o.h * (1 - (under + 26) / host.clientHeight) - ((rows - 1) / 2 * 1.35 + (under ? .75 : 1.25)));
    o.items.forEach(i => { i.slot = null; i.mesh.castShadow = true; i.body.wakeUp(); if (i.body.type !== CANNON.Body.DYNAMIC) { i.body.type = CANNON.Body.DYNAMIC; i.body.collisionResponse = true; } });
    L.forEach((i, k) => { const r = Math.floor(k / cols), n = r === rows - 1 ? L.length - r * cols : cols; i.slot = [(k % cols - (n - 1) / 2) * 1.35, mid + ((rows - 1) / 2 - r) * 1.35, 1.2, k * .035]; i.start = o.time || 0; i.body.type = CANNON.Body.KINEMATIC; i.body.collisionResponse = false; i.mesh.castShadow = false; i.body.velocity.setZero(); i.body.angularVelocity.setZero(); });
  };
  const flat = new CANNON.Quaternion(), tq = new CANNON.Quaternion();
  o.step = (dt, t) => {
    o.time = t; if (!poured) { poured = true; scatter(); }
    for (const i of o.items) if (i.slot) { const b = i.body, k = clamp((t - i.start - i.slot[3]) * 2) * .13, over = i === o.over ? .22 : 0; b.position.x += (i.slot[0] - b.position.x) * k; b.position.y += (i.slot[1] + Math.sin(t * 1.6 + i.slot[3] * 30) * .05 - b.position.y) * k; b.position.z += (i.slot[2] + over * 3 - b.position.z) * k; tq.setFromEuler(o.ptr ? -o.ptr[1] * .3 : 0, o.ptr ? o.ptr[0] * .45 : Math.sin(t * .7) * .2, 0); b.quaternion.slerp(tq, k, flat); b.quaternion.copy(flat); }
    o.simulate(dt); for (const i of o.items) if (i.slot) { i.mesh.position.copy(i.body.position); i.mesh.quaternion.copy(i.body.quaternion); }
    for (const i of o.items) if (i.body.position.y < -2) i.body.position.set(0, o.h, 0);
  };
  o.toss = name => { const i = o.items.find(q => q.skill.name === name); if (i && !i.slot) { i.body.wakeUp(); i.body.velocity.set((Math.random() - .5) * 3, 13, 1); i.body.angularVelocity.set(4, 3, 5); } };
  return o;
}

/* ==========================================================
   Contact: a paper plane that chases the pointer
   ========================================================== */
export function planeScene(host) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 100), P = [[0, 0, 1.5], [-1, .12, -1], [-.16, .12, -1], [0, -.42, -1], [.16, .12, -1], [1, .12, -1]], F = [[0, 1, 2, "#ffffff"], [0, 5, 4, "#f7e4c8"], [0, 2, 3, "#e3c49c"], [0, 3, 4, "#c99f6f"]], pos = [], col = [];
  for (const [a, b, c, h] of F) { const k = new THREE.Color(h); for (const i of [a, b, c]) { pos.push(...P[i]); col.push(k.r, k.g, k.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); scene.add(m);
  const o = { host, scene, cam, sent: -9 }; let W = 1, H = 1, ptr = null; const p = new THREE.Vector3(-3, 1, 0), v = new THREE.Vector3(2, 0, 0), look = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), trail = [];
  const lm = new THREE.LineBasicMaterial({ color: C.ink }), tg = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(60 * 2 * 3), 3)), line = new THREE.LineSegments(tg, lm); line.frustumCulled = false; scene.add(line);
  o.layout = () => { cam.aspect = host.clientWidth / host.clientHeight; cam.position.z = 16; cam.updateProjectionMatrix(); H = 2 * 16 * Math.tan(14 * Math.PI / 180); W = H * cam.aspect; m.scale.setScalar(W < 7 ? .5 : .85); };
  addEventListener("pointermove", e => { if (!o.visible) return; const r = host.getBoundingClientRect(); ptr = [((e.clientX - r.left) / r.width - .5) * W, (.5 - (e.clientY - r.top) / r.height) * H]; }, { passive: true });
  o.step = (dt, t) => {
    const since = t - o.sent, a = t * .75, goal = since < 2.6 ? [W * 1.4, H * .9] : ptr ? [ptr[0] + Math.cos(a * 2) * 1.3, ptr[1] + Math.sin(a * 2) * .9] : [Math.sin(a) * W * .36, H * .16 + Math.sin(a * 2) * H * .2]; if (since > 2.6 && since < 2.7) p.set(-W * .7, 0, 0);
    v.x += (clamp((goal[0] - p.x) * 1.5, -11, 11) - v.x) * Math.min(1, dt * 2.8); v.y += (clamp((goal[1] - p.y) * 1.5, -9, 9) - v.y) * Math.min(1, dt * 2.8); v.z = Math.sin(a * 1.3) * 1.4; p.addScaledVector(v, dt); p.z = clamp(p.z, -2, 2); m.position.copy(p); look.copy(p).add(v); m.up.copy(up); m.lookAt(look); m.rotateZ(clamp(-v.x * .05, -.7, .7));
    trail.push(p.x, p.y, p.z); if (trail.length > 360) trail.splice(0, 3); const q = tg.attributes.position; for (let i = 0; i < 60; i++) { const k = i * 6, on = k + 3 < trail.length; for (let j = 0; j < 6; j++) q.array[i * 6 + j] = on ? trail[k + j] : p.getComponent(j % 3); } q.needsUpdate = true;
  };
  o.send = () => { o.sent = o.now; }; const st = o.step; o.step = (d, t) => { o.now = t; st(d, t); }; return o;
}

window.PortfolioStage = { createStage, nameScene, blockScene, planeScene };
