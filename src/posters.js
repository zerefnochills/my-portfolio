/* The five project posters. Each is a full-bleed drawing about what the project does, and reacts to the pointer.
   draw(c, s): s = { w, h, t, dt, x, y, on, down, tap, ax, ay, aw, ah }. The art stays inside ax/ay/aw/ah, clear of the text. */
const INK = "#17120d", GOLD = "#ffb20f", PAPER = "#fff6e3", RED = "#f0431f", PINK = "#ff93c4", GREEN = "#0a6b50", MINT = "#17a27c", LILAC = "#e3b8fb", TAU = Math.PI * 2;
export const font = (c, px, w = 900) => { c.font = w > 800 ? `900 ${px}px "Archivo", sans-serif` : `${w} ${px}px "Bricolage Grotesque", sans-serif`; if ("fontStretch" in c) c.fontStretch = w > 800 ? "expanded" : "normal"; };
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);

/* Ember: letters that burn once they've been read */
function ember() {
  const L = []; let next = .4, heat = 0;
  const flame = (c, x, y, w, h, t, col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); const n = 5; for (let i = 0; i <= n; i++) { const u = i / n, px = x - w / 2 + u * w, tip = Math.sin(u * Math.PI) * h * (.62 + .38 * Math.abs(Math.sin(i * 2.1 + k + t * (3 + i * .4)))); c.quadraticCurveTo(px - w / n * .62, y - tip * .3, px - w / n * .12 + Math.sin(t * 5 + i + k) * w * .03, y - tip); c.quadraticCurveTo(px + w / n * .16, y - tip * .42, px + w / n * .4, y - tip * .2); } c.lineTo(x + w / 2, y); c.arc(x, y, w / 2, 0, Math.PI); c.fill(); };
  return (c, s) => {
    const R = Math.min(s.aw, s.ah), cx = s.ax + s.aw / 2, fy = s.ay + s.ah * .7, w = R * .74; next -= s.dt;
    if (next < 0 || s.tap) { L.push({ x: s.tap ? s.x : cx + rnd(-.42, .42) * s.aw, y: s.tap ? s.y : s.ay - R * .2, r: rnd(-.5, .5), v: 0, b: 0 }); next = 1.7; } heat *= .96;
    flame(c, cx, fy, w * (1 + heat * .1), R * (.86 + heat * .3), s.t, INK, 0); flame(c, cx, fy, w * .78, R * (.64 + heat * .26), s.t * 1.1, GOLD, 2); flame(c, cx, fy, w * .46, R * (.36 + heat * .2), s.t * 1.3, PAPER, 4);
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i], z = R * .15; p.v += R * .5 * s.dt; p.y += p.v * s.dt; p.x += (cx - p.x) * s.dt * .9; p.r += s.dt * .5; if (p.y > fy - R * .42) { p.b += s.dt * 1.7; heat = Math.min(1, heat + s.dt * 2.4); p.v *= .9; } if (p.b > 1) { L.splice(i, 1); continue; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); const k = 1 - p.b; c.beginPath(); c.rect(-z, -z * .68, z * 2, z * 1.36 * k); c.clip(); c.fillStyle = PAPER; c.fillRect(-z, -z * .68, z * 2, z * 1.36); c.strokeStyle = INK; c.lineWidth = z * .1; c.beginPath(); c.moveTo(-z, -z * .68); c.lineTo(0, z * .14); c.lineTo(z, -z * .68); c.stroke(); c.fillStyle = PINK; c.beginPath(); c.arc(0, z * .14, z * .2, 0, TAU); c.fill(); if (p.b > 0) { c.fillStyle = INK; for (let q = 0; q < 9; q++) { c.beginPath(); c.arc(-z + q * z * .25, -z * .68 + z * 1.36 * k, z * (.1 + .07 * Math.sin(q * 3 + s.t * 20)), 0, TAU); c.fill(); } } c.restore(); }
  };
}

