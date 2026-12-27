/* What the screen shows. Every mode draws into the same 960 x 512 canvas.
   s = { t, dt, x, y, down, hover, lookX, lookY, mood, energy, text, skill, group } */
export const AMBER = "#ffb469", BG = "#07080a", SOFT = "#c9cdd2", DIM = "#6e747c";
export const font = (c, w, px) => { c.font = `${w} ${px}px "Archivo", sans-serif`; };
const ease = t => 1 - Math.pow(1 - t, 3), TAU = Math.PI * 2;

/* ---- Zeref: a sphere of light points that leans towards the pointer ---- */
const PTS = 820, orb = [...Array(PTS)].map((_, i) => { const y = 1 - 2 * (i + .5) / PTS, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), st = { e: 0, sc: 0, lx: 0, ly: 0 };
function sphere(c, s, W, H) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  const text = s.text && s.text.trim(), cx = W / 2, cy = text ? 190 : H / 2, R = text ? 120 : 176;
  st.sc += ((s.mood === "open" ? 1 : 0) - st.sc) * .05; st.e += (s.energy - st.e) * .08; st.lx += (s.lookX - st.lx) * .07; st.ly += (s.lookY - st.ly) * .07;
  const a = s.t * .22 + st.lx * .9, b = st.ly * .6 + .25, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  for (let i = 0; i < PTS; i++) {
    const p = orb[i], wave = 1 + .055 * Math.sin(p[1] * 5 + s.t * 1.7) + .05 * Math.sin(p[0] * 7 - s.t * 1.2) + st.e * .3 * Math.sin(p[1] * 13 + s.t * 11) + st.sc * (.25 + .55 * Math.abs(Math.sin(i * 12.99)));
    let x = p[0] * wave, y = p[1] * wave, z = p[2] * wave; [x, z] = [x * ca + z * sa, z * ca - x * sa]; [y, z] = [y * cb - z * sb, z * cb + y * sb];
    const k = 2.6 / (2.6 - z), d = (z + 1.2) / 2.4; c.globalAlpha = Math.max(.1, Math.min(1, d * d * 1.5)); c.fillStyle = i % 6 ? "#e6e9ec" : AMBER; const q = 2 + d * 3.6; c.fillRect(cx + st.lx * 26 + x * R * k - q / 2, cy + st.ly * 14 + y * R * k - q / 2, q, q);
  }
  c.globalAlpha = 1;
  if (text) { font(c, 500, 40); c.fillStyle = SOFT; let l = text.replace(/\s+/g, " "); while (c.measureText(l).width > 830) l = l.slice(1); const w = c.measureText(l).width; c.fillText(l, W / 2 - w / 2, 432); if (s.t % 1 < .55) { c.fillStyle = AMBER; c.fillRect(W / 2 + w / 2 + 8, 398, 3, 42); } }
}

/* ---- InkFlow ---- */
const ink = [];
function inkflow(c, s, W, H) {
  c.fillStyle = "#efeeea"; c.fillRect(0, 0, W, H); c.fillStyle = "#e4e2dc"; c.fillRect(0, 0, 190, H); c.fillStyle = "#1c1d20"; font(c, 600, 22); c.fillText("Notes", 28, 50); font(c, 400, 18);
  ["App idea", "Meeting", "Sketches", "Reading"].forEach((n, i) => { if (!i) { c.fillStyle = "#d3d0c8"; c.beginPath(); c.roundRect(14, 74, 162, 38, 7); c.fill(); } c.fillStyle = i ? "#6a6b6e" : "#1c1d20"; c.fillText(n, 28, 99 + i * 44); });
  c.strokeStyle = "#dcdad3"; c.lineWidth = 1; for (let y = 134; y < H; y += 54) { c.beginPath(); c.moveTo(230, y); c.lineTo(W - 40, y); c.stroke(); }
  c.fillStyle = "#1c1d20"; font(c, 600, 34); c.fillText("App idea", 230, 78);
  c.strokeStyle = "#23324f"; c.lineCap = c.lineJoin = "round"; const n = (s.t * 150) % 1500;
  for (let i = 1, px, py, pr = -1; i < Math.min(n, 960); i++) { const row = Math.floor(i / 320), k = i % 320, x = 236 + k * 1.72 + Math.sin(k * .37) * 7, y = 126 + row * 54 - Math.abs(Math.sin(k * .19 + row * 2)) * 24 * (.5 + .5 * Math.abs(Math.sin(k * .05))) + Math.sin(k * .8) * 3; if (row === pr && k % 74 < 63) { c.lineWidth = 1.6 + 1.5 * Math.abs(Math.sin(k * .37 + 1)); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); } px = x; py = y; pr = row; }
  const k = Math.min(1, Math.max(0, (n - 480) / 800)); c.strokeStyle = "#7a4a18"; c.lineWidth = 2; for (let q = 0; q < 5; q++) { c.beginPath(); for (let a = 0; a <= k * TAU; a += .05) { const r = (44 + q * 9) + 22 * Math.cos(a * 5 + q * .15); c.lineTo(790 + Math.cos(a) * r, 385 + Math.sin(a) * r); } c.stroke(); }
  if (s.hover) { const l = ink[ink.length - 1]; if (!l || s.t - l.t > .12) ink.push({ t: s.t, p: [[s.x, s.y]] }); else { l.p.push([s.x, s.y]); l.t = s.t; } }
  while (ink.length && s.t - ink[0].t > 6) ink.shift();
  c.strokeStyle = "#101114"; for (const l of ink) { c.globalAlpha = Math.min(1, (6 - (s.t - l.t)) / 1.5); for (let i = 1; i < l.p.length; i++) { const p = l.p[i - 1], q = l.p[i]; c.lineWidth = Math.max(1.6, 6.5 - Math.hypot(q[0] - p[0], q[1] - p[1]) * .12); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } } c.globalAlpha = 1;
}

