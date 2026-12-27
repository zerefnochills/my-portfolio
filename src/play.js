/* The play section: doodle, bug game, beat maker. All on one 960 x 512 canvas. */
import { font as F } from "./posters.js";
const AMBER = "#ffb20f", BG = "#17120d", SOFT = "#fff6e3", DIM = "#b9a88c", font = (c, w, px) => F(c, px, w >= 500 ? 900 : 500);
const W = 960, H = 512;
const COL = ["#17120d", "#f0431f", "#ffb20f", "#0a6b50", "#ff93c4", "#7a4fd0"];
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

export const play = { mode: "doodle", colour: COL[0], size: 14, score: 0, best: +(store.get("bugs_best") || 0), left: 0, running: false, playing: false, onchange() { }, onhit() { } };
export const PALETTE = COL;

/* ---- Doodle ---- */
const page = document.createElement("canvas"); page.width = W; page.height = H; const pg = page.getContext("2d");
let prev = null, mid = null, blank = true; const undo = [];
function wipe() { pg.fillStyle = "#fff6e3"; pg.fillRect(0, 0, W, H); blank = true; }
wipe();
export const doodle = {
  clear() { snap(); wipe(); }, isBlank: () => blank,
  undo() { const u = undo.pop(); if (u) { pg.putImageData(u, 0, 0); blank = !undo.length; } },
  save() { const c = document.createElement("canvas"); c.width = W; c.height = H + 64; const x = c.getContext("2d"); x.drawImage(page, 0, 0); x.fillStyle = "#17120d"; x.fillRect(0, H, W, 64); x.fillStyle = SOFT; font(x, 500, 24); x.fillText("Drawn on Deepak Pandey's website", 28, H + 41); const a = document.createElement("a"); a.download = "my-doodle.png"; a.href = c.toDataURL("image/png"); a.click(); }
};
function snap() { undo.push(pg.getImageData(0, 0, W, H)); if (undo.length > 12) undo.shift(); }
function drawDoodle(c, s) {
  if (s.down && s.hover) {
    if (!prev) { snap(); prev = mid = [s.x, s.y]; }
    const m = [(prev[0] + s.x) / 2, (prev[1] + s.y) / 2]; pg.strokeStyle = pg.fillStyle = play.colour; pg.lineWidth = play.size; pg.lineCap = pg.lineJoin = "round";
    pg.beginPath(); pg.moveTo(...mid); pg.quadraticCurveTo(prev[0], prev[1], m[0], m[1]); pg.lineTo(m[0] + .01, m[1]); pg.stroke(); prev = [s.x, s.y]; mid = m; blank = false;
  } else if (!s.down) prev = null;
  c.drawImage(page, 0, 0);
  if (blank) { c.fillStyle = "#17120d"; c.textAlign = "center"; font(c, 500, 64); c.fillText("Draw here", W / 2, H / 2 + 18); c.textAlign = "left"; }
  if (s.hover) { c.strokeStyle = play.colour; c.lineWidth = 1.5; c.beginPath(); c.arc(s.x, s.y, play.size / 2 + 4, 0, 7); c.stroke(); }
}