/* BU Trade: things changing hands */
const THINGS = [
  (c, z) => { c.fillStyle = GREEN; c.fillRect(-z * .6, -z * .75, z * 1.2, z * 1.5); c.fillStyle = PAPER; c.fillRect(-z * .42, -z * .5, z * .84, z * .16); c.fillRect(-z * .42, -z * .22, z * .5, z * .1); c.fillStyle = INK; c.fillRect(-z * .6, -z * .75, z * .13, z * 1.5); },
  (c, z) => { c.strokeStyle = INK; c.lineWidth = z * .13; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * z * .55, z * .3, z * .37, 0, TAU); c.stroke(); } c.strokeStyle = RED; c.beginPath(); c.moveTo(-z * .55, z * .3); c.lineTo(-z * .22, -z * .3); c.lineTo(z * .36, -z * .3); c.lineTo(0, z * .3); c.closePath(); c.moveTo(z * .55, z * .3); c.lineTo(z * .3, -z * .55); c.lineTo(z * .52, -z * .6); c.moveTo(-z * .4, -z * .45); c.lineTo(-z * .08, -z * .45); c.stroke(); },
  (c, z) => { c.strokeStyle = INK; c.lineWidth = z * .13; c.beginPath(); c.moveTo(0, z * .7); c.lineTo(0, -z * .1); c.stroke(); c.fillStyle = INK; c.fillRect(-z * .4, z * .62, z * .8, z * .14); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-z * .3, -z * .75); c.lineTo(z * .3, -z * .75); c.lineTo(z * .66, 0); c.lineTo(-z * .66, 0); c.fill(); },
  (c, z) => { c.fillStyle = INK; c.fillRect(-z * .52, -z * .75, z * 1.04, z * 1.5); c.fillStyle = MINT; c.fillRect(-z * .38, -z * .6, z * .76, z * .34); for (let i = 0; i < 9; i++) { c.fillStyle = i === 8 ? RED : PAPER; c.fillRect(-z * .38 + (i % 3) * z * .28, -z * .1 + Math.floor(i / 3) * z * .26, z * .2, z * .17); } },
  (c, z) => { c.strokeStyle = RED; c.lineWidth = z * .15; c.beginPath(); c.arc(0, 0, z * .56, Math.PI, 0); c.stroke(); c.fillStyle = INK; for (const k of [-1, 1]) { c.beginPath(); c.roundRect(k * z * .56 - z * .2, -z * .05, z * .4, z * .66, z * .14); c.fill(); } },
  (c, z) => { c.fillStyle = "#7a4fd0"; c.fillRect(-z * .5, -z * .75, z * .2, z * 1.5); c.fillRect(-z * .5, z * .02, z, z * .2); c.fillRect(z * .3, z * .02, z * .2, z * .73); c.fillRect(-z * .5, -z * .75, z * .62, z * .16); c.fillRect(-z * .5, -z * .42, z * .62, z * .16); }
];
const TAGS = ["₹150", "₹2,400", "₹300", "₹450", "₹700", "Free"];
function trade() {
  const at = THINGS.map((_, i) => i), from = [...at]; let k = 1, wait = 1, pair = [0, 1];
  return (c, s) => {
    const tall = s.aw / s.ah < 1.15, cols = tall ? 2 : 3, rows = 6 / cols, g = Math.min(s.aw / cols, s.ah / rows), ox = s.ax + (s.aw - g * cols) / 2, oy = s.ay + (s.ah - g * rows) / 2, P = q => [ox + (q % cols + .5) * g, oy + (Math.floor(q / cols) + .5) * g];
    const swap = (a, b) => { from.splice(0, 6, ...at); const i = at.indexOf(a), j = at.indexOf(b); at[i] = b; at[j] = a; pair = [i, j]; k = 0; wait = 1.5; };
    k = Math.min(1, k + s.dt * 1.7); if (k === 1) { wait -= s.dt; if (s.tap) { const a = Math.floor((s.x - ox) / g), b = Math.floor((s.y - oy) / g); if (a >= 0 && a < cols && b >= 0 && b < rows) { const q = b * cols + a; swap(q, a + 1 < cols ? q + 1 : q - 1); } } else if (wait < 0) { const a = Math.random() * 6 | 0; swap(a, (a + 1 + (Math.random() * 5 | 0)) % 6); } }
    for (let q = 0; q < 6; q++) { const [x, y] = P(q); c.fillStyle = (q + Math.floor(q / cols)) % 2 ? PAPER : "#ffc3de"; c.fillRect(x - g / 2, y - g / 2, g, g); }
    [...THINGS.keys()].sort((a, b) => pair.includes(a) - pair.includes(b)).forEach(i => { const A = P(from[i]), B = P(at[i]), e = ease(k), m = pair[0] === i ? 1 : pair[1] === i ? -1 : 0, x = mix(A[0], B[0], e), y = mix(A[1], B[1], e) - Math.sin(e * Math.PI) * g * .42 * m, over = s.on && Math.hypot(s.x - x, s.y - y) < g / 2; c.save(); c.translate(x, y - g * .05); c.rotate(m ? Math.sin(e * Math.PI) * .3 * m : over ? Math.sin(s.t * 9) * .07 : 0); const z = g * .33 * (over ? 1.08 : 1); THINGS[i](c, z); c.restore(); font(c, g * .1, 800); const w = c.measureText(TAGS[i]).width + g * .1; c.fillStyle = INK; c.fillRect(x + g * .44 - w, y + g * .27, w, g * .16); c.fillStyle = GOLD; c.textBaseline = "middle"; c.fillText(TAGS[i], x + g * .49 - w, y + g * .355); c.textBaseline = "alphabetic"; });
  };
}