/* ---- VoyageMap: contour lines computed from a height field ---- */
const stops = [[120, 392], [286, 214], [470, 330], [640, 168], [842, 286]]; let was = false, topo;
function field(x, y) { return Math.sin(x * .0075 + 1) * Math.cos(y * .011) + .6 * Math.sin(x * .017 + y * .009) + .4 * Math.cos(y * .023 - x * .006 + 2); }
function contours(W, H) {
  topo = document.createElement("canvas"); topo.width = W; topo.height = H; const c = topo.getContext("2d"); c.fillStyle = "#0d1114"; c.fillRect(0, 0, W, H); const g = 8, L = (a, b, v) => (v - a) / (b - a);
  for (let v = -1.6, n = 0; v < 1.8; v += .13, n++) { c.strokeStyle = n % 4 ? "rgba(150,170,175,.2)" : "rgba(170,195,200,.42)"; c.lineWidth = n % 4 ? 1 : 1.6; c.beginPath(); for (let x = 0; x < W; x += g) for (let y = 0; y < H; y += g) { const a = field(x, y), b = field(x + g, y), d = field(x + g, y + g), e = field(x, y + g), p = []; if (a < v !== b < v) p.push([x + g * L(a, b, v), y]); if (b < v !== d < v) p.push([x + g, y + g * L(b, d, v)]); if (e < v !== d < v) p.push([x + g * L(e, d, v), y + g]); if (a < v !== e < v) p.push([x, y + g * L(a, e, v)]); if (p.length > 1) { c.moveTo(...p[0]); c.lineTo(...p[1]); } } c.stroke(); }
}
function voyagemap(c, s, W, H) {
  if (!topo) contours(W, H); c.drawImage(topo, 0, 0); if (s.down && !was && s.hover) { stops.push([s.x, s.y]); if (stops.length > 9) stops.shift(); } was = s.down;
  const seg = stops.slice(1).map((p, i) => Math.hypot(p[0] - stops[i][0], p[1] - stops[i][1])), L = seg.reduce((a, b) => a + b, 0), prog = (s.t * 170) % (L + 420);
  c.lineCap = "round"; c.lineWidth = 2; c.strokeStyle = "rgba(255,180,105,.28)"; c.setLineDash([3, 9]); c.beginPath(); stops.forEach(p => c.lineTo(...p)); c.stroke(); c.setLineDash([]);
  let left = prog, head = stops[0]; c.strokeStyle = AMBER; c.lineWidth = 3.5; c.beginPath(); c.moveTo(...stops[0]); for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]), a = stops[i], b = stops[i + 1]; head = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; c.lineTo(...head); left -= seg[i]; } c.stroke();
  let run = 0; stops.forEach((p, i) => { const on = prog >= run; run += seg[i] || 0; c.fillStyle = on ? AMBER : "#0d1114"; c.strokeStyle = on ? AMBER : "#aab4b8"; c.lineWidth = 2; c.beginPath(); c.arc(...p, 6, 0, TAU); c.fill(); c.stroke(); font(c, 500, 19); c.fillStyle = on ? "#f2e2cf" : "#8b969a"; c.fillText("Stop " + (i + 1), p[0] + 15, p[1] - 11); });
  const g = c.createRadialGradient(...head, 0, ...head, 46); g.addColorStop(0, "rgba(255,190,120,.6)"); g.addColorStop(1, "rgba(255,180,105,0)"); c.fillStyle = g; c.fillRect(head[0] - 46, head[1] - 46, 92, 92); c.fillStyle = "#fff"; c.beginPath(); c.arc(...head, 4.5, 0, TAU); c.fill();
}