/* ---- Bug squash ---- */
let bugs = [], splats = [], spawn = 0, held = false;
export function startBugs() { bugs = []; splats = []; spawn = 0; play.score = 0; play.left = 30; play.running = true; play.onchange(); }
function bug(c, b, t) { // flat paper beetle: two wing cases, a head and six busy legs
  c.save(); c.translate(b.x, b.y); c.rotate(b.a + Math.PI / 2); c.scale(b.r / 40, b.r / 40); c.strokeStyle = "#17120d"; c.lineWidth = 6; c.beginPath();
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const w = Math.sin(t * 24 + i * 2 + k) * 7; c.moveTo(k * 16, -10 + i * 14); c.lineTo(k * 42, -16 + i * 19 + w); } c.stroke();
  c.fillStyle = "#17120d"; c.beginPath(); c.arc(0, -26, 15, 0, 7); c.fill(); for (const k of [-1, 1]) { c.fillStyle = b.col; c.beginPath(); c.moveTo(k * 2, -22); c.bezierCurveTo(k * 34, -24, k * 36, 30, k * 2, 42); c.fill(); c.fillStyle = "#17120d"; c.beginPath(); c.arc(k * 14, 8, 5, 0, 7); c.fill(); } c.restore();
}
function drawBugs(c, s) {
  c.fillStyle = "#17a27c"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(23,18,13,.12)"; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x += 40) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 16; y <= H; y += 40) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
  const tap = s.down && !held && s.hover; held = s.down;
  if (play.running) {
    const l = play.left; play.left = Math.max(0, l - s.dt); spawn -= s.dt;
    if (spawn <= 0 && bugs.length < 9) { const e = Math.random() * 4 | 0; bugs.push({ x: e === 0 ? -40 : e === 1 ? W + 40 : Math.random() * W, y: e === 2 ? -40 : e === 3 ? H + 40 : Math.random() * H, a: 0, tx: W * (.15 + Math.random() * .7), ty: H * (.2 + Math.random() * .6), r: 28 + Math.random() * 18, v: 90 + (30 - play.left) * 6 + Math.random() * 60, col: ["#ffb20f", "#f0431f", "#ff93c4", "#fff6e3"][Math.random() * 4 | 0] }); spawn = .25 + play.left / 45; }
    if (Math.ceil(l) !== Math.ceil(play.left)) play.onchange();
    if (play.left <= 0) { play.running = false; if (play.score > play.best) { play.best = play.score; store.set("bugs_best", play.best); } play.onchange(); }
  }
  bugs.forEach(b => { const dx = b.tx - b.x, dy = b.ty - b.y, w = Math.atan2(dy, dx); b.a += Math.atan2(Math.sin(w - b.a), Math.cos(w - b.a)) * .12; b.x += Math.cos(b.a) * b.v * s.dt; b.y += Math.sin(b.a) * b.v * s.dt; if (Math.hypot(dx, dy) < 34) { b.tx = 50 + Math.random() * (W - 100); b.ty = 90 + Math.random() * (H - 140); } });
  if (tap && play.running) { const i = bugs.findIndex(b => Math.hypot(b.x - s.x, b.y - s.y) < b.r + 26); if (i >= 0) { const b = bugs.splice(i, 1)[0]; splats.push({ x: b.x, y: b.y, col: b.col, t: s.t, p: [...Array(44)].map(() => [Math.random() * 6.28, 30 + Math.random() * 130]) }); play.score++; play.onhit(); play.onchange(); } }
  splats = splats.filter(p => s.t - p.t < .8); splats.forEach(p => { const k = (s.t - p.t) / .8, e = 1 - Math.pow(1 - k, 3); c.globalAlpha = 1 - k; c.fillStyle = p.col; p.p.forEach(([a, d]) => c.fillRect(p.x + Math.cos(a) * d * e, p.y + Math.sin(a) * d * e, 9, 9)); font(c, 500, 24); c.fillText("fixed", p.x + 22, p.y - 14 - k * 24); c.globalAlpha = 1; });
  bugs.forEach(b => bug(c, b, s.t)); c.fillStyle = BG;
  if (play.running) { font(c, 500, 40); c.fillText(String(play.score), 30, 56); c.textAlign = "right"; c.fillStyle = play.left < 6 ? "#fff6e3" : BG; c.fillText(Math.ceil(play.left) + "s", W - 30, 56); c.textAlign = "left"; }
  else { c.fillStyle = BG; c.fillRect(0, 116, W, 280); c.fillStyle = AMBER; font(c, 500, 74); c.fillText(play.score ? `${play.score} bugs fixed` : "Squash the bugs", 60, 252); c.fillStyle = SOFT; font(c, 400, 30); c.fillText(play.best ? `Best so far: ${play.best}. Tap to go again.` : "30 seconds. Tap to start.", 62, 312); if (tap) startBugs(); }
  if (s.hover) { c.strokeStyle = BG; c.lineWidth = 5; const q = s.down ? 15 : 22; c.beginPath(); c.arc(s.x, s.y, q, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(s.x + a * (q - 6), s.y + b * (q - 6)); c.lineTo(s.x + a * (q + 9), s.y + b * (q + 9)); } c.stroke(); }
}

/* ---- Beat maker: 4 sounds, 8 steps ---- */
const grid = ["10010010", "00100010", "10101011", "10000100"].map(r => [...r].map(Number)), GC = [AMBER, "#ff93c4", "#fff6e3", "#f0431f"];
let ac = null, nextT = 0, step = 0, shown = -1, heldB = false; const queue = [];
function sound(row, t) {
  const g = ac.createGain(); g.connect(ac.destination);
  if (row === 1 || row === 2) { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; const f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = row === 1 ? 1200 : 7000; n.connect(f); f.connect(g); g.gain.setValueAtTime(row === 1 ? .3 : .12, t); g.gain.exponentialRampToValueAtTime(.001, t + (row === 1 ? .16 : .05)); n.start(t); n.stop(t + .2); return; }
  const o = ac.createOscillator(); o.connect(g); if (row === 0) { o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); }
  else { o.type = "triangle"; o.frequency.value = [220, 261.6, 329.6, 392][step % 4]; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); } o.start(t); o.stop(t + .32);
}
export function toggleBeat(on = !play.playing) { play.playing = on; if (on) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); nextT = ac.currentTime + .06; step = 0; queue.length = 0; } play.onchange(); }
export function shuffleBeat() { grid.forEach((r, i) => r.forEach((_, k) => { r[k] = Math.random() < [.35, .25, .6, .35][i] ? 1 : 0; })); }
setInterval(() => { if (!play.playing) return; while (nextT < ac.currentTime + .15) { grid.forEach((r, i) => { if (r[step]) sound(i, nextT); }); queue.push([nextT, step]); step = (step + 1) % 8; nextT += .235; } }, 40);
function drawBeats(c, s) {
  c.fillStyle = BG; c.fillRect(0, 0, W, H); while (queue.length && ac && queue[0][0] <= ac.currentTime) shown = queue.shift()[1]; if (!play.playing) shown = -1;
  const cw = 106, ch = 106, ox = 58, oy = 46, hx = Math.floor((s.x - ox) / cw), hy = Math.floor((s.y - oy) / ch), ok = s.hover && hx >= 0 && hx < 8 && hy >= 0 && hy < 4;
  if (s.down && !heldB && ok) grid[hy][hx] ^= 1; heldB = s.down;
  grid.forEach((r, y) => r.forEach((v, x) => { const hit = shown === x, k = hit && v ? 4 : 0; c.fillStyle = v ? GC[y] : hit ? "#5a4a34" : "#33291e"; c.beginPath(); c.roundRect(ox + x * cw + 8 - k, oy + y * ch + 8 - k, cw - 16 + k * 2, ch - 16 + k * 2, 0); c.fill(); if (ok && hx === x && hy === y) { c.strokeStyle = "#fff"; c.lineWidth = 5; c.stroke(); } }));
}
export function drawPlay(c, s) { ({ doodle: drawDoodle, bugs: drawBugs, beats: drawBeats })[play.mode](c, s); }