/* EMB-001: tap the one you like and it has children that take after it */
function life() {
  const COL = [GOLD, RED, PINK, PAPER, LILAC], B = []; let next = 2;
  const born = (g, x, y) => ({ g, x, y, a: rnd(0, TAU), age: 0, s: 0, d: 0, life: rnd(16, 30) }), gene = () => ({ n: 3 + (Math.random() * 7 | 0), len: rnd(.5, 1.25), wide: rnd(.22, .5), size: rnd(.6, 1.1), a: Math.random() * 5 | 0, b: Math.random() * 5 | 0, spots: Math.random() * 4 | 0, sp: rnd(-1, 1) });
  const child = g => ({ n: clamp(g.n + (Math.random() * 3 | 0) - 1, 3, 13), len: clamp(g.len + rnd(-.2, .24), .4, 1.6), wide: clamp(g.wide + rnd(-.09, .09), .15, .6), size: clamp(g.size + rnd(-.12, .15), .5, 1.35), a: Math.random() < .2 ? Math.random() * 5 | 0 : g.a, b: Math.random() < .25 ? Math.random() * 5 | 0 : g.b, spots: clamp(g.spots + (Math.random() * 3 | 0) - 1, 0, 6), sp: g.sp + rnd(-.3, .3) });
  return (c, s) => {
    const R = Math.min(s.aw, s.ah), u = R * .075, cap = 15; if (!B.length) for (let i = 0; i < 9; i++) B.push(born(gene(), rnd(.1, .9), rnd(.1, .9)));
    const X = b => s.ax + b.x * s.aw, Y = b => s.ay + b.y * s.ah, breed = (b, n) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU); B.push(born(child(b.g), clamp(b.x + Math.cos(a) * .1, .05, .95), clamp(b.y + Math.sin(a) * .12, .05, .95))); } while (B.filter(q => !q.d).length > cap) { const o = B.filter(q => !q.d && q !== b).sort((p, q) => q.age - p.age)[0]; if (!o) break; o.d = 1e-3; } };
    if (s.tap) { const b = B.filter(q => !q.d).sort((p, q) => Math.hypot(X(p) - s.x, Y(p) - s.y) - Math.hypot(X(q) - s.x, Y(q) - s.y))[0]; if (b && Math.hypot(X(b) - s.x, Y(b) - s.y) < u * 2.6) { b.love = 1; b.age = 0; breed(b, 3); } }
    next -= s.dt; if (next < 0) { next = rnd(1.8, 3.4); const q = B.filter(b => !b.d && b.age > 2); if (q.length) breed(q[Math.random() * q.length | 0], 1); }
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i], g = b.g; b.age += s.dt; b.s += (1 - b.s) * Math.min(1, s.dt * 4); if (b.age > b.life && !b.d) b.d = 1e-3; if (b.d) { b.d += s.dt * 1.6; if (b.d > 1) { B.splice(i, 1); continue; } } b.love = Math.max(0, (b.love || 0) - s.dt * .8); b.a += s.dt * g.sp * .5; for (const o of B) if (o !== b) { const dx = X(b) - X(o), dy = Y(b) - Y(o), d = Math.hypot(dx, dy) || 1, near = u * 4.2; if (d < near) { const f = (1 - d / near) * s.dt * .5; b.x += dx / d * f; b.y += dy / d * f; } }
      b.x = clamp(b.x + Math.cos(b.a * 1.3 + i) * s.dt * .018, .04, .96); b.y = clamp(b.y + Math.sin(b.a + i * 2) * s.dt * .022, .04, .96);
      const over = s.on && Math.hypot(X(b) - s.x, Y(b) - s.y) < u * 1.9, z = u * g.size * b.s * (1 - (b.d || 0)) * (1 + (over ? .16 : 0) + b.love * .3 * Math.abs(Math.sin(s.t * 12))); c.save(); c.translate(X(b), Y(b)); if (over || b.love) { c.fillStyle = "#0f8062"; c.beginPath(); c.arc(0, 0, z * (1.5 + g.len), 0, TAU); c.fill(); } c.rotate(b.a);
      for (let p = 0; p < g.n; p++) { c.rotate(TAU / g.n); c.fillStyle = COL[g.a]; c.beginPath(); c.ellipse(z * (.7 + g.len * .62), 0, z * g.len * .8, z * g.wide * (1 + .15 * Math.sin(s.t * 4 + p + i)), 0, 0, TAU); c.fill(); } c.fillStyle = INK; c.beginPath(); c.arc(0, 0, z * .92, 0, TAU); c.fill(); c.fillStyle = COL[(g.b === g.a ? g.b + 1 : g.b) % 5]; c.beginPath(); c.arc(0, 0, z * .66, 0, TAU); c.fill(); c.fillStyle = INK; for (let p = 0; p < g.spots; p++) { const a = p / g.spots * TAU; c.beginPath(); c.arc(Math.cos(a) * z * .36, Math.sin(a) * z * .36, z * .13, 0, TAU); c.fill(); } c.restore(); }
  };
}