/* ---- PaperPulse ---- */
const trails = { you: [], a: [], b: [] };
function paperpulse(c, s, W, H) {
  c.fillStyle = "#f3f3f1"; c.fillRect(0, 0, W, H); c.fillStyle = "#d2d3d2"; for (let x = 20; x < W; x += 32) for (let y = 16; y < H; y += 32) c.fillRect(x, y, 2, 2);
  c.strokeStyle = "#8a8d92"; c.lineWidth = 1.5; c.fillStyle = "#fff"; [[90, 90, 180, 92, "Sign up"], [390, 90, 180, 92, "Choose plan"], [690, 90, 180, 92, "Start"], [390, 330, 180, 92, "Ask for help"]].forEach(([x, y, w, h, t]) => { c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill(); c.stroke(); c.save(); c.fillStyle = "#1c1d20"; font(c, 500, 23); c.textAlign = "center"; c.fillText(t, x + w / 2, y + 54); c.restore(); });
  c.beginPath(); c.moveTo(270, 136); c.lineTo(390, 136); c.moveTo(570, 136); c.lineTo(690, 136); c.moveTo(480, 182); c.lineTo(480, 330); c.stroke();
  const t = s.t, who = [["a", "Mira", "#a3561a", 420 + Math.sin(t * .8) * 230 + Math.sin(t * 2.1) * 40, 265 + Math.sin(t * 1.6) * 70], ["b", "Kabir", "#2b5a72", 690 + Math.cos(t * .9) * 130, 330 + Math.sin(t * 1.9) * 90]]; if (s.hover) who.push(["you", "You", "#1c1d20", s.x, s.y]);
  for (const k in trails) { const w = who.find(q => q[0] === k); if (w) trails[k].push([w[3], w[4]]); if (trails[k].length > 80 || (!w && trails[k].length)) trails[k].shift(); }
  c.lineCap = c.lineJoin = "round"; for (const [k, col] of [["a", "#a3561a"], ["b", "#2b5a72"], ["you", "#1c1d20"]]) { c.strokeStyle = col; const T = trails[k]; for (let i = 1; i < T.length; i++) { c.globalAlpha = i / T.length; c.lineWidth = 3; c.beginPath(); c.moveTo(...T[i - 1]); c.lineTo(...T[i]); c.stroke(); } c.globalAlpha = 1; }
  for (const [, n, col, x, y] of who) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + 23); c.lineTo(x + 10, y + 15); c.lineTo(x + 20, y + 15); c.closePath(); c.fill(); font(c, 500, 18); const w = c.measureText(n).width; c.beginPath(); c.roundRect(x + 14, y + 22, w + 18, 27, 5); c.fill(); c.fillStyle = "#fff"; c.fillText(n, x + 23, y + 42); }
}

/* ---- ShikiSynth: a ribbon of fine strands ---- */
const amp = { a: 90, f: 2 };
function shikisynth(c, s, W, H) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H); const ga = s.hover ? Math.abs(H / 2 - s.y) * .75 + 18 : 84 + Math.sin(s.t * .8) * 30, gf = s.hover ? .8 + s.x / W * 5 : 1.8 + Math.sin(s.t * .3) * .5; amp.a += (ga - amp.a) * .08; amp.f += (gf - amp.f) * .08;
  c.lineWidth = 1.3; for (let k = 0; k < 34; k++) { const u = k / 33; c.strokeStyle = k % 11 === 5 ? AMBER : `rgba(${200 - u * 60},${206 - u * 30},${214},${.16 + .5 * Math.sin(u * Math.PI)})`; c.beginPath(); for (let x = -10; x <= W + 10; x += 9) { const e = Math.pow(Math.sin(Math.max(0, Math.min(1, x / W)) * Math.PI), 1.3); c.lineTo(x, H * .46 + (Math.sin(x / W * amp.f * TAU + s.t * 1.8 + u * 1.7) + .35 * Math.sin(x / W * amp.f * 2.3 * TAU - s.t * 2.4 + u * 3)) * amp.a * e * (.35 + u * .9)); } c.stroke(); }
  for (let i = 0; i < 80; i++) { const h = 3 + Math.abs(Math.sin(i * .41 + s.t * 3.7) * Math.cos(i * .17 - s.t * 1.6)) * amp.a * .5; c.fillStyle = i % 10 ? "#50565e" : AMBER; c.fillRect(42 + i * 11, H - 30 - h, 4, h); }
}

/* ---- Skill readout ---- */
const sk = { name: "", t0: 0 };
function skill(c, s, W, H) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H); const name = s.skill || s.group || ""; if (name !== sk.name) { sk.name = name; sk.t0 = s.t; } const k = ease(Math.min(1, (s.t - sk.t0) / .4));
  let f = s.skill ? 128 : 74; do { font(c, 500, f--); } while (c.measureText(name).width > 850); c.fillStyle = "#eceef0"; c.globalAlpha = k; c.fillText(name, 54 - (1 - k) * 40, H / 2 + f * .34); c.globalAlpha = 1;
  if (s.skill) { font(c, 400, 32); c.fillStyle = DIM; c.fillText(s.group, 56, H - 60); } c.fillStyle = AMBER; c.fillRect(56, 62, 60 + k * 90, 3);
}
export const MODES = { eyes: sphere, inkflow, voyagemap, paperpulse, shikisynth, skill };