/* Socio: three voices, and the pointer decides who talks loudest */
function voices() {
  const V = [["Skeptic", "But who's paying?", RED, .26, .27], ["Hustler", "Ship it today.", PINK, .75, .36], ["Strategist", "Think five years.", MINT, .4, .76]], z = [.33, .33, .34];
  return (c, s) => {
    const R = Math.min(s.aw, s.ah * 1.05), raw = V.map((v, i) => s.on ? 1 / (.02 + Math.pow(Math.hypot(s.x - s.ax - v[3] * s.aw, s.y - s.ay - v[4] * s.ah) / R, 2)) : 1.3 + Math.sin(s.t * .9 + i * 2.1)), sum = raw.reduce((a, b) => a + b, 0); let left = 100;
    V.map((v, i) => { z[i] += (raw[i] / sum - z[i]) * Math.min(1, s.dt * 5); return i; }).sort((a, b) => z[a] - z[b]).forEach((i, k) => {
      const [name, line, col, px, py] = V[i], r = R * (.15 + z[i] * .27), x = s.ax + px * s.aw + Math.sin(s.t * .8 + i) * R * .01, y = s.ay + py * s.ah + Math.cos(s.t + i * 2) * R * .012, pc = k === 2 ? left : Math.round(z[i] * 100); left -= pc; const side = px > .5 ? 1 : -1;
      c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + side * r * .3, y + r * .8); c.lineTo(x + side * r * 1.02, y + r * 1.16); c.lineTo(x + side * r * .82, y + r * .4); c.fill();
      c.fillStyle = INK; c.textAlign = "center"; let f = r * .3; do { font(c, f--); } while (c.measureText(name).width > r * 1.72 && f > 8); c.fillText(name, x, y - r * .1); f = r * .19; do { font(c, f--, 700); } while (c.measureText(line).width > r * 1.7 && f > 8); if (f > 9) c.fillText(line, x, y + r * .2); font(c, r * .24); c.fillText(pc + "%", x, y + r * .6); c.textAlign = "left";
    });
  };
}

/* PhantomScope: what the list won't show, the torch does */
function torch() {
  const N = 9, bad = new Set([13, 29, 47, 58, 70]), found = {}; let lx = .5, ly = .5;
  return (c, s) => {
    const g = Math.min(s.aw, s.ah) / N, ox = s.ax + (s.aw - g * N) / 2, oy = s.ay + (s.ah - g * N) / 2, tx = s.on ? (s.x - ox) / (g * N) : .5 + Math.sin(s.t * .7) * .36, ty = s.on ? (s.y - oy) / (g * N) : .5 + Math.sin(s.t * 1.1 + 1) * .36; lx += (tx - lx) * Math.min(1, s.dt * 9); ly += (ty - ly) * Math.min(1, s.dt * 9); const X = ox + lx * g * N, Y = oy + ly * g * N, r = g * 2.1;
    c.fillStyle = "#3a2f22"; c.beginPath(); c.arc(X, Y, r * 1.35, 0, TAU); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill();
    for (let i = 0; i < N * N; i++) { const x = ox + (i % N + .5) * g, y = oy + (Math.floor(i / N) + .5) * g, d = Math.hypot(x - X, y - Y), lit = d < r; if (!bad.has(i)) { c.fillStyle = lit ? INK : "#4a3d2d"; const z = g * .28; c.fillRect(x - z, y - z * .7, z * 2, z * 1.4); continue; }
      if (lit) found[i] = Math.min(1, (found[i] || 0) + s.dt * 5); else found[i] = Math.max(0, (found[i] || 0) - s.dt * .7); const k = found[i]; if (k < .02) continue; const z = g * .4 * k; c.save(); c.translate(x, y); c.rotate(Math.sin(s.t * 20) * .09 * (lit ? 1 : 0)); c.fillStyle = RED; c.beginPath(); for (let a = 0; a < 16; a++) { const q = a % 2 ? z * 1.25 : z * .85; c.lineTo(Math.cos(a * TAU / 16) * q, Math.sin(a * TAU / 16) * q); } c.fill(); c.fillStyle = PAPER; c.fillRect(-z * .5, -z * .28, z * .34, z * .34); c.fillRect(z * .16, -z * .28, z * .34, z * .34); c.fillStyle = INK; const e = clamp((X - x) / g, -1, 1) * z * .07; c.fillRect(-z * .4 + e, -z * .18, z * .16, z * .2); c.fillRect(z * .26 + e, -z * .18, z * .16, z * .2); c.restore(); }
    c.strokeStyle = PAPER; c.lineWidth = g * .14; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); c.lineWidth = g * .34; c.lineCap = "round"; c.beginPath(); c.moveTo(X + r * .74, Y + r * .74); c.lineTo(X + r * 1.35, Y + r * 1.35); c.stroke();
  };
}
export const POSTERS = { ember: ember(), butrade: trade(), emb001: life(), socio: voices(), phantomscope: torch() };
